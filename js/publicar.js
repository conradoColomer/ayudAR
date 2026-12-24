/* ayudAR — Flujo de publicación paso a paso (T1.2) */
/* Usa AYUDAR_DATOS.categorias y AYUDAR_DATOS.barrios (T3.5) */

const TITULOS_PASO = [
  '¿Qué querés donar?',
  '¿Qué estás donando?',
  '📷 Una foto',
  '📍 ¿Dónde estás?',
  '📝 Contanos más',
  '✅ Revisá todo'
];

// Estado del flujo
let flujo = {
  paso: 0,
  categoria: null,
  subcategoria: null,
  foto: null,
  fotoNombre: '',
  barrio: '',
  direccion: '',
  descripcion: '',
  donacionPendiente: null  // donación guardada en memoria, espera login
};

// ===================== Login post-publicación (modal) =====================
function mostrarLoginExpress() {
  actualizarProgreso();
  pasoTitulo.textContent = '¡Casi listo!';

  pasoContenido.innerHTML = `
    <div class="text-center" style="padding: 20px 0;">
      <div style="font-size: 3rem; margin-bottom: 16px;">👋</div>
      <h2 style="font-size: 1.3rem; font-weight: 800; letter-spacing: -0.04em;">Para seguir, necesito que te presentes</h2>
      <p class="mt-16" style="color: var(--color-texto-claro);">Tu donación ya está lista, solo faltan 2 datos para que la ONG pueda contactarte.</p>
      <div class="mt-24" style="display: flex; flex-direction: column; gap: 12px;">
        <input type="text" id="login-nombre" placeholder="Tu nombre" style="padding: 14px 16px; border: 1px solid var(--color-borde); border-radius: var(--radio); font-size: 1rem; font-family: inherit;">
        <select id="login-barrio" style="padding: 14px 16px; border: 1px solid var(--color-borde); border-radius: var(--radio); font-size: 1rem; font-family: inherit; background: var(--color-blanco);">
          <option value="">Tu barrio</option>
        </select>
      </div>
      <button class="btn btn-acento mt-24" id="btn-confirmar-login">Confirmar y publicar</button>
      <p class="mt-16" style="font-size: 0.8rem; color: var(--color-texto-claro);">Puedes cambiar esto después en tu perfil.</p>
    </div>
  `;

  // Cargar barrios desde datos
  const barrios = App.datos().barrios;
  const select = document.getElementById('login-barrio');
  Object.keys(barrios).sort().forEach(barrio => {
    const opt = document.createElement('option');
    opt.value = barrio;
    opt.textContent = barrio.charAt(0).toUpperCase() + barrio.slice(1);
    select.appendChild(opt);
  });

  document.getElementById('btn-confirmar-login').addEventListener('click', () => {
    const nombre = document.getElementById('login-nombre').value.trim();
    const barrio = document.getElementById('login-barrio').value;
    if (!nombre || !barrio) {
      UI.toast('Completá tu nombre y barrio');
      return;
    }
    // Registrar donante (usa App.registrarDonante: sin localStorage directo)
    App.registrarDonante(nombre, barrio);
    // Publicar la donación pendiente
    if (flujo.donacionPendiente) {
      App.crearDonacion(flujo.donacionPendiente);
      UI.toast('¡Donación publicada! 🎉');
      mostrarExito();
    }
  });
}

function mostrarExito() {
  actualizarProgreso();
  pasoTitulo.textContent = '¡Listo!';

  pasoContenido.innerHTML = `
    <div class="text-center" style="padding: 40px 0;">
      <div style="font-size: 4rem; margin-bottom: 16px;">🎉</div>
      <h2>¡Publicado!</h2>
      <p class="mt-16" style="color: var(--color-texto-claro);">Una vez que haya ONGs cercanas interesadas, te vamos a avisar. Podés seguir el estado desde "Mi ayuda".</p>
      <p class="mt-24" style="font-size: 0.9rem; color: var(--color-texto-claro);">Estado actual: <strong>Pendiente</strong></p>
      <div class="hero-buttons mt-24">
        <a href="mi-ayuda.html" class="btn btn-acento">Ver en Mi ayuda</a>
        <a href="index.html" class="btn btn-primario">Volver al inicio</a>
      </div>
    </div>
  `;
}

// DOM
const pasoContenido = document.getElementById('paso-contenido');
const pasoTitulo = document.getElementById('paso-titulo');
const progressBar = document.getElementById('progress-bar');

// Actualizar barra de progreso
function actualizarProgreso() {
  const dots = progressBar.querySelectorAll('.progress-dot');
  const lines = progressBar.querySelectorAll('.progress-line');

  dots.forEach((dot, i) => {
    dot.classList.remove('active', 'done');
    if (i < flujo.paso) dot.classList.add('done');
    else if (i === flujo.paso) dot.classList.add('active');
  });

  lines.forEach((line, i) => {
    line.classList.remove('done');
    if (i < flujo.paso) line.classList.add('done');
  });
}

// Título del paso actual
function actualizarTitulo() {
  pasoTitulo.textContent = TITULOS_PASO[flujo.paso];
}

// ===================== PASO 0: Categoría =====================
function renderCategorias() {
  actualizarProgreso();
  actualizarTitulo();
  const cats = (App.datos && App.datos().categorias) || [];
  pasoContenido.innerHTML = `
    <p class="mb-16" style="color: var(--color-texto-claro);">Elegí una categoría para empezar</p>
    <div style="display: flex; flex-direction: column; gap: 10px;">
      ${cats.map(cat => `
        <button class="cat-btn" data-cat="${cat.id}">
          <span class="cat-icon">${cat.icono}</span>
          <span>${cat.nombre}</span>
        </button>
      `).join('')}
    </div>
  `;

  pasoContenido.querySelectorAll('.cat-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const catId = btn.dataset.cat;
      flujo.categoria = App.datos().categorias.find(c => c.id === catId);
      flujo.paso = 1;
      renderSubcategorias();
    });
  });
}

// ===================== PASO 1: Subcategoría (1 o 2 niveles) =====================
function renderSubcategorias() {
  actualizarProgreso();
  actualizarTitulo();
  pasoContenido.innerHTML = `
    <p class="mb-16" style="color: var(--color-texto-claro);">${flujo.categoria.icono} ${flujo.categoria.nombre}</p>
    <div style="display: flex; flex-direction: column; gap: 10px;" id="sub-list"></div>
    <button class="btn btn-secondary mt-16" id="btn-atras-sub">← Atrás</button>
  `;

  renderSubNivel(flujo.categoria.sub, 'sub-list', null);

  document.getElementById('btn-atras-sub').addEventListener('click', () => {
    flujo.paso = 0;
    renderCategorias();
  });
}

// Renderiza un nivel de subcategorías (soporta anidados)
function renderSubNivel(items, containerId, parentPath) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = '';

  items.forEach(item => {
    const btn = document.createElement('button');
    btn.className = 'cat-btn';

    const displayName = parentPath ? `${parentPath} / ${item.nombre || item}` : (item.nombre || item);
    btn.innerHTML = `<span>${displayName}</span>`;

    const isObj = typeof item === 'object' && item.sub;
    const subValue = isObj ? item.nombre : item;

    if (isObj) {
      // Tiene sub-sub-categorías: mostrar nivel intermedio
      btn.addEventListener('click', () => {
        const newContainerId = 'sub-list-' + Date.now();
        const newDiv = document.createElement('div');
        newDiv.id = newContainerId;
        newDiv.style.cssText = 'margin-left: 16px; margin-top: 8px;';
        container.appendChild(newDiv);

        // Botón volver a este nivel
        const backBtn = document.createElement('button');
        backBtn.className = 'cat-btn';
        backBtn.style.marginTop = '8px';
        backBtn.innerHTML = `<span>← Volver a ${parentPath || flujo.categoria.nombre}</span>`;
        backBtn.addEventListener('click', () => {
          newDiv.remove();
          backBtn.remove();
        });
        container.appendChild(backBtn);

        renderSubNivel(item.sub, newContainerId, displayName);
      });
    } else {
      // Es una subcategoría final: seleccionar y avanzar
      btn.addEventListener('click', () => {
        flujo.subcategoria = subValue;
        flujo.paso = 2;
        renderFoto();
      });
    }

    container.appendChild(btn);
  });
}

// ===================== PASO 2: Foto =====================
function renderFoto() {
  actualizarProgreso();
  actualizarTitulo();
  pasoContenido.innerHTML = `
    <p class="mb-16" style="color: var(--color-texto-claro);">Sacá una foto de lo que donás. No tiene que ser perfecta, pero que se vea bien.</p>
    <div class="preview-img" id="preview-foto">
      <span>📷 Tocá para tomar o elegir foto</span>
    </div>
    <input type="file" id="input-foto" accept="image/*" capture="environment" style="display: none;">
    <button class="btn btn-primario" id="btn-foto">📷 Tomar foto</button>
    <button class="btn btn-primario mt-16" id="btn-siguiente-foto" style="display: none;">Siguiente →</button>
    <button class="btn btn-secondary mt-16" id="btn-sin-foto">Sin foto por ahora</button>
    <button class="btn btn-secondary mt-16" id="btn-atras-foto">← Atrás</button>
  `;

  const inputFoto = document.getElementById('input-foto');
  const previewFoto = document.getElementById('preview-foto');

  document.getElementById('btn-foto').addEventListener('click', () => inputFoto.click());

  inputFoto.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      flujo.fotoNombre = file.name;
      const reader = new FileReader();
      reader.onload = (ev) => {
        flujo.foto = ev.target.result;
        previewFoto.innerHTML = `<img src="${ev.target.result}" alt="Preview">`;
        // Mostrar botón Siguiente después de cargar la foto
        const btnSiguiente = document.getElementById('btn-siguiente-foto');
        if (btnSiguiente) btnSiguiente.style.display = 'flex';
      };
      reader.readAsDataURL(file);
    }
  });

  const btnSiguienteFoto = document.getElementById('btn-siguiente-foto');
  if (btnSiguienteFoto) {
    btnSiguienteFoto.addEventListener('click', () => {
      flujo.paso = 3;
      renderUbicacion();
    });
  }

  document.getElementById('btn-sin-foto').addEventListener('click', () => {
    flujo.paso = 3;
    renderUbicacion();
  });

  document.getElementById('btn-atras-foto').addEventListener('click', () => {
    flujo.paso = 1;
    renderSubcategorias();
  });
}

// ===================== PASO 3: Ubicación =====================
function renderUbicacion() {
  actualizarProgreso();
  actualizarTitulo();
  const barrios = App.datos() && App.datos().barrios ? Object.keys(App.datos().barrios).sort() : [];
  const barrioOpts = barrios.map(b =>
    `<option value="${b}" ${flujo.barrio === b ? 'selected' : ''}>${b.charAt(0).toUpperCase() + b.slice(1)}</option>`
  ).join('');

  pasoContenido.innerHTML = `
    <p class="mb-16" style="color: var(--color-texto-claro);">Necesitamos saber tu zona para conectar con la ONG y el rider correctos.</p>
    <div class="form-group">
      <label for="input-barrio">Barrio / Zona *</label>
      <select id="input-barrio" style="padding: 14px 16px; border: 1px solid var(--color-borde); border-radius: var(--radio); font-size: 1rem; font-family: inherit; background: var(--color-blanco); width: 100%;">
        <option value="">Tu barrio</option>
        ${barrioOpts}
      </select>
    </div>
    <div class="form-group">
      <label for="input-direccion">Dirección (opcional)</label>
      <input type="text" id="input-direccion" placeholder="Solo si es un punto de encuentro" value="${flujo.direccion}">
    </div>
    <div class="card" style="background: var(--color-tinte); border: 1px solid var(--color-borde);">
      <p style="font-size: 0.85rem; margin: 0;">🔒 Tu dirección exacta no se muestra públicamente. Solo se comparte cuando una ONG acepta la donación.</p>
    </div>
    <button class="btn btn-acento mt-16" id="btn-siguiente">Siguiente →</button>
    <button class="btn btn-secondary mt-16" id="btn-atras-ubi">← Atrás</button>
  `;

  document.getElementById('btn-siguiente').addEventListener('click', () => {
    const barrioEl = document.getElementById('input-barrio');
    const barrio = barrioEl.value.trim();
    if (!barrio) {
      barrioEl.style.borderColor = '#ef4444';
      barrioEl.focus();
      return;
    }
    flujo.barrio = barrio;
    flujo.direccion = document.getElementById('input-direccion').value.trim();
    flujo.paso = 4;
    renderDescripcion();
  });

  document.getElementById('btn-atras-ubi').addEventListener('click', () => {
    flujo.paso = 2;
    renderFoto();
  });
}

// ===================== PASO 4: Descripción =====================
function renderDescripcion() {
  actualizarProgreso();
  actualizarTitulo();
  pasoContenido.innerHTML = `
    <p class="mb-16" style="color: var(--color-texto-claro);">Contá más detalles: estado, cantidad, dimensiones... (opcional)</p>
    <div class="form-group">
      <label for="input-desc">Descripción</label>
      <textarea id="input-desc" placeholder="Ej: 3 cajas con libros en buen estado, ideal para niños de primaria" rows="4">${flujo.descripcion}</textarea>
    </div>
    <button class="btn btn-acento" id="btn-revisar">Revisar publicación →</button>
    <button class="btn btn-secondary mt-16" id="btn-atras-desc">← Atrás</button>
  `;

  document.getElementById('btn-revisar').addEventListener('click', () => {
    flujo.descripcion = document.getElementById('input-desc').value.trim();
    flujo.paso = 5;
    renderConfirmacion();
  });

  document.getElementById('btn-atras-desc').addEventListener('click', () => {
    flujo.paso = 3;
    renderUbicacion();
  });
}

// ===================== PASO 5: Confirmación =====================
function renderConfirmacion() {
  actualizarProgreso();
  actualizarTitulo();
  pasoContenido.innerHTML = `
    <p class="mb-16" style="color: var(--color-texto-claro);">Revisá los datos antes de publicar.</p>

    <div class="card">
      ${flujo.foto ? `<div class="preview-img"><img src="${flujo.foto}" alt="Foto publicada"></div>` : `<div class="preview-img" style="height: 120px;"><span>📷 Sin foto</span></div>`}
      <div class="preview-row">
        <span class="preview-label">Categoría</span>
        <span class="preview-value">${flujo.categoria.icono} ${flujo.categoria.nombre}</span>
      </div>
      <div class="preview-row">
        <span class="preview-label">Subcategoría</span>
        <span class="preview-value">${flujo.subcategoria}</span>
      </div>
      <div class="preview-row">
        <span class="preview-label">Ubicación</span>
        <span class="preview-value">${flujo.barrio}${flujo.direccion ? ' — ' + flujo.direccion : ''}</span>
      </div>
      ${flujo.descripcion ? `<div class="preview-row" style="flex-direction: column; gap: 4px;">
        <span class="preview-label">Descripción</span>
        <span class="preview-value" style="font-weight: 400;">${flujo.descripcion}</span>
      </div>` : ''}
      <div class="preview-row" style="border-bottom: none; padding-top: 12px;">
        <span class="preview-label">Estado</span>
        <span class="preview-value" style="color: var(--color-texto-claro); font-size: 0.85rem;">⏳ Pendiente</span>
      </div>
    </div>

    <button class="btn btn-acento" id="btn-publicar">🚀 Publicar</button>
    <button class="btn btn-secondary mt-16" id="btn-editar">← Editar</button>
  `;

  document.getElementById('btn-publicar').addEventListener('click', () => {
    publicarDonacion();
  });

  document.getElementById('btn-editar').addEventListener('click', () => {
    flujo.paso = 4;
    renderDescripcion();
  });
}

// ===================== Publicar =====================
function publicarDonacion() {
  // Crear la donación en memoria (sin guardar aún)
  flujo.donacionPendiente = {
    categoria: flujo.categoria,
    subcategoria: flujo.subcategoria,
    barrio: flujo.barrio,
    descripcion: flujo.descripcion
  };

  // Si ya hay sesión, publicar directo; si no, pedir login
  if (App.usuarioActual()) {
    App.crearDonacion(flujo.donacionPendiente);
    UI.toast('¡Donación publicada! 🎉');
    mostrarExito();
  } else {
    mostrarLoginExpress();
  }
}

// ===================== Control de sesión =====================
function verificarSesionPublicar() {
  const usuario = App.usuarioActual();
  if (!usuario) {
    // Sin sesión → mandar a entrar
    window.location.href = 'entrar.html';
    return false;
  }
  // ONG pendiente → mostrar aviso de espera
  if (usuario.rol === 'ong' && usuario.moover && usuario.moover.pendiente) {
    pasoTitulo.textContent = '⏳ Cuenta en revisión';
    pasoContenido.innerHTML = `
      <div class="text-center" style="padding: 40px 0;">
        <div style="font-size: 4rem; margin-bottom: 16px;">⏳</div>
        <h2>Tu cuenta está en revisión</h2>
        <p class="mt-16" style="color: var(--color-texto-claro);">Tu ONG está pendiente de aprobación por Potenciar Solidario. Una vez aprobada, podrás publicar y gestionar donaciones.</p>
        <div class="hero-buttons mt-24">
          <a href="index.html" class="btn btn-primario">Volver al inicio</a>
        </div>
      </div>
    `;
    return false;
  }
  // Solo donantes pueden publicar
  if (!App.requiereRol('donante')) {
    window.location.href = 'entrar.html';
    return false;
  }
  return true;
}

// Inicializar (T3.5: UI.encabezado + barrios desde AYUDAR_DATOS)
document.addEventListener('DOMContentLoaded', () => {
  if (typeof UI !== 'undefined' && UI.encabezado) UI.encabezado();
  if (verificarSesionPublicar()) {
    renderCategorias();
  }
});
