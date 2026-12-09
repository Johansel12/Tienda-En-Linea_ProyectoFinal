const express = require('express');
const router = express.Router();

// Controladores de productos
const {
  obtenerProductos,
  obtenerProducto,
  crearProducto,
  actualizarProducto,
  eliminarProducto
} = require('../controllers/ProductoController');

// Middlewares del equipo
const verificarToken = require('../middlewares/verificarToken');
const verificarRol = require('../middlewares/verificarRol');

// Rutas públicas
router.get('/', obtenerProductos);
router.get('/:id', obtenerProducto);

// Rutas exclusivas para administradores
router.post('/', verificarToken, verificarRol('admin'), crearProducto);
router.put('/:id', verificarToken, verificarRol('admin'), actualizarProducto);
router.delete('/:id', verificarToken, verificarRol('admin'), eliminarProducto);

module.exports = router;
