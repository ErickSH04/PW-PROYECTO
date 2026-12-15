/* =========================================================
   RUIDOS PERDIDOS - detalle.js
   Muestra el disco que viene en la URL: detalle.html?id=6b1eff59...
   (el id es el _id del disco en MongoDB)
   ========================================================= */

const parametros = new URLSearchParams(window.location.search);
const idDisco = parametros.get('id');

const botonMenos = document.querySelector('#menos');
const botonMas = document.querySelector('#mas');
const textoCantidad = document.querySelector('#cantidad');
const botonAgregar = document.querySelector('#agregar');

let discoActual = null;
let cantidad = 1;

function pintarDetalle(disco) {
    document.title = `Ruidos Perdidos - ${disco.nombre}`;

    document.querySelector('#miga-titulo').textContent = disco.nombre;
    const funda = document.querySelector('#funda');
    funda.setAttribute('style', estiloPortada(disco));
    if (disco.portada) {
        funda.classList.add('con-imagen');
        funda.insertAdjacentHTML('afterbegin', imagenPortada(disco));
    }
    document.querySelector('#det-formato').textContent = disco.formato;
    document.querySelector('#funda-titulo').textContent = disco.nombre;
    document.querySelector('#funda-artista').textContent = disco.artista;

    const chipGenero = document.querySelector('#det-genero');
    chipGenero.textContent = disco.genero;
    chipGenero.href = `catalogo.html?genero=${encodeURIComponent(disco.genero)}`;

    document.querySelector('#det-titulo').textContent = disco.nombre;
    document.querySelector('#det-artista').textContent = disco.artista;
    document.querySelector('#det-precio').textContent = formatoPrecio(disco.precio);

    const descripcion = document.querySelector('#det-descripcion');
    descripcion.textContent = disco.descripcion || '';

    // En MongoDB la historia es un texto corto: se muestra debajo de la descripción
    if (disco.historia) {
        const historia = document.createElement('p');
        historia.className = 'det-historia';
        historia.textContent = disco.historia;
        descripcion.after(historia);
    }

    document.querySelector('#ficha-formato').textContent = disco.formato;
    document.querySelector('#ficha-estado').textContent = disco.estado;
    document.querySelector('#ficha-anio').textContent = disco.añoLanzamiento;
    document.querySelector('#ficha-genero').textContent = disco.genero;
    document.querySelector('#ficha-stock').textContent =
        disco.stock === 0 ? 'Agotado'
            : disco.stock === 1 ? '¡Última copia!'
                : `${disco.stock} copias`;

    actualizarCantidad();
}

// Activa o desactiva los botones − y + según la cantidad
function actualizarCantidad() {
    textoCantidad.textContent = cantidad;
    botonMenos.disabled = cantidad <= 1;
    botonMas.disabled = cantidad >= discoActual.stock;
    botonAgregar.disabled = discoActual.stock <= 0;
}

// El primer género de un disco: "Hard rock / Rock alternativo" → "hard rock"
function generoPrincipal(disco) {
    return disco.genero.split('/')[0].trim().toLowerCase();
}

// Discos del mismo género (si no hay suficientes, se completa con otros)
function pintarSimilares(disco, discos) {
    const contenedor = document.querySelector('#similares');
    const genero = generoPrincipal(disco);
    const mismoGenero = discos.filter(d => d._id !== disco._id && generoPrincipal(d) === genero);
    const otros = discos.filter(d => d._id !== disco._id && generoPrincipal(d) !== genero);
    const similares = [...mismoGenero, ...otros].slice(0, 4);

    contenedor.innerHTML = '';
    similares.forEach(d => contenedor.appendChild(crearTarjetaDisco(d)));
}

// Si el disco de la tienda también es una pieza del museo (discos.json),
// se muestra el recuadro que lleva a su historia completa
async function pintarAvisoMuseo(disco) {
    const normalizar = texto => (texto || '').trim().toLowerCase();

    try {
        const piezas = await obtenerPiezasMuseo();
        const pieza = piezas.find(p =>
            p.historia &&
            normalizar(p.titulo) === normalizar(disco.nombre) &&
            normalizar(p.artista) === normalizar(disco.artista)
        );

        if (pieza) {
            const aviso = document.querySelector('#aviso-museo');
            aviso.href = `historia-disco.html?id=${pieza.id}`;
            aviso.hidden = false;
        }
    } catch (error) {
        console.error(error);   // si el museo no carga, el detalle se sigue viendo igual
    }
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
        // GET /api/detalle/:id → null si no existe
        discoActual = idDisco ? await obtenerDisco(idDisco) : null;

        if (!discoActual) {
            mostrarNoEncontrado();
            return;
        }

        pintarDetalle(discoActual);
        pintarAvisoMuseo(discoActual);

        // GET /api/discos → para elegir los discos similares
        const discos = await obtenerDiscos();
        pintarSimilares(discoActual, discos);
    } catch (error) {
        document.querySelector('#seccion-similares').remove();
        mostrarError(document.querySelector('#detalle'), error);
    }
}

iniciarDetalle();
