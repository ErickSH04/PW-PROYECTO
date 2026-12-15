
const path = require('path');
const express = require('express');
const cors = require('cors');

const discoRoutes = require('./routes/disco.routes');
const detalleRoutes = require('./routes/detalle.routes');
const pedidoRoutes = require('./routes/pedido.routes');
const carritoRoutes = require('./routes/carrito.routes');
const historiaRoutes = require('./routes/historia.routes');
const authRoutes = require('./routes/auth.routes');

const { rutaNoEncontrada, manejarErrores } = require('./middlewares/error.middleware');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Ruta inicial
app.get('/', (req, res) => {
    res.status(200).json({
        mensaje: 'API REST de Ruidos Perdidos funcionando correctamente'
    });
});

// Rutas de la API
app.use('/api/discos', discoRoutes);
app.use('/api/detalle', detalleRoutes);
app.use('/api/pedidos', pedidoRoutes);
app.use('/api/carrito', carritoRoutes);
app.use('/api/historia', historiaRoutes);
app.use('/api/auth', authRoutes);

// Frontend: el mismo servidor entrega las páginas de la tienda.
// Abrir en el navegador: http://localhost:3000/pages/login.html
// Solo se publican estas 4 carpetas (nunca la carpeta backend, donde está el .env).
const carpetaFrontend = path.join(__dirname, '..', '..');
['pages', 'css', 'js', 'data'].forEach(carpeta => {
    app.use(`/${carpeta}`, express.static(path.join(carpetaFrontend, carpeta)));
});

// Siempre al final: rutas que no existen y manejo de errores
app.use(rutaNoEncontrada);
app.use(manejarErrores);

module.exports = app;
