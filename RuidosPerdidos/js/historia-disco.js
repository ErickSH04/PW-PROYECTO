/* =========================================================
   RUIDOS PERDIDOS - historia-disco.js
   Una pieza del museo: historia-disco.html?id=<_id de MongoDB>
   ========================================================= */

const parametros = new URLSearchParams(window.location.search);
const idPieza = parametros.get('id');

function pintarPieza(pieza) {
    document.title = `Ruidos Perdidos - Historia de ${pieza.nombre}`;

    document.querySelector('#miga-titulo').textContent = pieza.nombre;
    document.querySelector('#h-anio').textContent = pieza.añoLanzamiento;
    document.querySelector('#h-titulo').textContent = pieza.nombre;
    document.querySelector('#h-artista').textContent = pieza.artista;

    // Portada
    const funda = document.querySelector('#funda');
    funda.setAttribute('style', estiloPortada(pieza));
    document.querySelector('#funda-titulo').textContent = pieza.nombre;
    document.querySelector('#funda-artista').textContent = pieza.artista;
    if (pieza.portada) {
        funda.classList.add('con-imagen');
        funda.insertAdjacentHTML('afterbegin', imagenPortada(pieza));
    }

    pintarFicha(pieza);

    // Historia: primero la descripción del álbum y luego su historia
    const texto = document.querySelector('#h-texto');
    texto.innerHTML = '';
    [pieza.descripcion, pieza.historia]
        .filter(parrafo => parrafo)
        .forEach(parrafo => {
            const p = document.createElement('p');
            p.textContent = parrafo;
            texto.appendChild(p);
        });

    // Su lugar en la línea del tiempo del museo
    const aniosDesdeSalida = new Date().getFullYear() - pieza.añoLanzamiento;
    document.querySelector('#h-curiosidad').textContent =
        `Salió en ${pieza.añoLanzamiento}, hace ${aniosDesdeSalida} años. ` +
        `Es la pieza ${pieza.posicion} de ${pieza.total} en la sala, contando del disco más antiguo al más reciente.`;

    pintarEdiciones(pieza.ediciones);
}

// Ficha técnica: se recorre un objeto (clave: valor), igual que antes con "datos"
function pintarFicha(pieza) {
    const formatos = [...new Set(pieza.ediciones.map(edicion => edicion.formato))];
    const datos = {
        'Artista': pieza.artista,
        'Lanzamiento': pieza.añoLanzamiento,
        'Género': pieza.genero,
        'En la tienda': formatos.join(', ')
    };

    const ficha = document.querySelector('#ficha');
    ficha.innerHTML = '';
    Object.entries(datos).forEach(([clave, valor]) => {
        const fila = document.createElement('div');
        const dt = document.createElement('dt');
        const dd = document.createElement('dd');
        dt.textContent = clave;
        dd.textContent = valor;
        fila.append(dt, dd);
        ficha.appendChild(fila);
    });
}

// Las ediciones que se venden: cada una lleva a su página de detalle para comprarla
function pintarEdiciones(ediciones) {
    if (!ediciones || ediciones.length === 0) return;

    const lista = document.querySelector('#ediciones');
    lista.innerHTML = '';

    ediciones.forEach(edicion => {
        const agotada = edicion.stock <= 0;
        const item = document.createElement('li');
        if (agotada) item.className = 'edicion-agotada';

        item.innerHTML = `
            <div class="edicion-texto">
                <strong>${edicion.formato} · ${edicion.estado}</strong>
                <span>${agotada ? 'Agotado' : edicion.stock === 1 ? '¡Última copia!' : `${edicion.stock} copias`}</span>
            </div>
            <span class="llevalo-precio">${formatoPrecio(edicion.precio)}</span>
            <a href="detalle.html?id=${edicion._id}" class="boton">${agotada ? 'Ver disco' : 'Comprar'}</a>
        `;
        lista.appendChild(item);
    });

    document.querySelector('#llevalo').hidden = false;
}

// Enlaces a la pieza anterior y siguiente (la API ya las manda calculadas por año)
function pintarNavegacion(pieza) {
    if (pieza.anterior) {
        const enlace = document.querySelector('#anterior');
        enlace.href = `historia-disco.html?id=${pieza.anterior._id}`;
        enlace.textContent = `← ${pieza.anterior.nombre} (${pieza.anterior.añoLanzamiento})`;
        enlace.hidden = false;
    }

    if (pieza.siguiente) {
        const enlace = document.querySelector('#siguiente');
        enlace.href = `historia-disco.html?id=${pieza.siguiente._id}`;
        enlace.textContent = `${pieza.siguiente.nombre} (${pieza.siguiente.añoLanzamiento}) →`;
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
        // GET /api/historia/:id → null si no existe
        const pieza = idPieza ? await obtenerHistoria(idPieza) : null;

        if (!pieza) {
            mostrarNoEncontrada();
            return;
        }

        pintarPieza(pieza);
        pintarNavegacion(pieza);
    } catch (error) {
        mostrarError(document.querySelector('#exhibicion'), error);
    }
}

iniciarPieza();
