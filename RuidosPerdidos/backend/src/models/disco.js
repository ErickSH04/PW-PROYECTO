
const mongoose = require('mongoose');

// Mismos campos que la colección "discos" de la BD (ruidosPerdidos.discos)
const discoSchema = new mongoose.Schema(
    {
        nombre: { type: String, required: true, trim: true },
        artista: { type: String, required: true, trim: true },
        añoLanzamiento: { type: Number, required: true },
        genero: { type: String, required: true },
        precio: { type: Number, required: true, min: 0 },
        stock: { type: Number, required: true, min: 0 },
        descripcion: { type: String },
        historia: { type: String },
        portada: { type: String }
    },
    {
        collection: 'discos',
        versionKey: false
    }
);

module.exports = mongoose.model('Disco', discoSchema);
