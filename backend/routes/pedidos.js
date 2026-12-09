const express = require('express');
const router = express.Router();

const { crearPedido, misPedidos, listarPedidos, cambiarEstado } = require('../controllers/pedidoController');
const verificarToken = require('../middlewares/verificarToken');
const verificarRol = require('../middlewares/verificarRol');

// ----- Cliente (Integrante 3) -----
router.post('/', verificarToken, verificarRol('cliente'), crearPedido);
router.get('/mis-pedidos', verificarToken, verificarRol('cliente'), misPedidos);

router.get('/', verificarToken, verificarRol('admin'), listarPedidos);
router.put('/:id/estado', verificarToken, verificarRol('admin'), cambiarEstado);

module.exports = router;
