const express = require('express');
const router = express.Router();

const { registro, login, perfil } = require('../controllers/authController');
const verificarToken = require('../middlewares/verificarToken');

router.post('/registro', registro);            // Público
router.post('/login', login);                  // Público
router.get('/perfil', verificarToken, perfil); // Cualquier usuario con sesión

module.exports = router;
