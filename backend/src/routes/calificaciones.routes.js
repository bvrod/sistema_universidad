const router          = require('express').Router();
const db              = require('../../db');
const { verifyToken } = require('../../middleware/auth');
const { allowRoles }  = require('../../middleware/roles');
 
// GET /api/calificaciones?grupo_id=5&periodo=2024-1
router.get('/', verifyToken, allowRoles('admin', 'docente'), async (req, res) => {
  try {
    const { grupo_id, periodo } = req.query;
    const [rows] = await db.execute(
      `SELECT cal.*, i.alumno_id, a.matricula,
              CONCAT(u.nombre,' ',u.apellido_p,' ',IFNULL(u.apellido_m,'')) AS alumno_nombre,
              m.nombre AS materia
       FROM calificaciones cal
       JOIN inscripciones i ON i.id = cal.inscripcion_id
       JOIN alumnos a       ON a.id = i.alumno_id
       JOIN usuarios u      ON u.id = a.usuario_id
       JOIN grupos g        ON g.id = i.grupo_id
       JOIN materias m      ON m.id = g.materia_id
       WHERE g.id = ? AND i.periodo = ?
       ORDER BY u.apellido_p`,
      [grupo_id, periodo]
    );
    res.json({ ok: true, data: rows });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});
 
// PUT /api/calificaciones/:inscripcion_id  — docente registra calificaciones
router.put('/:inscripcion_id', verifyToken, allowRoles('admin', 'docente'), async (req, res) => {
  try {
    const { parcial1, parcial2, parcial3 } = req.body;
    const { inscripcion_id } = req.params;
 
    // Si es docente, verificar que el grupo le pertenece
    if (req.user.rol === 'docente') {
      const [[docente]] = await db.execute(
        'SELECT id FROM docentes WHERE usuario_id = ?', [req.user.id]
      );
      const [[check]] = await db.execute(
        `SELECT 1 FROM inscripciones i
         JOIN grupos g ON g.id = i.grupo_id
         WHERE i.id = ? AND g.docente_id = ?`,
        [inscripcion_id, docente.id]
      );
      if (!check) return res.status(403).json({ ok: false, message: 'No tienes permiso sobre esta inscripción' });
    }
 
    // Determinar estatus
    const campos = [parcial1, parcial2, parcial3].filter(v => v !== undefined && v !== null);
    const estatus = campos.length === 0 ? 'pendiente'
                  : campos.length < 3   ? 'parcial'
                  : 'completa';
 
    await db.execute(
      `UPDATE calificaciones
       SET parcial1 = COALESCE(?, parcial1),
           parcial2 = COALESCE(?, parcial2),
           parcial3 = COALESCE(?, parcial3),
           estatus_calificacion = ?
       WHERE inscripcion_id = ?`,
      [parcial1 ?? null, parcial2 ?? null, parcial3 ?? null, estatus, inscripcion_id]
    );
 
    // Actualizar estatus de inscripción
    const [[cal]] = await db.execute(
      'SELECT calificacion_final FROM calificaciones WHERE inscripcion_id = ?', [inscripcion_id]
    );
    if (cal?.calificacion_final !== null) {
      const nuevo_estatus = cal.calificacion_final >= 6 ? 'acreditada' : 'no_acreditada';
      await db.execute('UPDATE inscripciones SET estatus = ? WHERE id = ?', [nuevo_estatus, inscripcion_id]);
    }
 
    res.json({ ok: true, message: 'Calificaciones actualizadas' });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});
 
module.exports = router;
 
 
