/**
 * src/routes/alumno.routes.js
 * Rutas exclusivas para alumnos
 * Requieren: verifyToken + allowRoles('alumno')
 */

const router = require('express').Router();
const db = require('../../db');
const { verifyToken } = require('../../middleware/auth');
const { allowRoles } = require('../../middleware/roles');

// GET /api/alumno/mis-datos
// Obtiene los datos personales del alumno autenticado
router.get('/mis-datos', verifyToken, allowRoles('alumno'), async (req, res) => {
  try {
    const usuarioId = req.user.id;
    console.log(`👤 Alumno ${usuarioId} solicitando sus datos`);
    
    // Obtener alumno_id a partir de usuario_id
    const [[alumno]] = await db.execute(
      `SELECT 
        a.id, a.nombre, a.apellido_p, a.Email, a.matricula,
        a.semestre, a.estatus, c.especialidad
      FROM alumnos a
      JOIN carreras c ON c.id = a.carrera_id
      WHERE a.usuario_id = ?`,
      [usuarioId]
    );
    
    if (!alumno) {
      return res.status(404).json({ 
        ok: false, 
        message: 'No hay perfil de alumno vinculado a esta cuenta' 
      });
    }

    console.log(`✅ Datos de alumno ${alumno.nombre} obtenidos`);
    res.json({ ok: true, data: alumno });
  } catch (err) {
    console.error('❌ Error en GET /mis-datos:', err.message);
    res.status(500).json({ ok: false, message: err.message });
  }
});

// GET /api/alumno/mis-materias
// Obtiene las materias inscritas del alumno autenticado
router.get('/mis-materias', verifyToken, allowRoles('alumno'), async (req, res) => {
  try {
    const usuarioId = req.user.id;

    // Obtener alumno_id
    const [[alumno]] = await db.execute(
      'SELECT id, semestre FROM alumnos WHERE usuario_id = ?',
      [usuarioId]
    );

    if (!alumno) {
      return res.status(404).json({ ok: false, message: 'Perfil de alumno no encontrado' });
    }

    // Obtener materias inscritas
    const [materias] = await db.execute(
      `SELECT 
        m.id, m.nombre, m.horas, m.creditos, m.tipo,
        g.clave as grupo_clave, d.nombre as docente_nombre
      FROM inscripciones i
      JOIN materias m ON m.id = i.materia_id
      JOIN grupos g ON g.id = i.grupo_id
      JOIN docentes d ON d.id = g.docente_id
      WHERE i.alumno_id = ? AND i.activo = TRUE
      ORDER BY m.nombre ASC`,
      [alumno.id]
    );

    console.log(`✅ ${materias.length} materias encontradas para alumno ${usuarioId}`);
    res.json({ 
      ok: true, 
      data: {
        alumno: { id: alumno.id, semestre: alumno.semestre },
        materias: materias
      }
    });
  } catch (err) {
    console.error('❌ Error en GET /mis-materias:', err.message);
    res.status(500).json({ ok: false, message: err.message });
  }
});

// GET /api/alumno/kardex
// Obtiene el kardex (historial académico) del alumno
router.get('/kardex', verifyToken, allowRoles('alumno'), async (req, res) => {
  try {
    const usuarioId = req.user.id;

    // Obtener alumno_id
    const [[alumno]] = await db.execute(
      'SELECT id FROM alumnos WHERE usuario_id = ?',
      [usuarioId]
    );

    if (!alumno) {
      return res.status(404).json({ ok: false, message: 'Perfil de alumno no encontrado' });
    }

    // Obtener calificaciones (kardex)
    const [kardex] = await db.execute(
      `SELECT 
        c.id, c.semestre, m.nombre as materia, m.creditos,
        c.parcial1, c.parcial2, c.parcial3, c.calificacion_final,
        c.resultado, c.fecha_fecha
      FROM calificaciones c
      JOIN materias m ON m.id = c.materia_id
      WHERE c.alumno_id = ?
      ORDER BY c.semestre DESC, m.nombre ASC`,
      [alumno.id]
    );

    const promedio = kardex.length > 0
      ? (kardex.reduce((sum, k) => sum + (k.calificacion_final || 0), 0) / kardex.length).toFixed(2)
      : 0;

    res.json({ 
      ok: true, 
      data: {
        kardex: kardex,
        promedio: promedio,
        creditosObtenidos: kardex
          .filter(k => k.resultado === 'ACREDITADA')
          .reduce((sum, k) => sum + k.creditos, 0)
      }
    });
  } catch (err) {
    console.error('❌ Error en GET /kardex:', err.message);
    res.status(500).json({ ok: false, message: err.message });
  }
});

// GET /api/alumno/dashboard-alumno
// Estadísticas personales del alumno
router.get('/dashboard-alumno', verifyToken, allowRoles('alumno'), async (req, res) => {
  try {
    const usuarioId = req.user.id;

    const [[alumno]] = await db.execute(
      'SELECT id, nombre, semestre FROM alumnos WHERE usuario_id = ?',
      [usuarioId]
    );

    if (!alumno) {
      return res.status(404).json({ ok: false, message: 'Perfil de alumno no encontrado' });
    }

    // Materias actuales
    const [[matActuales]] = await db.execute(
      `SELECT COUNT(*) as total FROM inscripciones 
       WHERE alumno_id = ? AND activo = TRUE`,
      [alumno.id]
    );

    // Créditos obtenidos
    const [[creditos]] = await db.execute(
      `SELECT COALESCE(SUM(m.creditos), 0) as total
       FROM calificaciones c
       JOIN materias m ON m.id = c.materia_id
       WHERE c.alumno_id = ? AND c.resultado = 'ACREDITADA'`,
      [alumno.id]
    );

    res.json({
      ok: true,
      data: {
        nombre: alumno.nombre,
        semestre: alumno.semestre,
        materiasActuales: matActuales.total,
        creditosObtenidos: creditos.total,
        mensajePersonalizado: `Hola ${alumno.nombre}, estás en el semestre ${alumno.semestre}`
      }
    });
  } catch (err) {
    console.error('❌ Error en GET /dashboard-alumno:', err.message);
    res.status(500).json({ ok: false, message: err.message });
  }
});

module.exports = router;
