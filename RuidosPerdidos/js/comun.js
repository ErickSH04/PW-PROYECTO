/* =========================================================
   RUIDOS PERDIDOS - Funciones que comparten varias pantallas
   (menú, catálogo, detalle y carrito)
   ========================================================= */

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

function leerDatoSesion(clave) {
    return localStorage.getItem(clave) ||
        sessionStorage.getItem(clave);
}

function leerUsuario() {
    try {
        return JSON.parse(leerDatoSesion(CLAVE_USUARIO));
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
        avatar.addEventListener('click', cerrarSesion);
    }
}

/* ---------- Sesión y peticiones con token ---------- */

function leerToken() {
    return leerDatoSesion(CLAVE_TOKEN);
}

function cerrarSesion() {
    localStorage.removeItem(CLAVE_USUARIO);
    localStorage.removeItem(CLAVE_TOKEN);

    sessionStorage.removeItem(CLAVE_USUARIO);
    sessionStorage.removeItem(CLAVE_TOKEN);
}

// Avisa y, después de un momento, lleva a la pantalla de inicio de sesión
function irAlLogin(mensaje) {
    mostrarAviso(mensaje);
    setTimeout(() => {
        window.location.href = 'login.html';
    }, 1500);
}

// Petición a una ruta protegida de la API con el token del login:
//   Authorization: Bearer <token>
// Regresa { ok, status, datos } para que cada pantalla decida qué mostrar.
async function pedirConSesion(ruta, opciones = {}) {
    const respuesta = await fetch(`${URL_API}${ruta}`, {
        ...opciones,
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${leerToken()}`
        }
    });

    return { ok: respuesta.ok, status: respuesta.status, datos: await respuesta.json() };
}

/* ---------- Carrito ----------
   El carrito se guarda en MongoDB (colección "carritos") con la API /api/carrito.
   Es del usuario que inició sesión: la API lo sabe por el token.
     GET    /api/carrito            → ver el carrito
     POST   /api/carrito            → agregar un disco      { discoId, cantidad }
     PUT    /api/carrito/:discoId   → cambiar la cantidad   { cantidad }
     DELETE /api/carrito/:discoId   → quitar un disco */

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
    if (!leerToken()) {
        irAlLogin('Inicia sesión para agregar discos a tu carrito');
        return;
    }

    try {
        const { ok, status, datos } = await pedirConSesion('/carrito', {
            method: 'POST',
            body: JSON.stringify({ discoId: disco._id, cantidad })
        });

        if (status === 401) {
            cerrarSesion();
            irAlLogin('Tu sesión terminó. Vuelve a iniciar sesión.');
            return;
        }
        if (!ok) {
            // 409: ya no alcanzan las copias, 404: el disco ya no existe
            mostrarAviso(datos.mensaje || 'No se pudo agregar el disco');
            return;
        }

        pintarContador(datos.totalArticulos);
        mostrarAviso(`"${disco.nombre}" se agregó al carrito`);
    } catch (error) {
        console.error(error);
        mostrarAviso('No se pudo conectar con el servidor');
    }
}

// Pone el numerito del carrito en la barra superior
function pintarContador(total) {
    const contador = document.querySelector('.contador');
    if (!contador) return;

    contador.textContent = total;
    contador.hidden = !total;
}

// Pregunta a la API cuántos discos hay en el carrito
async function actualizarContador() {
    if (!document.querySelector('.contador') || !leerToken()) {
        pintarContador(0);
        return;
    }

    try {
        const { ok, status, datos } = await pedirConSesion('/carrito');
        if (status === 401) {
            cerrarSesion();   // el token ya venció: se trata como si no hubiera sesión
        }
        pintarContador(ok ? datos.totalArticulos : 0);
    } catch (error) {
        pintarContador(0);   // si el servidor está apagado, la página sigue funcionando
    }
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

    // Mostrar opción de edición únicamente al administrador
    const usuario = leerUsuario();

    if (usuario && usuario.rol === 'Administrador') {
        const botonEditar = document.createElement('button');

        botonEditar.type = 'button';
        botonEditar.textContent = 'Editar';
        botonEditar.className = 'editar';

        botonEditar.addEventListener('click', () => {
            window.location.href = `crear-disco.html?id=${disco._id}`;
        });

        const botonEliminar = document.createElement('button');

        botonEliminar.type = 'button';
        botonEliminar.textContent = 'Eliminar';
        botonEliminar.className = 'eliminar';

        botonEliminar.addEventListener('click', async () => {

            const confirmar = confirm(
                `¿Estás seguro de que deseas eliminar "${disco.nombre}"?`
            );

            if (!confirmar) return;

            try {
                const { ok, status, datos } = await pedirConSesion(
                    `/discos/${disco._id}`,
                    { method: 'DELETE' }
                );

                if (status === 401) {
                    cerrarSesion();
                    irAlLogin('Tu sesión terminó. Vuelve a iniciar sesión.');
                    return;
                }

                if (!ok) {
                    mostrarAviso(datos.mensaje || 'No se pudo eliminar el disco.');
                    return;
                }

                tarjeta.remove();
                mostrarAviso('Disco eliminado correctamente.');

            } catch (error) {
                console.error('Error al eliminar:', error);
                mostrarAviso('No se pudo conectar con el servidor.');
            }
        });

        const accionesAdmin = document.createElement('div');
        accionesAdmin.className = 'acciones-admin';

        accionesAdmin.appendChild(botonEditar);
        accionesAdmin.appendChild(botonEliminar);

        tarjeta.querySelector('.info').appendChild(accionesAdmin);
    }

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
localStorage.removeItem('tornamesa_carrito');   // el carrito viejo del navegador ya no se usa
actualizarContador();
pintarUsuario();
