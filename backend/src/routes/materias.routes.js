const router          = require('express').Router();
const db              = require('../../db');
const { verifyToken } = require('../../middleware/auth');
const { allowRoles }  = require('../../middleware/roles');
 
// GET /api/materias?carrera_id=1&semestre=3
router.get('/', verifyToken, async (req, res) => {
  try {
    const { carrera_id, semestre } = req.query;
    let sql = 'SELECT * FROM materias WHERE activa = TRUE';
    const params = [];
    if (carrera_id) { sql += ' AND carrera_id = ?'; params.push(carrera_id); }
    if (semestre)   { sql += ' AND semestre = ?';   params.push(semestre); }
    sql += ' ORDER BY semestre, tipo, nombre';
 
    const [rows] = await db.execute(sql, params);
    res.json({ ok: true, data: rows });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});
 
// POST /api/materias  (solo admin)
router.post('/', verifyToken, allowRoles('admin'), async (req, res) => {
  try {
    const { carrera_id, semestre, nombre, horas, creditos, tipo } = req.body;
    const [result] = await db.execute(
      'INSERT INTO materias (carrera_id, semestre, nombre, horas, creditos, tipo) VALUES (?,?,?,?,?,?)',
      [carrera_id, semestre, nombre, horas, creditos, tipo]
    );
    res.status(201).json({ ok: true, id: result.insertId });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ ok: false, message: 'La materia ya existe en ese semestre' });
    }
    res.status(500).json({ ok: false, message: err.message });
  }
});
 
module.exports = router;
 