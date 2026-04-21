const router          = require('express').Router();
const db              = require('../../db');
const { verifyToken } = require('../../middleware/auth');
const { allowRoles }  = require('../../middleware/roles');
 
// GET /api/kardex/:alumno_id  — admin o docente consultan kardex de un alumno
router.get('/:alumno_id', verifyToken, allowRoles('admin', 'docente'), async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT * FROM vw_kardex WHERE alumno_id = ? ORDER BY semestre, periodo',
      [req.params.alumno_id]
    );
    const [[resumen]] = await db.execute(
      'SELECT * FROM vw_promedios_alumno WHERE alumno_id = ?',
      [req.params.alumno_id]
    );
    res.json({ ok: true, kardex: rows, resumen });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});
 
// GET /api/kardex/me  — alumno consulta su propio kardex
router.get('/me', verifyToken, allowRoles('alumno'), async (req, res) => {
  try {
    const [[alumno]] = await db.execute(
      'SELECT id FROM alumnos WHERE usuario_id = ?', [req.user.id]
    );
    if (!alumno) return res.status(404).json({ ok: false, message: 'Alumno no encontrado' });
 
    const [rows] = await db.execute(
      'SELECT * FROM vw_kardex WHERE alumno_id = ? ORDER BY semestre, periodo',
      [alumno.id]
    );
    const [[resumen]] = await db.execute(
      'SELECT * FROM vw_promedios_alumno WHERE alumno_id = ?', [alumno.id]
    );
    res.json({ ok: true, kardex: rows, resumen });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});
 
module.exports = router;