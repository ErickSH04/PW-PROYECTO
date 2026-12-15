
require('dotenv').config();
console.log('MongoDB URI cargada:', !!process.env.MONGODB_URI);

const app = require('./app');
const conectarDB = require('./config/baseDatos');

const PORT = process.env.PORT || 3000;

const iniciarServidor = async () => {
    await conectarDB();

    app.listen(PORT, () => {
        console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
    });
};

iniciarServidor();