'use strict';

const MODO_DEMO = false;
const URL_GUARDAR = '../php/guardarCliente.php';

function $(id) {
  return document.getElementById(id);
}

const REGLAS = {
  usuario: {
    re: /^[A-Za-z][A-Za-z0-9_]{3,19}$/,
    msg: 'Usa de 4 a 20 caracteres: empieza con letra y solo letras, números o guion bajo.'
  },
  correo: {
    re: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/,
    msg: 'Escribe un correo válido, por ejemplo alumno@ipn.mx.'
  },
  contrasena: {
    re: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)\S{8,20}$/,
    msg: 'Usa de 8 a 20 caracteres, con mayúscula, minúscula y número, sin espacios.'
  }
};

const form = $('formRegistro');
const campos = [$('usuario'), $('correo'), $('contrasena'), $('confirmar')];
const resumenErrores = $('resumenErrores');
let datos = null;


function pintar(campo, mensaje) {
  $(campo.id + '-error').textContent = mensaje;
  campo.classList.toggle('is-invalid', mensaje !== '');
  campo.classList.toggle('is-valid', mensaje === '');
}

function validarCampo(campo) {
  const valor = campo.value.trim();
  let mensaje = '';

  if (valor === '') {
    mensaje = 'Este campo es obligatorio.';
  } else if (campo.id === 'confirmar') {
    if (campo.value !== $('contrasena').value) mensaje = 'Las contraseñas no coinciden.';
  } else if (!REGLAS[campo.id].re.test(valor)) {
    mensaje = REGLAS[campo.id].msg;
  }

  pintar(campo, mensaje);
  return mensaje === '';
}

function activarValidacion(campo) {
  campo.addEventListener('input', function () {
    if (campo.dataset.tocado) validarCampo(campo);
    if (campo.id === 'contrasena' && $('confirmar').dataset.tocado) validarCampo($('confirmar'));
  });
  campo.addEventListener('blur', function () {
    campo.dataset.tocado = '1';
    validarCampo(campo);
  });
}
campos.forEach(activarValidacion);

document.querySelectorAll('.sin-blur').forEach(function (boton) {
  boton.addEventListener('mousedown', function (e) {
    e.preventDefault();
  });
});

$('verContrasena').addEventListener('change', function (e) {
  const tipo = e.target.checked ? 'text' : 'password';
  $('contrasena').type = tipo;
  $('confirmar').type = tipo;
});

function mostrarSeccion(id) {
  ['seccionFormulario', 'seccionConfirmacion', 'seccionExito'].forEach(function (s) {
    $(s).hidden = (s !== id);
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function negrita(texto) {
  const s = document.createElement('strong');
  s.textContent = texto;
  return s;
}

function crearFila(etiqueta, valor) {
  const p = document.createElement('p');
  p.append(negrita(etiqueta + ':'), ' ', valor);
  return p;
}

function mostrarConfirmacion(d) {
  const saludo = document.createElement('p');
  saludo.className = 'fs-5';
  saludo.append('Hola “', negrita(d.usuario), '”, los datos de tu registro son:');

  const puntos = '•'.repeat(d.contrasena.length);

  $('datosConfirmacion').replaceChildren(
    saludo,
    crearFila('Usuario', d.usuario),
    crearFila('Correo', d.correo),
    crearFila('Contraseña', puntos)
  );
  $('errorGuardado').hidden = true;
  mostrarSeccion('seccionConfirmacion');
}

form.addEventListener('submit', function (e) {
  e.preventDefault();

  const invalidos = campos.filter(function (c) {
    return !validarCampo(c);
  });

  if (invalidos.length > 0) {
    const nombres = invalidos.map(function (c) {
      return form.querySelector('label[for="' + c.id + '"]').textContent.replace(' *', '');
    });
    resumenErrores.textContent = 'Revisa ' + (invalidos.length === 1 ? 'el campo' : 'los campos') +
      ': ' + nombres.join(', ') + '.';
    resumenErrores.hidden = false;
    invalidos[0].focus();
    return;
  }
  resumenErrores.hidden = true;

  datos = {
    usuario: $('usuario').value.trim(),
    correo: $('correo').value.trim(),
    contrasena: $('contrasena').value
  };
  mostrarConfirmacion(datos);
});

form.addEventListener('reset', function () {
  setTimeout(function () {
    campos.forEach(function (c) {
      c.classList.remove('is-valid', 'is-invalid');
      $(c.id + '-error').textContent = '';
      delete c.dataset.tocado;
    });
    $('contrasena').type = 'password';
    $('confirmar').type = 'password';
    resumenErrores.hidden = true;
  }, 0);
});

$('btnModificar').addEventListener('click', function () {
  mostrarSeccion('seccionFormulario');
});

async function guardarCliente(d) {
  if (MODO_DEMO) {
    await new Promise(function (resolve) { setTimeout(resolve, 400); });
    return;
  }

  const fd = new FormData();
  fd.append('usuario', d.usuario);
  fd.append('correo', d.correo);
  fd.append('contrasena', d.contrasena);

  const resp = await fetch(URL_GUARDAR, { method: 'POST', body: fd });
  let json = {};
  try { json = await resp.json(); } catch (e) { }
  if (!resp.ok || !json.ok) throw new Error(json.mensaje || 'El servidor no pudo guardar el registro.');
}

$('btnAceptar').addEventListener('click', async function () {
  const boton = $('btnAceptar');
  boton.disabled = true;
  $('errorGuardado').hidden = true;

  try {
    await guardarCliente(datos);
    form.reset();
    datos = null;
    mostrarSeccion('seccionExito');
  } catch (err) {
    $('errorGuardado').textContent = 'No se pudo guardar. ' + err.message;
    $('errorGuardado').hidden = false;
  } finally {
    boton.disabled = false;
  }
});