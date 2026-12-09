const express = require('express');
const router = express.Router();

const { crearPedido, misPedidos } = require('../controllers/pedidoController');
const verificarToken = require('../middlewares/verificarToken');
const verificarRol = require('../middlewares/verificarRol');

// ----- Cliente (Integrante 3) -----
router.post('/', verificarToken, verificarRol('cliente'), crearPedido);
router.get('/mis-pedidos', verificarToken, verificarRol('cliente'), misPedidos);

// ----- Admin (Integrante 4) -----
// Aquí agrega:  router.get('/', verificarToken, verificarRol('admin'), listarPedidos);
//               router.put('/:id/estado', verificarToken, verificarRol('admin'), cambiarEstado);
// (importa sus funciones desde controllers/pedidoController.js o desde su propio archivo)

module.exports = router;
