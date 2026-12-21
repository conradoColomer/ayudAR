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

  // ===================== Reiniciar demo =====================
  function reiniciarDemo() {
    App.reiniciarDemo();
    UI.toast('Demo reiniciada');
    window.location.href = 'index.html';
  }

  // ===================== Inicialización =====================
  document.addEventListener('DOMContentLoaded', function() {
    renderTarjetas();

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
