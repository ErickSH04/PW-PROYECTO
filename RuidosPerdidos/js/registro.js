
/* =========================================================
   RUIDOS PERDIDOS - registro.js
   ========================================================= */

const formulario = document.querySelector('#form-registro');
const mensaje = document.querySelector('#mensaje');

// Formato básico de correo electrónico
const FORMATO_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Mostrar mensajes en el formulario
function mostrarMensaje(texto, tipo) {
    mensaje.textContent = texto;
    mensaje.className = 'mensaje ' + tipo;
    mensaje.hidden = false;
}

// Validar los datos del formulario
function revisarFormulario(datos) {

    const obligatorios = [
        'nombre',
        'apellido1',
        'apellido2',
        'nombreUsuario',
        'correo',
        'contrasena',
        'confirmar'
    ];

    const faltante = obligatorios.find(
        campo => !datos[campo].trim()
    );

    if (faltante) {
        return 'Completa todos los campos para crear tu cuenta.';
    }

    if (datos.nombre.length < 2) {
        return 'El nombre debe tener al menos 2 caracteres.';
    }

    if (datos.apellido1.length < 2 || datos.apellido2.length < 2) {
        return 'Cada apellido debe tener al menos 2 caracteres.';
    }

    if (datos.nombreUsuario.length < 4) {
        return 'El nombre de usuario debe tener al menos 4 caracteres.';
    }

    if (!FORMATO_CORREO.test(datos.correo)) {
        return 'Escribe un correo electrónico válido.';
    }

    if (datos.contrasena.length < 8) {
        return 'La contraseña debe tener al menos 8 caracteres.';
    }

    if (datos.contrasena !== datos.confirmar) {
        return 'Las contraseñas no coinciden.';
    }

    return null;
}

// Enviar formulario
formulario.addEventListener('submit', async evento => {

    evento.preventDefault();

    // Obtener los datos ingresados
    const datos = {
        nombre: formulario.nombre.value.trim(),
        apellido1: formulario.apellido1.value.trim(),
        apellido2: formulario.apellido2.value.trim(),
        nombreUsuario: formulario.nombreUsuario.value.trim(),
        correo: formulario.correo.value.trim().toLowerCase(),
        contrasena: formulario.contrasena.value,
        confirmar: formulario.confirmar.value
    };

    // Validar formulario
    const problema = revisarFormulario(datos);

    if (problema) {
        mostrarMensaje(problema, 'error');
        return;
    }

    try {

        // Enviar los datos al backend
        const respuesta = await fetch(
            'http://localhost:3000/api/auth/registro',
            {
                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify({
                    nombre: datos.nombre,
                    apellido1: datos.apellido1,
                    apellido2: datos.apellido2,
                    nombreUsuario: datos.nombreUsuario,
                    correo: datos.correo,
                    pass: datos.contrasena
                })
            }
        );

        const resultado = await respuesta.json();

        // Comprobar respuesta del servidor
        if (!respuesta.ok) {
            mostrarMensaje(
                resultado.mensaje || 'No fue posible crear la cuenta.',
                'error'
            );
            return;
        }

        // Registro exitoso
        mostrarMensaje(
            '¡Cuenta creada correctamente! Ahora puedes iniciar sesión.',
            'info'
        );

        formulario.reset();

        // Ir al login
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1500);

    } catch (error) {

        console.error('Error al registrar usuario:', error);

        mostrarMensaje(
            'No se pudo conectar con el servidor. Intenta nuevamente.',
            'error'
        );
    }
});
