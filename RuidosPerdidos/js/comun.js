/* =========================================================
   LA TORNAMESA - Funciones que comparten varias pantallas
   (menú, catálogo, detalle y carrito)
   ========================================================= */

const CLAVE_CARRITO = 'tornamesa_carrito';
const CLAVE_USUARIO = 'tornamesa_usuario';

/* ---------- Datos ---------- */

// Petición asíncrona: trae la lista de discos.
// Cuando tengan la API (punto 7), solo cambian 'discos.json'
// por la dirección de la API, por ejemplo 'http://localhost:3000/api/discos'.
async function obtenerDiscos() {
    const respuesta = await fetch('../data/discos.json');

    if (!respuesta.ok) {
        throw new Error('Error ' + respuesta.status + ' al cargar los discos');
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
            No se pudieron cargar los discos. Si abriste el archivo con doble clic,
            ábrelo con <strong>Live Server</strong> en Visual Studio Code.
        </p>
    `;
}

/* ---------- Al cargar cualquier pantalla ---------- */
actualizarContador();
pintarUsuario();
