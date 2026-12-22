/* ayudAR — Pantalla ONG: listado de publicaciones cercanas, filtro y aceptar/rechazar (T3.6) */

let filtroActivo = null;

// ===================== Renderizar filtros =====================
function renderFiltros() {
  const grid = document.getElementById('filtro-grid');
  const categorias = App.datos().categorias;

  grid.innerHTML = `
    <button class="filtro-btn ${filtroActivo === null ? 'activo' : ''}" data-filtro="todos">Todos</button>
    ${categorias.map(c => `
      <button class="filtro-btn ${filtroActivo === c.id ? 'activo' : ''}" data-filtro="${c.id}">${c.icono} ${c.nombre}</button>
    `).join('')}
  `;

  grid.querySelectorAll('.filtro-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      filtroActivo = btn.dataset.filtro === 'todos' ? null : btn.dataset.filtro;
      renderFiltros();
      renderDonaciones();
    });
  });
}

// ===================== Renderizar listado =====================
function renderDonaciones() {
  const lista = document.getElementById('donaciones-list');
  const vacio = document.getElementById('estado-vacio');
  const donaciones = App.donaciones();

  // Filtrar por categoría si hay filtro activo
  const filtradas = filtroActivo
    ? donaciones.filter(d => d.categoria && d.categoria.id === filtroActivo)
    : donaciones;

  if (filtradas.length === 0) {
    lista.innerHTML = '';
    vacio.classList.remove('hidden');
    return;
  }

  vacio.classList.add('hidden');

  lista.innerHTML = filtradas.map(d => {
    const fecha = new Date(d.fecha);
    const fechaStr = fecha.toLocaleDateString('es-AR', { day: '2-digit', month: 'short' });

    return `
      <div class="donacion-card" data-id="${d.id}">
        <div class="donacion-card-header">
          <h3>${d.categoria ? d.categoria.icono + ' ' + d.categoria.nombre : 'Sin categoría'}</h3>
        </div>
        ${d.foto ? `<img src="${d.foto}" class="donacion-foto" alt="Foto de la donación">` : ''}
        <div class="donacion-info">📍 ${d.barrio || 'Sin barrio'}${d.estado !== 'publicada' && d.direccion ? ' — ' + d.direccion : ''}</div>
        <div class="donacion-info">📅 ${fechaStr}</div>
        ${d.descripcion ? `<div class="donacion-desc">${d.descripcion}</div>` : ''}
        <div class="donacion-info" style="font-size: 0.8rem; color: var(--color-texto-claro);">${d.subcategoria || ''}</div>
        <div class="donacion-card-header" style="justify-content: space-between; margin-top: 8px;">
          <span id="badge-${d.id}"></span>
          ${d.estado === 'publicada' ? `
            <div class="donacion-actions">
              <button class="btn btn-aceptar" data-accion="aceptar" data-id="${d.id}">✅ Aceptar</button>
              <button class="btn btn-rechazar" data-accion="rechazar" data-id="${d.id}">✋ Rechazar</button>
            </div>
          ` : ''}
        </div>
      </div>
    `;
  }).join('');

  // Renderizar badges con UI.badgeEstado
  filtradas.forEach(d => {
    const badgeContainer = document.getElementById('badge-' + d.id);
    if (badgeContainer) {
      badgeContainer.appendChild(UI.badgeEstado(d.estado));
    }
  });

  // Eventos de botones
  lista.querySelectorAll('.donacion-actions .btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.dataset.id);
      const accion = btn.dataset.accion;
      manejarAccion(id, accion);
    });
  });
}

// ===================== Manejar aceptar/rechazar =====================
function manejarAccion(id, accion) {
  let nuevoEstado, extra;

  if (accion === 'aceptar') {
    nuevoEstado = 'aceptada';
    extra = { aceptadaPor: 'ONG', fechaAceptacion: new Date().toISOString() };
  } else if (accion === 'rechazar') {
    nuevoEstado = 'rechazada';
    extra = { rechazadaPor: 'ONG', fechaRechazo: new Date().toISOString() };
  }

  const resultado = App.cambiarEstado(id, nuevoEstado, extra);
  if (resultado.ok) {
    UI.toast('Donación ' + accion + ' correctamente');
    renderDonaciones();
  } else {
    UI.toast('Error: ' + resultado.error);
  }
}

// ===================== Control de sesión =====================
function verificarSesionONG() {
  const usuario = App.usuarioActual();
  if (!usuario) {
    window.location.href = 'entrar.html';
    return false;
  }
  // ONG pendiente → mostrar aviso
  if (usuario.rol === 'ong' && usuario.moover && usuario.moover.pendiente) {
    document.getElementById('paso-contenido') || (document.body.innerHTML = `
      <div class="text-center" style="padding: 40px 0;">
        <div style="font-size: 4rem; margin-bottom: 16px;">⏳</div>
        <h2>Tu cuenta está en revisión</h2>
        <p class="mt-16" style="color: var(--color-texto-claro);">Tu ONG está pendiente de aprobación por Potenciar Solidario. Una vez aprobada, podrás gestionar donaciones.</p>
        <div class="hero-buttons mt-24">
          <a href="index.html" class="btn btn-primario">Volver al inicio</a>
        </div>
      </div>
    `);
    return false;
  }
  if (!App.requiereRol('ong')) {
    window.location.href = 'entrar.html';
    return false;
  }
  return true;
}

// ===================== Inicializar =====================
document.addEventListener('DOMContentLoaded', () => {
  if (verificarSesionONG()) {
    UI.encabezado();
    renderFiltros();
    renderDonaciones();
  }
});
