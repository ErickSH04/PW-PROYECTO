
const mongoose = require('mongoose');

// Sigue el validador que tiene la colección "pedidos" en la BD:
// usuarioId, productos, total, estado y fechaPedido son obligatorios.
// Cada producto guarda una copia del nombre y del precio al momento de la compra.
const productoSchema = new mongoose.Schema(
    {
        discoId: { type: mongoose.Schema.Types.ObjectId, ref: 'Disco', required: true },
        nombre: { type: String, required: true },
        artista: { type: String, required: true },
        precio: { type: Number, required: true, min: 0 },
        cantidad: { type: Number, required: true, min: 1 },
        subtotal: { type: Number, required: true, min: 0 }
    },
    { _id: false }
);

const pedidoSchema = new mongoose.Schema(
    {
        numero: { type: String, required: true },
        usuarioId: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
        productos: {
            type: [productoSchema],
            validate: lista => lista.length > 0
        },
        subtotal: { type: Number, required: true, min: 0 },
        envio: { type: Number, required: true, min: 0 },
        total: { type: Number, required: true, min: 0 },
        estado: {
            type: String,
            enum: ['pendiente', 'completado', 'cancelado'],
            default: 'completado'
        },
        fechaPedido: { type: Date, default: Date.now }
    },
    {
        collection: 'pedidos',
        versionKey: false
    }
);

module.exports = mongoose.model('Pedido', pedidoSchema);
