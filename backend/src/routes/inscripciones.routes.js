const router          = require('express').Router();
const db              = require('../../db');
const { verifyToken } = require('../../middleware/auth');
const { allowRoles }  = require('../../middleware/roles');
 
// GET /api/inscripciones?alumno_id=5&periodo=2024-1
router.get('/', verifyToken, allowRoles('admin', 'docente'), async (req, res) => {
  try {
    const { alumno_id, periodo, grupo_id } = req.query;
    let sql = `
      SELECT i.*,
             CONCAT(u.nombre,' ',u.apellido_p) AS alumno_nombre,
             a.matricula,
             m.nombre AS materia, m.tipo AS tipo_materia,
             g.clave_grupo
      FROM inscripciones i
      JOIN alumnos a  ON a.id = i.alumno_id
      JOIN usuarios u ON u.id = a.usuario_id
      JOIN grupos g   ON g.id = i.grupo_id
      JOIN materias m ON m.id = g.materia_id
      WHERE 1=1`;
    const params = [];
    if (alumno_id) { sql += ' AND i.alumno_id = ?'; params.push(alumno_id); }
    if (periodo)   { sql += ' AND i.periodo = ?';   params.push(periodo); }
    if (grupo_id)  { sql += ' AND i.grupo_id = ?';  params.push(grupo_id); }
 
    const [rows] = await db.execute(sql, params);
    res.json({ ok: true, data: rows });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});
 
// POST /api/inscripciones/semestre  — inscripción masiva por semestre
router.post('/semestre', verifyToken, allowRoles('admin'), async (req, res) => {
  try {
    const { alumno_id, periodo } = req.body;
    await db.execute('CALL sp_inscribir_semestre(?, ?)', [alumno_id, periodo]);
    res.json({ ok: true, message: 'Alumno inscrito en todas las materias del semestre' });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});
 
// POST /api/inscripciones  — inscripción individual
router.post('/', verifyToken, allowRoles('admin'), async (req, res) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const { alumno_id, grupo_id, periodo } = req.body;
 
    // Validar que el alumno no esté ya inscrito en esa materia en el periodo
    const [[grupo]] = await conn.execute('SELECT materia_id, carrera_id, cupo_maximo FROM grupos WHERE id = ?', [grupo_id]);
    if (!grupo) return res.status(404).json({ ok: false, message: 'Grupo no encontrado' });
 
    const [[existente]] = await conn.execute(
      `SELECT i.id FROM inscripciones i
       JOIN grupos g ON g.id = i.grupo_id
       WHERE i.alumno_id = ? AND g.materia_id = ? AND i.periodo = ? AND i.estatus != 'baja'`,
      [alumno_id, grupo.materia_id, periodo]
    );
    if (existente) {
      await conn.rollback();
      return res.status(409).json({ ok: false, message: 'El alumno ya está inscrito en esa materia' });
    }
 
    // Verificar cupo
    const [[{ inscritos }]] = await conn.execute(
      `SELECT COUNT(*) AS inscritos FROM inscripciones WHERE grupo_id = ? AND periodo = ? AND estatus != 'baja'`,
      [grupo_id, periodo]
    );
    if (inscritos >= grupo.cupo_maximo) {
      await conn.rollback();
      return res.status(409).json({ ok: false, message: 'El grupo ha alcanzado el cupo máximo' });
    }
 
    const [iResult] = await conn.execute(
      'INSERT INTO inscripciones (alumno_id, grupo_id, periodo) VALUES (?,?,?)',
      [alumno_id, grupo_id, periodo]
    );
 
    // Crear registro de calificaciones vacío
    await conn.execute('INSERT INTO calificaciones (inscripcion_id) VALUES (?)', [iResult.insertId]);
 
    await conn.commit();
    res.status(201).json({ ok: true, inscripcion_id: iResult.insertId });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ ok: false, message: err.message });
  } finally {
    conn.release();
  }
});
 
module.exports = router;