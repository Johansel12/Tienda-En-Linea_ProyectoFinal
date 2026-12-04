// Permite el paso solo a los roles indicados.
// Se usa SIEMPRE después de verificarToken. Ejemplos:
//   router.post('/', verificarToken, verificarRol('admin'), crearProducto);
//   router.post('/', verificarToken, verificarRol('cliente'), crearPedido);
// Si el rol no corresponde → 403
const verificarRol = (...rolesPermitidos) => {
  return (req, res, next) => {
    if (!req.usuario) {
      return res.status(401).json({ mensaje: 'Acceso denegado: debes iniciar sesión' });
    }
    if (!rolesPermitidos.includes(req.usuario.rol)) {
      return res.status(403).json({ mensaje: 'No tienes permiso para realizar esta acción' });
    }
    next();
  };
};

module.exports = verificarRol;
