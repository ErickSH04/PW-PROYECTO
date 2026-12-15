const router = require('express').Router();
const ctrl = require('../controllers/disco.controller');
const { verificarToken, soloAdmin } = require('../middlewares/auth.middleware');

// Públicas: cualquiera puede ver los discos
router.get('/', ctrl.obtenerDiscos);
router.get('/:id', ctrl.obtenerDisco);

// Protegidas: hay que iniciar sesión y ser administrador
router.post('/', verificarToken, soloAdmin, ctrl.crearDisco);
router.put('/:id', verificarToken, soloAdmin, ctrl.actualizarDisco);
router.delete('/:id', verificarToken, soloAdmin, ctrl.eliminarDisco);

module.exports = router;
