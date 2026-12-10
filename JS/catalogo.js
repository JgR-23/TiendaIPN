(() => {
  'use strict';

  const productosPorId = {};

  function escaparHtml(texto) {
    const div = document.createElement('div');
    div.textContent = texto ?? '';
    return div.innerHTML;
  }

  function formatearPrecio(valor) {
    return '$' + Number(valor).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  function generarIdSeccion(nombre) {
    return (nombre ?? '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }

  function rutaImagen(ruta) {
    if (!ruta) return '../img/Equipo3.jpeg';
    if (/^(https?:\/\/|\.\.\/|\/)/.test(ruta)) return ruta;
    return '../' + ruta.replace(/^\.?\//, '');
  }

  async function cargarCatalogo() {
    const contenedor = document.getElementById('contenedor-catalogo');
    if (!contenedor) return;

    try {
      const respuesta = await fetch('../php/obtener_catalogo.php', {
        credentials: 'same-origin'
      });
      if (!respuesta.ok) throw new Error('No se pudo cargar el catálogo');

      const catalogo = await respuesta.json();
      const categorias = Object.entries(catalogo);

      if (categorias.length === 0) {
        contenedor.innerHTML = `<p class="text-muted">No hay productos disponibles por el momento.</p>`;
        return;
      }

      let html = '';

      for (const [categoria, productos] of categorias) {
        const idSeccion = generarIdSeccion(categoria);
        html += `<section id="${escaparHtml(idSeccion)}"><h2>${escaparHtml(categoria)}</h2><div class="row g-4">`;

        for (const p of productos) {
          productosPorId[p.id_producto] = p;

          const precioFinal = p.descuento > 0
            ? p.precio * (1 - p.descuento / 100)
            : p.precio;

          let precioHtml = `<p class="card-text">${formatearPrecio(p.precio)}</p>`;
          if (p.descuento > 0) {
            precioHtml = `
              <p class="card-text">
                <span class="text-decoration-line-through text-muted">${formatearPrecio(p.precio)}</span>
                <strong class="text-danger ms-1">${formatearPrecio(precioFinal)}</strong>
                <span class="badge bg-danger ms-1">-${p.descuento}%</span>
              </p>`;
          }

          html += `
            <div class="col-12 col-md-6 col-lg-4">
              <div class="card h-100" data-id="${p.id_producto}" data-precio="${precioFinal.toFixed(2)}">
                <img src="${escaparHtml(rutaImagen(p.imagen))}" class="card-img-top" alt="${escaparHtml(p.nombre)}">
                <div class="card-body">
                  <h5 class="card-title">${escaparHtml(p.nombre)}</h5>
                  ${precioHtml}
                  <button type="button" class="btn btn-primary btn-boton" data-bs-toggle="modal" data-bs-target="#modalProducto" data-id="${p.id_producto}">
                    Más Info
                  </button>
                </div>
              </div>
            </div>`;
        }

        html += `</div></section><br>`;
      }

      contenedor.innerHTML = html;

      // Si entraron con enlace directo (#ropa, #papeleria, #accesorios), desplaza a esa sección
      if (window.location.hash) {
        const destino = document.getElementById(window.location.hash.slice(1));
        if (destino) destino.scrollIntoView();
      }

      // Avisa a otros scripts (como carrito.js) que las tarjetas ya existen en el DOM
      document.dispatchEvent(new CustomEvent('catalogo:cargado'));
    } catch (error) {
      contenedor.innerHTML = `<div class="alert alert-danger">Error al cargar el catálogo.</div>`;
      console.error(error);
    }
  }

  const modalProducto = document.getElementById('modalProducto');
  if (modalProducto) {
    modalProducto.addEventListener('show.bs.modal', (evento) => {
      const id = evento.relatedTarget?.dataset?.id;
      const p = productosPorId[id];
      if (!p) return;

      document.getElementById('modalProductoLabel').textContent = p.nombre;

      let contenido = escaparHtml(p.descripcion).replace(/\n/g, '<br>');
      if (p.tallas || p.colores) contenido += '<br><br>';
      if (p.tallas) contenido += `<b>Tallas: </b>${escaparHtml(p.tallas)}<br>`;
      if (p.colores) contenido += `<b>Colores: </b>${escaparHtml(p.colores)}`;

      document.getElementById('modalProductoBody').innerHTML = `<p>${contenido}</p>`;
    });
  }

  cargarCatalogo();
})();
