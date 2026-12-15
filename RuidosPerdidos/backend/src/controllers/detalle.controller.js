const Disco = require('../models/disco');

// GET /api/detalle/:id → los datos de un disco para su página de detalle
exports.obtenerDetalle = async (req, res, next) => {
    try {
        const disco = await Disco.findById(req.params.id);

        if (!disco) {
            return res.status(404).json({ mensaje: 'Disco no encontrado' });
        }
        res.status(200).json(disco);
    } catch (error) {
        next(error);
    }
};
