const mongoose = require('mongoose');

// Sigue el validador que tiene la colección "carritos" en Atlas:
// usuarioId, productos, estado y fechaCreacion son obligatorios.
// Cada producto solo guarda el disco y la cantidad; el nombre y el precio
// se leen del disco al consultar el carrito, así siempre están actualizados.
const productoSchema = new mongoose.Schema(
    {
        discoId: { type: mongoose.Schema.Types.ObjectId, ref: 'Disco', required: true },
        cantidad: {
            type: Number,
            required: true,
            min: [1, 'La cantidad mínima es 1'],
            validate: {
                validator: Number.isInteger,
                message: 'La cantidad debe ser un número entero'
            }
        }
    },
    { _id: false }
);

const carritoSchema = new mongoose.Schema(
    {
        usuarioId: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
        productos: { type: [productoSchema], default: [] },
        estado: {
            type: String,
            enum: ['activo', 'completado', 'cancelado'],
            default: 'activo'
        }
    },
    {
        collection: 'carritos',   // usa la colección que ya existe en Atlas
        versionKey: false,
        // Mongoose llena solas las fechas con los nombres que pide la BD
        timestamps: { createdAt: 'fechaCreacion', updatedAt: 'fechaActualizacion' }
    }
);

module.exports = mongoose.model('Carrito', carritoSchema);
