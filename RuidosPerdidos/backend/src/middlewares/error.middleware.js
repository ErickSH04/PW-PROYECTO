// Ruta que no existe: responde 404 en JSON
const rutaNoEncontrada = (req, res) => {
    res.status(404).json({ mensaje: `No existe la ruta ${req.method} ${req.originalUrl}` });
};

// Un solo lugar que responde todos los errores.
// Express lo reconoce como manejador de errores porque recibe 4 parámetros.
const manejarErrores = (error, req, res, next) => {
    // Datos que no cumplen el modelo (falta el nombre, precio negativo, formato inválido...)
    if (error.name === 'ValidationError') {
        const detalles = Object.values(error.errors).map(e => e.message);
        return res.status(400).json({ mensaje: 'Datos inválidos', detalles });
    }

    // Un id con formato incorrecto (por ejemplo /api/discos/123)
    // o un valor del tipo equivocado (por ejemplo precio: "barato")
    if (error.name === 'CastError') {
        return res.status(400).json({ mensaje: `El valor de "${error.path}" no es válido` });
    }

    // El cuerpo de la petición no es un JSON bien escrito
    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({ mensaje: 'El JSON enviado está mal formado' });
    }

    // El modelo lo dejó pasar, pero lo rechazó la validación que tiene la colección en Atlas
    if (error.code === 121) {
        return res.status(400).json({ mensaje: 'Los datos no cumplen las reglas de la base de datos' });
    }

    // Errores que lanzan los controladores con su propio código (400, 401, 404, 409...)
    if (error.status && error.status < 500) {
        return res.status(error.status).json({ mensaje: error.message });
    }

    console.error(error);
    res.status(500).json({ mensaje: 'Error interno del servidor' });
};

module.exports = { rutaNoEncontrada, manejarErrores };
