(() => {
  'use strict';

  // =========================================================
  // 1. CARGA DINÁMICA DE OFERTAS Y EXISTENCIAS BAJAS (BD)
  // =========================================================
// Escapa también comillas, porque el texto se usa dentro de atributos (alt="...")
    function escaparHtml(texto) {
    return String(texto ?? '').replace(/[&<>"']/g, (c) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
    }

  function formatearPrecio(valor) {
    return '$' + Number(valor).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  async function cargarInicio() {
    const carrusel = document.getElementById('carruselOfertas');
    const indicadores = document.getElementById('carrusel-indicadores');
    const items = document.getElementById('carrusel-items');
    const contenedorBajas = document.getElementById('contenedor-bajas');

    if (!carrusel || !indicadores || !items || !contenedorBajas) return;

    try {
      const respuesta = await fetch('../php/obtener_inicio.php');
      if (!respuesta.ok) throw new Error('No se pudo cargar el inicio');

      const datos = await respuesta.json();
      const ofertas = Array.isArray(datos.ofertas) ? datos.ofertas : [];
      const bajas = Array.isArray(datos.baja_existencia) ? datos.baja_existencia : [];

      // Carrusel de ofertas
      if (ofertas.length === 0) {
        carrusel.classList.add('d-none');
      } else {
        carrusel.classList.remove('d-none');

        indicadores.innerHTML = ofertas.map((_, i) => `
          <button type="button" data-bs-target="#carruselOfertas" data-bs-slide-to="${i}"
            class="${i === 0 ? 'active' : ''}" ${i === 0 ? 'aria-current="true"' : ''} aria-label="Slide ${i + 1}"></button>
        `).join('');

        items.innerHTML = ofertas.map((o, i) => `
          <div class="carousel-item ${i === 0 ? 'active' : ''}">
            <img src="../${escaparHtml(o.imagen)}" class="d-block w-100" alt="${escaparHtml(o.nombre)}">
            <div class="carousel-caption d-none d-md-block bg-dark bg-opacity-75 rounded">
            <h5>${escaparHtml(o.nombre)}</h5>
            <p><span class="badge bg-danger">${o.descuento}% de Descuento</span>
                De ${formatearPrecio(o.precio)} a solo ${formatearPrecio(o.precio_oferta)} MXN</p>
            <a href="catalogo.html?origen=inicio" class="btn btn-sm btn-outline-light">Ver producto</a>
            </div>
              <h3>${escaparHtml(o.nombre)} (-${o.descuento}%)<br>
              ${formatearPrecio(o.precio_oferta)}</h3>
            </div>
          </div>
        `).join('');

        bootstrap.Carousel.getOrCreateInstance(carrusel);
      }

      // Productos con existencias bajas
      if (bajas.length === 0) {
        contenedorBajas.innerHTML = `<p class="text-center text-muted">No hay productos con existencias bajas por ahora.</p>`;
      } else {
        contenedorBajas.innerHTML = bajas.map((p) => {
          const resumen = (p.descripcion ?? '').split('\n')[0];
          const textoUnidades = p.existencia === 1
            ? '¡Queda 1 unidad!'
            : `¡Quedan ${p.existencia} unidades!`;

          return `
            <div class="col-12 col-md-6 col-lg-4">
              <div class="card h-100">
                <img src="../${escaparHtml(p.imagen)}" class="card-img-top" alt="${escaparHtml(p.nombre)}">
                <div class="card-body">
                  <h5 class="card-title">${escaparHtml(p.nombre)}</h5>
                  <p class="card-text">${escaparHtml(resumen)}</p>
                  <div class="d-flex justify-content-between align-items-center">
                    <span class="fw-bold fs-5">${formatearPrecio(p.precio)}</span>
                    <span class="badge text-bg-danger">${textoUnidades}</span>
                  </div>
                </div>
              </div>
            </div>`;
        }).join('');
      }
    } catch (error) {
      contenedorBajas.innerHTML = `<div class="alert alert-danger">Error al cargar los productos.</div>`;
      console.error(error);
    }
  }

  // =========================================================
  // 2. LOGIN DE CLIENTES Y VALIDACIÓN DEL MODAL
  // =========================================================
  const RE_USUARIO = /^[A-Za-z][A-Za-z0-9_]{3,19}$/;
  const RE_PASSWORD = /^\S{8,20}$/;
  const MENSAJES_LOGIN = {
    campos: 'Escribe tu usuario y tu contraseña.',
    credenciales: 'Usuario o contraseña incorrectos.',
    rol: 'Esa cuenta es de personal. Usa el acceso de personal.'
  };

  const formLogin = document.getElementById('formLogin');
  const campoUsuario = document.getElementById('usuario');
  const campoPassword = document.getElementById('password');
  const modalLogin = document.getElementById('staticBackdrop');
  const avisoError = document.getElementById('loginError');

  function pintarCampo(campo, mensaje) {
    const cajaError = document.getElementById(campo.id + '-error');
    if (cajaError) cajaError.textContent = mensaje;
    campo.classList.toggle('is-invalid', mensaje !== '');
    campo.classList.toggle('is-valid', mensaje === '');
  }

  function validarLogin(campo, regex, mensajeError) {
    const valor = campo.value.trim();
    let mensaje = '';

    if (valor === '') mensaje = 'Este campo es obligatorio.';
    else if (!regex.test(valor)) mensaje = mensajeError;

    pintarCampo(campo, mensaje);
    return mensaje === '';
  }

  function validarUsuario() {
    return validarLogin(
      campoUsuario,
      RE_USUARIO,
      'Usa de 4 a 20 caracteres: empieza con letra y solo letras, números o guion bajo.'
    );
  }

  function validarPassword() {
    return validarLogin(
      campoPassword,
      RE_PASSWORD,
      'La contraseña debe tener de 8 a 20 caracteres, sin espacios.'
    );
  }

  if (formLogin && campoUsuario && campoPassword) {
    campoUsuario.addEventListener('blur', validarUsuario);
    campoPassword.addEventListener('blur', validarPassword);

    // Revalida en vivo si el campo ya mostraba error
    campoUsuario.addEventListener('input', () => {
      if (campoUsuario.classList.contains('is-invalid')) validarUsuario();
    });
    campoPassword.addEventListener('input', () => {
      if (campoPassword.classList.contains('is-invalid')) validarPassword();
    });

    formLogin.addEventListener('submit', (event) => {
      event.preventDefault();

      const usuarioOk = validarUsuario();
      const passwordOk = validarPassword();
      if (!usuarioOk || !passwordOk) return;

      formLogin.action = '../php/verificarAcceso.php';
      formLogin.method = 'POST';
      formLogin.submit();
    });
  }

  if (modalLogin) {
    modalLogin.addEventListener('hidden.bs.modal', () => {
      if (formLogin) formLogin.reset();
      if (avisoError) avisoError.hidden = true;
      [campoUsuario, campoPassword].forEach((campo) => {
        if (!campo) return;
        campo.classList.remove('is-valid', 'is-invalid');
        const cajaError = document.getElementById(campo.id + '-error');
        if (cajaError) cajaError.textContent = '';
      });
    });

    const paramsInicio = new URLSearchParams(window.location.search);
    if (paramsInicio.get('login') === '1') {
      bootstrap.Modal.getOrCreateInstance(modalLogin).show();
    }

    const codigoError = paramsInicio.get('error');
    if (codigoError && MENSAJES_LOGIN[codigoError] && avisoError) {
      avisoError.textContent = MENSAJES_LOGIN[codigoError];
      avisoError.hidden = false;
    }
  }

  cargarInicio();
})();
