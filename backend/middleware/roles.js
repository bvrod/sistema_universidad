const allowRoles = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user?.rol)) {
    return res.status(403).json({ ok: false, message: 'Acceso denegado' });
  }
  next();
};
 
module.exports = { allowRoles };