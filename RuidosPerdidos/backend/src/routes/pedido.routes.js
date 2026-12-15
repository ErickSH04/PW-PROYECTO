
const { Router } = require('express');
const { crearPedido } = require('../controllers/pedido.controller');

const router = Router();

// Compra simulada: resta el stock y guarda el pedido
router.post('/', crearPedido);

module.exports = router;
