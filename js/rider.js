/* ayudAR — Pantalla Rider: viajes disponibles, mapa simulado y botón aceptar (T2.2 → T3.7) */

// ===================== Filtrar viajes disponibles =====================
function getViajesDisponibles() {
  const donaciones = App.donaciones();
  // Un viaje disponible es una donación buscando_moover (sin rider asignado aún)
  return donaciones.filter(d => d.estado === 'buscando_moover' && !d.riderAsignado);
}

// ===================== Renderizar mapa simulado =====================
function renderMapa(viajes) {
  const pines = document.getElementById('mapa-pines');
  pines.innerHTML = '';

  // Generar posiciones aleatorias para los pines (simulando un mapa)
  const posiciones = [];
  for (let i = 0; i < Math.min(viajes.length, 8); i++) {
    posiciones.push({
      top: 15 + Math.random() * 70,
      left: 10 + Math.random() * 80
    });
  }

  const categorias = App.datos().categorias;

  viajes.slice(0, 8).forEach((d, i) => {
    const pos = posiciones[i] || { top: 50, left: 50 };
    const cat = categorias.find(c => c.id === d.categoria?.id);
    const icono = cat ? cat.icono : '📦';

    const pin = document.createElement('div');
    pin.style.cssText = `
      position: absolute;
      top: ${pos.top}%;
      left: ${pos.left}%;
      transform: translate(-50%, -100%);
      font-size: 1.5rem;
      cursor: pointer;
      transition: transform 0.2s;
      z-index: 10;
    `;
    pin.textContent = icono;
    pin.title = `${cat?.nombre || 'Sin categoría'} — ${d.barrio || 'Sin barrio'}`;
    pin.addEventListener('click', () => {
      // Scroll a la tarjeta correspondiente
      const card = document.querySelector(`.viaje-card[data-id="${d.id}"]`);
      if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    pin.addEventListener('mouseenter', () => pin.style.transform = 'translate(-50%, -100%) scale(1.3)');
    pin.addEventListener('mouseleave', () => pin.style.transform = 'translate(-50%, -100%) scale(1)');
    pines.appendChild(pin);
  });
}

// ===================== Renderizar listado de viajes =====================
function renderViajes() {
  const lista = document.getElementById('viajes-list');
  const vacio = document.getElementById('estado-vacio-rider');
  const viajes = getViajesDisponibles();

  if (viajes.length === 0) {
    lista.innerHTML = '';
    vacio.classList.remove('hidden');
    document.getElementById('mapa-pines').innerHTML = '';
    return;
  }

  vacio.classList.add('hidden');

  // Renderizar mapa
  renderMapa(viajes);

  lista.innerHTML = viajes.map(d => {
    const fecha = new Date(d.fecha);
    const fechaStr = fecha.toLocaleDateString('es-AR', { day: '2-digit', month: 'short' });
    const horaStr = fecha.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
    const cat = App.datos().categorias.find(c => c.id === d.categoria?.id);
    const nombreCat = cat ? cat.icono + ' ' + cat.nombre : 'Sin categoría';

    return `
      <div class="donacion-card viaje-card" data-id="${d.id}">
        <div class="donacion-card-header">
          <h3>${nombreCat}</h3>
        </div>
        ${d.foto ? `<img src="${d.foto}" class="donacion-foto" alt="Foto de la donación">` : ''}
        <div class="donacion-info">📍 ${d.barrio || 'Sin barrio'}</div>
        <div class="donacion-info">📅 ${fechaStr} a las ${horaStr}</div>
        ${d.descripcion ? `<div class="donacion-desc">${d.descripcion}</div>` : ''}
        <div class="donacion-info" style="font-size: 0.8rem; color: var(--color-texto-claro);">${d.subcategoria || ''}</div>
        <div class="donacion-card-header" style="justify-content: space-between; margin-top: 8px;">
          <span id="badge-${d.id}"></span>
          <div class="donacion-actions">
            <button class="btn btn-aceptar" data-accion="aceptar-viaje" data-id="${d.id}">🏍️ Aceptar el viaje</button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  // Renderizar badges con UI.badgeEstado
  viajes.forEach(d => {
    const badgeContainer = document.getElementById('badge-' + d.id);
    if (badgeContainer) {
      badgeContainer.appendChild(UI.badgeEstado(d.estado));
    }
  });

  // Eventos de botones
  lista.querySelectorAll('.donacion-actions .btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.dataset.id);
      manejarAccion(id);
    });
  });
}

// ===================== Manejar aceptar viaje =====================
function manejarAccion(id) {
  const resultado = App.cambiarEstado(id, 'moover_asignado', {
    riderAsignado: true,
    fechaRetiro: new Date().toISOString()
  });

  if (resultado.ok) {
    UI.toast('¡Viaje aceptado! El donante será notificado.');
    renderViajes();
  } else {
    UI.toast('Error: ' + resultado.error);
  }
}

// ===================== Control de sesión =====================
function verificarSesionRider() {
  const usuario = App.usuarioActual();
  if (!usuario) {
    window.location.href = 'entrar.html';
    return false;
  }
  if (!App.requiereRol('moover')) {
    window.location.href = 'entrar.html';
    return false;
  }
  return true;
}

// ===================== Inicializar =====================
document.addEventListener('DOMContentLoaded', () => {
  if (verificarSesionRider()) {
    renderViajes();
  }
});
