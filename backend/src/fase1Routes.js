// ============================================================
//  SIENSEM · routes/fase1Routes.js  (versión producción)
//
//  Registra en app.js / server.js:
//
//    const db         = require('./db');           // pool mysql2/promise
//    const verifyToken = require('./middleware/auth');
//    const fase1       = require('./routes/fase1Routes');
//    app.use('/api', fase1(db, verifyToken));
//
//  El middleware verifyToken debe inyectar en req.user:
//    { id, rol, docente_id? }
//  donde `id` es el usuario_id del JWT y `docente_id` es el
//  id en la tabla docentes (null si no es docente).
// ============================================================

'use strict';

const express = require('express');

const asistenciaCtrl = require('../controllers/asistenciaController');
const gruposCtrl     = require('../controllers/gruposController');

/**
 * @param {import('mysql2/promise').Pool} db
 * @param {Function} verifyToken  — middleware JWT existente
 */
module.exports = function fase1Routes(db, verifyToken) {
  const router = express.Router();

  // ── Wrapper: inyecta db en el controlador y captura errores ──
  const bind = (fn) => async (req, res, next) => {
    try {
      await fn(req, res, db);
    } catch (err) {
      console.error(`[SIENSEM][${req.method} ${req.originalUrl}]`, err.message);
      if (!res.headersSent) {
        res.status(500).json({
          message: 'Error interno del servidor.',
          ...(process.env.NODE_ENV === 'development' && { detail: err.message }),
        });
      }
    }
  };

  // ── Guards de rol ────────────────────────────────────────────
  const soloAdmin = (req, res, next) =>
    req.user?.rol === 'admin'
      ? next()
      : res.status(403).json({ message: 'Solo administradores.' });

  const adminODocente = (req, res, next) =>
    ['admin', 'docente'].includes(req.user?.rol)
      ? next()
      : res.status(403).json({ message: 'Acceso restringido.' });

  // ════════════════════════════════════════════════════════════
  //  ASISTENCIA
  // ════════════════════════════════════════════════════════════

  // GET /api/asistencia/:grupoId/:fecha
  //   → Lista alumnos del grupo con su estado para esa fecha.
  //   → Usa v_alumnos_por_grupo + LEFT JOIN asistencia.
  //   → Docentes: solo ven su propio grupo (filtro en controlador).
  router.get(
    '/asistencia/:grupoId/:fecha',
    verifyToken,
    adminODocente,
    bind(asistenciaCtrl.getAsistencia)
  );

  // POST /api/asistencia
  //   → Upsert masivo: crea o corrige registros de un día.
  //   → Body: { grupo_id, fecha, registros: [{alumno_id, estado}] }
  //   → Valida pertenencia de cada alumno_id al grupo.
  router.post(
    '/asistencia',
    verifyToken,
    adminODocente,
    bind(asistenciaCtrl.guardarAsistencia)
  );

  // GET /api/asistencia/resumen/:grupoId
  //   → Totales acumulados del semestre por alumno (v_resumen_asistencia).
  //   → Incluye faltas_ultimo_mes para badges de alerta.
  router.get(
    '/asistencia/resumen/:grupoId',
    verifyToken,
    adminODocente,
    bind(asistenciaCtrl.getResumenAsistencia)
  );

  // GET /api/asistencia/historial/:grupoId/:alumnoId
  //   → Historial completo de asistencias de un alumno en un grupo.
  //   → Usado por el tab "Asistencias" de la ficha individual.
  router.get(
    '/asistencia/historial/:grupoId/:alumnoId',
    verifyToken,
    adminODocente,
    bind(asistenciaCtrl.getHistorialAlumno)
  );

  // ════════════════════════════════════════════════════════════
  //  GRUPOS
  // ════════════════════════════════════════════════════════════

  // GET /api/grupos/mis-grupos
  //   → Docentes: sus grupos + conteo de alumnos activos.
  //   → Admin: todos los grupos.
  //   ⚠ Debe ir ANTES de /grupos/:id/alumnos para que Express
  //     no interprete "mis-grupos" como un :id.
  router.get(
    '/grupos/mis-grupos',
    verifyToken,
    adminODocente,
    bind(gruposCtrl.getMisGrupos)
  );

  // GET /api/grupos/:id/alumnos
  //   → Lista de alumnos con datos personales + resumen asistencia
  //     + promedio de calificaciones (JOIN suave).
  //   → Usa v_alumnos_por_grupo y v_resumen_asistencia.
  router.get(
    '/grupos/:id/alumnos',
    verifyToken,
    adminODocente,
    bind(gruposCtrl.getAlumnosDeGrupo)
  );

  // GET /api/grupos/:id/alumno/:alumnoId
  //   → Ficha individual: datos personales + asistencias 30 días
  //     + totales semestre + calificaciones.
  router.get(
    '/grupos/:id/alumno/:alumnoId',
    verifyToken,
    adminODocente,
    bind(gruposCtrl.getDetalleAlumno)
  );

  return router;
};