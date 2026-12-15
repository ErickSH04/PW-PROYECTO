const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.CORREO_USUARIO,
        pass: process.env.CORREO_PASSWORD
    }
});

async function verificarCorreo() {
    try {
        await transporter.verify();
        console.log('Conexión SMTP establecida correctamente.');
    } catch (error) {
        console.error('Error de conexión SMTP:', error);
    }
}


async function enviarCorreoBienvenida(usuario) {
    await transporter.sendMail({
        from: `"Ruidos Perdidos" <${process.env.CORREO_USUARIO}>`,
        to: usuario.correo,
        subject: '¡Bienvenido a Ruidos Perdidos!',
        text: `
Hola, ${usuario.nombre}:

¡Gracias por registrarte en Ruidos Perdidos!

Tu cuenta ha sido creada correctamente. Ahora puedes explorar nuestro catálogo y descubrir nuevos discos.

¡Esperamos que disfrutes tu experiencia!

El equipo de Ruidos Perdidos.
        `
    });
}

let correoEnviado = true;

try {
    await enviarCorreoBienvenida(usuarioCreado);
} catch (error) {
    correoEnviado = false;

    console.error('Error al enviar correo:', {
        message: error.message,
        code: error.code,
        response: error.response
    });
}

return res.status(201).json({
    mensaje: correoEnviado
        ? 'Usuario creado y correo enviado correctamente.'
        : 'Usuario creado, pero no fue posible enviar el correo.',
    correoEnviado,
    usuario: {
        id: usuarioCreado._id,
        nombreUsuario: usuarioCreado.nombreUsuario
    }
});

module.exports = {
    enviarCorreoBienvenida,
    verificarCorreo
};