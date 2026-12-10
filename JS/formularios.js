(() => {
  'use strict';

  const MODO_DEMO = false;
  const URL_GUARDAR_PRODUCTO = '../php/guardarProducto.php';
  const URL_DATOS_FORMULARIOS = '../php/obtener_datos_formularios.php';
  const URL_GUARDAR_OFERTA = '../php/guardar_oferta.php';

  const MAX_IMAGEN_BYTES = 2 * 1024 * 1024;
  const moneda = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });
  const $ = (id) => document.getElementById(id);

  let NOMBRE_USUARIO = document.body.dataset.usuario || 'Usuario';
  let categoriasCache = [];
  let productosCache = [];

  fetch('../php/sesionUsuario.php', { credentials: 'same-origin' })
    .then((r) => r.json())
    .then((s) => { if (s.logueado && s.usuario) NOMBRE_USUARIO = s.usuario; })
    .catch(() => {});

  // =========================================================
  // UTILIDADES COMPARTIDAS
  // =========================================================
  function pintar(campo, mensaje) {
    const cajaError = $(`${campo.id}-error`);
    if (cajaError) cajaError.textContent = mensaje;
    campo.classList.toggle('is-invalid', mensaje !== '');
    campo.classList.toggle('is-valid', mensaje === '');
    campo.setAttribute('aria-invalid', String(mensaje !== ''));
  }

  function limpiarEstadoCampo(campo) {
    const cajaError = $(`${campo.id}-error`);
    if (cajaError) cajaError.textContent = '';
    campo.classList.remove('is-valid', 'is-invalid');
    campo.removeAttribute('aria-invalid');
    delete campo.dataset.tocado;
  }

  function mostrarResumen(caja, texto) {
    caja.textContent = texto;
    caja.hidden = texto === '';
  }

  function resumenDeInvalidos(formulario, invalidos) {
    if (!invalidos.length) return '';
    const nombres = invalidos.map((c) =>
      formulario.querySelector(`label[for="${c.id}"]`).textContent.replace(' *', '').trim()
    );
    return `Revisa ${invalidos.length === 1 ? 'el campo' : 'los campos'}: ${nombres.join(', ')}.`;
  }

  function calcularPrecioOferta(precio, descuento) {
    return Math.round(precio * (100 - descuento)) / 100;
  }

  const negrita = (texto) => {
    const s = document.createElement('strong');
    s.textContent = texto;
    return s;
  };

  document.querySelectorAll('.sin-blur').forEach((boton) => {
    boton.addEventListener('mousedown', (e) => e.preventDefault());
  });

  // =========================================================
  // 1. FORMULARIO 1: REGISTRAR PRODUCTO (CON CONFIRMACIÓN)
  // =========================================================
  const REGLAS = {
    codigo: {
      re: /^[A-Za-z0-9-]{3,12}$/,
      msg: 'Usa de 3 a 12 caracteres: letras, números o guion, sin espacios.'
    },
    nombre: {
      re: /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9][A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9 .,()\-"'#&%]{2,59}$/,
      msg: 'Escribe de 3 a 60 caracteres (letras, números y . , ( ) - " \' # & %).'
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
  const RE_OPCIONAL = /^[^<>]{0,100}$/;

  function validarImagen(archivo) {
    if (!archivo) return 'Selecciona una imagen del producto.';
    if (!RE_IMAGEN.test(archivo.name)) {
      return 'Archivo no válido: usa JPG, PNG o WebP, con nombre sin acentos ni caracteres especiales.';
    }
    if (archivo.size > MAX_IMAGEN_BYTES) return 'La imagen pesa más de 2 MB.';
    return '';
  }

  function validarCampoProducto(campo) {
    let mensaje = '';

    if (campo.name === 'imagen') {
      mensaje = validarImagen(campo.files[0]);
    } else if (campo.name === 'tallas' || campo.name === 'colores') {
      const valor = campo.value.trim();
      if (valor === '') {
        limpiarEstadoCampo(campo);
        return true;
      }
      if (!RE_OPCIONAL.test(valor)) mensaje = 'Máximo 100 caracteres (no se permiten < ni >).';
    } else if (campo.name === 'categoria') {
      const valor = campo.value.trim();
      const valida = categoriasCache.length
        ? categoriasCache.some((c) => c.nombre === valor)
        : /^(Ropa|Papelería|Accesorios)$/.test(valor);
      if (valor === '' || !valida) mensaje = 'Selecciona una categoría.';
    } else {
      const valor = campo.value.trim();
      if (valor === '') {
        mensaje = 'Este campo es obligatorio.';
      } else if (!REGLAS[campo.name].re.test(valor)) {
        mensaje = REGLAS[campo.name].msg;
      } else if (
        campo.name === 'codigo' &&
        productosCache.some((p) => p.codigo.toLowerCase() === valor.toLowerCase())
      ) {
        mensaje = 'Ya existe un producto con ese código.';
      } else if (campo.name === 'precio' && Number(valor) > 100000) {
        mensaje = 'El precio no puede superar $100,000.';
      } else if (campo.name === 'existencias' && Number(valor) > 100000) {
        mensaje = 'La existencia no puede superar 100,000 piezas.';
      }
    }

    pintar(campo, mensaje);
    return mensaje === '';
  }

  const formProducto = $('formProducto');
  const selCategoria = $('categoria');
  const camposProducto = [
    'codigo', 'categoria', 'nombre', 'precio', 'existencias',
    'tallas', 'colores', 'descripcion', 'imagen'
  ].map($).filter(Boolean);
  const resumenErrores = $('resumenErrores');
  const vistaPrevia = $('vistaPrevia');
  let urlPrevia = null;
  let datosConfirmar = null;

  function mostrarSeccion(id) {
    ['seccionFormulario', 'seccionConfirmacion', 'seccionExito'].forEach((s) => {
      $(s).hidden = s !== id;
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  camposProducto.forEach((campo) => {
    const alCambiar = campo.tagName === 'SELECT' || campo.type === 'file';
    campo.addEventListener(alCambiar ? 'change' : 'input', () => {
      if (alCambiar || campo.dataset.tocado) validarCampoProducto(campo);
    });
    campo.addEventListener('blur', () => {
      campo.dataset.tocado = '1';
      validarCampoProducto(campo);
    });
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

  vistaPrevia.addEventListener('error', () => {
    limpiarVistaPrevia();
    pintar($('imagen'), 'El archivo no es una imagen válida.');
  });

  function mostrarConfirmacion(d) {
    const saludo = document.createElement('p');
    saludo.className = 'fs-5';
    saludo.append('Hola “', negrita(NOMBRE_USUARIO), '”, el producto que estás registrando es:');

    const listaDatos = [
      ['Código', d.codigo],
      ['Nombre', d.nombre],
      ['Categoría', d.categoria],
      ['Precio', moneda.format(Number(d.precio))],
      ['Existencias', d.existencias],
      ['Descripción', d.descripcion],
      ['Imagen', d.imagen.name]
    ];
    if (d.tallas) listaDatos.splice(5, 0, ['Tallas', d.tallas]);
    if (d.colores) listaDatos.splice(d.tallas ? 6 : 5, 0, ['Colores', d.colores]);

    const filas = listaDatos.map(([etiqueta, valor]) => {
      const p = document.createElement('p');
      p.append(negrita(`${etiqueta}:`), ' ', valor);
      return p;
    });

    $('datosConfirmacion').replaceChildren(saludo, ...filas);
    $('errorGuardado').hidden = true;
    mostrarSeccion('seccionConfirmacion');
  }

  formProducto.addEventListener('submit', (e) => {
    e.preventDefault();

    const invalidos = camposProducto.filter((c) => !validarCampoProducto(c));
    mostrarResumen(resumenErrores, resumenDeInvalidos(formProducto, invalidos));
    if (invalidos.length) {
      invalidos[0].focus();
      return;
    }

    datosConfirmar = {
      codigo: $('codigo').value.trim(),
      nombre: $('nombre').value.trim(),
      categoria: $('categoria').value,
      precio: $('precio').value.trim(),
      existencias: $('existencias').value.trim(),
      tallas: $('tallas') ? $('tallas').value.trim() : '',
      colores: $('colores') ? $('colores').value.trim() : '',
      descripcion: $('descripcion').value.trim(),
      imagen: $('imagen').files[0]
    };
    mostrarConfirmacion(datosConfirmar);
  });

  formProducto.addEventListener('reset', () => {
    setTimeout(() => {
      camposProducto.forEach(limpiarEstadoCampo);
      $('contador').textContent = `0/${$('descripcion').maxLength}`;
      mostrarResumen(resumenErrores, '');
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
    ['codigo', 'nombre', 'categoria', 'precio', 'existencias', 'tallas', 'colores', 'descripcion']
      .forEach((k) => fd.append(k, d[k]));
    fd.append('imagen', d.imagen);

    const resp = await fetch(URL_GUARDAR_PRODUCTO, {
      method: 'POST',
      body: fd,
      credentials: 'same-origin'
    });
    let json = {};
    try { json = await resp.json(); } catch { }
    if (!resp.ok || !json.ok) {
      throw new Error(json.mensaje || 'El servidor no pudo guardar el producto.');
    }
  }

  $('btnAceptar').addEventListener('click', async () => {
    const boton = $('btnAceptar');
    boton.disabled = true;
    $('errorGuardado').hidden = true;
    try {
      await guardarProducto(datosConfirmar);
      formProducto.reset();
      datosConfirmar = null;
      mostrarSeccion('seccionExito');
      // Actualiza el selector del Formulario 2 y los códigos existentes
      await cargarDatosFormularios();
    } catch (err) {
      $('errorGuardado').textContent = `No se pudo guardar. ${err.message}`;
      $('errorGuardado').hidden = false;
    } finally {
      boton.disabled = false;
    }
  });

  $('btnOtro').addEventListener('click', () => mostrarSeccion('seccionFormulario'));

  // =========================================================
  // 2. FORMULARIO 2: AGREGAR OFERTA
  // =========================================================
  const formOferta = $('form-oferta');
  const selProducto = $('oferta-producto');
  const inpDescuento = $('oferta-descuento');
  const resumenOferta = $('resumen-oferta');
  const cajaCalculo = $('oferta-calculo');
  const camposOferta = [selProducto, inpDescuento].filter(Boolean);

  function validarDescuentoValor(v) {
    if (v === '') return 'El descuento es obligatorio.';
    if (!/^\d+$/.test(v)) return 'Escribe un número entero, sin decimales ni signos.';
    const n = Number(v);
    if (n < 1 || n > 90) return 'El descuento debe estar entre 1% y 90%.';
    return '';
  }

  function validarCampoOferta(campo) {
    let mensaje = '';
    if (campo.validity && campo.validity.badInput) {
      mensaje = 'Escribe un número válido.';
    } else if (campo.name === 'producto') {
      if (productosCache.length === 0) mensaje = 'Primero registra un producto en el formulario 1.';
      else if (campo.value.trim() === '') mensaje = 'Selecciona un producto.';
    } else if (campo.name === 'descuento') {
      mensaje = validarDescuentoValor(campo.value.trim());
    }
    pintar(campo, mensaje);
    return mensaje === '';
  }

  camposOferta.forEach((campo) => {
    const alCambiar = campo.tagName === 'SELECT';
    campo.addEventListener(alCambiar ? 'change' : 'input', () => {
      if (alCambiar || campo.dataset.tocado) validarCampoOferta(campo);
    });
    campo.addEventListener('blur', () => {
      campo.dataset.tocado = '1';
      validarCampoOferta(campo);
    });
  });

  function mostrarResultadoOferta(titulo, imagen, nombreProducto, filas) {
    const contenedor = $('resultado-oferta');
    const h3 = document.createElement('h3');
    h3.className = 'h5 titulo-ipn mb-3';
    h3.textContent = titulo;

    const img = new Image();
    img.src = `../${imagen}`;
    img.alt = `Imagen de ${nombreProducto}`;
    img.className = 'vista-previa mb-3';

    const lista = document.createElement('dl');
    filas.forEach(([etiqueta, valor]) => {
      const dt = document.createElement('dt');
      dt.textContent = etiqueta;
      const dd = document.createElement('dd');
      dd.textContent = valor;
      lista.append(dt, dd);
    });

    contenedor.replaceChildren(h3, img, lista);
    contenedor.hidden = false;
  }

  function actualizarCalculo() {
    if (!cajaCalculo || !selProducto || !inpDescuento) return;
    const producto = productosCache.find((p) => p.codigo === selProducto.value);
    if (!producto || validarDescuentoValor(inpDescuento.value.trim()) !== '') {
      cajaCalculo.hidden = true;
      return;
    }
    const d = Number(inpDescuento.value);
    cajaCalculo.textContent =
      `Precio original ${moneda.format(producto.precio)} → ` +
      `con ${d}% de descuento: ${moneda.format(calcularPrecioOferta(producto.precio, d))}`;
    cajaCalculo.hidden = false;
  }

  if (selProducto && inpDescuento) {
    selProducto.addEventListener('change', actualizarCalculo);
    inpDescuento.addEventListener('input', actualizarCalculo);
  }

  if (formOferta) {
    formOferta.addEventListener('submit', async (e) => {
      e.preventDefault();

      const invalidos = camposOferta.filter((c) => !validarCampoOferta(c));
      mostrarResumen(resumenOferta, resumenDeInvalidos(formOferta, invalidos));
      if (invalidos.length) {
        invalidos[0].focus();
        return;
      }

      const boton = formOferta.querySelector('button[type="submit"]');
      boton.disabled = true;

      try {
        const respuesta = await fetch(URL_GUARDAR_OFERTA, {
          method: 'POST',
          body: new FormData(formOferta),
          credentials: 'same-origin'
        });
        let datos = {};
        try { datos = await respuesta.json(); } catch { }

        if (!respuesta.ok || !datos.ok) {
          throw new Error(datos.mensaje || 'Error al guardar la oferta.');
        }

        const o = datos.oferta;
        mostrarResultadoOferta(
          datos.reemplazada ? 'Oferta actualizada en el catálogo' : 'Oferta enviada al catálogo',
          o.imagen,
          o.nombre,
          [
            ['Producto', o.nombre],
            ['Código', o.codigo],
            ['Precio original', moneda.format(o.precioOriginal)],
            ['Descuento', `${o.descuento}%`],
            ['Precio con oferta', moneda.format(o.precioOferta)]
          ]
        );

        formOferta.reset();
      } catch (err) {
        mostrarResumen(resumenOferta, `No se pudo guardar la oferta. ${err.message}`);
      } finally {
        boton.disabled = false;
      }
    });

    formOferta.addEventListener('reset', () => {
      setTimeout(() => {
        camposOferta.forEach(limpiarEstadoCampo);
        if (cajaCalculo) cajaCalculo.hidden = true;
        mostrarResumen(resumenOferta, '');
      }, 0);
    });
  }

  // =========================================================
  // 3. CARGA INICIAL DE CATEGORÍAS Y PRODUCTOS DESDE LA BD
  // =========================================================
  function llenarSelectCategorias() {
    if (!selCategoria || !categoriasCache.length) return;
    const actual = selCategoria.value;
    selCategoria.replaceChildren(new Option('Selecciona una categoría', ''));
    // Usa el nombre como value para mantener compatibilidad con guardarProducto.php
    categoriasCache.forEach((c) => {
      selCategoria.add(new Option(c.nombre, c.nombre));
    });
    selCategoria.value = categoriasCache.some((c) => c.nombre === actual) ? actual : '';
  }

  function llenarSelectProductos() {
    if (!selProducto) return;
    const actual = selProducto.value;
    selProducto.replaceChildren(
      new Option(productosCache.length ? 'Selecciona un producto' : 'No hay productos registrados', '')
    );
    productosCache.forEach((p) => {
      selProducto.add(new Option(`${p.codigo} — ${p.nombre} (${moneda.format(p.precio)})`, p.codigo));
    });
    selProducto.value = productosCache.some((p) => p.codigo === actual) ? actual : '';
    if ($('aviso-sin-productos')) {
      $('aviso-sin-productos').hidden = productosCache.length > 0;
    }
  }

  async function cargarDatosFormularios() {
    try {
      const respuesta = await fetch(URL_DATOS_FORMULARIOS, { credentials: 'same-origin' });
      if (!respuesta.ok) throw new Error('No se pudieron cargar los datos.');
      const datos = await respuesta.json();
      categoriasCache = datos.categorias || [];
      productosCache = datos.productos || [];
      llenarSelectCategorias();
      llenarSelectProductos();
    } catch (err) {
      if (resumenOferta) {
        mostrarResumen(resumenOferta, 'No se pudo cargar la lista de productos desde la base de datos.');
      }
      console.error(err);
    }
  }

  cargarDatosFormularios();
})();
