
const { Router } = require('express');
const { obtenerDiscos, obtenerDisco } = require('../controllers/disco.controller');

const router = Router();

router.get('/', obtenerDiscos);
router.get('/:id', obtenerDisco);

module.exports = router;
