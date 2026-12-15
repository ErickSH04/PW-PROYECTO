
const mongoose = require('mongoose');

// Cada artículo guarda una copia del título y del precio al momento de la compra,
// así el pedido no cambia aunque después cambie el disco.
const articuloSchema = new mongoose.Schema(
    {
        disco: { type: Number, required: true },   // id del disco
        titulo: { type: String, required: true },
        artista: { type: String },
        precio: { type: Number, required: true },
        cantidad: { type: Number, required: true, min: 1 },
        subtotal: { type: Number, required: true }
    },
    { _id: false }
);

const pedidoSchema = new mongoose.Schema(
    {
        numero: { type: String, required: true, unique: true },
        articulos: {
            type: [articuloSchema],
            validate: lista => lista.length > 0
        },
        piezas: { type: Number, required: true },
        subtotal: { type: Number, required: true },
        envio: { type: Number, required: true },
        total: { type: Number, required: true },
        estado: { type: String, default: 'confirmado' }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

module.exports = mongoose.model('Pedido', pedidoSchema);
