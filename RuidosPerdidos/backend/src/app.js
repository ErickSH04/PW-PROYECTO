
const express = require('express');
const cors = require('cors');
const discoRoutes = require('./routes/disco.routes');
const pedidoRoutes = require('./routes/pedido.routes');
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
app.use('/api/pedidos', pedidoRoutes);

// Errores (siempre al final)
app.use(rutaNoEncontrada);
app.use(manejarErrores);

module.exports = app;
