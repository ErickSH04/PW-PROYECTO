const mongoose = require('mongoose');

// Forma de un disco en la colección "discos" de MongoDB.
// Los nombres de los campos son los mismos que ya tienen los discos guardados en Atlas.
// Los obligatorios coinciden con la validación ($jsonSchema) que tiene la colección en Atlas:
// nombre, artista, añoLanzamiento, genero, precio y stock.
const discoSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: [true, 'El nombre del disco es obligatorio'],
        trim: true
    },
    artista: {
        type: String,
        required: [true, 'El artista es obligatorio'],
        trim: true
    },
    añoLanzamiento: {
        type: Number,
        required: [true, 'El año de lanzamiento es obligatorio'],
        min: [1900, 'El año de lanzamiento no puede ser menor a 1900'],
        max: [new Date().getFullYear(), 'El año de lanzamiento no puede ser en el futuro']
    },
    genero: {
        type: String,
        required: [true, 'El género es obligatorio'],
        trim: true
    },
    precio: {
        type: Number,
        required: [true, 'El precio es obligatorio'],
        min: [0, 'El precio no puede ser negativo']
    },
    stock: {
        type: Number,
        default: 0,
        min: [0, 'El stock no puede ser negativo']
    },
    descripcion: String,
    historia: String,
    portada: String,

    // Campos que usa el frontend y que los discos de Atlas todavía no tienen.
    // Mientras no se llenen, se responde con el valor por defecto.
    formato: {
        type: String,
        enum: { values: ['Vinilo', 'CD', 'Casete'], message: 'El formato debe ser Vinilo, CD o Casete' },
        default: 'Vinilo'
    },
    estado: {
        type: String,
        enum: { values: ['Nuevo', 'Usado'], message: 'El estado debe ser Nuevo o Usado' },
        default: 'Nuevo'
    },
    novedad: {
        type: Boolean,
        default: false
    }
}, {
    collection: 'discos',   // usa la colección que ya existe en Atlas
    versionKey: false       // no agrega el campo "__v" a los discos nuevos
});

module.exports = mongoose.model('Disco', discoSchema);
