/* =========================================================
   RUIDOS PERDIDOS - catalogo.js
   Filtros, búsqueda y orden del catálogo
   ========================================================= */

const formulario = document.querySelector('#filtros');
const contenedor = document.querySelector('#resultados');
const textoTotal = document.querySelector('#total-resultados');
const selectGenero = document.querySelector('#genero');
const selectOrden = document.querySelector('#orden');
const rangoPrecio = document.querySelector('#precio');
const textoPrecio = document.querySelector('#precio-valor');
const textoPrecioMaximo = document.querySelector('#precio-maximo');

let discos = [];   // aquí se guardan todos los discos que llegan de la API (GET /api/discos)

// Para comparar textos sin importar mayúsculas, acentos ni guiones:
// "Hip-hop" → "hip hop",  "Electrónica" → "electronica"
function normalizar(texto) {
    return String(texto || '')
        .toLowerCase()
        .normalize('NFD').replace(/[̀-ͯ]/g, '')
        .replace(/-/g, ' ');
}

// En MongoDB un disco puede tener varios géneros: "Hard rock / Rock alternativo"
function generosDe(disco) {
    return disco.genero.split('/').map(genero => genero.trim()).filter(Boolean);
}

// ¿El disco es de ese género? "Rock" encuentra "Hard rock / Rock alternativo"
function coincideGenero(disco, genero) {
    return genero === 'Todos' || normalizar(disco.genero).includes(normalizar(genero));
}

function agregarOpcionGenero(genero) {
    const opcion = document.createElement('option');
    opcion.value = genero;
    opcion.textContent = genero;
    selectGenero.appendChild(opcion);
}

// Agrega al <select> un <option> por cada género que exista en los discos
function llenarGeneros() {
    const generos = [...new Set(discos.flatMap(generosDe))]
        .sort((a, b) => a.localeCompare(b, 'es'));

    generos.forEach(agregarOpcionGenero);
}

// El precio máximo del filtro se ajusta al disco más caro
function ajustarRangoPrecio() {
    const masCaro = Math.max(...discos.map(disco => disco.precio));
    const tope = Math.ceil(masCaro / 100) * 100;

    rangoPrecio.max = tope;
    rangoPrecio.setAttribute('value', tope);   // valor al que regresa "Limpiar filtros"
    rangoPrecio.value = tope;
    textoPrecioMaximo.textContent = formatoPrecio(tope);
}

// Si llegaste desde el menú (por ejemplo catalogo.html?genero=Rock) se aplican esos filtros
function leerFiltrosDeLaURL() {
    const parametros = new URLSearchParams(window.location.search);

    if (parametros.has('q')) {
        formulario.q.value = parametros.get('q');
        document.querySelector('.buscador input').value = parametros.get('q');
    }
    if (parametros.has('genero')) {
        const genero = parametros.get('genero');
        // Si viene del menú un género que no está en la lista (ej. "Metal"), se agrega
        const existe = [...selectGenero.options].some(opcion => opcion.value === genero);
        if (!existe) agregarOpcionGenero(genero);
        selectGenero.value = genero;
    }
    if (parametros.has('formato')) formulario.formato.value = parametros.get('formato');
    if (parametros.has('estado')) formulario.estado.value = parametros.get('estado');
}

function ordenar(lista, criterio) {
    const copia = [...lista];

    switch (criterio) {
        case 'precio-menor':
            copia.sort((a, b) => a.precio - b.precio);
            break;
        case 'precio-mayor':
            copia.sort((a, b) => b.precio - a.precio);
            break;
        case 'anio':
            copia.sort((a, b) => b.añoLanzamiento - a.añoLanzamiento);
            break;
        case 'titulo':
            copia.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
            break;
    }

    return copia;
}

function filtrar() {
    const texto = normalizar(formulario.q.value.trim());
    const genero = selectGenero.value;
    const formato = formulario.formato.value;
    const estado = formulario.estado.value;
    const precioMaximo = Number(rangoPrecio.value);

    textoPrecio.textContent = formatoPrecio(precioMaximo);

    const filtrados = discos.filter(disco =>
        (texto === '' ||
            normalizar(disco.nombre).includes(texto) ||
            normalizar(disco.artista).includes(texto) ||
            normalizar(disco.genero).includes(texto)) &&
        coincideGenero(disco, genero) &&
        (formato === 'Todos' || disco.formato === formato) &&
        (estado === 'Todos' || disco.estado === estado) &&
        disco.precio <= precioMaximo
    );

    pintarResultados(ordenar(filtrados, selectOrden.value));
}

function pintarResultados(lista) {
    contenedor.innerHTML = '';
    textoTotal.textContent = lista.length === 1 ? '1 disco encontrado' : `${lista.length} discos encontrados`;

    if (lista.length === 0) {
        contenedor.innerHTML = '<p class="mensaje-vacio">No encontramos discos con esos filtros. Prueba quitando alguno.</p>';
        return;
    }

    lista.forEach(disco => {
        contenedor.appendChild(crearTarjetaDisco(disco));
    });
}

/* ---------- Eventos ---------- */

// Cada vez que cambias algo en los filtros se vuelve a filtrar
formulario.addEventListener('input', filtrar);
selectOrden.addEventListener('change', filtrar);

// Que Enter en el buscador no recargue la página
formulario.addEventListener('submit', evento => evento.preventDefault());

// "Limpiar filtros": esperamos a que el formulario se reinicie y volvemos a filtrar
formulario.addEventListener('reset', () => {
    setTimeout(filtrar, 0);
});

/* ---------- Inicio ---------- */
async function iniciarCatalogo() {
    try {
        discos = await obtenerDiscos();
        llenarGeneros();
        ajustarRangoPrecio();
        leerFiltrosDeLaURL();
        filtrar();
    } catch (error) {
        textoTotal.textContent = '';
        mostrarError(contenedor, error);
    }
}

iniciarCatalogo();
