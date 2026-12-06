/* =========================================================
   LA TORNAMESA - registro.js
   ========================================================= */

const CLAVE_USUARIO = 'tornamesa_usuario';

const formulario = document.querySelector('#form-registro');
const mensaje = document.querySelector('#mensaje');

function mostrarMensaje(texto, tipo) {
    mensaje.textContent = texto;
    mensaje.className = 'mensaje ' + tipo;
    mensaje.hidden = false;
}

// Revisa el formulario y regresa el primer problema que encuentre (o null si todo está bien)
function revisarFormulario(datos) {
    const obligatorios = ['nombre', 'apellidos', 'correo', 'contrasena', 'confirmar'];
    const faltante = obligatorios.find(campo => datos[campo] === '');

    if (faltante) return 'Llena tu nombre, apellidos, correo y contraseña para crear tu cuenta.';
    if (!datos.correo.includes('@')) return 'Escribe un correo válido.';
    if (datos.contrasena.length < 8) return 'La contraseña debe tener al menos 8 caracteres.';
    if (datos.contrasena !== datos.confirmar) return 'Las contraseñas no coinciden.';
    if (!datos.terminos) return 'Necesitas aceptar los términos y condiciones.';

    return null;
}

formulario.addEventListener('submit', evento => {
    evento.preventDefault();

    // Objeto con lo que escribió el usuario
    const datos = {
        nombre: formulario.nombre.value.trim(),
        apellidos: formulario.apellidos.value.trim(),
        correo: formulario.correo.value.trim(),
        telefono: formulario.telefono.value.trim(),
        ciudad: formulario.ciudad.value.trim(),
        contrasena: formulario.contrasena.value,
        confirmar: formulario.confirmar.value,
        terminos: formulario.terminos.checked
    };

    const problema = revisarFormulario(datos);
    if (problema) {
        mostrarMensaje(problema, 'error');
        return;
    }

    // Guardamos solo lo necesario (nunca la contraseña) y entramos a la tienda
    localStorage.setItem(CLAVE_USUARIO, JSON.stringify({
        nombre: datos.nombre,
        correo: datos.correo
    }));

    mostrarMensaje(`¡Listo, ${datos.nombre}! Tu cuenta fue creada. Entrando a la tienda...`, 'info');
    setTimeout(() => {
        window.location.href = 'menu.html';
    }, 1200);
});
