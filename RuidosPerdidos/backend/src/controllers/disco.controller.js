const Disco = require('../models/disco');

// Evita que caracteres como ( o * rompan la búsqueda con expresión regular
const escaparTexto = texto => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/discos
// Filtros opcionales: ?genero=Rock  ?buscar=oasis  (busca en nombre y artista)
exports.obtenerDiscos = async (req, res, next) => {
    try {
        const filtro = {};

        if (req.query.genero) {
            filtro.genero = new RegExp(escaparTexto(req.query.genero), 'i');
        }
        if (req.query.buscar) {
            const texto = new RegExp(escaparTexto(req.query.buscar), 'i');
            filtro.$or = [{ nombre: texto }, { artista: texto }];
        }

        const discos = await Disco.find(filtro).sort({ nombre: 1 });
        res.status(200).json(discos);
    } catch (error) {
        next(error);
    }
};

// GET /api/discos/:id
exports.obtenerDisco = async (req, res, next) => {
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

// POST /api/discos  (solo administrador)
exports.crearDisco = async (req, res, next) => {
    try {
        const disco = await Disco.create(req.body);
        res.status(201).json(disco);
    } catch (error) {
        next(error);   // si faltan datos o son inválidos, error.middleware responde 400
    }
};

// PUT /api/discos/:id  (solo administrador)
exports.actualizarDisco = async (req, res, next) => {
    try {
        delete req.body._id;   // el id de Mongo no se puede cambiar

        const disco = await Disco.findByIdAndUpdate(req.params.id, req.body, {
            returnDocument: 'after',   // regresa el disco ya modificado
            runValidators: true        // revisa precio >= 0, formato válido, etc.
        });

        if (!disco) {
            return res.status(404).json({ mensaje: 'Disco no encontrado' });
        }
        res.status(200).json(disco);
    } catch (error) {
        next(error);
    }
};

// DELETE /api/discos/:id  (solo administrador)
exports.eliminarDisco = async (req, res, next) => {
    try {
        const disco = await Disco.findByIdAndDelete(req.params.id);

        if (!disco) {
            return res.status(404).json({ mensaje: 'Disco no encontrado' });
        }
        res.status(200).json({ mensaje: 'Disco eliminado', disco });
    } catch (error) {
        next(error);
    }
};
