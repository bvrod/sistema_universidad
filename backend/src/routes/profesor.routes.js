/**
 * src/routes/profesor.routes.js
 * Rutas exclusivas para profesores/docentes
 * Requieren: verifyToken + allowRoles('docente')
 */

const router = require('express').Router();
const db = require('../../db');
const { verifyToken } = require('../../middleware/auth');
const { allowRoles } = require('../../middleware/roles');

// GET /api/profesor/mis-grupos
// Obtiene todos los grupos que enseña el docente autenticado
router.get('/mis-grupos', verifyToken, allowRoles('docente'), async (req, res) => {
  try {
    const usuarioId = req.user.id;
    console.log(`👨‍🏫 Docente ${usuarioId} solicitando sus grupos`);
    
    // Obtener docente_id a partir de usuario_id
    const [[docente]] = await db.execute(
      'SELECT id FROM docentes WHERE usuario_id = ?',
      [usuarioId]
    );
    
    if (!docente) {
      return res.status(404).json({ 
        ok: false, 
        message: 'No hay perfil de docente vinculado a esta cuenta' 
      });
    }

    // Obtener grupos del docente
    const [grupos] = await db.execute(
      `SELECT 
        g.id, g.clave, g.semestre, g.periodo,
        c.especialidad, m.nombre AS materia_nombre,
        COUNT(DISTINCT gi.alumno_id) AS estudiantes
      FROM grupos g
      JOIN carreras c ON c.id = g.carrera_id
      JOIN materias m ON m.id = g.materia_id
      LEFT JOIN grupo_inscritos gi ON gi.grupo_id = g.id
      WHERE g.docente_id = ? AND g.activo = TRUE
      GROUP BY g.id
      ORDER BY g.periodo DESC, g.semestre`,
      [docente.id]
    );

    console.log(`✅ ${grupos.length} grupos encontrados para docente ${usuarioId}`);
    res.json({ ok: true, data: grupos });
  } catch (err) {
    console.error('❌ Error en GET /mis-grupos:', err.message);
    res.status(500).json({ ok: false, message: err.message });
  }
});

// GET /api/profesor/mis-grupos/:grupoId/alumnos
// Lista de alumnos en un grupo específico del docente
router.get('/mis-grupos/:grupoId/alumnos', verifyToken, allowRoles('docente'), async (req, res) => {
  try {
    const { grupoId } = req.params;
    const usuarioId = req.user.id;
    
    // Verificar que el grupo pertenece al docente autenticado
    const [[docente]] = await db.execute(
      'SELECT id FROM docentes WHERE usuario_id = ?',
      [usuarioId]
    );

    if (!docente) {
      return res.status(403).json({ ok: false, message: 'Acceso denegado' });
    }

    const [[grupo]] = await db.execute(
      'SELECT id FROM grupos WHERE id = ? AND docente_id = ?',
      [grupoId, docente.id]
    );

    if (!grupo) {
      return res.status(404).json({ ok: false, message: 'Grupo no encontrado o no pertenece a ti' });
    }

    // Obtener alumnos del grupo
    const [alumnos] = await db.execute(
      `SELECT 
        a.id, a.nombre, a.apellido_p, a.email, a.matricula,
        c.especialidad, a.semestre
      FROM alumnos a
      JOIN grupo_inscritos gi ON gi.alumno_id = a.id
      JOIN carreras c ON c.id = a.carrera_id
      WHERE gi.grupo_id = ?
      ORDER BY a.apellido_p ASC`,
      [grupoId]
    );

    res.json({ ok: true, data: alumnos });
  } catch (err) {
    console.error('❌ Error en GET /mis-grupos/:grupoId/alumnos:', err.message);
    res.status(500).json({ ok: false, message: err.message });
  }
});

// GET /api/profesor/dashboard-docente
// Estadísticas personales del docente
router.get('/dashboard-docente', verifyToken, allowRoles('docente'), async (req, res) => {
  try {
    const usuarioId = req.user.id;

    const [[docente]] = await db.execute(
      'SELECT id FROM docentes WHERE usuario_id = ?',
      [usuarioId]
    );

    if (!docente) {
      return res.status(404).json({ ok: false, message: 'Perfil de docente no encontrado' });
    }

    // Estadísticas
    const [[statsGrupos]] = await db.execute(
      'SELECT COUNT(*) as total FROM grupos WHERE docente_id = ? AND activo = TRUE',
      [docente.id]
    );

    const [[statsAlumnos]] = await db.execute(
      `SELECT COUNT(DISTINCT gi.alumno_id) as total
       FROM grupo_inscritos gi
       JOIN grupos g ON g.id = gi.grupo_id
       WHERE g.docente_id = ?`,
      [docente.id]
    );

    res.json({
      ok: true,
      data: {
        gruposActivos: statsGrupos.total,
        alumnosInscritos: statsAlumnos.total,
        mensajePersonalizado: `Tienes ${statsGrupos.total} grupos asignados con ${statsAlumnos.total} alumnos`
      }
    });
  } catch (err) {
    console.error('❌ Error en GET /dashboard-docente:', err.message);
    res.status(500).json({ ok: false, message: err.message });
  }
});

module.exports = router;
