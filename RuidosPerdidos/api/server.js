/* =========================================================
   LA TORNAMESA - API REST (Node.js + Express)

   Para arrancarla (desde la carpeta RuidosPerdidos):
       npm install      (solo la primera vez)
       npm start
   Luego abre http://localhost:3000 en el navegador.

   Rutas disponibles:
       GET /api/discos        -> lista de todos los discos (200)
       GET /api/discos/:id    -> un disco (200) o error (400 / 404)
   ========================================================= */

const express = require('express');
const fs = require('fs/promises');
const path = require('path');

const PUERTO = process.env.PORT || 3000;
const ARCHIVO_DISCOS = path.join(__dirname, '..', 'data', 'discos.json');

const app = express();

// Permite leer cuerpos JSON en las peticiones (lo usarán POST y PUT)
app.use(express.json());

/* ---------- Datos ----------
   Por ahora la "base de datos" es el archivo data/discos.json.
   Se lee en cada petición para que siempre esté actualizado. */
async function leerDiscos() {
    const contenido = await fs.readFile(ARCHIVO_DISCOS, 'utf8');
    return JSON.parse(contenido);
}

/* ---------- Rutas de la API ---------- */

// GET /api/discos -> todos los discos
app.get('/api/discos', async (req, res, next) => {
    try {
        const discos = await leerDiscos();
        res.status(200).json(discos);
    } catch (error) {
        next(error);
    }
});

// GET /api/discos/:id -> un solo disco
app.get('/api/discos/:id', async (req, res, next) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ error: 'El id debe ser un número entero positivo' });
        }

        const discos = await leerDiscos();
        const disco = discos.find(d => d.id === id);

        if (!disco) {
            return res.status(404).json({ error: `No existe un disco con id ${id}` });
        }

        res.status(200).json(disco);
    } catch (error) {
        next(error);
    }
});

// Cualquier otra ruta de /api que no exista -> 404 en JSON
app.use('/api', (req, res) => {
    res.status(404).json({ error: `Ruta no encontrada: ${req.method} ${req.originalUrl}` });
});

/* ---------- Páginas (front-end) ----------
   El mismo servidor entrega los HTML, CSS y JS de la tienda. */
app.use(express.static(path.join(__dirname, '..')));

// La raíz manda al inicio de sesión
app.get('/', (req, res) => {
    res.redirect('/pages/login.html');
});

/* ---------- Errores ----------
   Si algo falla en el servidor (por ejemplo, el JSON está dañado) -> 500 */
app.use((error, req, res, next) => {
    console.error(error);
    res.status(500).json({ error: 'Error interno del servidor' });
});

// Solo arranca el servidor si se ejecuta directamente (npm start).
// Así las pruebas pueden usar "app" sin dejar un servidor abierto.
if (require.main === module) {
    app.listen(PUERTO, () => {
        console.log(`La Tornamesa lista en http://localhost:${PUERTO}`);
    });
}

module.exports = app;
