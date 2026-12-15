
const mongoose = require('mongoose');
const Disco = require('../models/disco');
const Pedido = require('../models/pedido');
const Carrito = require('../models/carrito');

// Mismas reglas de envío que muestra el carrito (js/carrito.js)
const ENVIO_GRATIS_DESDE = 999;
const COSTO_ENVIO = 99;

// Error con código HTTP para que lo responda el middleware de errores
const crearError = (status, mensaje) => {
    const error = new Error(mensaje);
    error.status = status;
    return error;
};

// Revisa el cuerpo { articulos: [{ id, cantidad }] } y junta ids repetidos
const leerArticulos = (cuerpo) => {
    const articulos = cuerpo && cuerpo.articulos;

    if (!Array.isArray(articulos) || articulos.length === 0) {
        throw crearError(400, 'El carrito está vacío');
    }

    const cantidades = new Map();

    for (const articulo of articulos) {
        const id = String(articulo && articulo.id);
        const cantidad = Number(articulo && articulo.cantidad);

        if (!mongoose.isValidObjectId(id) || !Number.isInteger(cantidad) || cantidad < 1) {
            throw crearError(400, 'Hay un artículo inválido en el carrito');
        }

        cantidades.set(id, (cantidades.get(id) || 0) + cantidad);
    }

    return [...cantidades].map(([id, cantidad]) => ({ id, cantidad }));
};

// La BD exige un usuarioId en cada pedido. Sale del token del login
// (verificarToken lo guarda en req.usuario), así nadie compra a nombre de otro.
const idUsuario = (req) => {
    const id = req.usuario && req.usuario.id;
    if (!mongoose.isValidObjectId(id)) {
        throw crearError(401, 'Tu sesión no es válida, vuelve a iniciar sesión');
    }
    return id;
};

// Regresa el stock que ya se había restado si la compra no se pudo completar
const devolverStock = async (apartados) => {
    await Promise.all(apartados.map(({ id, cantidad }) =>
        Disco.updateOne({ _id: id }, { $inc: { stock: cantidad } })
    ));
};

// POST /api/pedidos
// Resta del stock lo que se compró y guarda el pedido.
const crearPedido = async (req, res) => {
    const usuarioId = idUsuario(req);
    const articulos = leerArticulos(req.body);
    const apartados = [];   // lo que ya se restó, por si hay que devolverlo
    const productos = [];

    try {
        for (const { id, cantidad } of articulos) {
            // Solo resta si alcanzan las copias. Al ser una sola operación,
            // dos compras al mismo tiempo no pueden dejar el stock en negativo.
            const disco = await Disco.findOneAndUpdate(
                { _id: id, stock: { $gte: cantidad } },
                { $inc: { stock: -cantidad } }
            );

            if (!disco) {
                const existente = await Disco.findById(id);

                if (!existente) {
                    throw crearError(404, 'Uno de los discos del carrito ya no existe');
                }

                throw crearError(409, existente.stock === 0
                    ? `"${existente.nombre}" ya no tiene copias disponibles`
                    : existente.stock === 1
                        ? `Solo queda 1 copia de "${existente.nombre}"`
                        : `Solo quedan ${existente.stock} copias de "${existente.nombre}"`);
            }

            apartados.push({ id, cantidad });
            productos.push({
                discoId: disco._id,
                nombre: disco.nombre,
                artista: disco.artista,
                precio: disco.precio,
                cantidad,
                subtotal: disco.precio * cantidad
            });
        }

        const subtotal = productos.reduce((suma, p) => suma + p.subtotal, 0);
        const envio = subtotal >= ENVIO_GRATIS_DESDE ? 0 : COSTO_ENVIO;

        const pedido = await Pedido.create({
            numero: 'RP-' + Date.now().toString(36).toUpperCase(),
            usuarioId,
            productos,
            subtotal,
            envio,
            total: subtotal + envio
        });

        // El carrito de la compra queda como "completado"; el siguiente disco que
        // agregue el usuario empieza un carrito nuevo. Si esto fallara, el pedido
        // ya está guardado, así que no se devuelve el stock.
        try {
            await Carrito.updateOne({ usuarioId, estado: 'activo' }, { $set: { estado: 'completado' } });
        } catch (error) {
            console.error('No se pudo cerrar el carrito:', error.message);
        }

        res.status(201).json({
            mensaje: 'Compra realizada con éxito',
            pedido
        });
    } catch (error) {
        await devolverStock(apartados);
        throw error;
    }
};

module.exports = {
    crearPedido
};
