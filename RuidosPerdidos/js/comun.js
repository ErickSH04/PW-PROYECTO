
/* =========================================================
   RUIDOS PERDIDOS - Funciones que comparten varias pantallas
   (menú, catálogo, detalle y carrito)
   ========================================================= */

// Clave para recuperar los datos del usuario
const CLAVE_USUARIO = 'ruidos_perdidos_usuario';

// Dirección de la API REST
const URL_API = 'http://localhost:3000/api';

/* ---------- Datos ---------- */

// GET /api/discos → todos los discos de la tienda (MongoDB)
async function obtenerDiscos() {
    const respuesta = await fetch(`${URL_API}/discos`);

    if (!respuesta.ok) {
        throw new Error('Error ' + respuesta.status + ' al cargar los discos');
    }

    return await respuesta.json();
}


// GET /api/detalle/:id → un solo disco, o null si no existe (404) o el id no es válido (400)
// GET /api/detalle/:id -> un solo disco
async function obtenerDisco(id) {
    const respuesta = await fetch(
        `${URL_API}/detalle/${encodeURIComponent(id)}`
    );

    if (respuesta.status === 404 || respuesta.status === 400) {
        return null;
    }

    if (!respuesta.ok) {
        throw new Error('Error ' + respuesta.status + ' al cargar el disco');
    }

    return await respuesta.json();
}

// GET /api/historia → las piezas del museo (un álbum por pieza), en orden de salida
async function obtenerHistorias() {
    const respuesta = await fetch(`${URL_API}/historia`);

    if (!respuesta.ok) {
        throw new Error('Error ' + respuesta.status + ' al cargar el museo');
    }

    return await respuesta.json();
}

// GET /api/historia/:id → una pieza con sus ediciones y la pieza anterior/siguiente,
// o null si no existe (404) o el id no es válido (400)
async function obtenerHistoria(id) {
    const respuesta = await fetch(`${URL_API}/historia/${encodeURIComponent(id)}`);

    if (respuesta.status === 404 || respuesta.status === 400) {
        return null;
    }

    if (!respuesta.ok) {
        throw new Error('Error ' + respuesta.status + ' al cargar la pieza');
    }

    return await respuesta.json();
}

/* ---------- Usuario ---------- */

// Recupera los datos del usuario que inició sesión
function leerUsuario() {
    try {
        return JSON.parse(localStorage.getItem(CLAVE_USUARIO));
    } catch (error) {
        return null;
    }
}

// Pone la inicial del usuario en el círculo de la barra superior
function pintarUsuario() {
    const avatar = document.querySelector('.avatar');
    const usuario = leerUsuario();

    if (avatar && usuario && usuario.nombreUsuario) {
        avatar.textContent = usuario.nombreUsuario.charAt(0).toUpperCase();
    }

    // Cierra la sesión al hacer clic en el avatar
    if (avatar) {
        avatar.addEventListener('click', () => {
            localStorage.removeItem(CLAVE_USUARIO);
            localStorage.removeItem('ruidos_perdidos_token');

            window.location.href = 'login.html';
        });
    }
}

/* ---------- Carrito ----------
   El carrito se guarda en MongoDB (rutas /api/carrito del backend).
   En localStorage solo quedan el token y los datos básicos de la sesión. */

const CLAVE_TOKEN = 'ruidos_perdidos_token';

function leerToken() {
    return localStorage.getItem(CLAVE_TOKEN);
}

// Petición a /api/carrito con el token del login.
// Si no hay sesión o ya expiró, lanza un error con sinSesion = true.
async function peticionCarrito(metodo = 'GET', ruta = '', cuerpo) {
    const token = leerToken();

    if (!token) {
        const error = new Error('Inicia sesión para usar el carrito');
        error.sinSesion = true;
        throw error;
    }

    const opciones = {
        method: metodo,
        headers: { Authorization: 'Bearer ' + token }
    };

    if (cuerpo) {
        opciones.headers['Content-Type'] = 'application/json';
        opciones.body = JSON.stringify(cuerpo);
    }

    const respuesta = await fetch(URL_API + '/carrito' + ruta, opciones);
    const datos = await respuesta.json();

    if (respuesta.status === 401) {
        localStorage.removeItem(CLAVE_TOKEN);
        localStorage.removeItem(CLAVE_USUARIO);
        const error = new Error('Tu sesión expiró, vuelve a iniciar sesión');
        error.sinSesion = true;
        throw error;
    }

    if (!respuesta.ok) {
        throw new Error(datos.mensaje || 'No se pudo actualizar el carrito');
    }

    return datos;
}

// Avisa y manda al login cuando no hay sesión
function pedirInicioSesion(mensaje) {
    mostrarAviso(mensaje);
    setTimeout(() => {
        window.location.href = 'login.html';
    }, 1500);
}

// POST /api/carrito → agrega un disco (si ya estaba, suma la cantidad)
async function agregarAlCarrito(disco, cantidad = 1) {
    // Solo se venden los discos que vienen de MongoDB (tienen _id)
    if (!disco._id) {
        mostrarAviso('Este disco todavía no está a la venta en la tienda');
        return;
    }
    if (disco.stock <= 0) {
        mostrarAviso(`"${disco.nombre}" está agotado`);
        return;
    }

    try {
        const carrito = await peticionCarrito('POST', '', { discoId: disco._id, cantidad });
        actualizarContador(carrito.totalArticulos);
        mostrarAviso(`"${disco.nombre}" se agregó al carrito`);
    } catch (error) {
        if (error.sinSesion) {
            pedirInicioSesion(error.message);
        } else {
            mostrarAviso(error.message);
        }
    }
}

// Numerito rojo del carrito en la barra superior.
// Si no se le pasa el total, lo pregunta a la API.
async function actualizarContador(total) {
    const contador = document.querySelector('.contador');
    if (!contador) return;

    if (total === undefined) {
        if (!leerToken()) {
            total = 0;
        } else {
            try {
                total = (await peticionCarrito()).totalArticulos;
            } catch (error) {
                total = 0;
            }
        }
    }

    contador.textContent = total;
    contador.hidden = total === 0;
}

/* ---------- Ayudantes para pintar ---------- */

function formatoPrecio(numero) {
    return '$' + numero.toLocaleString('es-MX');
}

// Si el disco no tiene imagen, utiliza un degradado
function estiloPortada(disco) {
    const [color1, color2] = disco.colores || ['#8c5830', '#3e2723'];

    return `background: linear-gradient(135deg, ${color1}, ${color2});`;
}

// Si el disco tiene portada, regresa la etiqueta img
function imagenPortada(disco) {
    return disco.portada
        ? `<img src="${disco.portada}" alt="Portada de ${disco.nombre || disco.titulo}">`
        : '';
}

// Clase extra para ocultar el vinilo dibujado cuando hay imagen
function claseImagen(disco) {
    return disco.portada ? ' con-imagen' : '';
}

// Crea la tarjeta de un disco
function crearTarjetaDisco(disco) {
    const tarjeta = document.createElement('article');
    tarjeta.className = 'disco';

    tarjeta.innerHTML = `
        <a href="detalle.html?id=${disco._id}" class="portada${claseImagen(disco)}" style="${estiloPortada(disco)}" aria-label="Ver ${disco.nombre}">
            ${imagenPortada(disco)}
            <span class="etiqueta">${disco.formato}</span>
        </a>
        <div class="info">
            <h3><a href="detalle.html?id=${disco._id}">${disco.nombre}</a></h3>
            <p class="artista">${disco.artista}</p>
            <p class="estado">${disco.estado} · ${disco.añoLanzamiento}</p>
            <div class="pie-disco">
                <span class="precio">${formatoPrecio(disco.precio)}</span>
                <button type="button" class="agregar">Agregar</button>
            </div>
        </div>
    `;

    tarjeta.querySelector('.agregar').addEventListener('click', () => {
        agregarAlCarrito(disco);
    });

    return tarjeta;
}

// Mensaje que aparece abajo a la derecha
function mostrarAviso(texto) {
    let aviso = document.querySelector('.aviso');

    if (!aviso) {
        aviso = document.createElement('div');
        aviso.className = 'aviso';
        aviso.setAttribute('role', 'status');
        document.body.appendChild(aviso);
    }

    aviso.textContent = texto;
    aviso.classList.add('visible');

    clearTimeout(aviso.temporizador);

    aviso.temporizador = setTimeout(() => {
        aviso.classList.remove('visible');
    }, 2500);
}

// Mensaje cuando algo falla al cargar
function mostrarError(contenedor, error) {
    console.error(error);

    contenedor.innerHTML = `
        <p class="mensaje-vacio">
            No se pudieron cargar los discos. Revisa que el backend esté encendido
            (<strong>npm run dev</strong> en la carpeta backend).
        </p>
    `;
}

/* ---------- Al cargar cualquier pantalla ---------- */

pintarUsuario();
actualizarContador();
