
const mongoose = require('mongoose');

const conectarDB = async () => {
    try {
        // La URI de Atlas no trae el nombre de la base de datos, así que se indica aquí;
        // sin esto Mongoose se conecta a la base "test", que está vacía.
        await mongoose.connect(process.env.MONGODB_URI, {
            dbName: process.env.DB_NAME || 'ruidosPerdidos'
        });

        console.log(`Conexión con la base de datos exitosa (${mongoose.connection.name})`);
    } catch (error) {
        console.error('Error al conectar con MongoDB:', error.message);
        process.exit(1);
    }
};

module.exports = conectarDB;
