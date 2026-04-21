const router          = require('express').Router();
const db              = require('../../db');
const { verifyToken } = require('../../middleware/auth');
const { allowRoles }  = require('../../middleware/roles');
 
// GET /api/carreras
router.get('/', verifyToken, async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM carreras WHERE activa = TRUE ORDER BY especialidad');
    res.json({ ok: true, data: rows });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});
 
// GET /api/carreras/:id
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const [[carrera]] = await db.execute('SELECT * FROM carreras WHERE id = ?', [req.params.id]);
    if (!carrera) return res.status(404).json({ ok: false, message: 'Carrera no encontrada' });
    res.json({ ok: true, data: carrera });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});
 
// POST /api/carreras  (solo admin)
router.post('/', verifyToken, allowRoles('admin'), async (req, res) => {
  try {
    const { nombre, especialidad, plan, total_semestres } = req.body;
    const [result] = await db.execute(
      'INSERT INTO carreras (nombre, especialidad, plan, total_semestres) VALUES (?,?,?,?)',
      [nombre, especialidad, plan || '2022', total_semestres || 8]
    );
    res.status(201).json({ ok: true, id: result.insertId });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});
 
module.exports = router;