
const Disco = require('../models/disco');
const Pedido = require('../models/pedido');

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
        const id = Number(articulo && articulo.id);
        const cantidad = Number(articulo && articulo.cantidad);

        if (!Number.isInteger(id) || !Number.isInteger(cantidad) || cantidad < 1) {
            throw crearError(400, 'Hay un artículo inválido en el carrito');
        }

        cantidades.set(id, (cantidades.get(id) || 0) + cantidad);
    }

    return [...cantidades].map(([id, cantidad]) => ({ id, cantidad }));
};

// Regresa el stock que ya se había restado si la compra no se pudo completar
const devolverStock = async (apartados) => {
    await Promise.all(apartados.map(({ id, cantidad }) =>
        Disco.updateOne({ id }, { $inc: { stock: cantidad } })
    ));
};

// POST /api/pedidos
// Resta del stock lo que se compró y guarda el pedido.
const crearPedido = async (req, res) => {
    const articulos = leerArticulos(req.body);
    const apartados = [];   // lo que ya se restó, por si hay que devolverlo
    const detalle = [];

    try {
        for (const { id, cantidad } of articulos) {
            // Solo resta si alcanzan las copias. Al ser una sola operación,
            // dos compras al mismo tiempo no pueden dejar el stock en negativo.
            const disco = await Disco.findOneAndUpdate(
                { id, stock: { $gte: cantidad } },
                { $inc: { stock: -cantidad } }
            );

            if (!disco) {
                const existente = await Disco.findOne({ id });

                if (!existente) {
                    throw crearError(404, `El disco con id ${id} no existe`);
                }

                throw crearError(409, existente.stock === 0
                    ? `"${existente.titulo}" ya no tiene copias disponibles`
                    : existente.stock === 1
                        ? `Solo queda 1 copia de "${existente.titulo}"`
                        : `Solo quedan ${existente.stock} copias de "${existente.titulo}"`);
            }

            apartados.push({ id, cantidad });
            detalle.push({
                disco: id,
                titulo: disco.titulo,
                artista: disco.artista,
                precio: disco.precio,
                cantidad,
                subtotal: disco.precio * cantidad
            });
        }

        const piezas = detalle.reduce((suma, a) => suma + a.cantidad, 0);
        const subtotal = detalle.reduce((suma, a) => suma + a.subtotal, 0);
        const envio = subtotal >= ENVIO_GRATIS_DESDE ? 0 : COSTO_ENVIO;

        const pedido = await Pedido.create({
            numero: 'TM-' + Date.now().toString(36).toUpperCase(),
            articulos: detalle,
            piezas,
            subtotal,
            envio,
            total: subtotal + envio
        });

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
