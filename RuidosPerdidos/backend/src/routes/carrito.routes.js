const router = require('express').Router();
const ctrl = require('../controllers/carrito.controller');
const { verificarToken } = require('../middlewares/auth.middleware');

// Todas las rutas del carrito piden haber iniciado sesión:
// el carrito es del usuario que viene en el token
router.use(verificarToken);

router.get('/', ctrl.obtenerCarrito);
router.post('/', ctrl.agregarDisco);
router.put('/:discoId', ctrl.actualizarCantidad);
router.delete('/:discoId', ctrl.quitarDisco);
router.delete('/', ctrl.vaciarCarrito);

module.exports = router;
