/* =========================================================
   RUIDOS PERDIDOS - login.js
   ========================================================= */

const CLAVE_USUARIO = 'tornamesa_usuario';

// Algo + @ + algo + . + algo, sin espacios (la misma regla que usa la base de datos)
const FORMATO_CORREO = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

const formulario = document.querySelector('#form-login');
const mensaje = document.querySelector('#mensaje');
const enlaceOlvide = document.querySelector('#olvide');

function mostrarMensaje(texto, tipo) {
    mensaje.textContent = texto;
    mensaje.className = 'mensaje ' + tipo;   // 'error' o 'info'
    mensaje.hidden = false;
}

// "daniel.perez@gmail.com" -> "Daniel"
function nombreDesdeCorreo(correo) {
    const parte = correo.split('@')[0].split(/[._-]/)[0];
    return parte.charAt(0).toUpperCase() + parte.slice(1);
}

formulario.addEventListener('submit', evento => {
    evento.preventDefault();   // evita que la página se recargue

    const correo = formulario.correo.value.trim();
    const contrasena = formulario.contrasena.value;

    if (correo === '' || contrasena === '') {
        mostrarMensaje('Escribe tu correo y tu contraseña para entrar.', 'error');
        return;
    }

    if (!FORMATO_CORREO.test(correo)) {
        mostrarMensaje('Escribe un correo válido, por ejemplo tucorreo@ejemplo.com.', 'error');
        return;
    }

    // Si ya se había registrado con ese correo, usamos su nombre
    let guardado = null;
    try {
        guardado = JSON.parse(localStorage.getItem(CLAVE_USUARIO));
    } catch (error) { /* sin usuario guardado */ }

    const nombre = guardado && guardado.correo === correo
        ? guardado.nombre
        : nombreDesdeCorreo(correo);

    localStorage.setItem(CLAVE_USUARIO, JSON.stringify({ nombre, correo }));
    window.location.href = 'menu.html';
});

enlaceOlvide.addEventListener('click', evento => {
    evento.preventDefault();
    const correo = formulario.correo.value.trim();

    if (correo === '') {
        mostrarMensaje('Escribe tu correo arriba y te mandamos un enlace para recuperar tu contraseña.', 'info');
    } else {
        mostrarMensaje(`Te enviamos un enlace a ${correo} para recuperar tu contraseña.`, 'info');
    }
});
