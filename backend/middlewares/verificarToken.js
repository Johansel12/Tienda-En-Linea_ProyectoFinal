const jwt = require('jsonwebtoken');

// Revisa que la petición traiga un token válido.
// Header esperado:  Authorization: Bearer <token>
// Si no hay token o no es válido → 401
const verificarToken = (req, res, next) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ mensaje: 'Acceso denegado: debes iniciar sesión' });
  }

  const token = header.split(' ')[1];

  try {
    const datos = jwt.verify(token, process.env.JWT_SECRET);
    // Queda disponible para los controladores: req.usuario.id, req.usuario.rol, req.usuario.nombre
    req.usuario = { id: datos.id, nombre: datos.nombre, rol: datos.rol };
    next();
  } catch (error) {
    return res.status(401).json({ mensaje: 'Token inválido o expirado, inicia sesión de nuevo' });
  }
};

module.exports = verificarToken;
