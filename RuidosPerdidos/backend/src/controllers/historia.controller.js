const Disco = require('../models/disco');

// En la colección un mismo álbum puede estar varias veces (vinilo, CD, usado...).
// En el museo cada álbum es UNA pieza, así que se agrupan por nombre + artista.
const llaveAlbum = disco => `${disco.nombre}|${disco.artista}`.trim().toLowerCase();

// Arma la pieza del museo con todas las ediciones de un álbum.
// La primera edición (la que se registró primero) es la principal.
function crearPieza(ediciones) {
    const principal = ediciones[0];

    return {
        _id: principal._id,
        nombre: principal.nombre,
        artista: principal.artista,
        añoLanzamiento: principal.añoLanzamiento,
        genero: principal.genero,
        portada: principal.portada,
        descripcion: principal.descripcion,
        historia: principal.historia,
        // Las copias que se venden en la tienda
        ediciones: ediciones.map(disco => ({
            _id: disco._id,
            formato: disco.formato,
            estado: disco.estado,
            precio: disco.precio,
            stock: disco.stock,
            descripcion: disco.descripcion
        }))
    };
}

// Todas las piezas del museo en orden de salida (del año más antiguo al más reciente)
async function buscarPiezas() {
    // Solo los discos que tienen historia escrita
    const discos = await Disco
        .find({ historia: { $nin: [null, ''] } })
        .sort({ añoLanzamiento: 1, nombre: 1, _id: 1 });

    const grupos = new Map();
    discos.forEach(disco => {
        const llave = llaveAlbum(disco);
        if (!grupos.has(llave)) {
            grupos.set(llave, []);
        }
        grupos.get(llave).push(disco);
    });

    return [...grupos.values()].map(crearPieza);
}

// Datos cortos para los enlaces "pieza anterior" y "pieza siguiente"
const resumenPieza = pieza => pieza
    ? { _id: pieza._id, nombre: pieza.nombre, añoLanzamiento: pieza.añoLanzamiento }
    : null;

// GET /api/historia
// Regresa las piezas del museo para historia.html, en orden de salida
exports.obtenerHistorias = async (req, res, next) => {
    try {
        const piezas = await buscarPiezas();
        res.status(200).json(piezas);
    } catch (error) {
        next(error);
    }
};

// GET /api/historia/:id
// Regresa una pieza (con todas sus ediciones) para historia-disco.html.
// Sirve el id de cualquiera de sus ediciones. También trae la pieza anterior y la siguiente.
exports.obtenerHistoria = async (req, res, next) => {
    try {
        const disco = await Disco.findById(req.params.id);

        if (!disco || !disco.historia) {
            return res.status(404).json({ mensaje: 'Esta pieza no está en el museo' });
        }

        const piezas = await buscarPiezas();
        const posicion = piezas.findIndex(pieza =>
            pieza.ediciones.some(edicion => edicion._id.equals(disco._id))
        );

        res.status(200).json({
            ...piezas[posicion],
            posicion: posicion + 1,     // lugar de la pieza en la línea del tiempo
            total: piezas.length,
            anterior: resumenPieza(piezas[posicion - 1]),
            siguiente: resumenPieza(piezas[posicion + 1])
        });
    } catch (error) {
        next(error);   // si el id no tiene formato de Mongo, error.middleware responde 400
    }
};
