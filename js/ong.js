/* ayudAR — Pantalla ONG: listado de publicaciones cercanas, filtro y aceptar/rechazar (T2.1) */

// Cargar donaciones de localStorage
function getDonaciones() {
  return JSON.parse(localStorage.getItem('ayudar_donaciones') || '[]');
}

// Categorías para filtros (las mismas que publicar.js)
const CATEGORIAS = [
  { id: 'mudanza', nombre: 'Mudanza', icono: '📦' },
  { id: 'ropa', nombre: 'Ropa', icono: '👕' },
  { id: 'hogar', nombre: 'Hogar', icono: '🏠' },
  { id: 'tech', nombre: 'Tecnología', icono: '💻' },
  { id: 'alimentos', nombre: 'Alimentos', icono: '🥫' },
  { id: 'otros', nombre: 'Otros', icono: '📋' }
];

let filtroActivo = null;

// ===================== Renderizar filtros =====================
function renderFiltros() {
  const grid = document.getElementById('filtro-grid');
  grid.innerHTML = `
    <button class="filtro-btn ${filtroActivo === null ? 'activo' : ''}" data-filtro="todos">Todos</button>
    ${CATEGORIAS.map(c => `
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
  const donaciones = getDonaciones();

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
          <span class="donacion-badge ${d.estado || 'pendiente'}">${d.estado === 'aceptada' ? '✅ Aceptada' : d.estado === 'rechazada' ? '❌ Rechazada' : '⏳ Pendiente'}</span>
        </div>
        ${d.foto ? `<img src="${d.foto}" class="donacion-foto" alt="Foto de la donación">` : ''}
        <div class="donacion-info">📍 ${d.barrio || 'Sin barrio'}${d.direccion ? ' — ' + d.direccion : ''}</div>
        <div class="donacion-info">📅 ${fechaStr}</div>
        ${d.descripcion ? `<div class="donacion-desc">${d.descripcion}</div>` : ''}
        <div class="donacion-info" style="font-size: 0.8rem; color: var(--color-texto-claro);">${d.subcategoria || ''}</div>
        ${d.estado === 'pendiente' ? `
          <div class="donacion-actions mt-16">
            <button class="btn btn-aceptar" data-accion="aceptar" data-id="${d.id}">✅ Aceptar</button>
            <button class="btn btn-rechazar" data-accion="rechazar" data-id="${d.id}">✋ Rechazar</button>
          </div>
        ` : ''}
      </div>
    `;
  }).join('');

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
  const donaciones = getDonaciones();
  const idx = donaciones.findIndex(d => d.id === id);

  if (idx === -1) return;

  if (accion === 'aceptar') {
    donaciones[idx].estado = 'aceptada';
    donaciones[idx].aceptadaPor = 'ONG';
    donaciones[idx].fechaAceptacion = new Date().toISOString();
  } else if (accion === 'rechazar') {
    donaciones[idx].estado = 'rechazada';
    donaciones[idx].rechazadaPor = 'ONG';
    donaciones[idx].fechaRechazo = new Date().toISOString();
  }

  localStorage.setItem('ayudar_donaciones', JSON.stringify(donaciones));
  renderDonaciones();
}

// ===================== Inicializar =====================
document.addEventListener('DOMContentLoaded', () => {
  renderFiltros();
  renderDonaciones();
});
