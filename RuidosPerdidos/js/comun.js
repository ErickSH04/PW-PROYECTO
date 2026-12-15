/* =========================================================
   LA TORNAMESA - Funciones que comparten varias pantallas
   (menú, catálogo, detalle y carrito)
   ========================================================= */

const CLAVE_CARRITO = 'tornamesa_carrito';
const CLAVE_USUARIO = 'tornamesa_usuario';

/* ---------- Datos ---------- */

// Dirección del backend (carpeta backend/, se arranca con "npm run dev")
const URL_API = 'http://localhost:3000/api';

// Colores para la portada de respaldo (por si un disco no tiene imagen)
const COLORES_PORTADA = [
    ['#8c5830', '#3e2723'], ['#a0522d', '#d2b48c'], ['#5d4037', '#bcaaa4'],
    ['#6d4c41', '#ffb74d'], ['#4e342e', '#a1887f'], ['#795548', '#ffe0b2']
];

// La BD usa otros nombres de campos que las páginas.
// Aquí se traducen en un solo lugar: nombre -> titulo, _id -> id, etc.
function adaptarDisco(disco, posicion) {
    const historiaTexto = typeof disco.historia === 'string' ? disco.historia.trim() : '';

    return {
        ...disco,
        id: disco._id,
        titulo: disco.nombre,
        anio: disco.añoLanzamiento,
        formato: disco.formato || 'Vinilo',
        estado: disco.estado || 'Nuevo',
        novedad: disco.novedad !== undefined ? disco.novedad : true,
        colores: disco.colores || COLORES_PORTADA[posicion % COLORES_PORTADA.length],
        historia: historiaTexto
            ? {
                resumen: historiaTexto.split(/(?<=\.)\s/)[0],
                texto: historiaTexto.split(/\n+/),
                datos: {
                    'Artista': disco.artista,
                    'Año': disco.añoLanzamiento,
                    'Género': disco.genero
                },
                curiosidad: disco.descripcion || ''
            }
            : null
    };
}

// Petición asíncrona: trae la lista de discos desde la API (MongoDB)
async function obtenerDiscos() {
    const respuesta = await fetch(URL_API + '/discos');

    if (!respuesta.ok) {
        throw new Error('Error ' + respuesta.status + ' al cargar los discos');
    }

    const discos = await respuesta.json();
    return discos.map(adaptarDisco);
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

    if (avatar && usuario && usuario.nombre) {
        avatar.textContent = usuario.nombre.charAt(0).toUpperCase();
    }

    // El círculo del usuario cierra la sesión
    if (avatar) {
        avatar.addEventListener('click', () => {
            localStorage.removeItem(CLAVE_USUARIO);
        });
    }
}

/* ---------- Carrito ----------
   El carrito es un arreglo de objetos: [{ id: 1, cantidad: 2 }, ...]
   y se guarda en el navegador (localStorage). */

function leerCarrito() {
    try {
        const carrito = JSON.parse(localStorage.getItem(CLAVE_CARRITO)) || [];
        // Los ids ahora son los _id de MongoDB (texto). Se ignoran los del JSON viejo (números).
        return carrito.filter(item => typeof item.id === 'string');
    } catch (error) {
        return [];
    }
}

function guardarCarrito(carrito) {
    localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
    actualizarContador();
}

function agregarAlCarrito(disco, cantidad = 1) {
    const carrito = leerCarrito();
    const existente = carrito.find(item => item.id === disco.id);

    if (existente) {
        if (existente.cantidad >= disco.stock) {
            mostrarAviso(`Ya tienes todas las copias disponibles de "${disco.titulo}"`);
            return;
        }
        existente.cantidad = Math.min(existente.cantidad + cantidad, disco.stock);
    } else {
        carrito.push({ id: disco.id, cantidad: Math.min(cantidad, disco.stock) });
    }

    guardarCarrito(carrito);
    mostrarAviso(`"${disco.titulo}" se agregó al carrito`);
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
function estiloPortada(disco) {
    return `background: linear-gradient(135deg, ${disco.colores[0]}, ${disco.colores[1]});`;
}

// Si el disco tiene "portada" (URL de una imagen) regresa la etiqueta <img>
function imagenPortada(disco) {
    return disco.portada
        ? `<img src="${disco.portada}" alt="Portada de ${disco.titulo}">`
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
        <a href="detalle.html?id=${disco.id}" class="portada${claseImagen(disco)}" style="${estiloPortada(disco)}" aria-label="Ver ${disco.titulo}">
            ${imagenPortada(disco)}
            <span class="etiqueta">${disco.formato}</span>
            ${disco.historia ? '<span class="etiqueta-museo">★ En el museo</span>' : ''}
        </a>
        <div class="info">
            <h3><a href="detalle.html?id=${disco.id}">${disco.titulo}</a></h3>
            <p class="artista">${disco.artista}</p>
            <p class="estado">${disco.estado} · ${disco.anio}</p>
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

// Mensaje cuando algo falla al cargar (por ejemplo, si no se abrió con Live Server)
function mostrarError(contenedor, error) {
    console.error(error);
    contenedor.innerHTML = `
        <p class="mensaje-vacio">
            No se pudieron cargar los discos. Revisa que el backend esté corriendo
            (<strong>npm run dev</strong> en la carpeta backend) y que abriste la página con <strong>Live Server</strong>.
        </p>
    `;
}

/* ---------- Al cargar cualquier pantalla ---------- */
actualizarContador();
pintarUsuario();
