/* =========================================================
   RUIDOS PERDIDOS - contrasena.js
   Botón de "ojito" para ver u ocultar la contraseña.
   Se usa en login.html y registro.html.
   ========================================================= */

const ICONO_OJO = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/>
        <circle cx="12" cy="12" r="3"/>
    </svg>`;

const ICONO_OJO_TACHADO = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 19c-7 0-11-7-11-7a18.45 18.45 0 0 1 5.06-5.94"/>
        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 7 11 7a18.5 18.5 0 0 1-2.16 3.19"/>
        <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/>
        <line x1="1" y1="1" x2="23" y2="23"/>
    </svg>`;

// Envuelve el campo de contraseña y le pone el botón del ojito a la derecha
function agregarOjito(campo) {
    const envoltura = document.createElement('div');
    envoltura.className = 'con-ojito';
    campo.parentNode.insertBefore(envoltura, campo);
    envoltura.appendChild(campo);

    const boton = document.createElement('button');
    boton.type = 'button';   // para que no envíe el formulario
    boton.className = 'ver-contrasena';
    envoltura.appendChild(boton);

    function pintar() {
        const visible = campo.type === 'text';
        boton.innerHTML = visible ? ICONO_OJO_TACHADO : ICONO_OJO;
        boton.setAttribute('aria-label', visible ? 'Ocultar contraseña' : 'Mostrar contraseña');
        boton.title = visible ? 'Ocultar contraseña' : 'Mostrar contraseña';
        boton.setAttribute('aria-pressed', String(visible));
    }

    boton.addEventListener('click', () => {
        campo.type = campo.type === 'password' ? 'text' : 'password';
        pintar();
        campo.focus();
    });

    pintar();
}

document.querySelectorAll('input[type="password"]').forEach(agregarOjito);
