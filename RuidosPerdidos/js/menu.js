

/* =========================================================
   RUIDOS PERDIDOS - menu.js
   Saludo al usuario y discos de "Novedades"
   ========================================================= */

// Saludo con el nombre del usuario que inició sesión
const saludo = document.querySelector('#saludo');
const usuario = leerUsuario();

if (usuario && usuario.nombreUsuario) {
    saludo.textContent = `Hola, ${usuario.nombreUsuario} 👋`;
}

if (usuario && usuario.nombre) {
    saludo.textContent = `Hola, ${usuario.nombre} 👋`;
}

// pal admin solamente
const enlaceCrearDisco = document.querySelector('#crear-disco');

if (usuario && usuario.rol === 'Administrador') {
    enlaceCrearDisco.hidden = false;
}

// Un mismo álbum puede estar varias veces (vinilo, CD, usado...): se deja solo el primero
function sinRepetir(discos) {
    const vistos = new Set();
    return discos.filter(disco => {
        const clave = `${disco.nombre}|${disco.artista}`.toLowerCase();
        if (vistos.has(clave)) return false;
        vistos.add(clave);
        return true;
    });
}

// El banner del "álbum del mes" lleva a la página de detalle de su vinilo
function enlazarAlbumDelMes(discos) {
    const album = discos.find(d => d.nombre === 'Un Verano Sin Ti' && d.formato === 'Vinilo')
        || discos.find(d => d.nombre === 'Un Verano Sin Ti');
    if (album) {
        document.querySelector('#album-mes').href = `detalle.html?id=${album._id}`;
    }
}

// Novedades: discos de la tienda (GET /api/discos), del más reciente al más antiguo.
// Si ningún disco está marcado como novedad, se muestran los 8 más recientes.
async function cargarNovedades() {
    const contenedor = document.querySelector('#novedades');

    try {
        const discos = await obtenerDiscos();
        enlazarAlbumDelMes(discos);

        const marcados = discos.filter(disco => disco.novedad);
        const novedades = sinRepetir(marcados.length > 0 ? marcados : discos)
            .sort((a, b) => b.añoLanzamiento - a.añoLanzamiento)
            .slice(0, 8);

        contenedor.innerHTML = '';
        novedades.forEach(disco => {
            contenedor.appendChild(crearTarjetaDisco(disco));
        });
    } catch (error) {
        mostrarError(contenedor, error);
    }
}

// "Del museo": las piezas con historia (GET /api/historia), en orden de salida
async function cargarMuseo() {
    try {
        const piezas = await obtenerHistorias();
        pintarMuseo(piezas.slice(0, 4));   // solo una probadita: las 4 más antiguas
    } catch (error) {
        console.error(error);
        document.querySelector('#seccion-museo').hidden = true;
    }
}

// Sección "Del museo": tarjetas cortas que llevan a historia-disco.html
function pintarMuseo(piezas) {
    const contenedor = document.querySelector('#museo');

    contenedor.innerHTML = '';
    piezas.forEach(pieza => {
        const articulo = document.createElement('article');
        articulo.className = 'pieza-mini';
        articulo.innerHTML = `
            <a href="historia-disco.html?id=${pieza._id}" class="pieza-portada${claseImagen(pieza)}" style="${estiloPortada(pieza)}" aria-label="Historia de ${pieza.nombre}">
                ${imagenPortada(pieza)}
            </a>
            <div>
                <span class="pieza-anio">${pieza.añoLanzamiento}</span>
                <h3>${pieza.nombre}</h3>
                <p class="pieza-artista">${pieza.artista}</p>
                <p>${pieza.historia}</p>
                <a href="historia-disco.html?id=${pieza._id}" class="enlace">Leer su historia →</a>
            </div>
        `;
        contenedor.appendChild(articulo);
    });
}

cargarNovedades();
cargarMuseo();
