/* =========================================================
   LA TORNAMESA - Pruebas rápidas de la API
   Ejecutar con:  npm test
   Levanta la API en un puerto libre, hace las peticiones y se cierra sola.
   ========================================================= */

const app = require('./server');

const casos = [
    { ruta: '/api/discos', esperado: 200, revisar: datos => Array.isArray(datos) && datos.length > 0 },
    { ruta: '/api/discos/1', esperado: 200, revisar: datos => datos.id === 1 && datos.titulo },
    { ruta: '/api/discos/9999', esperado: 404, revisar: datos => datos.error },
    { ruta: '/api/discos/abc', esperado: 400, revisar: datos => datos.error },
    { ruta: '/api/no-existe', esperado: 404, revisar: datos => datos.error },
    { ruta: '/data/discos.json', esperado: 200, revisar: datos => Array.isArray(datos) },
    { ruta: '/pages/menu.html', esperado: 200, revisar: null },
    { ruta: '/js/comun.js', esperado: 200, revisar: null }
];

const servidor = app.listen(0, async () => {
    const base = `http://localhost:${servidor.address().port}`;
    let fallas = 0;

    for (const caso of casos) {
        const respuesta = await fetch(base + caso.ruta);
        const esJson = (respuesta.headers.get('content-type') || '').includes('application/json');
        const datos = esJson ? await respuesta.json() : await respuesta.text();
        const ok = respuesta.status === caso.esperado && (!caso.revisar || caso.revisar(datos));

        if (!ok) fallas++;
        console.log(`${ok ? 'OK   ' : 'FALLA'} GET ${caso.ruta} -> ${respuesta.status} (esperado ${caso.esperado})`);
    }

    console.log(fallas === 0 ? '\nTodas las pruebas pasaron' : `\n${fallas} prueba(s) fallaron`);
    servidor.close();
    process.exitCode = fallas === 0 ? 0 : 1;
});
