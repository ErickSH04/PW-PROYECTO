const { Router } = require('express');
const { crearPedido } = require('../controllers/pedido.controller');
const { verificarToken } = require('../middlewares/auth.middleware');

const router = Router();

// Compra: pide haber iniciado sesión (el comprador sale del token),
// resta el stock y guarda el pedido
router.post('/', verificarToken, crearPedido);

module.exports = router;
