/* =========================================================
   RUIDOS PERDIDOS - historia.js
   Sala del museo: discos clásicos en línea del tiempo
   ========================================================= */

const contenedor = document.querySelector('#piezas');
const contador = document.querySelector('#contador-piezas');
const selectOrden = document.querySelector('#orden-sala');

let piezas = [];   // solo los discos que tienen historia

function crearPieza(disco) {
    const pieza = document.createElement('article');
    pieza.className = 'pieza';

    const datos = disco.historia.datos;

    pieza.innerHTML = `
        <span class="pieza-anio-marca">${disco.anio}</span>

        <a href="historia-disco.html?id=${disco.id}" class="pieza-portada" aria-label="Historia de ${disco.titulo}">
            <span class="pieza-funda${claseImagen(disco)}" style="${estiloPortada(disco)}">
                ${imagenPortada(disco)}
                <strong>${disco.titulo}</strong>
            </span>
            <span class="vinilo"></span>
        </a>

        <div class="pieza-info">
            <h2>${disco.titulo}</h2>
            <p class="pieza-artista">${disco.artista}</p>
            <p class="pieza-resumen">${disco.historia.resumen}</p>
            <ul class="pieza-datos">
                <li>${datos['Sello']}</li>
                <li>${datos['Grabado en']}</li>
                <li>${disco.genero}</li>
            </ul>
            <div class="pieza-botones">
                <a href="historia-disco.html?id=${disco.id}" class="boton">Leer la historia</a>
                <a href="detalle.html?id=${disco.id}" class="enlace">Ver en la tienda →</a>
            </div>
        </div>
    `;

    return pieza;
}

function pintarSala() {
    const orden = selectOrden.value;
    const ordenadas = [...piezas].sort((a, b) =>
        orden === 'antiguo' ? a.anio - b.anio : b.anio - a.anio
    );

    contenedor.innerHTML = '';
    ordenadas.forEach(disco => contenedor.appendChild(crearPieza(disco)));
}

selectOrden.addEventListener('change', pintarSala);

async function iniciarSala() {
    try {
        const discos = await obtenerPiezasMuseo();   // el museo sigue en discos.json
        piezas = discos.filter(disco => disco.historia);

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
