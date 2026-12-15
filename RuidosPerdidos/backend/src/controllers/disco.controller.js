
const mongoose = require('mongoose');
const Disco = require('../models/disco');

// GET /api/discos
const obtenerDiscos = async (req, res) => {
    const discos = await Disco.find().lean();
    res.status(200).json(discos);
};

// GET /api/discos/:id
const obtenerDisco = async (req, res) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({ mensaje: 'El id del disco no es válido' });
    }

    const disco = await Disco.findById(id).lean();

    if (!disco) {
        return res.status(404).json({ mensaje: 'El disco no existe' });
    }

    res.status(200).json(disco);
};

module.exports = {
    obtenerDiscos,
    obtenerDisco
};
