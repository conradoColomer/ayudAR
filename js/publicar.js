/* ayudAR — Flujo de publicación paso a paso */

// Datos: categorías y subcategorías (del documento de idea)
const CATEGORIAS = [
  { id: 'mudanza', nombre: 'Mudanza', icono: '📦', sub: ['Juguetes', 'Libros', 'Vajilla', 'Decoración', 'Otros'] },
  { id: 'ropa', nombre: 'Ropa y calzado', icono: '👕', sub: ['Adultos — Invierno', 'Adultos — Verano', 'Niños', 'Calzado', 'Accesorios'] },
  { id: 'hogar', nombre: 'Hogar y muebles', icono: '🏠', sub: ['Muebles', 'Electrodomésticos', 'Herramientas', 'Otros'] },
  { id: 'tech', nombre: 'Tecnología', icono: '💻', sub: ['Celulares', 'Computadoras', 'Tablets', 'Periféricos', 'Otros'] },
  { id: 'alimentos', nombre: 'Alimentos no perecederos', icono: '🥫', sub: ['Enlatados', 'Arroz y legumbres', 'Latas', 'Otros'] },
  { id: 'otros', nombre: 'Otros', icono: '📋', sub: ['Sin categoría específica'] }
];

// Estado del flujo
let flujo = {
  paso: 0,  // 0=categoría, 1=subcategoría, 2=foto, 3=ubicación, 4=confirmar
  categoria: null,
  subcategoria: null,
  descripcion: '',
  foto: null,
  ubicacion: null
};

// DOM
const categoriasLista = document.getElementById('categorias-lista');

// Renderizar categorías
function renderCategorias() {
  categoriasLista.innerHTML = CATEGORIAS.map(cat => `
    <button class="cat-btn" data-cat="${cat.id}">
      <span class="cat-icon">${cat.icono}</span>
      <span>${cat.nombre}</span>
    </button>
  `).join('');

  categoriasLista.querySelectorAll('.cat-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const catId = btn.dataset.cat;
      const cat = CATEGORIAS.find(c => c.id === catId);
      flujo.categoria = cat;
      flujo.paso = 1;
      renderSubcategorias();
    });
  });
}

// Renderizar subcategorías
function renderSubcategorias() {
  const card = document.getElementById('paso-categoria');
  card.innerHTML = `
    <h2>¿Qué estás donando?</h2>
    <p class="text-center mb-16" style="color: var(--color-texto-claro);">${flujo.categoria.icono} ${flujo.categoria.nombre}</p>
    <div style="display: flex; flex-direction: column; gap: 12px;">
      ${flujo.categoria.sub.map(sub => `
        <button class="cat-btn" data-sub="${sub}">
          <span>${sub}</span>
        </button>
      `).join('')}
    </div>
    <button class="btn btn-secondary mt-16" id="btn-atras-sub">← Atrás</button>
  `;

  card.querySelectorAll('[data-sub]').forEach(btn => {
    btn.addEventListener('click', () => {
      flujo.subcategoria = btn.dataset.sub;
      flujo.paso = 2;
      renderFoto();
    });
  });

  document.getElementById('btn-atras-sub').addEventListener('click', () => {
    flujo.paso = 0;
    renderCategorias();
  });
}

// Renderizar paso de foto
function renderFoto() {
  const card = document.getElementById('paso-categoria');
  card.innerHTML = `
    <h2>📷 Una foto</h2>
    <p class="text-center mb-16" style="color: var(--color-texto-claro);">Sacá una foto de lo que donás. No tiene que ser perfecta.</p>
    <div class="preview-img" id="preview-foto">
      <span>📷 Tocá para tomar o elegir foto</span>
    </div>
    <input type="file" id="input-foto" accept="image/*" capture="environment" style="display: none;">
    <button class="btn btn-primario" id="btn-foto">Tomar foto</button>
    <button class="btn btn-secondary mt-16" id="btn-sin-foto">Sin foto por ahora</button>
    <button class="btn btn-secondary mt-16" id="btn-atras-foto">← Atrás</button>
  `;

  const inputFoto = document.getElementById('input-foto');
  const previewFoto = document.getElementById('preview-foto');

  document.getElementById('btn-foto').addEventListener('click', () => inputFoto.click());

  inputFoto.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        flujo.foto = ev.target.result;
        previewFoto.innerHTML = `<img src="${ev.target.result}" alt="Preview">`;
      };
      reader.readAsDataURL(file);
    }
  });

  document.getElementById('btn-sin-foto').addEventListener('click', () => {
    flujo.paso = 3;
    renderUbicacion();
  });

  document.getElementById('btn-atras-foto').addEventListener('click', () => {
    flujo.paso = 1;
    renderSubcategorias();
  });
}

// Renderizar paso de ubicación
function renderUbicacion() {
  const card = document.getElementById('paso-categoria');
  card.innerHTML = `
    <h2>📍 ¿Dónde estás?</h2>
    <p class="text-center mb-16" style="color: var(--color-texto-claro);">Necesitamos saber tu zona para conectar con la ONG y el rider correctos.</p>
    <div class="form-group">
      <label for="input-barrio">Barrio / Zona</label>
      <input type="text" id="input-barrio" placeholder="Ej: Pilar centro, Retiro, etc.">
    </div>
    <div class="form-group">
      <label for="input-direccion">Dirección (opcional)</label>
      <input type="text" id="input-direccion" placeholder="Solo si es un punto de encuentro">
    </div>
    <div class="card" style="background: var(--color-tinte); border: 1px solid var(--color-borde);">
      <p style="font-size: 0.9rem;">🔒 Tu dirección exacta no se muestra públicamente. Solo se comparte cuando una ONG acepta la donación.</p>
    </div>
    <button class="btn btn-acento mt-16" id="btn-revisar">Revisar publicación</button>
    <button class="btn btn-secondary mt-16" id="btn-atras-ubi">← Atrás</button>
  `;

  document.getElementById('btn-revisar').addEventListener('click', () => {
    const barrio = document.getElementById('input-barrio').value.trim();
    if (!barrio) {
      alert('Contanos al menos tu barrio o zona.');
      return;
    }
    flujo.ubicacion = {
      barrio: barrio,
      direccion: document.getElementById('input-direccion').value.trim()
    };
    flujo.paso = 4;
    renderConfirmacion();
  });

  document.getElementById('btn-atras-ubi').addEventListener('click', () => {
    flujo.paso = 2;
    renderFoto();
  });
}

// Renderizar confirmación
function renderConfirmacion() {
  const card = document.getElementById('paso-categoria');
  card.innerHTML = `
    <h2>✅ ¿Todo bien?</h2>
    <p class="text-center mb-16" style="color: var(--color-texto-claro);">Revisá los datos antes de publicar.</p>

    <div class="card">
      ${flujo.foto ? `<div class="preview-img"><img src="${flujo.foto}" alt="Foto publicada"></div>` : ''}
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
        <span class="preview-value">${flujo.ubicacion.barrio}${flujo.ubicacion.direccion ? ' — ' + flujo.ubicacion.direccion : ''}</span>
      </div>
    </div>

    <div class="form-group">
      <label for="input-desc">Descripción (opcional)</label>
      <textarea id="input-desc" placeholder="Contá más detalles: estado, cantidad, dimensiones..."></textarea>
    </div>

    <button class="btn btn-acento" id="btn-publicar">🚀 Publicar</button>
    <button class="btn btn-secondary mt-16" id="btn-atras-conf">← Editar</button>
  `;

  document.getElementById('btn-publicar').addEventListener('click', () => {
    flujo.descripcion = document.getElementById('input-desc').value.trim();
    publicarDonacion();
  });

  document.getElementById('btn-atras-conf').addEventListener('click', () => {
    flujo.paso = 3;
    renderUbicacion();
  });
}

// Simular publicación
function publicarDonacion() {
  const card = document.getElementById('paso-categoria');
  card.innerHTML = `
    <div class="text-center" style="padding: 40px 0;">
      <div style="font-size: 4rem; margin-bottom: 16px;">🎉</div>
      <h2>¡Publicado!</h2>
      <p class="mt-16" style="color: var(--color-texto-claro);">Una vez que haya ONGs cercanas interesadas, te vamos a avisar. Podés seguir el estado desde "Mi ayuda".</p>
      <p class="mt-24" style="font-size: 0.9rem; color: var(--color-texto-claro);">Estado actual: <strong>Pendiente</strong></p>
      <div class="hero-buttons mt-24">
        <a href="index.html" class="btn btn-primario">Volver al inicio</a>
      </div>
    </div>
  `;

  // Guardar en localStorage como demo
  const donaciones = JSON.parse(localStorage.getItem('ayudar_donaciones') || '[]');
  donaciones.push({
    ...flujo,
    id: Date.now(),
    estado: 'pendiente',
    fecha: new Date().toISOString()
  });
  localStorage.setItem('ayudar_donaciones', JSON.stringify(donaciones));
}

// Inicializar
document.addEventListener('DOMContentLoaded', () => {
  renderCategorias();
});
