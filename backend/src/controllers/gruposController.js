// ============================================================
//  SIENSEM · controllers/gruposController.js
//
//  Esquema real confirmado:
//    · usuarios.nombre        → nombre completo de la persona
//    · alumnos.usuario_id     → FK hacia usuarios
//    · alumnos.semestre_actual
//    · alumnos.estatus
//    · grupos.clave_grupo
//    · grupos.docente_id
//    · v_alumnos_por_grupo    → vista con JOIN usuarios+alumnos+grupos
//    · v_resumen_asistencia   → vista con totales por alumno+grupo
//
//  Seguridad transversal:
//    Si req.user.rol === 'docente', TODOS los queries filtran
//    adicionalmente por grupos.docente_id = req.user.docente_id.
//    Un docente nunca puede leer datos de grupos ajenos.
// ============================================================

'use strict';

// ─── Helper compartido: verificar propiedad del grupo ────────
async function _verificarAccesoGrupo(req, res, db, grupoId) {
  if (req.user.rol !== 'docente') return true;

  const [rows] = await db.query(
    `SELECT id FROM grupos WHERE id = ? AND docente_id = ? LIMIT 1`,
    [grupoId, req.user.docente_id]
  );

  if (rows.length === 0) {
    res.status(403).json({ message: 'Acceso denegado: este grupo no te pertenece.' });
    return false;
  }
  return true;
}

// ─── Helper: verificar que el alumno pertenece al grupo ──────
async function _verificarAlumnoEnGrupo(res, db, grupoId, alumnoId) {
  const [rows] = await db.query(
    `SELECT alumno_id FROM v_alumnos_por_grupo
      WHERE grupo_id = ? AND alumno_id = ? LIMIT 1`,
    [grupoId, alumnoId]
  );
  if (rows.length === 0) {
    res.status(404).json({
      message: 'Alumno no encontrado en este grupo.',
    });
    return false;
  }
  return true;
}

// ============================================================
//  getAlumnosDeGrupo
//  GET /api/grupos/:id/alumnos
//
//  Devuelve la lista completa de alumnos del grupo junto con:
//    · Datos personales (desde v_alumnos_por_grupo).
//    · Resumen de asistencia acumulado (desde v_resumen_asistencia).
//    · Promedio de calificaciones finales (LEFT JOIN calificaciones,
//      con fallback gracioso si la tabla aún no existe).
//    · Cabecera del grupo (clave_grupo, semestre, periodo, docente).
//
//  La vista v_alumnos_por_grupo ya resuelve:
//    alumnos JOIN usuarios ON alumnos.usuario_id = usuarios.id
//    JOIN grupos ON alumnos.grupo_id = grupos.id
// ============================================================
async function getAlumnosDeGrupo(req, res, db) {
  const { id: grupoId } = req.params;

  // ── 1. Control de acceso ──────────────────────────────────
  const permitido = await _verificarAccesoGrupo(req, res, db, grupoId);
  if (!permitido) return;

  // ── 2. Cabecera del grupo ─────────────────────────────────
  const [[grupo]] = await db.query(
    `SELECT
       g.id,
       g.clave_grupo,
       g.semestre,
       g.periodo,
       g.cupo,
       g.docente_id,
       u.nombre   AS docente_nombre,
       d.clave    AS docente_clave,
       d.especialidad
     FROM grupos g
     LEFT JOIN docentes  d ON d.id = g.docente_id
     LEFT JOIN usuarios  u ON u.id = d.usuario_id
    WHERE g.id = ?
    LIMIT 1`,
    [grupoId]
  );

  if (!grupo) {
    return res.status(404).json({ message: 'Grupo no encontrado.' });
  }

  // ── 3. Lista de alumnos con resumen de asistencia ─────────
  //
  //  Estrategia: usamos la vista v_alumnos_por_grupo como fuente
  //  principal (datos personales) y hacemos LEFT JOIN con la vista
  //  v_resumen_asistencia (totales calculados) y con la tabla
  //  calificaciones para el promedio.
  //
  //  El LEFT JOIN en calificaciones está envuelto en un bloque
  //  condicional: si la tabla no existe MySQL lanza error y lo
  //  capturamos devolviendo null para ese campo.
  let alumnos;

  try {
    [alumnos] = await db.query(
      `SELECT
         -- Datos personales (de la vista)
         v.alumno_id,
         v.alumno_nombre                                  AS nombre,
         v.matricula,
         v.curp,
         v.fecha_nacimiento,
         v.genero,
         v.email,
         v.semestre_actual                                AS semestre,
         v.estatus,
         v.beca,
         v.pagos_al_dia,

         -- Resumen de asistencia (de la vista v_resumen_asistencia)
         COALESCE(r.total_clases,    0)                   AS asist_total,
         COALESCE(r.presentes,       0)                   AS asist_presentes,
         COALESCE(r.faltas,          0)                   AS asist_faltas,
         COALESCE(r.justificadas,    0)                   AS asist_justificadas,
         COALESCE(r.retardos,        0)                   AS asist_retardos,
         r.pct_asistencia,

         -- Promedio de calificaciones finales
         ROUND(AVG(c.calificacion_final), 2)              AS promedio_general,

         -- Alerta: más de 3 faltas en los últimos 30 días
         COALESCE(
           (SELECT COUNT(*) FROM asistencia a2
             WHERE a2.alumno_id = v.alumno_id
               AND a2.grupo_id  = ?
               AND a2.estado    = 'falta'
               AND a2.fecha    >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)),
           0
         )                                                AS faltas_ultimo_mes

       FROM v_alumnos_por_grupo v
       LEFT JOIN v_resumen_asistencia r
              ON r.alumno_id = v.alumno_id
             AND r.grupo_id  = v.grupo_id
       LEFT JOIN calificaciones c
              ON c.alumno_id = v.alumno_id
             AND c.grupo_id  = ?
      WHERE v.grupo_id = ?
      GROUP BY
         v.alumno_id, v.alumno_nombre, v.matricula, v.curp,
         v.fecha_nacimiento, v.genero, v.email, v.semestre_actual,
         v.estatus, v.beca, v.pagos_al_dia,
         r.total_clases, r.presentes, r.faltas,
         r.justificadas, r.retardos, r.pct_asistencia
      ORDER BY v.alumno_nombre ASC`,
      [grupoId, grupoId, grupoId]
    );
  } catch (err) {
    // La tabla `calificaciones` probablemente aún no existe.
    // Reintentamos sin ese JOIN.
    console.warn(
      '[gruposController.getAlumnosDeGrupo] Tabla calificaciones no disponible, omitiendo promedio.',
      err.code
    );

    [alumnos] = await db.query(
      `SELECT
         v.alumno_id,
         v.alumno_nombre                                  AS nombre,
         v.matricula,
         v.curp,
         v.fecha_nacimiento,
         v.genero,
         v.email,
         v.semestre_actual                                AS semestre,
         v.estatus,
         v.beca,
         v.pagos_al_dia,
         COALESCE(r.total_clases,    0)                   AS asist_total,
         COALESCE(r.presentes,       0)                   AS asist_presentes,
         COALESCE(r.faltas,          0)                   AS asist_faltas,
         COALESCE(r.justificadas,    0)                   AS asist_justificadas,
         COALESCE(r.retardos,        0)                   AS asist_retardos,
         r.pct_asistencia,
         NULL                                             AS promedio_general,
         COALESCE(
           (SELECT COUNT(*) FROM asistencia a2
             WHERE a2.alumno_id = v.alumno_id
               AND a2.grupo_id  = ?
               AND a2.estado    = 'falta'
               AND a2.fecha    >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)),
           0
         )                                                AS faltas_ultimo_mes
       FROM v_alumnos_por_grupo v
       LEFT JOIN v_resumen_asistencia r
              ON r.alumno_id = v.alumno_id
             AND r.grupo_id  = v.grupo_id
      WHERE v.grupo_id = ?
      ORDER BY v.alumno_nombre ASC`,
      [grupoId, grupoId]
    );
  }

  return res.json({
    grupo,
    total_alumnos: alumnos.length,
    alumnos,
  });
}

// ============================================================
//  getDetalleAlumno
//  GET /api/grupos/:id/alumno/:alumnoId
//
//  Devuelve la ficha completa de un alumno dentro de un grupo:
//    1. Datos personales  → v_alumnos_por_grupo (JOIN usuarios)
//    2. Asistencias       → tabla asistencia, últimos 30 días
//                           + totales acumulados del semestre
//    3. Calificaciones    → tabla calificaciones (LEFT JOIN suave;
//                           si no existe la tabla devuelve [])
//
//  Seguridad: el docente solo puede ver alumnos de sus grupos.
// ============================================================
async function getDetalleAlumno(req, res, db) {
  const { id: grupoId, alumnoId } = req.params;

  // ── 1. Acceso al grupo ────────────────────────────────────
  const permitidoGrupo = await _verificarAccesoGrupo(req, res, db, grupoId);
  if (!permitidoGrupo) return;

  // ── 2. Verificar que el alumno pertenece al grupo ─────────
  const perteneceAlGrupo = await _verificarAlumnoEnGrupo(res, db, grupoId, alumnoId);
  if (!perteneceAlGrupo) return;

  // ── 3. Datos personales ───────────────────────────────────
  //
  //  v_alumnos_por_grupo ya hace:
  //    alumnos a JOIN usuarios u ON a.usuario_id = u.id
  //    JOIN grupos g ON a.grupo_id = g.id
  //
  //  Pedimos además la clave_grupo para el encabezado de la ficha.
  const [[alumno]] = await db.query(
    `SELECT
       v.alumno_id,
       v.alumno_nombre               AS nombre,
       v.matricula,
       v.curp,
       v.fecha_nacimiento,
       v.genero,
       v.email,
       v.semestre_actual             AS semestre,
       v.estatus,
       v.beca,
       v.pagos_al_dia,
       v.grupo_id,
       v.grupo_clave,
       v.grupo_semestre,
       v.grupo_periodo,
       v.docente_id
     FROM v_alumnos_por_grupo v
    WHERE v.alumno_id = ?
      AND v.grupo_id  = ?
    LIMIT 1`,
    [alumnoId, grupoId]
  );

  // (La verificación previa garantiza que alumno no es undefined)

  // ── 4. Asistencias: últimos 30 días ──────────────────────
  //
  //  Traemos el rango reciente para el timeline del frontend
  //  más los totales del semestre completo.
  const [asistencias30dias] = await db.query(
    `SELECT
       a.id,
       a.fecha,
       a.estado,
       a.updated_at                  AS ultima_modificacion,
       u.nombre                      AS registrado_por_nombre
     FROM asistencia a
     LEFT JOIN usuarios u ON u.id = a.registrado_por
    WHERE a.alumno_id = ?
      AND a.grupo_id  = ?
      AND a.fecha    >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
    ORDER BY a.fecha DESC`,
    [alumnoId, grupoId]
  );

  // Totales acumulados del semestre (sin límite de fecha)
  const [[totalesSemestre]] = await db.query(
    `SELECT
       COUNT(*)                              AS total_clases,
       SUM(estado = 'presente')              AS presentes,
       SUM(estado = 'falta')                 AS faltas,
       SUM(estado = 'justificada')           AS justificadas,
       SUM(estado = 'retardo')               AS retardos,
       ROUND(
         SUM(estado = 'presente') * 100.0 / NULLIF(COUNT(*), 0),
         1
       )                                     AS pct_asistencia
     FROM asistencia
    WHERE alumno_id = ?
      AND grupo_id  = ?`,
    [alumnoId, grupoId]
  );

  // ── 5. Calificaciones (JOIN suave) ────────────────────────
  //
  //  Si la tabla `calificaciones` existe, traemos todos los
  //  registros del alumno en este grupo.
  //  Si no existe aún, devolvemos arreglo vacío sin romper el endpoint.
  let calificaciones = [];
  try {
    [calificaciones] = await db.query(
      `SELECT
         c.id,
         c.materia_id,
         m.nombre                    AS materia_nombre,
         m.tipo                      AS materia_tipo,
         m.creditos,
         c.parcial_1,
         c.parcial_2,
         c.parcial_3,
         c.calificacion_final,
         c.resultado,                -- 'ACREDITADA' | 'NO_ACREDITADA' | 'EN_CURSO'
         c.updated_at
       FROM calificaciones c
       LEFT JOIN materias m ON m.id = c.materia_id
      WHERE c.alumno_id = ?
        AND c.grupo_id  = ?
      ORDER BY m.nombre ASC`,
      [alumnoId, grupoId]
    );
  } catch (err) {
    // Tabla calificaciones aún no existe en esta instalación
    if (err.code === 'ER_NO_SUCH_TABLE') {
      console.info('[gruposController.getDetalleAlumno] Tabla calificaciones pendiente de crear.');
    } else {
      // Error inesperado: lo registramos pero no rompemos la respuesta
      console.error('[gruposController.getDetalleAlumno] Error al leer calificaciones:', err);
    }
    calificaciones = [];
  }

  // ── 6. Promedio calculado en el servidor ──────────────────
  const materiasConNota = calificaciones.filter(c => c.calificacion_final !== null);
  const promedio =
    materiasConNota.length > 0
      ? +(
          materiasConNota.reduce((s, c) => s + Number(c.calificacion_final), 0) /
          materiasConNota.length
        ).toFixed(2)
      : null;

  return res.json({
    alumno,
    asistencia: {
      ultimos_30_dias: asistencias30dias,
      totales_semestre: {
        total_clases:  totalesSemestre.total_clases  ?? 0,
        presentes:     totalesSemestre.presentes     ?? 0,
        faltas:        totalesSemestre.faltas        ?? 0,
        justificadas:  totalesSemestre.justificadas  ?? 0,
        retardos:      totalesSemestre.retardos      ?? 0,
        pct_asistencia: totalesSemestre.pct_asistencia ?? null,
      },
    },
    calificaciones,
    promedio_general: promedio,
  });
}

// ============================================================
//  getGruposCabecera  (helper para el panel del docente)
//  GET /api/grupos/mis-grupos
//
//  Devuelve los grupos asignados al docente autenticado con
//  el conteo de alumnos activos. No filtra si es admin.
// ============================================================
async function getMisGrupos(req, res, db) {
  // Para docentes: solo sus grupos. Para admin: todos.
  const whereDocente =
    req.user.rol === 'docente'
      ? `AND g.docente_id = ${db.escape(req.user.docente_id)}`
      : '';

  const [grupos] = await db.query(
    `SELECT
       g.id,
       g.clave_grupo,
       g.semestre,
       g.periodo,
       g.cupo,
       g.docente_id,
       u.nombre                                    AS docente_nombre,
       d.especialidad,
       COUNT(v.alumno_id)                          AS total_alumnos,
       SUM(v.estatus = 'activo')                   AS alumnos_activos
     FROM grupos g
     LEFT JOIN docentes  d  ON d.id = g.docente_id
     LEFT JOIN usuarios  u  ON u.id = d.usuario_id
     LEFT JOIN v_alumnos_por_grupo v ON v.grupo_id = g.id
    WHERE 1 = 1 ${whereDocente}
    GROUP BY g.id, g.clave_grupo, g.semestre, g.periodo, g.cupo,
             g.docente_id, u.nombre, d.especialidad
    ORDER BY g.periodo DESC, g.clave_grupo ASC`
  );

  return res.json(grupos);
}

// ============================================================
module.exports = {
  getAlumnosDeGrupo,
  getDetalleAlumno,
  getMisGrupos,
};