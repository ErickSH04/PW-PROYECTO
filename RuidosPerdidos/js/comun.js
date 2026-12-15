/* =========================================================
   RUIDOS PERDIDOS - Funciones que comparten varias pantallas
   (menú, catálogo, detalle y carrito)
   ========================================================= */

const CLAVE_CARRITO = 'tornamesa_carrito';

// Sesión: la guarda login.js después de POST /api/auth/login
const CLAVE_USUARIO = 'ruidos_perdidos_usuario';   // { id, nombreUsuario, correo, rol }
const CLAVE_TOKEN = 'ruidos_perdidos_token';       // token JWT para las rutas protegidas

// Dirección de la API REST (backend con Express + MongoDB)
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
async function obtenerDisco(id) {
    const respuesta = await fetch(`${URL_API}/detalle/${encodeURIComponent(id)}`);

    if (respuesta.status === 404 || respuesta.status === 400) {
        return null;
    }
    if (!respuesta.ok) {
        throw new Error('Error ' + respuesta.status + ' al cargar el disco');
    }

    return await respuesta.json();
}

// Las piezas del museo (con su historia larga) siguen en el archivo local discos.json
async function obtenerPiezasMuseo() {
    const respuesta = await fetch('../data/discos.json');

    if (!respuesta.ok) {
        throw new Error('Error ' + respuesta.status + ' al cargar el museo');
    }

    return await respuesta.json();
}

/* ---------- Usuario ---------- */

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

    const nombre = usuario && (usuario.nombreUsuario || usuario.nombre);
    if (avatar && nombre) {
        avatar.textContent = nombre.charAt(0).toUpperCase();
    }

    // El círculo del usuario cierra la sesión (borra el usuario y su token)
    if (avatar) {
        avatar.addEventListener('click', () => {
            localStorage.removeItem(CLAVE_USUARIO);
            localStorage.removeItem(CLAVE_TOKEN);
        });
    }
}

/* ---------- Carrito ----------
   El carrito es un arreglo de objetos: [{ id: '6b1eff59...', cantidad: 2 }, ...]
   donde id es el _id del disco en MongoDB, y se guarda en el navegador (localStorage). */

function leerCarrito() {
    try {
        return JSON.parse(localStorage.getItem(CLAVE_CARRITO)) || [];
    } catch (error) {
        return [];
    }
}

function guardarCarrito(carrito) {
    localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
    actualizarContador();
}

function agregarAlCarrito(disco, cantidad = 1) {
    // Solo se venden los discos que vienen de MongoDB (tienen _id)
    if (!disco._id) {
        mostrarAviso('Este disco todavía no está a la venta en la tienda');
        return;
    }
    if (disco.stock <= 0) {
        mostrarAviso(`"${disco.nombre}" está agotado`);
        return;
    }

    const carrito = leerCarrito();
    const existente = carrito.find(item => item.id === disco._id);

    if (existente) {
        if (existente.cantidad >= disco.stock) {
            mostrarAviso(`Ya tienes todas las copias disponibles de "${disco.nombre}"`);
            return;
        }
        existente.cantidad = Math.min(existente.cantidad + cantidad, disco.stock);
    } else {
        carrito.push({ id: disco._id, cantidad: Math.min(cantidad, disco.stock) });
    }

    guardarCarrito(carrito);
    mostrarAviso(`"${disco.nombre}" se agregó al carrito`);
}

// Actualiza el numerito rojo del carrito en la barra superior
function actualizarContador() {
    const contador = document.querySelector('.contador');
    if (!contador) return;

    const total = leerCarrito().reduce((suma, item) => suma + item.cantidad, 0);
    contador.textContent = total;
    contador.hidden = total === 0;
}

/* ---------- Ayudantes para pintar ---------- */

function formatoPrecio(numero) {
    return '$' + numero.toLocaleString('es-MX');
}

// Si el disco no tiene imagen, la portada es un degradado con sus dos colores
// (los discos de MongoDB no traen colores, así que usan los colores de la tienda)
function estiloPortada(disco) {
    const [color1, color2] = disco.colores || ['#8c5830', '#3e2723'];
    return `background: linear-gradient(135deg, ${color1}, ${color2});`;
}

// Si el disco tiene "portada" (URL de una imagen) regresa la etiqueta <img>
function imagenPortada(disco) {
    return disco.portada
        ? `<img src="${disco.portada}" alt="Portada de ${disco.nombre || disco.titulo}">`
        : '';
}

// Clase extra para ocultar el vinilo dibujado cuando hay imagen
function claseImagen(disco) {
    return disco.portada ? ' con-imagen' : '';
}

// Crea la tarjeta de un disco (se usa en menú, catálogo y detalle)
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

// Mensaje que aparece abajo a la derecha unos segundos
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

// Mensaje cuando algo falla al cargar (por ejemplo, si el backend está apagado)
function mostrarError(contenedor, error) {
    console.error(error);
    contenedor.innerHTML = `
        <p class="mensaje-vacio">
            No se pudieron cargar los discos. Revisa que el backend esté encendido
            (<strong>F5</strong> en Visual Studio Code o <strong>npm run dev</strong> en la carpeta backend).
        </p>
    `;
}

/* ---------- Al cargar cualquier pantalla ---------- */
actualizarContador();
pintarUsuario();
