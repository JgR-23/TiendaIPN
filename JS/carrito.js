'use strict';

(function () {
  const moneda = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });

  let sesion = { tipo: 'visitante', usuario: '', rol: '' };
  let sesionLista = false;
  let clave = 'carritoIPN_invitado';

  function archivoActual() {
    return (window.location.pathname.split('/').pop() || 'inicio.html').toLowerCase();
  }
  function escapar(texto) {
    const d = document.createElement('div');
    d.textContent = texto;
    return d.innerHTML;
  }
  function paginaPanel() {
    return (sesion.rol === 'admin' || sesion.rol === 'administrador') ? 'admin.html' : 'formularios.html';
  }

  async function leerSesion() {
    try {
      const resp = await fetch('../php/sesionUsuario.php', { credentials: 'same-origin' });
      const datos = await resp.json();
      if (datos.logueado) {
        sesion = { tipo: datos.tipo, usuario: datos.usuario, rol: datos.rol };
      }
    } catch (e) { }
    clave = 'carritoIPN_' + (sesion.usuario || 'invitado');
  }

  function marcarActivo() {
    const actual = archivoActual();
    document.querySelectorAll('#menuPrincipal a.nav-link').forEach(function (a) {
      const destino = (a.getAttribute('href') || '').split('?')[0].toLowerCase();
      const activo = destino === actual;
      a.classList.toggle('active', activo);
      if (activo) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  function construirMenu() {
    const item = document.getElementById('menuSesion');
    if (item) {
      let html;
      if (sesion.tipo === 'cliente') {
        html =
          '<li class="nav-item"><span class="nav-link pe-none">Hola, <strong>' + escapar(sesion.usuario) + '</strong></span></li>' +
          '<li class="nav-item"><a class="nav-link" href="../php/cerrar.php">Cerrar sesión</a></li>';
      } else if (sesion.tipo === 'personal') {
        html =
          '<li class="nav-item"><a class="nav-link" href="' + paginaPanel() + '">Panel</a></li>' +
          '<li class="nav-item"><a class="nav-link" href="../php/cerrar.php">Cerrar sesión</a></li>';
      } else {
        const hayModal = document.getElementById('staticBackdrop');
        html = '<li class="nav-item"><a class="nav-link" ' +
          (hayModal ? 'href="#" data-bs-toggle="modal" data-bs-target="#staticBackdrop"' : 'href="Inicio.html?login=1"') +
          '>Iniciar sesión</a></li>';
      }
      item.outerHTML = html;
    }
    marcarActivo();

    const btnCarrito = document.getElementById('btnCarrito');
    if (btnCarrito && sesion.tipo === 'cliente') {
      btnCarrito.classList.remove('d-none');
      btnCarrito.classList.add('d-flex');
    }
  }

  function leer() {
    try { return JSON.parse(localStorage.getItem(clave)) || []; } catch (e) { return []; }
  }
  function guardar(carrito) {
    try { localStorage.setItem(clave, JSON.stringify(carrito)); } catch (e) { }
    actualizarNumero();
  }
  function totalPiezas() {
    return leer().reduce(function (suma, p) { return suma + p.cantidad; }, 0);
  }
  function actualizarNumero() {
    document.querySelectorAll('[data-cart-count]').forEach(function (el) {
      el.textContent = totalPiezas();
    });
  }
  function agregar(producto) {
    const carrito = leer();
    const existente = carrito.find(function (p) { return p.id === producto.id; });
    if (existente) existente.cantidad += 1;
    else carrito.push({ id: producto.id, nombre: producto.nombre, precio: producto.precio, imagen: producto.imagen, cantidad: 1 });
    guardar(carrito);
  }

  function prepararCatalogo() {
    if (archivoActual() !== 'catalogo.html') return;

    const btnRegresar = document.getElementById('btnRegresar');
    if (btnRegresar && sesion.tipo === 'personal') btnRegresar.href = paginaPanel();

    if (sesion.tipo === 'personal') return;

    document.querySelectorAll('.card.h-100').forEach(function (tarjeta) {
      const titulo = tarjeta.querySelector('.card-title');
      const precioTxt = tarjeta.querySelector('.card-text');
      const img = tarjeta.querySelector('img');
      const cuerpo = tarjeta.querySelector('.card-body');
      if (!titulo || !precioTxt || !cuerpo) return;

      // Evita duplicar el botón si ya se agregó en esta tarjeta
      if (cuerpo.querySelector('[data-btn-carrito]')) return;

      const precio = tarjeta.dataset.precio
        ? parseFloat(tarjeta.dataset.precio)
        : parseFloat(precioTxt.textContent.replace(/[$,\s]/g, ''));
      if (isNaN(precio)) return;

      if (sesion.tipo !== 'cliente') {
        const enlace = document.createElement('a');
        enlace.href = 'Inicio.html?login=1';
        enlace.className = 'btn btn-outline-primary ms-2';
        enlace.textContent = 'Agregar al carrito';
        enlace.dataset.btnCarrito = '1';
        cuerpo.appendChild(enlace);
        return;
      }

      const boton = document.createElement('button');
      boton.type = 'button';
      boton.className = 'btn btn-outline-primary ms-2';
      boton.textContent = 'Agregar al carrito';
      boton.dataset.btnCarrito = '1';
      boton.addEventListener('click', function () {
        agregar({
          id: titulo.textContent.trim(),
          nombre: titulo.textContent.trim(),
          precio: precio,
          imagen: img ? img.getAttribute('src') : ''
        });
        boton.textContent = '¡Agregado!';
        boton.disabled = true;
        setTimeout(function () {
          boton.textContent = 'Agregar al carrito';
          boton.disabled = false;
        }, 900);
      });
      cuerpo.appendChild(boton);
    });
  }

  function protegerCarrito() {
    if (!document.getElementById('listaCarrito')) return true;
    if (sesion.tipo === 'cliente') return true;
    window.location.replace(sesion.tipo === 'personal' ? 'catalogo.html' : 'Inicio.html?login=1');
    return false;
  }

  function dibujarCarrito() {
    const zona = document.getElementById('listaCarrito');
    if (!zona) return;
    const carrito = leer();

    if (!carrito.length) {
      zona.innerHTML = '<p class="mb-0">Tu carrito está vacío. <a href="catalogo.html">Ir al catálogo</a></p>';
      return;
    }

    let total = 0;
    const filas = carrito.map(function (p, i) {
      const subtotal = p.precio * p.cantidad;
      total += subtotal;
      return '<tr>' +
        '<td><img src="' + escapar(p.imagen) + '" alt="" width="56" height="56" style="object-fit:cover"> ' + escapar(p.nombre) + '</td>' +
        '<td>' + moneda.format(p.precio) + '</td>' +
        '<td><div class="btn-group btn-group-sm">' +
          '<button class="btn btn-outline-secondary" data-accion="menos" data-i="' + i + '">−</button>' +
          '<span class="btn btn-light disabled">' + p.cantidad + '</span>' +
          '<button class="btn btn-outline-secondary" data-accion="mas" data-i="' + i + '">+</button>' +
        '</div></td>' +
        '<td>' + moneda.format(subtotal) + '</td>' +
        '<td><button class="btn btn-sm btn-outline-danger" data-accion="quitar" data-i="' + i + '">Quitar</button></td>' +
        '</tr>';
    }).join('');

    zona.innerHTML =
      '<div class="table-responsive"><table class="table align-middle">' +
      '<thead><tr><th>Producto</th><th>Precio</th><th>Cantidad</th><th>Subtotal</th><th></th></tr></thead>' +
      '<tbody>' + filas + '</tbody></table></div>' +
      '<div class="d-flex flex-wrap justify-content-between align-items-center gap-2">' +
      '<button class="btn btn-outline-danger" data-accion="vaciar">Vaciar carrito</button>' +
      '<h4 class="mb-0">Total: ' + moneda.format(total) + '</h4></div>' +
      '<hr>' +
      '<div class="row g-2 align-items-end">' +
        '<div class="col-12 col-md-6">' +
          '<label for="metodoPago" class="form-label">Método de pago *</label>' +
          '<select id="metodoPago" class="form-select">' +
            '<option value="">Selecciona una opción</option>' +
            '<option value="TARJETA">Tarjeta</option>' +
            '<option value="EFECTIVO">Efectivo al recoger</option>' +
            '<option value="TRANSFERENCIA">Transferencia</option>' +
          '</select>' +
          '<div class="invalid-feedback" id="metodoPago-error"></div>' +
        '</div>' +
        '<div class="col-12 col-md-6 text-md-end">' +
          '<button class="btn btn-success" data-accion="comprar">Finalizar compra</button>' +
        '</div>' +
      '</div>' +
      '<div id="mensajeCompra" class="alert alert-danger mt-3" role="alert" hidden></div>';
  }

  const RE_METODO = /^(TARJETA|EFECTIVO|TRANSFERENCIA)$/;

  async function finalizarCompra(boton) {
    const campo = document.getElementById('metodoPago');
    const aviso = document.getElementById('mensajeCompra');
    aviso.hidden = true;

    if (!RE_METODO.test(campo.value)) {
      campo.classList.add('is-invalid');
      document.getElementById('metodoPago-error').textContent = 'Elige un método de pago.';
      return;
    }
    campo.classList.remove('is-invalid');

    boton.disabled = true;
    try {
      const resp = await fetch('../php/crearPedido.php', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          metodo_pago: campo.value,
          items: leer().map(function (p) { return { nombre: p.nombre, cantidad: p.cantidad }; })
        })
      });
      let datos = {};
      try { datos = await resp.json(); } catch (e) { }
      if (!resp.ok || datos.error) throw new Error(datos.mensaje || 'No se pudo completar la compra.');

      guardar([]);
      document.getElementById('listaCarrito').innerHTML =
        '<div class="alert alert-success mb-0">¡Gracias por tu compra! Tu pedido <strong>#' + escapar(String(datos.id_pedido)) +
        '</strong> por <strong>' + moneda.format(datos.total) + '</strong> se registró correctamente. ' +
        '<a href="catalogo.html" class="alert-link">Seguir comprando</a></div>';
    } catch (err) {
      aviso.textContent = err.message;
      aviso.hidden = false;
      boton.disabled = false;
    }
  }

  document.addEventListener('click', function (e) {
    const boton = e.target.closest('[data-accion]');
    if (!boton) return;
    const carrito = leer();
    const i = Number(boton.dataset.i);
    const accion = boton.dataset.accion;

    if (accion === 'comprar') { finalizarCompra(boton); return; }
    if (accion === 'mas' && carrito[i]) carrito[i].cantidad += 1;
    if (accion === 'menos' && carrito[i]) carrito[i].cantidad -= 1;
    if (accion === 'quitar' && carrito[i]) carrito[i].cantidad = 0;
    if (accion === 'vaciar') carrito.length = 0;

    guardar(carrito.filter(function (p) { return p.cantidad > 0; }));
    dibujarCarrito();
  });

  // Se vuelve a ejecutar en cuanto catalogo.js termina de pintar las tarjetas
  document.addEventListener('catalogo:cargado', function () {
    if (sesionLista) prepararCatalogo();
  });

  document.addEventListener('DOMContentLoaded', async function () {
    await leerSesion();
    sesionLista = true;
    construirMenu();
    if (!protegerCarrito()) return;
    actualizarNumero();
    prepararCatalogo();
    dibujarCarrito();
  });
})();
