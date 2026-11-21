// ============================================================
//  SIENSEM · controllers/asistenciaController.js
//
//  Esquema real confirmado:
//    · Nombre del alumno     → tabla `usuarios` (JOIN por usuario_id)
//    · Clave del grupo       → grupos.clave_grupo
//    · Semestre del alumno   → alumnos.semestre_actual
//    · Estado del alumno     → alumnos.estatus
//    · Vista disponible      → v_alumnos_por_grupo
//    · Vista disponible      → v_resumen_asistencia
//    · Upsert asistencia     → INSERT ... ON DUPLICATE KEY UPDATE
//    · Seguridad             → filtra por docente_id cuando rol = 'docente'
//
//  Este módulo se exporta como objeto y es llamado desde
//  routes/fase1Routes.js mediante el helper `bind(fn)`.
//  Firma de cada función: async (req, res, db) => { ... }
// ============================================================

'use strict';

// ─── Estados válidos (enum de la tabla asistencia) ──────────
const ESTADOS_VALIDOS = Object.freeze(['presente', 'falta', 'justificada', 'retardo']);

// ─── Helper: verifica que el grupo pertenece al docente ─────
// Lanza 403 y devuelve false si no tiene acceso.
// Devuelve true si la verificación pasa (o si el rol es admin).
async function _verificarAccesoGrupo(req, res, db, grupoId) {
  if (req.user.rol !== 'docente') return true;          // admin pasa siempre

  const [rows] = await db.query(
    `SELECT id
       FROM grupos
      WHERE id = ?
        AND docente_id = ?
      LIMIT 1`,
    [grupoId, req.user.docente_id]
  );

  if (rows.length === 0) {
    res.status(403).json({
      message: 'Acceso denegado: este grupo no te pertenece.',
    });
    return false;
  }
  return true;
}

// ============================================================
//  getAsistencia
//  GET /api/asistencia/:grupoId/:fecha
//
//  Consulta v_alumnos_por_grupo (que ya resuelve el JOIN con
//  `usuarios` para traer el nombre) y le hace LEFT JOIN con
//  la tabla `asistencia` para la fecha indicada, de modo que
//  si todavía no se pasó lista ese día cada alumno aparece
//  con estado = 'sin_registro'.
//
//  Respuesta:
//    { fecha, grupo_id, grupo_clave, alumnos: [...] }
// ============================================================
async function getAsistencia(req, res, db) {
  const { grupoId, fecha } = req.params;

  // ── 1. Validar formato de fecha (YYYY-MM-DD) ─────────────
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    return res.status(400).json({ message: 'Formato de fecha inválido. Usa YYYY-MM-DD.' });
  }

  // ── 2. Control de acceso por rol ─────────────────────────
  const permitido = await _verificarAccesoGrupo(req, res, db, grupoId);
  if (!permitido) return;

  // ── 3. Datos del grupo (para devolver clave_grupo) ───────
  const [[grupo]] = await db.query(
    `SELECT id, clave_grupo, semestre, periodo, docente_id
       FROM grupos
      WHERE id = ?
      LIMIT 1`,
    [grupoId]
  );

  if (!grupo) {
    return res.status(404).json({ message: 'Grupo no encontrado.' });
  }

  // ── 4. Lista de alumnos desde la VISTA + estado del día ──
  //
  //  v_alumnos_por_grupo expone:
  //    alumno_id, alumno_nombre, matricula, curp, fecha_nacimiento,
  //    genero, email, semestre_actual (= alumnos.semestre_actual),
  //    estatus   (= alumnos.estatus),
  //    beca, pagos_al_dia, grupo_id, grupo_clave, ...
  //
  //  El LEFT JOIN con `asistencia` trae el estado registrado
  //  para ESA fecha; si no existe → NULL → mapeamos a 'sin_registro'.
  const [alumnos] = await db.query(
    `SELECT
       v.alumno_id,
       v.alumno_nombre                              AS nombre,
       v.matricula,
       v.estatus,
       v.semestre_actual                            AS semestre,
       COALESCE(a.estado, 'sin_registro')           AS estado,
       a.id                                         AS asistencia_id,
       a.updated_at                                 AS ultima_modificacion
     FROM v_alumnos_por_grupo v
     LEFT JOIN asistencia a
            ON a.alumno_id = v.alumno_id
           AND a.grupo_id  = ?
           AND a.fecha     = ?
     WHERE v.grupo_id = ?
       AND v.estatus  = 'activo'          -- solo alumnos activos en el grupo
     ORDER BY v.alumno_nombre ASC`,
    [grupoId, fecha, grupoId]
  );

  return res.json({
    fecha,
    grupo_id:    Number(grupoId),
    grupo_clave: grupo.clave_grupo,
    periodo:     grupo.periodo,
    alumnos,
  });
}

// ============================================================
//  guardarAsistencia
//  POST /api/asistencia
//
//  Body esperado:
//    {
//      grupo_id : number,
//      fecha    : "YYYY-MM-DD",
//      registros: [ { alumno_id: number, estado: string }, ... ]
//    }
//
//  Estrategia: INSERT ... ON DUPLICATE KEY UPDATE
//    → permite crear la lista del día O corregir faltas del pasado.
//    → la transacción garantiza que se guardan TODOS o NINGUNO.
//
//  Seguridad:
//    · Valida que el docente sea dueño del grupo.
//    · Verifica que cada alumno_id pertenezca realmente al grupo
//      (evita que alguien inyecte alumno_ids de otro grupo).
//    · Solo acepta estados del enum definido.
// ============================================================
async function guardarAsistencia(req, res, db) {
  const { grupo_id, fecha, registros } = req.body;

  // ── 1. Validaciones básicas ───────────────────────────────
  if (!grupo_id || !fecha || !Array.isArray(registros) || registros.length === 0) {
    return res.status(400).json({
      message: 'Parámetros inválidos. Se requieren grupo_id, fecha y registros[].',
    });
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    return res.status(400).json({ message: 'Formato de fecha inválido. Usa YYYY-MM-DD.' });
  }

  // No permitir fechas futuras (más de 1 día adelante)
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const fechaObj = new Date(fecha + 'T00:00:00');
  if (fechaObj - hoy > 86_400_000) {
    return res.status(400).json({ message: 'No se puede registrar asistencia en fechas futuras.' });
  }

  // ── 2. Control de acceso ──────────────────────────────────
  const permitido = await _verificarAccesoGrupo(req, res, db, grupo_id);
  if (!permitido) return;

  // ── 3. Validar estados y sanitizar registros ──────────────
  const registrosInvalidos = registros.filter(
    r => !r.alumno_id || !ESTADOS_VALIDOS.includes(r.estado)
  );
  if (registrosInvalidos.length > 0) {
    return res.status(400).json({
      message: `${registrosInvalidos.length} registro(s) con datos inválidos.`,
      detalle: registrosInvalidos,
      estados_validos: ESTADOS_VALIDOS,
    });
  }

  // ── 4. Verificar que los alumno_ids pertenecen al grupo ───
  //       (defensa contra manipulación del payload)
  const ids = registros.map(r => r.alumno_id);
  const [alumnosDelGrupo] = await db.query(
    `SELECT alumno_id
       FROM v_alumnos_por_grupo
      WHERE grupo_id  = ?
        AND alumno_id IN (?)`,
    [grupo_id, ids]
  );
  const idsValidos = new Set(alumnosDelGrupo.map(r => r.alumno_id));
  const idsForaneos = ids.filter(id => !idsValidos.has(id));

  if (idsForaneos.length > 0) {
    return res.status(400).json({
      message: 'Algunos alumno_id no pertenecen a este grupo.',
      alumno_ids_invalidos: idsForaneos,
    });
  }

  // ── 5. Upsert masivo en transacción ──────────────────────
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    // Preparamos los valores para un INSERT múltiple (más eficiente que N queries)
    const values = registros.map(r => [
      r.alumno_id,
      grupo_id,
      fecha,
      r.estado,
      req.user.id,   // registrado_por = usuario del JWT
    ]);

    await conn.query(
      `INSERT INTO asistencia
         (alumno_id, grupo_id, fecha, estado, registrado_por)
       VALUES ?
       ON DUPLICATE KEY UPDATE
         estado          = VALUES(estado),
         registrado_por  = VALUES(registrado_por),
         updated_at      = CURRENT_TIMESTAMP`,
      [values]
    );

    await conn.commit();

    // Devolvemos resumen para que el frontend pueda actualizar su UI
    const resumen = {
      presente:    registros.filter(r => r.estado === 'presente').length,
      falta:       registros.filter(r => r.estado === 'falta').length,
      justificada: registros.filter(r => r.estado === 'justificada').length,
      retardo:     registros.filter(r => r.estado === 'retardo').length,
    };

    return res.json({
      message: `${registros.length} registro(s) guardados para el ${fecha}.`,
      grupo_id: Number(grupo_id),
      fecha,
      resumen,
    });

  } catch (err) {
    await conn.rollback();
    console.error('[asistenciaController.guardarAsistencia] Error en transacción:', err);
    return res.status(500).json({
      message: 'Error interno al guardar asistencias.',
      detail:  process.env.NODE_ENV === 'development' ? err.message : undefined,
    });
  } finally {
    conn.release();
  }
}

// ============================================================
//  getResumenAsistencia
//  GET /api/asistencia/resumen/:grupoId
//
//  Usa la vista v_resumen_asistencia para traer los totales
//  acumulados de todos los alumnos en un grupo.
//  Añade además las faltas del mes en curso para el badge
//  de alerta rápida del frontend.
// ============================================================
async function getResumenAsistencia(req, res, db) {
  const { grupoId } = req.params;

  const permitido = await _verificarAccesoGrupo(req, res, db, grupoId);
  if (!permitido) return;

  // La vista ya agrupa por alumno_id + grupo_id
  const [resumen] = await db.query(
    `SELECT
       r.alumno_id,
       r.alumno_nombre,
       r.matricula,
       r.grupo_id,
       r.grupo_clave,
       r.total_clases,
       r.presentes,
       r.faltas,
       r.justificadas,
       r.retardos,
       r.pct_asistencia,
       -- Faltas en los últimos 30 días (para alerta rápida)
       (
         SELECT COUNT(*)
           FROM asistencia a2
          WHERE a2.alumno_id = r.alumno_id
            AND a2.grupo_id  = r.grupo_id
            AND a2.estado    = 'falta'
            AND a2.fecha    >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
       ) AS faltas_ultimo_mes
     FROM v_resumen_asistencia r
    WHERE r.grupo_id = ?
    ORDER BY r.alumno_nombre ASC`,
    [grupoId]
  );

  return res.json(resumen);
}

// ============================================================
//  getHistorialAlumno
//  GET /api/asistencia/historial/:grupoId/:alumnoId
//
//  Devuelve el historial completo de asistencias de un alumno
//  en un grupo, más reciente primero.
//  Útil para el tab "Asistencias" de la ficha individual.
// ============================================================
async function getHistorialAlumno(req, res, db) {
  const { grupoId, alumnoId } = req.params;

  const permitido = await _verificarAccesoGrupo(req, res, db, grupoId);
  if (!permitido) return;

  const [historial] = await db.query(
    `SELECT
       a.id,
       a.fecha,
       a.estado,
       a.updated_at      AS ultima_modificacion,
       u.nombre          AS registrado_por_nombre   -- quien pasó lista
     FROM asistencia a
     LEFT JOIN usuarios u ON u.id = a.registrado_por
    WHERE a.alumno_id = ?
      AND a.grupo_id  = ?
    ORDER BY a.fecha DESC
    LIMIT 120`,
    [alumnoId, grupoId]
  );

  // Totales rápidos para el encabezado del tab
  const totales = historial.reduce(
    (acc, r) => {
      acc[r.estado] = (acc[r.estado] || 0) + 1;
      acc.total += 1;
      return acc;
    },
    { presente: 0, falta: 0, justificada: 0, retardo: 0, total: 0 }
  );
  totales.pct_asistencia =
    totales.total > 0
      ? +((totales.presente / totales.total) * 100).toFixed(1)
      : null;

  return res.json({ alumno_id: Number(alumnoId), grupo_id: Number(grupoId), totales, historial });
}

// ============================================================
module.exports = {
  getAsistencia,
  guardarAsistencia,
  getResumenAsistencia,
  getHistorialAlumno,
};