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
        <div class="donacion-info">📍 ${d.barrio || 'Sin barrio'}${(d.estado === 'retiro_ong' || d.estado === 'lleva_donante') && d.direccion ? ' — ' + d.direccion : ''}</div>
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
        ${['publicada','aceptada','retiro_ong','lleva_donante','buscando_moover','moover_asignado','en_camino'].includes(d.estado) ? `
          <button class="btn btn-escribir" data-escribir="${d.id}" style="margin-top: 8px; width: 100%;">✉️ Escribir</button>
        ` : ''}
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

  // Botón "Escribir"
  lista.querySelectorAll('.btn-escribir').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.dataset.escribir);
      UI.chat(id);
    });
  });
}

// ===================== Modal de elección de vía =====================
function mostrarModalVia(id) {
  const donacion = App.donaciones().find(d => d.id === id);
  if (!donacion) return;

  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:9999;';
  overlay.innerHTML = `
    <div class="modal-content" style="background:#fff;border-radius:16px;padding:24px;max-width:340px;width:90%;box-shadow:0 8px 32px rgba(0,0,0,0.2);">
      <h3 style="margin:0 0 8px;font-size:1.1rem;">¿Cómo retiran la donación?</h3>
      <p style="margin:0 0 20px;color:var(--color-texto-claro);font-size:0.9rem;">Elige una opción:</p>
      <div style="display:flex;flex-direction:column;gap:10px;">
        <button class="btn-via" data-via="retiro_ong" style="padding:14px;border:2px solid var(--color-primario);background:#fff;border-radius:10px;font-size:0.95rem;font-weight:600;cursor:pointer;text-align:left;">
          🏢 La retiramos nosotros
        </button>
        <button class="btn-via" data-via="traer_donante" style="padding:14px;border:2px solid var(--color-texto-claro);background:#fff;border-radius:10px;font-size:0.95rem;font-weight:600;cursor:pointer;text-align:left;">
          📦 Necesitamos que nos lo acerquen
        </button>
      </div>
      <button class="btn-cancelar-modal" style="margin-top:16px;width:100%;padding:10px;border:none;background:var(--color-fondo);border-radius:8px;font-size:0.85rem;cursor:pointer;color:var(--color-texto-claro);">
        Cancelar
      </button>
    </div>
  `;

  document.body.appendChild(overlay);

  overlay.querySelector('[data-via="retiro_ong"]').addEventListener('click', () => {
    document.body.removeChild(overlay);
    aceptarVia(id, 'retiro_ong');
  });

  overlay.querySelector('[data-via="traer_donante"]').addEventListener('click', () => {
    document.body.removeChild(overlay);
    aceptarVia(id, 'traer_donante');
  });

  overlay.querySelector('.btn-cancelar-modal').addEventListener('click', () => {
    document.body.removeChild(overlay);
  });

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) document.body.removeChild(overlay);
  });
}

// ===================== Aceptar con vía elegida =====================
function aceptarVia(id, via) {
  const donacion = App.donaciones().find(d => d.id === id);
  if (!donacion) return;

  let nuevoEstado, extra, mensajeDonante;

  if (via === 'retiro_ong') {
    nuevoEstado = 'retiro_ong';
    extra = { aceptadaPor: 'ONG', fechaAceptacion: new Date().toISOString() };
    mensajeDonante = 'La ONG aceptó tu donación y la va a retirar. Te avisarán por el chat para coordinar día y hora.';
  } else {
    // traer_donante: primero aceptada, luego se le ofrece al donante
    nuevoEstado = 'aceptada';
    extra = { aceptadaPor: 'ONG', fechaAceptacion: new Date().toISOString() };
    mensajeDonante = '¡La ONG aceptó tu donación! ¿Querés llevarla vos? Te avisamos los detalles.';
  }

  const resultado = App.cambiarEstado(id, nuevoEstado, extra);
  if (resultado.ok) {
    UI.toast('Donación aceptada correctamente');

    // Si es "traer_donante", avisar al donante
    if (via === 'traer_donante' && donacion.donanteId) {
      App.avisar(donacion.donanteId, mensajeDonante, 'mi-ayuda.html');
    }

    renderDonaciones();
  } else {
    UI.toast('Error: ' + resultado.error);
  }
}

// ===================== Manejar aceptar/rechazar =====================
function manejarAccion(id, accion) {
  if (accion === 'aceptar') {
    mostrarModalVia(id);
    return;
  }

  if (accion === 'rechazar') {
    const resultado = App.cambiarEstado(id, 'rechazada', {
      rechazadaPor: 'ONG',
      fechaRechazo: new Date().toISOString()
    });
    if (resultado.ok) {
      UI.toast('Donación rechazada correctamente');
      renderDonaciones();
    } else {
      UI.toast('Error: ' + resultado.error);
    }
    return;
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
