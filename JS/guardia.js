'use strict';

(async function () {
  const roles = (document.currentScript.dataset.roles || '').split(',');
  document.documentElement.style.visibility = 'hidden';
  try {
    const resp = await fetch('../php/sesionUsuario.php', { credentials: 'same-origin' });
    const sesion = await resp.json();
    if (sesion.logueado && roles.includes(sesion.rol)) {
      document.documentElement.style.visibility = '';
      return;
    }
  } catch (e) { }
  window.location.replace('personal.html');
})();