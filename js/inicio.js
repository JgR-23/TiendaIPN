(() => {
  'use strict'

  function escaparHtml(texto) {
    const div = document.createElement('div')
    div.textContent = texto ?? ''
    return div.innerHTML
  }

  function formatearPrecio(valor) {
    return '$' + Number(valor).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })
  }

  async function cargarInicio() {
    const indicadores = document.getElementById('carrusel-indicadores')
    const items = document.getElementById('carrusel-items')
    const contenedorBajas = document.getElementById('contenedor-bajas')

    if (!indicadores || !items || !contenedorBajas) return

    try {
      const respuesta = await fetch('../php/obtener_inicio.php')
      if (!respuesta.ok) throw new Error('No se pudo cargar el inicio')

      const datos = await respuesta.json()

      // 1. Carrusel de ofertas
      if (datos.ofertas.length === 0) {
        document.getElementById('carruselOfertas').classList.add('d-none')
      } else {
        indicadores.innerHTML = datos.ofertas.map((_, i) => `
          <button type="button" data-bs-target="#carruselOfertas" data-bs-slide-to="${i}"
            class="${i === 0 ? 'active' : ''}" ${i === 0 ? 'aria-current="true"' : ''} aria-label="Slide ${i + 1}"></button>
        `).join('')

        items.innerHTML = datos.ofertas.map((o, i) => `
          <div class="carousel-item ${i === 0 ? 'active' : ''}">
            <img src="../${escaparHtml(o.imagen)}" class="d-block w-100" alt="${escaparHtml(o.nombre)}">
            <div class="carousel-caption d-none d-md-block">
              <h3>${escaparHtml(o.nombre)} (-${o.descuento}%)<br>
              ${formatearPrecio(o.precio_oferta)}</h3>
            </div>
          </div>
        `).join('')

        bootstrap.Carousel.getOrCreateInstance(document.getElementById('carruselOfertas'))
      }

      // 2. Productos con existencias bajas
      if (datos.baja_existencia.length === 0) {
        contenedorBajas.innerHTML = `<p class="text-center text-muted">No hay productos con existencias bajas por ahora.</p>`
      } else {
        contenedorBajas.innerHTML = datos.baja_existencia.map((p) => {
          const resumen = p.descripcion.split('\n')[0]
          const textoUnidades = p.existencia === 1
            ? '¡Queda 1 unidad!'
            : `¡Quedan ${p.existencia} unidades!`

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
            </div>`
        }).join('')
      }
    } catch (error) {
      contenedorBajas.innerHTML = `<div class="alert alert-danger">Error al cargar los productos.</div>`
      console.error(error)
    }
  }

  // Tu validación original sin cambios (pendiente de conectar login)
  const forms = document.querySelectorAll('.needs-validation')

  Array.from(forms).forEach(form => {
    form.addEventListener('submit', event => {
      event.preventDefault()   // evita que el formulario recargue la página

      if (!form.checkValidity()) {
        event.stopPropagation()
        form.classList.add('was-validated')
        return
      }

      // Todo es válido: redirige
      window.location.href = '../administrador/administrador.html'
    }, false)
  })

  cargarInicio()
})()
