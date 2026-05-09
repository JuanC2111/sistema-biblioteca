// backend/src/middlewares/auth.middleware.js
const jwt = require('jsonwebtoken');
require('dotenv').config();

const verificarToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token      = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ ok: false, mensaje: 'Token requerido' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario   = decoded;
    next();
  } catch (e) {
    return res.status(403).json({ ok: false, mensaje: 'Token inválido o expirado' });
  }
};

const soloAdmin = (req, res, next) => {
  if (req.usuario.rol !== 'admin' && req.usuario.rol !== 'bibliotecario') {
    return res.status(403).json({ ok: false, mensaje: 'No tienes permisos para esta acción' });
  }
  next();
};

module.exports = { verificarToken, soloAdmin };