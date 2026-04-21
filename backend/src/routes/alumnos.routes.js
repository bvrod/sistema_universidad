const router          = require('express').Router();
const db              = require('../../db');
const { verifyToken } = require('../../middleware/auth');
const { allowRoles }  = require('../../middleware/roles');
 
// GET /api/alumnos
router.get('/', verifyToken, allowRoles('admin', 'docente'), async (req, res) => {
  try {
    const { carrera_id, semestre, estatus } = req.query;
    let sql = `
      SELECT a.*, c.especialidad, c.plan,
             u.nombre, u.apellido_p, u.apellido_m, u.email
      FROM alumnos a
      JOIN carreras c ON c.id = a.carrera_id
      JOIN usuarios u ON u.id = a.usuario_id
      WHERE 1=1`;
    const params = [];
    if (carrera_id) { sql += ' AND a.carrera_id = ?';     params.push(carrera_id); }
    if (semestre)   { sql += ' AND a.semestre_actual = ?'; params.push(semestre); }
    if (estatus)    { sql += ' AND a.estatus = ?';         params.push(estatus); }
    sql += ' ORDER BY u.apellido_p, u.apellido_m, u.nombre';
 
    const [rows] = await db.execute(sql, params);
    res.json({ ok: true, data: rows });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});
 
// GET /api/alumnos/me  — alumno consulta sus propios datos
router.get('/me', verifyToken, allowRoles('alumno'), async (req, res) => {
  try {
    const [[alumno]] = await db.execute(
      `SELECT a.*, c.especialidad, c.plan, u.nombre, u.apellido_p, u.email
       FROM alumnos a
       JOIN carreras c ON c.id = a.carrera_id
       JOIN usuarios u ON u.id = a.usuario_id
       WHERE a.usuario_id = ?`,
      [req.user.id]
    );
    if (!alumno) return res.status(404).json({ ok: false, message: 'Alumno no encontrado' });
    res.json({ ok: true, data: alumno });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});
 
// GET /api/alumnos/:id
router.get('/:id', verifyToken, allowRoles('admin', 'docente'), async (req, res) => {
  try {
    const [[alumno]] = await db.execute(
      `SELECT a.*, c.especialidad, c.plan, u.nombre, u.apellido_p, u.apellido_m, u.email
       FROM alumnos a
       JOIN carreras c ON c.id = a.carrera_id
       JOIN usuarios u ON u.id = a.usuario_id
       WHERE a.id = ?`,
      [req.params.id]
    );
    if (!alumno) return res.status(404).json({ ok: false, message: 'Alumno no encontrado' });
    res.json({ ok: true, data: alumno });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});
 
// POST /api/alumnos  (solo admin — crea usuario + alumno)
router.post('/', verifyToken, allowRoles('admin'), async (req, res) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const { nombre, apellido_p, apellido_m, email, password, carrera_id, matricula, fecha_ingreso } = req.body;
    const bcrypt = require('bcryptjs');
 
    const [[rolRow]] = await conn.execute('SELECT id FROM roles WHERE nombre = ?', ['alumno']);
    const hash = await bcrypt.hash(password, 12);
 
    const [uResult] = await conn.execute(
      'INSERT INTO usuarios (nombre, apellido_p, apellido_m, email, password_hash, rol_id) VALUES (?,?,?,?,?,?)',
      [nombre, apellido_p, apellido_m || null, email, hash, rolRow.id]
    );
 
    const [aResult] = await conn.execute(
      'INSERT INTO alumnos (usuario_id, carrera_id, matricula, fecha_ingreso) VALUES (?,?,?,?)',
      [uResult.insertId, carrera_id, matricula, fecha_ingreso || new Date().toISOString().split('T')[0]]
    );
 
    await conn.commit();
    res.status(201).json({ ok: true, usuario_id: uResult.insertId, alumno_id: aResult.insertId });
  } catch (err) {
    await conn.rollback();
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ ok: false, message: 'Email o matrícula ya registrados' });
    }
    res.status(500).json({ ok: false, message: err.message });
  } finally {
    conn.release();
  }
});
 
module.exports = router;
 