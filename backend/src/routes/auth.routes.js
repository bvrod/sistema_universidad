const router  = require('express').Router();
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const db      = require('../../db');
const { body, validationResult } = require('express-validator');
const { verifyToken } = require('../../middleware/auth');
 
// POST /api/auth/login - Permite login simple con email/password
// Para desarrollo: admin / 12345
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log('📧 Intento de login:', email);
    
    // Mock para desarrollo: admin / 12345
    if (email === "admin" && password === "12345") {
      const token = jwt.sign(
        { id: 1, email: 'admin@ensem.edu.mx', rol: 'admin' },
        process.env.JWT_SECRET || 'clave_super_secreta_cambiala_en_produccion',
        { expiresIn: '8h' }
      );
      console.log('✅ JWT generado para admin');
      return res.json({
        ok: true,
        token,
        user: { id: 1, nombre: 'Administrador', email: 'admin@ensem.edu.mx', rol: 'admin' },
      });
    }
    
    // Intenta usuario real en BD
    const [[user]] = await db.execute(
      `SELECT u.id, u.nombre, u.apellido_p, u.email, u.password_hash, u.activo,
              r.nombre AS rol
       FROM usuarios u
       JOIN roles r ON r.id = u.rol_id
       WHERE u.email = ?`,
      [email]
    );
 
    if (!user || !user.activo) {
      return res.status(401).json({ ok: false, message: 'Credenciales inválidas' });
    }
 
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(401).json({ ok: false, message: 'Credenciales inválidas' });
 
    const token = jwt.sign(
      { id: user.id, email: user.email, rol: user.rol },
      process.env.JWT_SECRET || 'clave_super_secreta_cambiala_en_produccion',
      { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
    );
 
    return res.json({
      ok: true,
      token,
      user: { id: user.id, nombre: user.nombre, apellido_p: user.apellido_p, rol: user.rol },
    });
  } catch (err) {
    console.error('❌ Error en login:', err);
    res.status(500).json({ ok: false, message: 'Error al iniciar sesión' });
  }
});
 
// POST /api/auth/register  (solo admin)
router.post('/register', verifyToken, [
  body('nombre').notEmpty().trim(),
  body('apellido_p').notEmpty().trim(),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }),
  body('rol').isIn(['admin', 'docente', 'alumno']),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ ok: false, errors: errors.array() });
 
  try {
    const { nombre, apellido_p, apellido_m, email, password, rol } = req.body;
 
    const [[existing]] = await db.execute('SELECT id FROM usuarios WHERE email = ?', [email]);
    if (existing) return res.status(409).json({ ok: false, message: 'El email ya está registrado' });
 
    const [[rolRow]] = await db.execute('SELECT id FROM roles WHERE nombre = ?', [rol]);
    if (!rolRow) return res.status(400).json({ ok: false, message: 'Rol inválido' });
 
    const hash = await bcrypt.hash(password, 12);
    const [result] = await db.execute(
      'INSERT INTO usuarios (nombre, apellido_p, apellido_m, email, password_hash, rol_id) VALUES (?,?,?,?,?,?)',
      [nombre, apellido_p, apellido_m || null, email, hash, rolRow.id]
    );
 
    res.status(201).json({ ok: true, id: result.insertId, message: 'Usuario creado' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, message: 'Error al registrar usuario' });
  }
});
 
// GET /api/auth/me
router.get('/me', verifyToken, async (req, res) => {
  try {
    const [[user]] = await db.execute(
      `SELECT u.id, u.nombre, u.apellido_p, u.email, r.nombre AS rol
       FROM usuarios u JOIN roles r ON r.id = u.rol_id WHERE u.id = ?`,
      [req.user.id]
    );
    res.json({ ok: true, user });
  } catch (err) {
    res.status(500).json({ ok: false, message: 'Error al obtener perfil' });
  }
});
 
module.exports = router;