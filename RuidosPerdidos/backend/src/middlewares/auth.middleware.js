const jwt = require('jsonwebtoken');

// Revisa que la petición traiga un token válido en el encabezado:
//   Authorization: Bearer <token>
// Si es válido, guarda en req.usuario lo que trae el token: { id, rol }
exports.verificarToken = (req, res, next) => {
    const encabezado = req.headers.authorization || '';
    const [tipo, token] = encabezado.split(' ');

    if (tipo !== 'Bearer' || !token) {
        return res.status(401).json({ mensaje: 'Necesitas iniciar sesión' });
    }

    try {
        req.usuario = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch (error) {
        res.status(401).json({ mensaje: 'Tu sesión no es válida o ya expiró' });
    }
};

// Solo deja pasar a usuarios con rol "Administrador".
// Siempre se usa después de verificarToken.
exports.soloAdmin = (req, res, next) => {
    if (!req.usuario || req.usuario.rol !== 'Administrador') {
        return res.status(403).json({ mensaje: 'No tienes permiso para hacer esto' });
    }
    next();
};
