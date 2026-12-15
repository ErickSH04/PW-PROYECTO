/* =========================================================
   RUIDOS PERDIDOS - carrito.js
   Lista del carrito, cantidades, totales y finalizar compra
   ========================================================= */

const ENVIO_GRATIS_DESDE = 999;
const COSTO_ENVIO = 99;

const lista = document.querySelector('#lista-carrito');
const resumen = document.querySelector('#resumen');

let discos = [];
let carrito = { productos: [] };   // lo que responde GET /api/carrito

// Junta lo que hay en el carrito de MongoDB ({ discoId, cantidad }) con los datos de cada disco
function obtenerArticulos() {
    return carrito.productos
        .map(p => ({ id: p.discoId, cantidad: p.cantidad, disco: discos.find(d => d._id === p.discoId) }))
        .filter(articulo => articulo.disco);
}

// Guarda la respuesta de la API y vuelve a pintar
function usarCarrito(datos) {
    carrito = datos;
    actualizarContador(datos.totalArticulos);
    pintarCarrito();
}

function avisarError(error) {
    if (error.sinSesion) {
        pedirInicioSesion(error.message);
    } else {
        mostrarAviso(error.message);
    }
}

function crearFila(articulo) {
    const { disco, cantidad } = articulo;
    const fila = document.createElement('article');
    fila.className = 'item-carrito';
    fila.dataset.id = disco._id;

    fila.innerHTML = `
        <a href="detalle.html?id=${disco._id}" class="mini-portada${claseImagen(disco)}" style="${estiloPortada(disco)}" aria-label="Ver ${disco.nombre}">${imagenPortada(disco)}</a>
        <div class="item-info">
            <h3><a href="detalle.html?id=${disco._id}">${disco.nombre}</a></h3>
            <p>${disco.artista} · ${disco.formato} · ${disco.estado}</p>
            <p class="precio-unitario">${formatoPrecio(disco.precio)} c/u</p>
        </div>
        <div class="cantidad">
            <button type="button" data-accion="restar" aria-label="Quitar uno" ${cantidad <= 1 ? 'disabled' : ''}>−</button>
            <span>${cantidad}</span>
            <button type="button" data-accion="sumar" aria-label="Agregar uno" ${cantidad >= disco.stock ? 'disabled' : ''}>+</button>
        </div>
        <span class="item-subtotal">${formatoPrecio(disco.precio * cantidad)}</span>
        <button type="button" class="quitar" data-accion="quitar" title="Quitar del carrito" aria-label="Quitar del carrito">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
        </button>
    `;

    return fila;
}

function pintarCarrito() {
    const articulos = obtenerArticulos();

    if (articulos.length === 0) {
        pintarVacio();
        return;
    }

    lista.innerHTML = '';
    articulos.forEach(articulo => lista.appendChild(crearFila(articulo)));

    pintarResumen(articulos);
    resumen.hidden = false;
}

function pintarResumen(articulos) {
    const piezas = articulos.reduce((suma, a) => suma + a.cantidad, 0);
    const subtotal = articulos.reduce((suma, a) => suma + a.disco.precio * a.cantidad, 0);
    const envio = subtotal >= ENVIO_GRATIS_DESDE ? 0 : COSTO_ENVIO;

    document.querySelector('#num-articulos').textContent = piezas === 1 ? '1 disco' : `${piezas} discos`;
    document.querySelector('#subtotal').textContent = formatoPrecio(subtotal);
    document.querySelector('#envio').textContent = envio === 0 ? 'Gratis' : formatoPrecio(envio);
    document.querySelector('#total').textContent = formatoPrecio(subtotal + envio);

    document.querySelector('#nota-envio').textContent = envio === 0
        ? '🎉 ¡Tu envío es gratis!'
        : `Te faltan ${formatoPrecio(ENVIO_GRATIS_DESDE - subtotal)} para tener envío gratis.`;
}

function pintarVacio() {
    resumen.hidden = true;
    lista.innerHTML = `
        <div class="vacio">
            <div class="vinilo-vacio"></div>
            <h2>Tu carrito está vacío</h2>
            <p>Date una vuelta por el catálogo, seguro encuentras algo que te guste.</p>
            <a href="catalogo.html" class="boton">Ir al catálogo</a>
        </div>
    `;
}

// PUT /api/carrito/:discoId
async function cambiarCantidad(id, cambio) {
    const articulo = obtenerArticulos().find(a => a.id === id);
    const cantidad = Math.min(Math.max(articulo.cantidad + cambio, 1), articulo.disco.stock);

    try {
        usarCarrito(await peticionCarrito('PUT', '/' + id, { cantidad }));
    } catch (error) {
        avisarError(error);
    }
}

// DELETE /api/carrito/:discoId
async function quitarDelCarrito(id) {
    const disco = discos.find(d => d._id === id);

    try {
        usarCarrito(await peticionCarrito('DELETE', '/' + id));
        mostrarAviso(`Se quitó "${disco.nombre}" del carrito`);
    } catch (error) {
        avisarError(error);
    }
}

// Manda el carrito al servidor: ahí se resta el stock y se guarda el pedido
async function finalizarCompra() {
    const boton = document.querySelector('#finalizar');
    const articulos = obtenerArticulos().map(({ id, cantidad }) => ({ id, cantidad }));
    const usuario = leerUsuario();   // la BD pide saber quién compra

    boton.disabled = true;
    boton.textContent = 'Procesando...';

    try {
        const respuesta = await fetch(URL_API + '/pedidos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ correo: usuario ? usuario.correo : '', articulos })
        });
        const datos = await respuesta.json();

        if (!respuesta.ok) {
            mostrarAviso(datos.mensaje || 'No se pudo completar la compra');
            return;
        }

        // El backend marca el carrito como "completado"; el siguiente empieza vacío
        carrito = { productos: [] };
        actualizarContador(0);
        mostrarConfirmacion(datos.pedido.numero);
    } catch (error) {
        console.error(error);
        mostrarAviso('No se pudo conectar con el servidor. Intenta de nuevo.');
    } finally {
        boton.disabled = false;
        boton.textContent = 'Finalizar compra';
    }
}

function mostrarConfirmacion(numeroPedido) {

    document.querySelector('#carrito').innerHTML = `
        <section class="seccion confirmacion">
            <div class="palomita">
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            </div>
            <h2>¡Gracias por tu compra!</h2>
            <p>Tu número de pedido es <strong>${numeroPedido}</strong>.<br>
               Te enviaremos un correo cuando tus discos vayan en camino.</p>
            <div class="botones">
                <a href="menu.html" class="boton">Volver al inicio</a>
                <a href="catalogo.html" class="boton boton-borde">Seguir comprando</a>
            </div>
        </section>
    `;
    document.querySelector('.titulo-pagina').textContent = 'Compra terminada';
}

/* ---------- Eventos ----------
   Un solo "escuchador" para todos los botones de la lista:
   revisamos qué botón se presionó con data-accion */
lista.addEventListener('click', evento => {
    const boton = evento.target.closest('button[data-accion]');
    if (!boton) return;

    const id = boton.closest('.item-carrito').dataset.id;   // _id de MongoDB (texto)
    const accion = boton.dataset.accion;

    if (accion === 'sumar') cambiarCantidad(id, 1);
    if (accion === 'restar') cambiarCantidad(id, -1);
    if (accion === 'quitar') quitarDelCarrito(id);
});

document.querySelector('#finalizar').addEventListener('click', finalizarCompra);

/* ---------- Inicio ---------- */
async function iniciarCarrito() {
    if (!leerToken()) {
        resumen.hidden = true;
        lista.innerHTML = `
            <div class="vacio">
                <div class="vinilo-vacio"></div>
                <h2>Inicia sesión para ver tu carrito</h2>
                <p>Tu carrito se guarda en tu cuenta, así lo encuentras en cualquier computadora.</p>
                <a href="login.html" class="boton">Iniciar sesión</a>
            </div>
        `;
        return;
    }

    try {
        discos = await obtenerDiscos();
        usarCarrito(await peticionCarrito());
    } catch (error) {
        if (error.sinSesion) {
            pedirInicioSesion(error.message);
        } else {
            mostrarError(lista, error);
        }
    }
}

iniciarCarrito();
