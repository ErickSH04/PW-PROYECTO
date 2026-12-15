const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.CORREO_USUARIO,
        pass: process.env.CORREO_PASSWORD
    }
});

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

module.exports = { enviarCorreoBienvenida };