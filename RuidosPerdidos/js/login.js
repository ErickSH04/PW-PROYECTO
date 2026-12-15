
/* =========================================================
   RUIDOS PERDIDOS - login.js
   ========================================================= */

// Claves para guardar la sesión en localStorage
const CLAVE_USUARIO = 'ruidos_perdidos_usuario';
const CLAVE_TOKEN = 'ruidos_perdidos_token';

// Elementos del formulario
const formulario = document.querySelector('#form-login');
const mensaje = document.querySelector('#mensaje');
const enlaceOlvide = document.querySelector('#olvide');

// Función para mostrar mensajes al usuario
function mostrarMensaje(texto, tipo) {
    mensaje.textContent = texto;
    mensaje.className = 'mensaje ' + tipo;
    mensaje.hidden = false;
}

// Inicio de sesión
formulario.addEventListener('submit', async evento => {
    evento.preventDefault();

    // Obtener los datos del formulario
    const identificador = formulario.identificador.value.trim();
    const contrasena = formulario.contrasena.value;

    const recordar = formulario.querySelector('[name="recordar"]').checked;

    // Validar que los campos no estén vacíos
    if (identificador === '' || contrasena === '') {
        mostrarMensaje(
            'Escribe tu correo o nombre de usuario y contraseña.',
            'error'
        );
        return;
    }

    try {
        // Enviar los datos al backend
        const respuesta = await fetch('http://localhost:3000/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                identificador: identificador,
                pass: contrasena
            })
        });

        // Obtener la respuesta del servidor
        const datos = await respuesta.json();

        // Comprobar si el inicio de sesión falló
        if (!respuesta.ok) {
            mostrarMensaje(
                datos.mensaje || 'No fue posible iniciar sesión.',
                'error'
            );
            return;
        }

        // Seleccionar dónde guardar la sesión
        const almacenamiento = recordar ? localStorage : sessionStorage;

        // Limpiar sesiones anteriores
        localStorage.removeItem(CLAVE_TOKEN);
        localStorage.removeItem(CLAVE_USUARIO);

        sessionStorage.removeItem(CLAVE_TOKEN);
        sessionStorage.removeItem(CLAVE_USUARIO);

        // Guardar el token y los datos del usuario
        almacenamiento.setItem(CLAVE_TOKEN, datos.token);

        almacenamiento.setItem(
            CLAVE_USUARIO,
            JSON.stringify(datos.usuario)
        );

        // Mostrar mensaje de éxito
        mostrarMensaje('Inicio de sesión exitoso.', 'info');

        // Redirigir al menú principal
        window.location.href = 'menu.html';

    } catch (error) {
        console.error('Error al iniciar sesión:', error);

        mostrarMensaje(
            'No se pudo conectar con el servidor. Intenta nuevamente.',
            'error'
        );
    }
});

// Enlace de recuperación de contraseña
enlaceOlvide.addEventListener('click', evento => {
    evento.preventDefault();

    const identificador = formulario.identificador.value.trim();

    if (identificador === '') {
        mostrarMensaje(
            'Escribe tu correo para solicitar la recuperación de contraseña.',
            'info'
        );
    } else {
        mostrarMensaje(
            'La recuperación de contraseña todavía no está disponible.',
            'info'
        );
    }
});
