const router          = require('express').Router();
const db              = require('../../db');
const { verifyToken } = require('../../middleware/auth');
const { allowRoles }  = require('../../middleware/roles');
 
// GET /api/grupos?carrera_id=1&periodo=2024-1&semestre=3
router.get('/', verifyToken, async (req, res) => {
  try {
    const { carrera_id, periodo, semestre } = req.query;
    let sql = `
      SELECT g.*, m.nombre AS materia, m.tipo AS tipo_materia,
             c.especialidad, CONCAT(u.nombre,' ',u.apellido_p) AS docente_nombre
      FROM grupos g
      JOIN materias m ON m.id = g.materia_id
      JOIN carreras c ON c.id = g.carrera_id
      JOIN docentes d ON d.id = g.docente_id
      JOIN usuarios u ON u.id = d.usuario_id
      WHERE g.activo = TRUE`;
    const params = [];
    if (carrera_id) { sql += ' AND g.carrera_id = ?'; params.push(carrera_id); }
    if (periodo)    { sql += ' AND g.periodo = ?';    params.push(periodo); }
    if (semestre)   { sql += ' AND g.semestre = ?';   params.push(semestre); }
    sql += ' ORDER BY g.semestre, g.clave_grupo';
 
    const [rows] = await db.execute(sql, params);
    res.json({ ok: true, data: rows });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});
 
// POST /api/grupos  (solo admin)
router.post('/', verifyToken, allowRoles('admin'), async (req, res) => {
  try {
    const { carrera_id, materia_id, docente_id, clave_grupo, semestre, periodo, cupo_maximo } = req.body;
    const [result] = await db.execute(
      `INSERT INTO grupos (carrera_id, materia_id, docente_id, clave_grupo, semestre, periodo, cupo_maximo)
       VALUES (?,?,?,?,?,?,?)`,
      [carrera_id, materia_id, docente_id, clave_grupo, semestre, periodo, cupo_maximo || 35]
    );
    res.status(201).json({ ok: true, id: result.insertId });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ ok: false, message: 'El grupo ya existe en ese periodo' });
    }
    res.status(500).json({ ok: false, message: err.message });
  }
});
 
module.exports = router;