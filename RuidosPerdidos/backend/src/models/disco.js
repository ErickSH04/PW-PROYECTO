
const mongoose = require('mongoose');

// Mismos campos que data/discos.json.
// Se conserva el "id" numérico porque el frontend (carrito, detalle) lo usa.
const discoSchema = new mongoose.Schema(
    {
        id: { type: Number, required: true, unique: true },
        titulo: { type: String, required: true, trim: true },
        artista: { type: String, required: true, trim: true },
        anio: { type: Number },
        genero: { type: String },
        formato: { type: String },
        estado: { type: String },
        precio: { type: Number, required: true, min: 0 },
        stock: { type: Number, required: true, min: 0, default: 0 },
        novedad: { type: Boolean, default: false },
        colores: [{ type: String }],
        descripcion: { type: String },
        portada: { type: String },
        sello: { type: String },
        historia: { type: mongoose.Schema.Types.Mixed }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

module.exports = mongoose.model('Disco', discoSchema);
