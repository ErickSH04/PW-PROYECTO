
//erick (por si alguien más necesita este archivo identifiquemos quién hizo qué y no perderlo en el merge xd)

const Usuario = require('../models/usuario.js');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Registrar un nuevo usuario
const registrarUsuario = async (req, res) => {
    try {
        const nuevoUsuario = req.body;

        // Validar los datos necesarios para el registro
        if (
            !nuevoUsuario ||
            typeof nuevoUsuario.correo !== 'string' ||
            typeof nuevoUsuario.nombreUsuario !== 'string' ||
            typeof nuevoUsuario.pass !== 'string'
        ) {
            return res.status(400).json({
                mensaje: 'Proporciona los datos necesarios para registrarte.'
            });
        }

        // Normalizar correo y nombre de usuario
        const correoNormalizado = nuevoUsuario.correo.trim().toLowerCase();
        const nombreNormalizado = nuevoUsuario.nombreUsuario.trim();

        // Comprobar si el correo ya existe
        const correoExistente = await Usuario.findOne({
            correo: correoNormalizado
        });

        if (correoExistente) {
            return res.status(409).json({
                mensaje: 'El correo ya se encuentra registrado. Intenta con otro.'
            });
        }

        // Comprobar si el nombre de usuario ya existe
        const nombreExistente = await Usuario.findOne({
            nombreUsuario: nombreNormalizado
        });

        if (nombreExistente) {
            return res.status(409).json({
                mensaje: 'El nombre de usuario ya se encuentra registrado. Intenta con otro.'
            });
        }

        // Encriptar la contraseña
        const passHash = await bcrypt.hash(nuevoUsuario.pass, 10);

        // Construir los datos del usuario
        const datosUsuario = {
            nombre: nuevoUsuario.nombre,
            apellido1: nuevoUsuario.apellido1,
            apellido2: nuevoUsuario.apellido2,
            nombreUsuario: nombreNormalizado,
            correo: correoNormalizado,
            pass: passHash
        };

        // Guardar el usuario en MongoDB
        const usuarioCreado = await Usuario.create(datosUsuario);

        return res.status(201).json({
            mensaje: 'Usuario creado con éxito.',
            usuario: {
                id: usuarioCreado._id,
                nombreUsuario: usuarioCreado.nombreUsuario
            }
        });

    } catch (error) {
        console.error(error.message);

        // Error por índice único duplicado
        if (error.code === 11000) {
            return res.status(409).json({
                mensaje: 'El correo o nombre de usuario ya se encuentra registrado.'
            });
        }

        // Error de validación de Mongoose
        if (error.name === 'ValidationError' || error.name === 'CastError') {
            return res.status(400).json({
                mensaje: 'Los datos proporcionados son inválidos.'
            });
        }

        return res.status(500).json({
            mensaje: 'Error interno del servidor.'
        });
    }
};

// Iniciar sesión
const iniciarSesion = async (req, res) => {
    try {
        const identificador = req.body.identificador;
        const pass = req.body.pass;

        // Validar los datos recibidos
        if (
            typeof identificador !== 'string' ||
            typeof pass !== 'string' ||
            !identificador.trim() ||
            !pass
        ) {
            return res.status(400).json({
                mensaje: 'Proporciona el correo o nombre de usuario y la contraseña.'
            });
        }

        // Normalizar el identificador
        let identificadorNormalizado;

        if (identificador.includes('@')) {
            identificadorNormalizado = identificador.trim().toLowerCase();
        } else {
            identificadorNormalizado = identificador.trim();
        }

        // Buscar usuario por correo o nombre de usuario
        const usuario = await Usuario.findOne({
            $or: [
                { nombreUsuario: identificadorNormalizado },
                { correo: identificadorNormalizado }
            ]
        });

        if (!usuario) {
            return res.status(404).json({
                mensaje: 'No se encontró un usuario con ese correo o nombre de usuario.'
            });
        }

        // Comparar contraseña ingresada con el hash almacenado
        const passCorrecta = await bcrypt.compare(pass, usuario.pass);

        if (!passCorrecta) {
            return res.status(401).json({
                mensaje: 'Contraseña incorrecta.'
            });
        }

        // Generar token JWT
        const token = jwt.sign(
            {
                id: usuario._id,
                rol: usuario.rol
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN
            }
        );

        return res.status(200).json({
            mensaje: 'Inicio de sesión exitoso.',
            token: token,
            usuario: {
                id: usuario._id,
                nombreUsuario: usuario.nombreUsuario,
                correo: usuario.correo,
                rol: usuario.rol
            }
        });

    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            mensaje: 'Error interno del servidor.'
        });
    }
};

// Verificar si el token de sesión es válido
const verificarSesion = (req, res) => {
    return res.status(200).json({
        mensaje: 'Sesión válida.',
        usuario: req.usuario
    });
};

module.exports = {
    registrarUsuario,
    iniciarSesion,
    verificarSesion
};


