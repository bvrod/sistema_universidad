const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  console.log('📨 Headers recibidos:', req.headers);
  console.log('🔐 Authorization header:', authHeader);
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    console.log('❌ Token faltante o formato incorrecto');
    return res.status(401).json({ ok: false, message: 'Token requerido' });
  }

  const token = authHeader.split(' ')[1];
  console.log('🔑 Token extraído:', token.substring(0, 20) + '...');
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'desarrollo');
    console.log('✅ Token válido. Usuario:', decoded);
    req.user = decoded;   // { id, email, rol }
    next();
  } catch (err) {
    console.log('❌ Error de validación:', err.message);
    return res.status(401).json({ ok: false, message: 'Token inválido o expirado' });
  }
};

module.exports = { verifyToken };