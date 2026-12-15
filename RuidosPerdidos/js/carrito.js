/* =========================================================
   RUIDOS PERDIDOS - carrito.js
   Lista del carrito, cantidades, totales y finalizar compra.
   Todo se guarda en MongoDB con la API (necesita haber iniciado sesión):
     GET    /api/carrito            → ver el carrito          (consultar)
     POST   /api/carrito            → agregar (catálogo/detalle, en comun.js)  (crear)
     PUT    /api/carrito/:discoId   → cambiar la cantidad     (actualizar)
     DELETE /api/carrito/:discoId   → quitar un disco         (eliminar)
     POST   /api/pedidos            → finalizar la compra
   ========================================================= */

const ENVIO_GRATIS_DESDE = 999;
const COSTO_ENVIO = 99;

const lista = document.querySelector('#lista-carrito');
const resumen = document.querySelector('#resumen');

// Lo que regresa la API: [{ discoId, nombre, artista, portada, formato, estado, precio, stock, cantidad, subtotal }]
let productos = [];
let ocupado = false;   // evita mandar otra petición mientras una sigue en camino

function crearFila(producto) {
    // Las funciones de comun.js esperan un disco con _id, nombre y portada
    const disco = { ...producto, _id: producto.discoId };
    const { cantidad } = producto;
    const fila = document.createElement('article');
    fila.className = 'item-carrito';
    fila.dataset.id = disco._id;

    fila.innerHTML = `
        <a href="detalle.html?id=${disco._id}" class="mini-portada${claseImagen(disco)}" style="${estiloPortada(disco)}" aria-label="Ver ${disco.nombre}">${imagenPortada(disco)}</a>
        <div class="item-info">
            <h3><a href="detalle.html?id=${disco._id}">${disco.nombre}</a></h3>
            <p>${disco.artista} · ${disco.formato} · ${disco.estado}</p>
            <p class="precio-unitario">${formatoPrecio(disco.precio)} c/u${disco.stock === 0 ? ' · <strong>Agotado</strong>' : ''}</p>
        </div>
        <div class="cantidad">
            <button type="button" data-accion="restar" aria-label="Quitar uno" ${cantidad <= 1 ? 'disabled' : ''}>−</button>
            <span>${cantidad}</span>
            <button type="button" data-accion="sumar" aria-label="Agregar uno" ${cantidad >= disco.stock ? 'disabled' : ''}>+</button>
        </div>
        <span class="item-subtotal">${formatoPrecio(producto.subtotal)}</span>
        <button type="button" class="quitar" data-accion="quitar" title="Quitar del carrito" aria-label="Quitar del carrito">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
        </button>
    `;

    return fila;
}

// Pinta la lista con lo que regresó la API y actualiza el contador de la barra
function pintarCarrito(carrito) {
    productos = carrito.productos;
    pintarContador(carrito.totalArticulos);

    if (productos.length === 0) {
        pintarVacio();
        return;
    }

    lista.innerHTML = '';
    productos.forEach(producto => lista.appendChild(crearFila(producto)));

    pintarResumen(carrito);
    resumen.hidden = false;
}

function pintarResumen(carrito) {
    const piezas = carrito.totalArticulos;
    const subtotal = carrito.total;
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

// Sin sesión no hay carrito: se invita a iniciar sesión
function pintarSinSesion() {
    resumen.hidden = true;
    lista.innerHTML = `
        <div class="vacio">
            <div class="vinilo-vacio"></div>
            <h2>Inicia sesión para ver tu carrito</h2>
            <p>Tu carrito se guarda en tu cuenta, así lo encuentras en cualquier momento.</p>
            <a href="login.html" class="boton">Iniciar sesión</a>
        </div>
    `;
}

// Hace una petición al carrito y vuelve a pintar con lo que responda la API.
// Si algo sale mal, muestra el mensaje de la API (por ejemplo 409 "Solo hay 3 copias").
async function pedirCarrito(ruta, opciones) {
    if (ocupado) return null;
    ocupado = true;

    try {
        const { ok, status, datos } = await pedirConSesion(ruta, opciones);

        if (status === 401) {
            cerrarSesion();
            irAlLogin('Tu sesión terminó. Vuelve a iniciar sesión.');
            return null;
        }
        if (!ok) {
            mostrarAviso(datos.mensaje || 'No se pudo actualizar el carrito');
            await recargarCarrito();   // para mostrar el stock y las cantidades reales
            return null;
        }

        pintarCarrito(datos);
        return datos;
    } catch (error) {
        console.error(error);
        mostrarAviso('No se pudo conectar con el servidor. Intenta de nuevo.');
        return null;
    } finally {
        ocupado = false;
    }
}

// GET /api/carrito
async function recargarCarrito() {
    const { ok, datos } = await pedirConSesion('/carrito');
    if (ok) pintarCarrito(datos);
}

// PUT /api/carrito/:discoId
function cambiarCantidad(id, cambio) {
    const producto = productos.find(p => p.discoId === id);
    const cantidad = Math.min(Math.max(producto.cantidad + cambio, 1), producto.stock);

    if (cantidad === producto.cantidad) return;

    pedirCarrito(`/carrito/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ cantidad })
    });
}

// DELETE /api/carrito/:discoId
async function quitarDelCarrito(id) {
    const producto = productos.find(p => p.discoId === id);
    const datos = await pedirCarrito(`/carrito/${id}`, { method: 'DELETE' });

    if (datos) {
        mostrarAviso(`Se quitó "${producto.nombre}" del carrito`);
    }
}

// Si alguien compró antes y ya no quedan tantas copias, la cantidad baja a las que hay
async function ajustarAlStock() {
    const pasados = productos.filter(p => p.stock > 0 && p.cantidad > p.stock);

    for (const producto of pasados) {
        await pedirConSesion(`/carrito/${producto.discoId}`, {
            method: 'PUT',
            body: JSON.stringify({ cantidad: producto.stock })
        });
    }

    if (pasados.length > 0) {
        mostrarAviso('Ajustamos tu carrito: ya no quedaban tantas copias de algunos discos');
        await recargarCarrito();
    }
}

// POST /api/pedidos → el servidor resta el stock en MongoDB, guarda el pedido
// y deja el carrito como "completado". El comprador sale del token del login.
// (La API de pedidos la hizo Edgar.)
async function finalizarCompra() {
    const boton = document.querySelector('#finalizar');
    const articulos = productos.map(p => ({ id: p.discoId, cantidad: p.cantidad }));

    boton.disabled = true;
    boton.textContent = 'Procesando...';

    try {
        const { ok, status, datos } = await pedirConSesion('/pedidos', {
            method: 'POST',
            body: JSON.stringify({ articulos })
        });

        if (status === 401) {
            cerrarSesion();
            irAlLogin('Tu sesión terminó. Vuelve a iniciar sesión.');
            return;
        }
        if (!ok) {
            // 404 un disco ya no existe, 409 no alcanzan las copias
            mostrarAviso(datos.mensaje || 'No se pudo completar la compra');
            await recargarCarrito();
            await ajustarAlStock();
            return;
        }

        pintarContador(0);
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

    const id = boton.closest('.item-carrito').dataset.id;   // _id del disco en MongoDB
    const accion = boton.dataset.accion;

    if (accion === 'sumar') cambiarCantidad(id, 1);
    if (accion === 'restar') cambiarCantidad(id, -1);
    if (accion === 'quitar') quitarDelCarrito(id);
});

document.querySelector('#finalizar').addEventListener('click', finalizarCompra);

/* ---------- Inicio ---------- */
async function iniciarCarrito() {
    if (!leerToken()) {
        pintarSinSesion();
        return;
    }

    try {
        const { ok, status, datos } = await pedirConSesion('/carrito');

        if (status === 401) {
            cerrarSesion();
            pintarSinSesion();
            return;
        }
        if (!ok) {
            throw new Error('Error ' + status + ' al cargar el carrito');
        }

        pintarCarrito(datos);
        await ajustarAlStock();
    } catch (error) {
        mostrarError(lista, error);
    }
}

iniciarCarrito();
