'use strict';

const MODO_DEMO = false;
const URL_GUARDAR = '../php/guardarProducto.php';

const MAX_IMAGEN_BYTES = 2 * 1024 * 1024;
let NOMBRE_USUARIO = document.body.dataset.usuario || 'Usuario';

fetch('../php/sesionUsuario.php', { credentials: 'same-origin' })
  .then((r) => r.json())
  .then((s) => { if (s.logueado && s.usuario) NOMBRE_USUARIO = s.usuario; })
  .catch(() => {});
const moneda = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });

const $ = (id) => document.getElementById(id);

const REGLAS = {
  codigo: {
    re: /^[A-Za-z0-9-]{3,12}$/,
    msg: 'Usa de 3 a 12 caracteres: letras, números o guion, sin espacios.'
  },
  nombre: {
    re: /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9][A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9 .,()\-"'#&%]{2,59}$/,
    msg: 'Escribe de 3 a 60 caracteres (letras, números y . , ( ) - " \' # & %).'
  },
  categoria: {
    re: /^(Ropa|Papelería|Accesorios)$/,
    msg: 'Selecciona una categoría.'
  },
  precio: {
    re: /^(?!0+(\.0+)?$)\d{1,6}(\.\d{1,2})?$/,
    msg: 'Escribe un precio mayor a 0, con máximo 2 decimales (ej. 150 o 150.50).'
  },
  existencias: {
    re: /^\d{1,6}$/,
    msg: 'Escribe un número entero (sin decimales ni signos).'
  },
  descripcion: {
    re: /^[^<>]{10,300}$/,
    msg: 'Escribe de 10 a 300 caracteres (no se permiten < ni >).'
  }
};

const RE_IMAGEN = /^[\w\-. ]{1,80}\.(jpe?g|jfif|png|webp)$/i;

function validarImagen(archivo) {
  if (!archivo) return 'Selecciona una imagen del producto.';
  if (!RE_IMAGEN.test(archivo.name)) {
    return 'Archivo no válido: usa JPG, PNG o WebP, con nombre sin acentos ni caracteres especiales.';
  }
  if (archivo.size > MAX_IMAGEN_BYTES) return 'La imagen pesa más de 2 MB.';
  return '';
}

function pintar(campo, mensaje) {
  $(`${campo.id}-error`).textContent = mensaje;
  campo.classList.toggle('is-invalid', mensaje !== '');
  campo.classList.toggle('is-valid', mensaje === '');
}

function validarCampo(campo) {
  let mensaje = '';
  if (campo.name === 'imagen') {
    mensaje = validarImagen(campo.files[0]);
  } else {
    const valor = campo.value.trim();
    if (valor === '') mensaje = 'Este campo es obligatorio.';
    else if (!REGLAS[campo.name].re.test(valor)) mensaje = REGLAS[campo.name].msg;
  }
  pintar(campo, mensaje);
  return mensaje === '';
}

const form = $('formProducto');
const campos = ['codigo', 'categoria', 'nombre', 'precio', 'existencias', 'descripcion', 'imagen'].map($);
const resumenErrores = $('resumenErrores');
const vistaPrevia = $('vistaPrevia');
let urlPrevia = null;
let datos = null;

function mostrarSeccion(id) {
  ['seccionFormulario', 'seccionConfirmacion', 'seccionExito'].forEach((s) => {
    $(s).hidden = s !== id;
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

campos.forEach((campo) => {
  const alCambiar = campo.tagName === 'SELECT' || campo.type === 'file';
  campo.addEventListener(alCambiar ? 'change' : 'input', () => {
    if (alCambiar || campo.dataset.tocado) validarCampo(campo);
  });
  campo.addEventListener('blur', () => {
    campo.dataset.tocado = '1';
    validarCampo(campo);
  });
});

document.querySelectorAll('.sin-blur').forEach((boton) => {
  boton.addEventListener('mousedown', (e) => e.preventDefault());
});

$('descripcion').addEventListener('input', (e) => {
  $('contador').textContent = `${e.target.value.length}/${e.target.maxLength}`;
});

function limpiarVistaPrevia() {
  if (urlPrevia) URL.revokeObjectURL(urlPrevia);
  urlPrevia = null;
  vistaPrevia.removeAttribute('src');
  vistaPrevia.hidden = true;
}

$('imagen').addEventListener('change', (e) => {
  limpiarVistaPrevia();
  const archivo = e.target.files[0];
  if (archivo && validarImagen(archivo) === '') {
    urlPrevia = URL.createObjectURL(archivo);
    vistaPrevia.src = urlPrevia;
    vistaPrevia.hidden = false;
  }
});

const negrita = (texto) => {
  const s = document.createElement('strong');
  s.textContent = texto;
  return s;
};

function mostrarConfirmacion(d) {
  const saludo = document.createElement('p');
  saludo.className = 'fs-5';
  saludo.append('Hola “', negrita(NOMBRE_USUARIO), '”, el producto que estás registrando es:');

  const filas = [
    ['Código', d.codigo],
    ['Nombre', d.nombre],
    ['Categoría', d.categoria],
    ['Precio', moneda.format(Number(d.precio))],
    ['Existencias', d.existencias],
    ['Descripción', d.descripcion],
    ['Imagen', d.imagen.name]
  ].map(([etiqueta, valor]) => {
    const p = document.createElement('p');
    p.append(negrita(`${etiqueta}:`), ' ', valor);
    return p;
  });

  $('datosConfirmacion').replaceChildren(saludo, ...filas);
  $('errorGuardado').hidden = true;
  mostrarSeccion('seccionConfirmacion');
}

form.addEventListener('submit', (e) => {
  e.preventDefault();

  const invalidos = campos.filter((c) => !validarCampo(c));
  if (invalidos.length) {
    const nombres = invalidos.map((c) => form.querySelector(`label[for="${c.id}"]`).textContent.replace(' *', ''));
    resumenErrores.textContent =
      `Revisa ${invalidos.length === 1 ? 'el campo' : 'los campos'}: ${nombres.join(', ')}.`;
    resumenErrores.hidden = false;
    invalidos[0].focus();
    return;
  }
  resumenErrores.hidden = true;

  datos = {
    codigo: $('codigo').value.trim(),
    nombre: $('nombre').value.trim(),
    categoria: $('categoria').value,
    precio: $('precio').value.trim(),
    existencias: $('existencias').value.trim(),
    descripcion: $('descripcion').value.trim(),
    imagen: $('imagen').files[0]
  };
  mostrarConfirmacion(datos);
});

form.addEventListener('reset', () => {
  setTimeout(() => {
    campos.forEach((c) => {
      c.classList.remove('is-valid', 'is-invalid');
      $(`${c.id}-error`).textContent = '';
      delete c.dataset.tocado;
    });
    $('contador').textContent = `0/${$('descripcion').maxLength}`;
    resumenErrores.hidden = true;
    limpiarVistaPrevia();
  }, 0);
});

$('btnModificar').addEventListener('click', () => mostrarSeccion('seccionFormulario'));

async function guardarProducto(d) {
  if (MODO_DEMO) {
    await new Promise((resolve) => setTimeout(resolve, 400));
    return;
  }

  const fd = new FormData();
  ['codigo', 'nombre', 'categoria', 'precio', 'existencias', 'descripcion'].forEach((k) => fd.append(k, d[k]));
  fd.append('imagen', d.imagen);

  const resp = await fetch(URL_GUARDAR, { method: 'POST', body: fd });
  let json = {};
  try { json = await resp.json(); } catch { }
  if (!resp.ok || !json.ok) throw new Error(json.mensaje || 'El servidor no pudo guardar el producto.');
}

$('btnAceptar').addEventListener('click', async () => {
  const boton = $('btnAceptar');
  boton.disabled = true;
  $('errorGuardado').hidden = true;
  try {
    await guardarProducto(datos);
    form.reset();
    datos = null;
    mostrarSeccion('seccionExito');
  } catch (err) {
    $('errorGuardado').textContent = `No se pudo guardar. ${err.message}`;
    $('errorGuardado').hidden = false;
  } finally {
    boton.disabled = false;
  }
});

$('btnOtro').addEventListener('click', () => mostrarSeccion('seccionFormulario'));