/* =========================================================
   LA TORNAMESA - detalle.js
   Muestra el disco que viene en la URL: detalle.html?id=3
   ========================================================= */

const parametros = new URLSearchParams(window.location.search);
const idDisco = Number(parametros.get('id'));

const botonMenos = document.querySelector('#menos');
const botonMas = document.querySelector('#mas');
const textoCantidad = document.querySelector('#cantidad');
const botonAgregar = document.querySelector('#agregar');

let discoActual = null;
let cantidad = 1;

function pintarDetalle(disco) {
    document.title = `La Tornamesa - ${disco.titulo}`;

    document.querySelector('#miga-titulo').textContent = disco.titulo;
    const funda = document.querySelector('#funda');
    funda.setAttribute('style', estiloPortada(disco));
    if (disco.portada) {
        funda.classList.add('con-imagen');
        funda.insertAdjacentHTML('afterbegin', imagenPortada(disco));
    }
    document.querySelector('#det-formato').textContent = disco.formato;
    document.querySelector('#funda-titulo').textContent = disco.titulo;
    document.querySelector('#funda-artista').textContent = disco.artista;

    const chipGenero = document.querySelector('#det-genero');
    chipGenero.textContent = disco.genero;
    chipGenero.href = `catalogo.html?genero=${encodeURIComponent(disco.genero)}`;

    document.querySelector('#det-titulo').textContent = disco.titulo;
    document.querySelector('#det-artista').textContent = disco.artista;
    document.querySelector('#det-precio').textContent = formatoPrecio(disco.precio);
    document.querySelector('#det-descripcion').textContent = disco.descripcion;

    // Si el disco está en el museo, mostramos el enlace a su historia
    if (disco.historia) {
        const avisoMuseo = document.querySelector('#aviso-museo');
        avisoMuseo.href = `historia-disco.html?id=${disco.id}`;
        avisoMuseo.hidden = false;
    }

    document.querySelector('#ficha-formato').textContent = disco.formato;
    document.querySelector('#ficha-estado').textContent = disco.estado;
    document.querySelector('#ficha-anio').textContent = disco.anio;
    document.querySelector('#ficha-genero').textContent = disco.genero;
    document.querySelector('#ficha-stock').textContent =
        disco.stock === 1 ? '¡Última copia!' : `${disco.stock} copias`;

    actualizarCantidad();
}

// Activa o desactiva los botones − y + según la cantidad
function actualizarCantidad() {
    textoCantidad.textContent = cantidad;
    botonMenos.disabled = cantidad <= 1;
    botonMas.disabled = cantidad >= discoActual.stock;
}

// Discos del mismo género (si no hay suficientes, se completa con otros)
function pintarSimilares(disco, discos) {
    const contenedor = document.querySelector('#similares');
    const mismoGenero = discos.filter(d => d.id !== disco.id && d.genero === disco.genero);
    const otros = discos.filter(d => d.id !== disco.id && d.genero !== disco.genero);
    const similares = [...mismoGenero, ...otros].slice(0, 4);

    contenedor.innerHTML = '';
    similares.forEach(d => contenedor.appendChild(crearTarjetaDisco(d)));
}

function mostrarNoEncontrado() {
    document.querySelector('#miga-titulo').textContent = 'No encontrado';
    document.querySelector('#seccion-similares').remove();
    document.querySelector('#detalle').innerHTML = `
        <div class="mensaje-vacio">
            <p>No encontramos ese disco. Tal vez ya se vendió.</p>
            <a href="catalogo.html" class="boton">Ir al catálogo</a>
        </div>
    `;
}

/* ---------- Eventos ---------- */
botonMenos.addEventListener('click', () => {
    if (cantidad > 1) {
        cantidad--;
        actualizarCantidad();
    }
});

botonMas.addEventListener('click', () => {
    if (cantidad < discoActual.stock) {
        cantidad++;
        actualizarCantidad();
    }
});

botonAgregar.addEventListener('click', () => {
    agregarAlCarrito(discoActual, cantidad);
    cantidad = 1;
    actualizarCantidad();
});

/* ---------- Inicio ---------- */
async function iniciarDetalle() {
    try {
        const discos = await obtenerDiscos();
        discoActual = discos.find(disco => disco.id === idDisco);

        if (!discoActual) {
            mostrarNoEncontrado();
            return;
        }

        pintarDetalle(discoActual);
        pintarSimilares(discoActual, discos);
    } catch (error) {
        document.querySelector('#seccion-similares').remove();
        mostrarError(document.querySelector('#detalle'), error);
    }
}

iniciarDetalle();
