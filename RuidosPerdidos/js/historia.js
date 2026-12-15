/* =========================================================
   RUIDOS PERDIDOS - historia.js
   Sala del museo: discos clásicos en línea del tiempo
   ========================================================= */

const contenedor = document.querySelector('#piezas');
const contador = document.querySelector('#contador-piezas');
const selectOrden = document.querySelector('#orden-sala');

let piezas = [];   // las piezas que manda GET /api/historia

// Formatos en los que la tienda tiene el álbum: "Vinilo · CD"
function formatosPieza(pieza) {
    const formatos = pieza.ediciones.map(edicion => edicion.formato);
    return [...new Set(formatos)].join(' · ');
}

function crearPieza(pieza) {
    const articulo = document.createElement('article');
    articulo.className = 'pieza';

    articulo.innerHTML = `
        <span class="pieza-anio-marca">${pieza.añoLanzamiento}</span>

        <a href="historia-disco.html?id=${pieza._id}" class="pieza-portada" aria-label="Historia de ${pieza.nombre}">
            <span class="pieza-funda${claseImagen(pieza)}" style="${estiloPortada(pieza)}">
                ${imagenPortada(pieza)}
                <strong>${pieza.nombre}</strong>
            </span>
            <span class="vinilo"></span>
        </a>

        <div class="pieza-info">
            <h2>${pieza.nombre}</h2>
            <p class="pieza-artista">${pieza.artista}</p>
            <p class="pieza-resumen">${pieza.historia}</p>
            <ul class="pieza-datos">
                <li>${pieza.añoLanzamiento}</li>
                <li>${pieza.genero}</li>
                <li>${formatosPieza(pieza)}</li>
            </ul>
            <div class="pieza-botones">
                <a href="historia-disco.html?id=${pieza._id}" class="boton">Leer la historia</a>
                <a href="detalle.html?id=${pieza._id}" class="enlace">Ver en la tienda →</a>
            </div>
        </div>
    `;

    return articulo;
}

// La API ya las manda en orden de salida; aquí solo se voltean si el usuario lo pide
function pintarSala() {
    const orden = selectOrden.value;
    const ordenadas = orden === 'antiguo' ? piezas : [...piezas].reverse();

    contenedor.innerHTML = '';
    ordenadas.forEach(pieza => contenedor.appendChild(crearPieza(pieza)));
}

selectOrden.addEventListener('change', pintarSala);

async function iniciarSala() {
    try {
        // GET /api/historia → una pieza por álbum, del más antiguo al más reciente
        piezas = await obtenerHistorias();

        contador.textContent = piezas.length === 1
            ? '1 pieza en exhibición'
            : `${piezas.length} piezas en exhibición`;

        if (piezas.length === 0) {
            contenedor.innerHTML = '<p class="mensaje-vacio">Todavía no hay piezas en el museo.</p>';
            return;
        }

        pintarSala();
    } catch (error) {
        contador.textContent = '';
        mostrarError(contenedor, error);
    }
}

iniciarSala();
