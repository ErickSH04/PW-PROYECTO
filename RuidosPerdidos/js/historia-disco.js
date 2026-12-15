/* =========================================================
   RUIDOS PERDIDOS - historia-disco.js
   Una pieza del museo: historia-disco.html?id=16
   ========================================================= */

const parametros = new URLSearchParams(window.location.search);
const idDisco = Number(parametros.get('id'));

function pintarPieza(disco) {
    const historia = disco.historia;
    document.title = `Ruidos Perdidos - Historia de ${disco.titulo}`;

    document.querySelector('#miga-titulo').textContent = disco.titulo;
    document.querySelector('#h-anio').textContent = disco.anio;
    document.querySelector('#h-titulo').textContent = disco.titulo;
    document.querySelector('#h-artista').textContent = disco.artista;

    // Portada
    const funda = document.querySelector('#funda');
    funda.setAttribute('style', estiloPortada(disco));
    document.querySelector('#funda-titulo').textContent = disco.titulo;
    document.querySelector('#funda-artista').textContent = disco.artista;
    if (disco.portada) {
        funda.classList.add('con-imagen');
        funda.insertAdjacentHTML('afterbegin', imagenPortada(disco));
    }

    // Ficha técnica: recorremos el objeto "datos" (clave: valor)
    const ficha = document.querySelector('#ficha');
    ficha.innerHTML = '';
    Object.entries(historia.datos).forEach(([clave, valor]) => {
        const fila = document.createElement('div');
        fila.innerHTML = `<dt>${clave}</dt><dd>${valor}</dd>`;
        ficha.appendChild(fila);
    });

    // Historia: un <p> por cada párrafo del arreglo "texto"
    const texto = document.querySelector('#h-texto');
    texto.innerHTML = '';
    historia.texto.forEach(parrafo => {
        const p = document.createElement('p');
        p.textContent = parrafo;
        texto.appendChild(p);
    });

    document.querySelector('#h-curiosidad').textContent = historia.curiosidad;

    // Si el disco también se vende, mostramos el recuadro para comprarlo
    if (disco.precio && disco.stock > 0) {
        document.querySelector('#l-detalle').textContent = `${disco.formato} · ${disco.estado} · ${disco.sello}`;
        document.querySelector('#l-precio').textContent = formatoPrecio(disco.precio);
        document.querySelector('#ver-tienda').href = `detalle.html?id=${disco.id}`;
        document.querySelector('#agregar').addEventListener('click', () => agregarAlCarrito(disco));
        document.querySelector('#llevalo').hidden = false;
    }
}

// Enlaces a la pieza anterior y siguiente (ordenadas por año)
function pintarNavegacion(disco, piezas) {
    const ordenadas = [...piezas].sort((a, b) => a.anio - b.anio);
    const posicion = ordenadas.findIndex(p => p.id === disco.id);
    const anterior = ordenadas[posicion - 1];
    const siguiente = ordenadas[posicion + 1];

    if (anterior) {
        const enlace = document.querySelector('#anterior');
        enlace.href = `historia-disco.html?id=${anterior.id}`;
        enlace.textContent = `← ${anterior.titulo} (${anterior.anio})`;
        enlace.hidden = false;
    }

    if (siguiente) {
        const enlace = document.querySelector('#siguiente');
        enlace.href = `historia-disco.html?id=${siguiente.id}`;
        enlace.textContent = `${siguiente.titulo} (${siguiente.anio}) →`;
        enlace.hidden = false;
    }
}

function mostrarNoEncontrada() {
    document.querySelector('#miga-titulo').textContent = 'No encontrada';
    document.querySelector('#exhibicion').innerHTML = `
        <div class="mensaje-vacio">
            <p>Esta pieza no está en el museo.</p>
            <a href="historia.html" class="boton">Volver a la sala</a>
        </div>
    `;
}

async function iniciarPieza() {
    try {
        const discos = await obtenerPiezasMuseo();   // el museo sigue en discos.json
        const piezas = discos.filter(d => d.historia);
        const disco = piezas.find(d => d.id === idDisco);

        if (!disco) {
            mostrarNoEncontrada();
            return;
        }

        pintarPieza(disco);
        pintarNavegacion(disco, piezas);
    } catch (error) {
        mostrarError(document.querySelector('#exhibicion'), error);
    }
}

iniciarPieza();
