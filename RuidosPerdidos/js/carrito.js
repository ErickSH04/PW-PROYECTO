/* =========================================================
   RUIDOS PERDIDOS - carrito.js
   Lista del carrito, cantidades, totales y finalizar compra
   ========================================================= */

const ENVIO_GRATIS_DESDE = 999;
const COSTO_ENVIO = 99;

const lista = document.querySelector('#lista-carrito');
const resumen = document.querySelector('#resumen');

let discos = [];

// Junta lo que hay en el carrito ({id, cantidad}) con los datos de cada disco de la API.
// Si un disco ya no existe (lo borraron, o es de antes de usar MongoDB) se saca del carrito,
// y si ya no quedan tantas copias, la cantidad baja a las que hay en stock.
function obtenerArticulos() {
    const carrito = leerCarrito();
    const validos = carrito.filter(item => discos.some(d => d._id === item.id));
    let cambio = validos.length !== carrito.length;

    validos.forEach(item => {
        const disco = discos.find(d => d._id === item.id);
        if (disco.stock > 0 && item.cantidad > disco.stock) {
            item.cantidad = disco.stock;
            cambio = true;
        }
    });

    if (cambio) {
        guardarCarrito(validos);
    }

    return validos.map(item => ({ ...item, disco: discos.find(d => d._id === item.id) }));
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

function cambiarCantidad(id, cambio) {
    const carrito = leerCarrito();
    const item = carrito.find(i => i.id === id);
    const disco = discos.find(d => d._id === id);

    item.cantidad = Math.min(Math.max(item.cantidad + cambio, 1), disco.stock);
    guardarCarrito(carrito);
    pintarCarrito();
}

function quitarDelCarrito(id) {
    const disco = discos.find(d => d._id === id);
    guardarCarrito(leerCarrito().filter(i => i.id !== id));
    pintarCarrito();
    mostrarAviso(`Se quitó "${disco.nombre}" del carrito`);
}

// POST /api/pedidos → el servidor resta el stock en MongoDB y guarda el pedido.
// (La API de pedidos la hizo Edgar.)
async function finalizarCompra() {
    const boton = document.querySelector('#finalizar');
    const articulos = leerCarrito().map(({ id, cantidad }) => ({ id, cantidad }));
    const usuario = leerUsuario();   // la base de datos pide saber quién compra

    boton.disabled = true;
    boton.textContent = 'Procesando...';

    try {
        const respuesta = await fetch(`${URL_API}/pedidos`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ correo: usuario ? usuario.correo : '', articulos })
        });
        const datos = await respuesta.json();

        if (!respuesta.ok) {
            // 401 sin cuenta, 404 un disco ya no existe, 409 no alcanzan las copias
            mostrarAviso(datos.mensaje || 'No se pudo completar la compra');

            // Volvemos a pedir los discos para mostrar el stock real
            discos = await obtenerDiscos();
            pintarCarrito();
            return;
        }

        guardarCarrito([]);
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
    try {
        discos = await obtenerDiscos();
        pintarCarrito();
    } catch (error) {
        mostrarError(lista, error);
    }
}

iniciarCarrito();
