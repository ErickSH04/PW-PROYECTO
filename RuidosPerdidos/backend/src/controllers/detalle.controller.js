const Disco = require('../models/disco');

// GET /api/detalle/:id
// Regresa la información de un solo álbum para la página detalle.html
exports.obtenerDetalle = async (req, res, next) => {
    try {
        const disco = await Disco.findById(req.params.id);

        if (!disco) {
            return res.status(404).json({ mensaje: 'Disco no encontrado' });
        }
        res.status(200).json(disco);
    } catch (error) {
        next(error);   // si el id no tiene formato de Mongo, error.middleware responde 400
    }
};
