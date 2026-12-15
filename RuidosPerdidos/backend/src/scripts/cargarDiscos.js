
// Copia los discos de data/discos.json a MongoDB.
// Uso: npm run cargar-discos
// OJO: borra los discos que haya y los vuelve a crear, así que también
// regresa el stock a como está en el JSON (útil para volver a probar compras).

require('dotenv').config();

const path = require('path');
const mongoose = require('mongoose');
const conectarDB = require('../config/baseDatos');
const Disco = require('../models/disco');

const discos = require(path.join(__dirname, '../../../data/discos.json'));

const cargarDiscos = async () => {
    await conectarDB();

    try {
        await Disco.deleteMany({});
        await Disco.insertMany(discos);
        console.log(`Se cargaron ${discos.length} discos en la base de datos`);
    } catch (error) {
        console.error('Error al cargar los discos:', error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

cargarDiscos();
