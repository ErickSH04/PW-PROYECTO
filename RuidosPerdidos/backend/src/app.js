
const express = require('express');
const cors = require('cors');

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

module.exports = app;
