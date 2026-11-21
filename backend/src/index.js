// ============================================================
//  SIENSEM · Fase 1 · Controladores Backend
//  controllers/asistenciaController.js
//  controllers/gruposController.js
//  controllers/docentesController.js
// ============================================================

// ─── Importaciones compartidas ───────────────────────────────
// Ajusta la ruta a tu pool/db según tu proyecto
// const db = require('../db');   // pool de mysql2/promise
// Todos los controladores asumen req.user = { id, rol, docente_id }
//   inyectado por el middleware JWT (verifyToken).

// ============================================================
//  A. asistenciaController.js
// ============================================================

/**
 * GET /api/asistencia/:grupoId/:fecha
 * Devuelve el listado de asistencias de un grupo en una fecha.
 * Acceso: docente (solo su grupo) | admin (cualquier grupo)
 */
async function getAsistencia(req, res, db) {
  const { grupoId, fecha } = req.params;

  // Docentes solo pueden ver sus propios grupos
  if (req.user.rol === 'docente') {
    const [rows] = await db.query(
      'SELECT id FROM grupos WHERE id = ? AND docente_id = ?',
      [grupoId, req.user.docente_id]
    );
    if (rows.length === 0) {
      return res.status(403).json({ message: 'Acceso denegado a este grupo.' });
    }
  }

  // Traemos todos los alumnos del grupo + su estado en esa fecha (LEFT JOIN)
  const [alumnos] = await db.query(
    `SELECT
       a.id          AS alumno_id,
       a.nombre,
       a.matricula,
       COALESCE(ast.estado, 'sin_registro') AS estado,
       ast.id        AS asistencia_id
     FROM alumnos a
     LEFT JOIN asistencia ast
            ON ast.alumno_id = a.id
           AND ast.grupo_id  = ?
           AND ast.fecha     = ?
     WHERE a.grupo_id = ?
     ORDER BY a.nombre`,
    [grupoId, fecha, grupoId]
  );

  res.json({ fecha, grupo_id: Number(grupoId), alumnos });
}

/**
 * POST /api/asistencia
 * Body: { grupo_id, fecha, registros: [{ alumno_id, estado }] }
 * Upsert masivo: inserta o actualiza todos los registros del día.
 * Acceso: docente | admin
 */
async function guardarAsistencia(req, res, db) {
  const { grupo_id, fecha, registros } = req.body;

  if (!grupo_id || !fecha || !Array.isArray(registros) || registros.length === 0) {
    return res.status(400).json({ message: 'Parámetros inválidos.' });
  }

  // Validar que el docente sea el dueño del grupo
  if (req.user.rol === 'docente') {
    const [rows] = await db.query(
      'SELECT id FROM grupos WHERE id = ? AND docente_id = ?',
      [grupo_id, req.user.docente_id]
    );
    if (rows.length === 0) {
      return res.status(403).json({ message: 'Acceso denegado a este grupo.' });
    }
  }

  const estadosValidos = ['presente', 'falta', 'justificada', 'retardo'];
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    for (const r of registros) {
      if (!r.alumno_id || !estadosValidos.includes(r.estado)) {
        throw new Error(`Registro inválido: ${JSON.stringify(r)}`);
      }
      await conn.query(
        `INSERT INTO asistencia (alumno_id, grupo_id, fecha, estado, registrado_por)
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           estado         = VALUES(estado),
           registrado_por = VALUES(registrado_por),
           updated_at     = CURRENT_TIMESTAMP`,
        [r.alumno_id, grupo_id, fecha, r.estado, req.user.id]
      );
    }

    await conn.commit();
    res.json({ message: `${registros.length} registros guardados correctamente.` });
  } catch (err) {
    await conn.rollback();
    console.error('[asistencia] Error en transacción:', err);
    res.status(500).json({ message: 'Error al guardar asistencias.', detail: err.message });
  } finally {
    conn.release();
  }
}

/**
 * GET /api/asistencia/resumen/:grupoId
 * Resumen de asistencia de todos los alumnos en un grupo.
 */
async function getResumenAsistencia(req, res, db) {
  const { grupoId } = req.params;

  if (req.user.rol === 'docente') {
    const [rows] = await db.query(
      'SELECT id FROM grupos WHERE id = ? AND docente_id = ?',
      [grupoId, req.user.docente_id]
    );
    if (rows.length === 0) {
      return res.status(403).json({ message: 'Acceso denegado.' });
    }
  }

  const [resumen] = await db.query(
    `SELECT
       a.id             AS alumno_id,
       a.nombre         AS alumno_nombre,
       a.matricula,
       COUNT(*)                                          AS total_clases,
       SUM(ast.estado = 'presente')                     AS presentes,
       SUM(ast.estado = 'falta')                        AS faltas,
       SUM(ast.estado = 'justificada')                  AS justificadas,
       SUM(ast.estado = 'retardo')                      AS retardos,
       ROUND(SUM(ast.estado = 'presente') * 100.0 / COUNT(*), 1) AS pct_asistencia
     FROM alumnos a
     JOIN asistencia ast ON ast.alumno_id = a.id AND ast.grupo_id = ?
     WHERE a.grupo_id = ?
     GROUP BY a.id
     ORDER BY a.nombre`,
    [grupoId, grupoId]
  );

  res.json(resumen);
}

module.exports.asistenciaController = {
  getAsistencia,
  guardarAsistencia,
  getResumenAsistencia,
};


// ============================================================
//  B. gruposController.js  (extensión con JOIN de alumnos)
// ============================================================

/**
 * GET /api/grupos/:id/alumnos
 * Devuelve la lista completa de alumnos inscritos en un grupo,
 * incluyendo datos personales y resumen de calificaciones.
 * Acceso: admin | docente dueño del grupo
 */
async function getAlumnosDeGrupo(req, res, db) {
  const { id: grupoId } = req.params;

  // Verificar que el docente sea dueño del grupo
  if (req.user.rol === 'docente') {
    const [rows] = await db.query(
      'SELECT id FROM grupos WHERE id = ? AND docente_id = ?',
      [grupoId, req.user.docente_id]
    );
    if (rows.length === 0) {
      return res.status(403).json({ message: 'Acceso denegado.' });
    }
  }

  // JOIN principal: alumnos + resumen asistencia + promedio calificaciones
  const [alumnos] = await db.query(
    `SELECT
       a.id,
       a.nombre,
       a.matricula,
       a.curp,
       a.fecha_nacimiento,
       a.genero,
       a.email,
       a.carrera,
       a.semestre,
       a.situacion,
       a.beca,
       a.pagos_al_dia,

       /* Resumen de asistencia */
       COALESCE(SUM(ast.estado = 'presente'), 0)    AS asist_presentes,
       COALESCE(SUM(ast.estado = 'falta'), 0)       AS asist_faltas,
       COALESCE(SUM(ast.estado = 'justificada'), 0) AS asist_justificadas,
       COALESCE(COUNT(ast.id), 0)                   AS asist_total,
       CASE
         WHEN COUNT(ast.id) > 0
         THEN ROUND(SUM(ast.estado = 'presente') * 100.0 / COUNT(ast.id), 1)
         ELSE NULL
       END AS pct_asistencia,

       /* Promedio de calificaciones (si tienes tabla calificaciones) */
       COALESCE(ROUND(AVG(c.calificacion_final), 2), NULL) AS promedio_general

     FROM alumnos a
     LEFT JOIN asistencia ast
            ON ast.alumno_id = a.id
           AND ast.grupo_id  = ?
     LEFT JOIN calificaciones c    -- ajusta al nombre real de tu tabla
            ON c.alumno_id = a.id
           AND c.grupo_id  = ?
     WHERE a.grupo_id = ?
     GROUP BY a.id
     ORDER BY a.nombre`,
    [grupoId, grupoId, grupoId]
  );

  // Info del grupo
  const [[grupo]] = await db.query(
    `SELECT g.*, d.nombre AS docente_nombre
     FROM grupos g
     LEFT JOIN docentes d ON d.id = g.docente_id
     WHERE g.id = ?`,
    [grupoId]
  );

  if (!grupo) return res.status(404).json({ message: 'Grupo no encontrado.' });

  res.json({ grupo, alumnos });
}

/**
 * GET /api/grupos/:id/alumno/:alumnoId
 * Detalle completo de un alumno dentro del grupo
 * (información personal + calificaciones + asistencias).
 */
async function getDetalleAlumno(req, res, db) {
  const { id: grupoId, alumnoId } = req.params;

  const [[alumno]] = await db.query(
    `SELECT
       a.*,
       g.clave        AS grupo_clave,
       g.periodo      AS grupo_periodo,
       g.semestre     AS grupo_semestre
     FROM alumnos a
     JOIN grupos g ON g.id = a.grupo_id
     WHERE a.id = ? AND a.grupo_id = ?`,
    [alumnoId, grupoId]
  );

  if (!alumno) return res.status(404).json({ message: 'Alumno no encontrado en este grupo.' });

  // Historial de asistencias
  const [asistencias] = await db.query(
    `SELECT fecha, estado, created_at
     FROM asistencia
     WHERE alumno_id = ? AND grupo_id = ?
     ORDER BY fecha DESC`,
    [alumnoId, grupoId]
  );

  // Calificaciones (ajusta la query a tu tabla real)
  const [calificaciones] = await db.query(
    `SELECT *
     FROM calificaciones
     WHERE alumno_id = ? AND grupo_id = ?`,
    [alumnoId, grupoId]
  ).catch(() => [[]]); // si la tabla no existe todavía, devuelve vacío

  res.json({ alumno, asistencias, calificaciones });
}

module.exports.gruposController = {
  getAlumnosDeGrupo,
  getDetalleAlumno,
};


// ============================================================
//  C. docentesController.js  (plan de estudios y grupos)
// ============================================================

/**
 * GET /api/docentes/:id/plan
 * Devuelve el plan de estudios asociado al docente
 * (su especialidad + materias del semestre que imparte).
 */
async function getPlanDocente(req, res, db) {
  const { id } = req.params;

  // El docente solo puede ver su propio plan
  if (req.user.rol === 'docente' && req.user.docente_id !== Number(id)) {
    return res.status(403).json({ message: 'Acceso denegado.' });
  }

  const [[docente]] = await db.query(
    'SELECT id, nombre, especialidad, clave FROM docentes WHERE id = ?',
    [id]
  );
  if (!docente) return res.status(404).json({ message: 'Docente no encontrado.' });

  // Obtener grupos del docente
  const [grupos] = await db.query(
    `SELECT g.id, g.clave, g.semestre, g.carrera_id, g.periodo,
            c.nombre AS carrera_nombre
     FROM grupos g
     LEFT JOIN carreras c ON c.id = g.carrera_id
     WHERE g.docente_id = ?`,
    [id]
  );

  // Materias por grupo (tabla materias / plan_estudios — ajusta nombres)
  const materiasPorGrupo = {};
  for (const g of grupos) {
    const [materias] = await db.query(
      `SELECT m.*
       FROM materias m
       JOIN plan_estudios pe ON pe.materia_id = m.id
       WHERE pe.carrera_id = ? AND pe.semestre = ?
       ORDER BY m.nombre`,
      [g.carrera_id, g.semestre]
    ).catch(() => [[]]); // fallback si la tabla no existe
    materiasPorGrupo[g.id] = materias;
  }

  res.json({ docente, grupos, materiasPorGrupo });
}

/**
 * PUT /api/docentes/:id/plan
 * Actualiza una materia del plan de estudios asociada al docente.
 * Body: { materia_id, nombre, horas, creditos, tipo }
 * Acceso: solo admin
 */
async function updatePlanDocente(req, res, db) {
  if (req.user.rol !== 'admin') {
    return res.status(403).json({ message: 'Solo administradores pueden editar el plan.' });
  }

  const { id } = req.params;
  const { materia_id, nombre, horas, creditos, tipo } = req.body;

  if (!materia_id || !nombre) {
    return res.status(400).json({ message: 'materia_id y nombre son requeridos.' });
  }

  const tiposValidos = ['comun', 'especialidad', 'practica'];
  if (tipo && !tiposValidos.includes(tipo)) {
    return res.status(400).json({ message: `tipo debe ser uno de: ${tiposValidos.join(', ')}` });
  }

  await db.query(
    `UPDATE materias
     SET nombre    = ?,
         horas     = ?,
         creditos  = ?,
         tipo      = ?,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [nombre.trim(), horas ?? null, creditos ?? null, tipo ?? null, materia_id]
  );

  res.json({ message: 'Materia actualizada correctamente.', materia_id });
}

module.exports.docentesController = {
  getPlanDocente,
  updatePlanDocente,
};