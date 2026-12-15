const formulario = document.querySelector('#form-disco');
const mensaje = document.querySelector('#mensaje');

const parametros = new URLSearchParams(window.location.search);//leer parametros de la url
const idDisco = parametros.get('id');//obtener id del disco

const modoEdicion = Boolean(idDisco);//determinar si estamos en modo edición

// QUE SOLO EL ADMIN PUEDE AGREGAR DISCOS!!! SABEEEE, yisus craist
const usuario = leerUsuario();
const tarjeta = document.querySelector('.tarjeta');

if (usuario && usuario.rol === 'Administrador') {
    tarjeta.hidden = false;
} else {
    alert('No tienes permisos para acceder a esta página.');
    window.location.href = 'menu.html';
}

function mostrarMensaje(texto, tipo) {
    mensaje.textContent = texto;
    mensaje.className = 'mensaje ' + tipo;
    mensaje.hidden = false;
}

async function cargarDisco() {
    try {
        const disco = await obtenerDisco(idDisco);

        if (!disco) {
            mostrarMensaje('No se encontró el disco solicitado.', 'error');
            return;
        }

        formulario.nombre.value = disco.nombre;
        formulario.artista.value = disco.artista;
        formulario.añoLanzamiento.value = disco.añoLanzamiento;
        formulario.genero.value = disco.genero;
        formulario.precio.value = disco.precio;
        formulario.stock.value = disco.stock;
        formulario.formato.value = disco.formato;
        formulario.estado.value = disco.estado;
        formulario.portada.value = disco.portada || '';
        formulario.descripcion.value = disco.descripcion || '';
        formulario.historia.value = disco.historia || '';
        formulario.novedad.checked = disco.novedad;

    } catch (error) {
        console.error('Error al cargar el disco:', error);
        mostrarMensaje('No se pudo cargar la información del disco.', 'error');
    }
}

if (modoEdicion) {
    cargarDisco();
}

if (modoEdicion) {
    document.querySelector('.lado-form h1').textContent = 'Editar disco';

    document.querySelector('.subtitulo').textContent =
        'Modifica los datos del disco seleccionado.';

    formulario.querySelector('button[type="submit"]').textContent =
        'Guardar cambios';
}

formulario.addEventListener('submit', async evento => {
    evento.preventDefault();
    const boton = formulario.querySelector('button[type="submit"]');

    boton.disabled = true;
    boton.textContent = 'Registrando...';
    const datosDisco = {
        nombre: formulario.nombre.value.trim(),
        artista: formulario.artista.value.trim(),
        añoLanzamiento: Number(formulario.añoLanzamiento.value),
        genero: formulario.genero.value.trim(),
        precio: Number(formulario.precio.value),
        stock: Number(formulario.stock.value),
        formato: formulario.formato.value,
        estado: formulario.estado.value,
        portada: formulario.portada.value.trim(),
        descripcion: formulario.descripcion.value.trim(),
        historia: formulario.historia.value.trim(),
        novedad: formulario.novedad.checked
    };

    console.log(datosDisco);
    console.log('Formulario enviado correctamente');

    const token = leerToken();

    console.log('Token disponible:', Boolean(token));
    if (!token) {
        mostrarMensaje('Debes iniciar sesión para registrar discos.', 'error');

        boton.disabled = false;
        boton.textContent = 'Registrar disco';

        return;
    }

    try {
        const respuesta = await fetch(
            modoEdicion
                ? `https://pw-proyecto.onrender.com/api/discos/${idDisco}`
                : 'https://pw-proyecto.onrender.com/api/discos',
            {
                method: modoEdicion ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(datosDisco)
            }
        );

        const resultado = await respuesta.json();



        if (!respuesta.ok) {
            mostrarMensaje(resultado.mensaje || 'Error al registrar el disco.', 'error');
            return;
        }

        mostrarMensaje(
            modoEdicion
                ? 'Disco actualizado correctamente.'
                : 'Disco registrado correctamente.',
            'info'
        );
        formulario.reset();
        console.log('Disco registrado:', resultado);

    } catch (error) {
        console.error('Error:', error);
        mostrarMensaje('No se pudo conectar con el servidor.', 'error');
    }

    finally {
        boton.disabled = false;
        boton.textContent = 'Registrar disco';
    }
});


