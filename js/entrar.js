/* ayudAR — Pantalla de login demo (T4.1) */
/* Muestra tarjetas de perfiles de ejemplo y permite entrar con cada uno */

(function() {
  'use strict';

  // Perfiles de ejemplo para la demo
  const PERFILES_DEMO = [
    {
      id: 'user-1',
      icono: '🧑',
      nombre: 'Conrado',
      rol: 'Donante',
      desc: 'Viví en Palermo. Veé qué donaste y seguí el camino.'
    },
    {
      id: 'user-2',
      icono: '🚴',
      nombre: 'María',
      rol: 'Donante + Moover',
      desc: 'Donante en Belgrano y rider a bici con 10 km de radio.'
    },
    {
      id: 'ong-user-1',
      icono: '❤️',
      nombre: 'Fundación Semilla',
      rol: 'ONG aprobada',
      desc: 'En Palermo. Aceptá donaciones y coordiná retiros.'
    },
    {
      id: 'ong-user-2',
      icono: '⏳',
      nombre: 'Centro San Martín',
      rol: 'ONG pendiente',
      desc: 'En Flores. Esperando aprobación de Potenciar Solidario.',
      pendiente: true
    },
    {
      id: 'admin-1',
      icono: '🛡️',
      nombre: 'Admin Potenciar',
      rol: 'Admin',
      desc: 'Aprobá ONGs y destrabá donaciones colgadas.'
    }
  ];

  // ===================== Renderizar tarjetas =====================
  function renderTarjetas() {
    var grid = document.getElementById('perfil-grid');
    if (!grid) return;

    var html = '';
    for (var i = 0; i < PERFILES_DEMO.length; i++) {
      var p = PERFILES_DEMO[i];
      var pendienteBadge = p.pendiente ? '<span class="pendiente-badge">pendiente</span>' : '';
      html += '<div class="perfil-card" data-user-id="' + p.id + '">'
        + '<div class="perfil-icon">' + p.icono + '</div>'
        + '<div class="perfil-info">'
        + '<div class="perfil-rol">' + p.rol + pendienteBadge + '</div>'
        + '<h3>' + p.nombre + '</h3>'
        + '<div class="perfil-desc">' + p.desc + '</div>'
        + '</div>'
        + '<div class="perfil-arrow">›</div>'
        + '</div>';
    }
    grid.innerHTML = html;

    // Agregar listeners a cada tarjeta
    var cards = grid.querySelectorAll('.perfil-card');
    for (var j = 0; j < cards.length; j++) {
      cards[j].addEventListener('click', function() {
        var userId = this.getAttribute('data-user-id');
        App.entrar(userId);
        // Redirigir según rol
        var usuario = App.usuarioActual();
        if (!usuario) {
          UI.toast('Error: usuario no encontrado');
          return;
        }
        if (usuario.rol === 'ong') {
          window.location.href = 'ong.html';
        } else if (usuario.rol === 'admin') {
          UI.toast('Admin: próximamente');
          App.salir();
          window.location.href = 'index.html';
        } else {
          window.location.href = 'index.html';
        }
      });
    }
  }

  // ===================== Tabs Demo / Registro =====================
  function setupTabs() {
    var tabBtns = document.querySelectorAll('#login-tabs .tab-btn');
    var panelDemo = document.getElementById('panel-demo');
    var panelRegistro = document.getElementById('panel-registro');

    for (var i = 0; i < tabBtns.length; i++) {
      tabBtns[i].addEventListener('click', function() {
        var tab = this.getAttribute('data-tab');
        // Actualizar botones
        for (var j = 0; j < tabBtns.length; j++) {
          tabBtns[j].classList.remove('active');
        }
        this.classList.add('active');
        // Mostrar panel correspondiente
        if (tab === 'demo') {
          panelDemo.style.display = 'block';
          panelRegistro.style.display = 'none';
        } else {
          panelDemo.style.display = 'none';
          panelRegistro.style.display = 'block';
        }
      });
    }
  }

  // ===================== Registro simulado =====================
  var BARRIOS = [
    'Palermo', 'Belgrano', 'Flores', 'Caballito', 'Villa Crespo',
    'San Telmo', 'Once', 'Chacarita', 'Almagro', 'Villa Urquiza',
    'Colegiales', 'Liniers', 'Mataderos', 'Núñez', 'Villa del Parque',
    'Villa Soldati', 'Parque Chacabuco', 'Parque Avellaneda', 'Saavedra',
    'Villa Lugano', 'Villa Ortúzar', 'Palermo Chico', 'Belgrano R',
    'Palermo Hollywood', 'Núñez Norte', 'Flores Norte'
  ];

  function setupRegistro() {
    var form = document.getElementById('form-registro');
    if (!form) return;

    // Llenar selector de barrios
    var select = document.getElementById('reg-barrio');
    if (select) {
      for (var i = 0; i < BARRIOS.length; i++) {
        var opt = document.createElement('option');
        opt.value = BARRIOS[i];
        opt.textContent = BARRIOS[i];
        select.appendChild(opt);
      }
    }

    // Submit del formulario
    form.addEventListener('submit', function(e) {
      e.preventDefault();
      var nombre = document.getElementById('reg-nombre').value.trim();
      var barrio = document.getElementById('reg-barrio').value;

      if (!nombre || !barrio) {
        UI.toast('Completá tu nombre y barrio');
        return;
      }

      // Registrar donante
      App.registrarDonante(nombre, barrio);
      UI.toast('¡Bienvenido, ' + nombre + '!');
      window.location.href = 'index.html';
    });
  }

  // ===================== Reiniciar demo =====================
  function reiniciarDemo() {
    App.reiniciarDemo();
    UI.toast('Demo reiniciada');
    window.location.href = 'index.html';
  }

  // ===================== Inicialización =====================
  document.addEventListener('DOMContentLoaded', function() {
    renderTarjetas();
    setupTabs();
    setupRegistro();

    var btnReiniciar = document.getElementById('btn-reiniciar');
    if (btnReiniciar) {
      btnReiniciar.addEventListener('click', reiniciarDemo);
    }

    // Si ya hay sesión, ir a la home
    if (App.usuarioActual()) {
      window.location.href = 'index.html';
    }
  });

})();
