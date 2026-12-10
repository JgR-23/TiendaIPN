'use strict';

const RE_USUARIO = /^[A-Za-z][A-Za-z0-9_]{3,19}$/;
const RE_PASSWORD = /^\S{8,20}$/;

const formPersonal = document.getElementById('formPersonal');
const campoUsuario = document.getElementById('usuario');
const campoPassword = document.getElementById('password');

function pintarCampo(campo, mensaje) {
  document.getElementById(campo.id + '-error').textContent = mensaje;
  campo.classList.toggle('is-invalid', mensaje !== '');
  campo.classList.toggle('is-valid', mensaje === '');
}

function validarCampo(campo, regex, mensajeError) {
  const valor = campo.value.trim();
  let mensaje = '';
  if (valor === '') mensaje = 'Este campo es obligatorio.';
  else if (!regex.test(valor)) mensaje = mensajeError;
  pintarCampo(campo, mensaje);
  return mensaje === '';
}

function validarUsuario() {
  return validarCampo(campoUsuario, RE_USUARIO,
    'Usa de 4 a 20 caracteres: empieza con letra y solo letras, números o guion bajo.');
}

function validarPassword() {
  return validarCampo(campoPassword, RE_PASSWORD,
    'La contraseña debe tener de 8 a 20 caracteres, sin espacios.');
}

campoUsuario.addEventListener('blur', validarUsuario);
campoPassword.addEventListener('blur', validarPassword);

formPersonal.addEventListener('submit', function (event) {
  const usuarioOk = validarUsuario();
  const passwordOk = validarPassword();
  if (!usuarioOk || !passwordOk) event.preventDefault();
});

const MENSAJES_LOGIN = {
  campos: 'Escribe tu usuario y tu contraseña.',
  credenciales: 'Usuario o contraseña incorrectos.',
  rol: 'Esa cuenta es de cliente. Inicia sesión desde la página de Inicio.'
};
const codigoError = new URLSearchParams(window.location.search).get('error');
if (codigoError && MENSAJES_LOGIN[codigoError]) {
  const aviso = document.getElementById('loginError');
  aviso.textContent = MENSAJES_LOGIN[codigoError];
  aviso.hidden = false;
}
