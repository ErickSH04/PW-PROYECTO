const mongoose = require('mongoose');
const Carrito = require('../models/carrito');
const Disco = require('../models/disco');

// Error con código HTTP; error.middleware lo responde en JSON
const crearError = (status, mensaje) => {
    const error = new Error(mensaje);
    error.status = status;
    return error;
};

// El id del usuario viene del token (verificarToken lo guarda en req.usuario)
const idUsuario = (req) => {
    const id = req.usuario && req.usuario.id;
    if (!mongoose.isValidObjectId(id)) {
        throw crearError(401, 'Tu sesión no es válida, vuelve a iniciar sesión');
    }
    return id;
};

const validarDiscoId = (discoId) => {
    if (!mongoose.isValidObjectId(discoId)) {
        throw crearError(400, 'El id del disco no es válido');
    }
};

// Acepta 1, 2, 3... (también "2" si viene como texto)
const leerCantidad = (valor, porDefecto) => {
    const cantidad = valor === undefined ? porDefecto : Number(valor);
    if (!Number.isInteger(cantidad) || cantidad < 1) {
        throw crearError(400, 'La cantidad debe ser un número entero mayor a 0');
    }
    return cantidad;
};

// Revisa que el disco exista y que alcancen las copias (el stock no se aparta,
// se resta hasta que se hace el pedido)
const revisarStock = async (discoId, cantidad) => {
    const disco = await Disco.findById(discoId).lean();
    if (!disco) {
        throw crearError(404, 'El disco no existe');
    }
    if (cantidad > disco.stock) {
        throw crearError(409, disco.stock === 0
            ? `"${disco.nombre}" está agotado`
            : `Solo hay ${disco.stock} copias de "${disco.nombre}"`);
    }
};

const carritoActivo = (usuarioId) => Carrito.findOne({ usuarioId, estado: 'activo' });

// Respuesta con los datos de cada disco, subtotales y total
const formatearCarrito = async (carrito) => {
    if (!carrito) {
        return { productos: [], totalArticulos: 0, total: 0 };
    }

    await carrito.populate('productos.discoId', 'nombre artista precio stock portada formato estado');

    const productos = carrito.productos
        .filter(p => p.discoId)   // por si borraron un disco que estaba en el carrito
        .map(p => ({
            discoId: p.discoId._id,
            nombre: p.discoId.nombre,
            artista: p.discoId.artista,
            portada: p.discoId.portada,
            formato: p.discoId.formato,
            estado: p.discoId.estado,
            precio: p.discoId.precio,
            stock: p.discoId.stock,
            cantidad: p.cantidad,
            subtotal: p.discoId.precio * p.cantidad
        }));

    return {
        _id: carrito._id,
        estado: carrito.estado,
        productos,
        totalArticulos: productos.reduce((suma, p) => suma + p.cantidad, 0),
        total: productos.reduce((suma, p) => suma + p.subtotal, 0),
        fechaCreacion: carrito.fechaCreacion,
        fechaActualizacion: carrito.fechaActualizacion
    };
};

// GET /api/carrito → el carrito activo del usuario
exports.obtenerCarrito = async (req, res, next) => {
    try {
        const carrito = await carritoActivo(idUsuario(req));
        res.status(200).json(await formatearCarrito(carrito));
    } catch (error) {
        next(error);
    }
};

// POST /api/carrito  { discoId, cantidad } → agrega un disco (si ya estaba, suma la cantidad)
exports.agregarDisco = async (req, res, next) => {
    try {
        const usuarioId = idUsuario(req);
        const { discoId } = req.body || {};
        validarDiscoId(discoId);
        const cantidad = leerCantidad(req.body.cantidad, 1);

        let carrito = await carritoActivo(usuarioId);
        if (!carrito) {
            carrito = new Carrito({ usuarioId, productos: [] });
        }

        const existente = carrito.productos.find(p => p.discoId.equals(discoId));
        const cantidadFinal = (existente ? existente.cantidad : 0) + cantidad;
        await revisarStock(discoId, cantidadFinal);

        if (existente) {
            existente.cantidad = cantidadFinal;
        } else {
            carrito.productos.push({ discoId, cantidad });
        }

        await carrito.save();
        res.status(existente ? 200 : 201).json(await formatearCarrito(carrito));
    } catch (error) {
        next(error);
    }
};

// PUT /api/carrito/:discoId  { cantidad } → cambia la cantidad de un disco
exports.actualizarCantidad = async (req, res, next) => {
    try {
        const usuarioId = idUsuario(req);
        const { discoId } = req.params;
        validarDiscoId(discoId);
        const cantidad = leerCantidad((req.body || {}).cantidad);

        const carrito = await carritoActivo(usuarioId);
        const producto = carrito && carrito.productos.find(p => p.discoId.equals(discoId));
        if (!producto) {
            throw crearError(404, 'Ese disco no está en tu carrito');
        }

        await revisarStock(discoId, cantidad);
        producto.cantidad = cantidad;

        await carrito.save();
        res.status(200).json(await formatearCarrito(carrito));
    } catch (error) {
        next(error);
    }
};

// DELETE /api/carrito/:discoId → quita un disco del carrito
exports.quitarDisco = async (req, res, next) => {
    try {
        const usuarioId = idUsuario(req);
        const { discoId } = req.params;
        validarDiscoId(discoId);

        const carrito = await carritoActivo(usuarioId);
        const posicion = carrito ? carrito.productos.findIndex(p => p.discoId.equals(discoId)) : -1;
        if (posicion === -1) {
            throw crearError(404, 'Ese disco no está en tu carrito');
        }

        carrito.productos.splice(posicion, 1);
        await carrito.save();
        res.status(200).json(await formatearCarrito(carrito));
    } catch (error) {
        next(error);
    }
};

// DELETE /api/carrito → vacía el carrito
exports.vaciarCarrito = async (req, res, next) => {
    try {
        const carrito = await carritoActivo(idUsuario(req));

        if (carrito) {
            carrito.productos = [];
            await carrito.save();
        }
        res.status(200).json(await formatearCarrito(carrito));
    } catch (error) {
        next(error);
    }
};
