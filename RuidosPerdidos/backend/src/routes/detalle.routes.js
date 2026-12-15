const router = require('express').Router();
const ctrl = require('../controllers/detalle.controller');

// Pública: cualquiera puede ver el detalle de un disco
router.get('/:id', ctrl.obtenerDetalle);

module.exports = router;
