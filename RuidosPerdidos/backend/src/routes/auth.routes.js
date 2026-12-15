const express = require('express');
const {
    registrarUsuario,
    iniciarSesion,
    verificarSesion
} = require('../controllers/auth.controller.js');

const { verificarToken } = require('../middlewares/auth.middleware.js');

const router = express.Router();

router.post('/registro', registrarUsuario);
router.post('/login', iniciarSesion);

// Verificar la sesión del usuario
router.get('/verificar', verificarToken, verificarSesion);

module.exports = router;