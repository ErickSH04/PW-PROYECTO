
// Rutas que no existen
const rutaNoEncontrada = (req, res) => {
    res.status(404).json({ mensaje: 'Ruta no encontrada' });
};

// Cualquier error que llegue aquí se responde en JSON
// eslint-disable-next-line no-unused-vars
const manejarErrores = (error, req, res, next) => {
    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({ mensaje: 'Los datos enviados no son un JSON válido' });
    }

    const status = error.status || 500;

    if (status === 500) {
        console.error(error);
    }

    res.status(status).json({
        mensaje: status === 500 ? 'Error interno del servidor' : error.message
    });
};

module.exports = {
    rutaNoEncontrada,
    manejarErrores
};
