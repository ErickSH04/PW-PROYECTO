const router = require('express').Router();
const ctrl = require('../controllers/historia.controller');

// Públicas: cualquiera puede recorrer el museo
router.get('/', ctrl.obtenerHistorias);
router.get('/:id', ctrl.obtenerHistoria);

module.exports = router;
