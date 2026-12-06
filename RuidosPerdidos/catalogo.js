/* =========================================================
   LA TORNAMESA - catalogo.js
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

let discos = [];   // aquí se guardan todos los discos que llegan del fetch

// Agrega al <select> un <option> por cada género que exista en los discos
function llenarGeneros() {
    const generos = [...new Set(discos.map(disco => disco.genero))].sort();

    generos.forEach(genero => {
        const opcion = document.createElement('option');
        opcion.value = genero;
        opcion.textContent = genero;
        selectGenero.appendChild(opcion);
    });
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
    if (parametros.has('genero')) selectGenero.value = parametros.get('genero');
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
            copia.sort((a, b) => b.anio - a.anio);
            break;
        case 'titulo':
            copia.sort((a, b) => a.titulo.localeCompare(b.titulo, 'es'));
            break;
    }

    return copia;
}

function filtrar() {
    const texto = formulario.q.value.trim().toLowerCase();
    const genero = selectGenero.value;
    const formato = formulario.formato.value;
    const estado = formulario.estado.value;
    const precioMaximo = Number(rangoPrecio.value);

    textoPrecio.textContent = formatoPrecio(precioMaximo);

    const filtrados = discos.filter(disco =>
        (texto === '' ||
            disco.titulo.toLowerCase().includes(texto) ||
            disco.artista.toLowerCase().includes(texto) ||
            disco.genero.toLowerCase().includes(texto)) &&
        (genero === 'Todos' || disco.genero === genero) &&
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
