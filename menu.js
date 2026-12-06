/* =========================================================
   LA TORNAMESA - menu.js
   Saludo al usuario y discos de "Novedades"
   ========================================================= */

// Saludo con el nombre del usuario que inició sesión
const saludo = document.querySelector('#saludo');
const usuario = leerUsuario();

if (usuario && usuario.nombre) {
    saludo.textContent = `Hola, ${usuario.nombre} 👋`;
}

// Carga los discos y pinta solo los que están marcados como novedad
async function cargarNovedades() {
    const contenedor = document.querySelector('#novedades');

    try {
        const discos = await obtenerDiscos();
        // Los marcados como novedad, del más reciente al más antiguo
        const novedades = discos
            .filter(disco => disco.novedad)
            .sort((a, b) => b.anio - a.anio)
            .slice(0, 8);

        contenedor.innerHTML = '';
        novedades.forEach(disco => {
            contenedor.appendChild(crearTarjetaDisco(disco));
        });

        pintarMuseo(discos);
    } catch (error) {
        mostrarError(contenedor, error);
        document.querySelector('#seccion-museo').hidden = true;
    }
}

// Sección "Del museo": los discos que tienen historia
function pintarMuseo(discos) {
    const contenedor = document.querySelector('#museo');
    const clasicos = discos
        .filter(disco => disco.historia)
        .sort((a, b) => a.anio - b.anio);

    contenedor.innerHTML = '';
    clasicos.forEach(disco => {
        const pieza = document.createElement('article');
        pieza.className = 'pieza-mini';
        pieza.innerHTML = `
            <a href="historia-disco.html?id=${disco.id}" class="pieza-portada${claseImagen(disco)}" style="${estiloPortada(disco)}" aria-label="Historia de ${disco.titulo}">
                ${imagenPortada(disco)}
            </a>
            <div>
                <span class="pieza-anio">${disco.anio}</span>
                <h3>${disco.titulo}</h3>
                <p class="pieza-artista">${disco.artista}</p>
                <p>${disco.historia.resumen}</p>
                <a href="historia-disco.html?id=${disco.id}" class="enlace">Leer su historia →</a>
            </div>
        `;
        contenedor.appendChild(pieza);
    });
}

cargarNovedades();
