/* ayudAR — UI compartida (M3.4)
   window.UI: toast, badgeEstado, encabezado */

window.UI = {

  // ===================== Toast =====================
  _toastTimer: null,

  toast: function(texto) {
    // Eliminar toast anterior si existe
    var prev = document.getElementById('ui-toast');
    if (prev) prev.remove();

    var el = document.createElement('div');
    el.id = 'ui-toast';
    el.textContent = texto;
    el.className = 'ui-toast';
    document.body.appendChild(el);

    // Aparece, espera, desaparece
    requestAnimationFrame(function() {
      el.classList.add('show');
    });

    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(function() {
      el.classList.remove('show');
      setTimeout(function() { el.remove(); }, 300);
    }, 2500);
  },

  // ===================== Badge de estado =====================
  badgeEstado: function(estado) {
    var labels = {
      'publicada':     'Publicada',
      'pendiente':     'Pendiente',
      'aceptada':      'Aceptada',
      'rechazada':     'Rechazada',
      'entregada':     'Entregada',
      'en_camino':     'En camino',
      'pendiente_aprobacion': 'Pendiente de aprobación'
    };
    var cls = {
      'publicada':     'badge-publicada',
      'pendiente':     'badge-pendiente',
      'aceptada':      'badge-aceptada',
      'rechazada':     'badge-rechazada',
      'entregada':     'badge-entregada',
      'en_camino':     'badge-en_camino',
      'pendiente_aprobacion': 'badge-pendiente'
    };
    var label = labels[estado] || estado;
    var klass = cls[estado] || 'badge-pendiente';
    var span = document.createElement('span');
    span.className = 'donacion-badge ' + klass;
    span.textContent = label;
    return span;
  },

  // ===================== Encabezado =====================
  _notifCount: 0,

  _renderEncabezado: function() {
    // Solo ejecutar una vez por página
    if (document.getElementById('ui-header')) return;

    var perfil = App ? App.perfil : null;
    var nombre = perfil ? perfil.nombre : 'ayudAR';
    var notif = this._notifCount;

    var nav = document.querySelector('.nav');
    if (!nav) return;

    // Limpiar nav-links existentes
    var oldLinks = nav.querySelector('.nav-links');
    if (oldLinks) oldLinks.remove();

    var links = document.createElement('ul');
    links.className = 'nav-links';

    // Links según rol
    if (perfil) {
      if (perfil.rol === 'ong') {
        links.innerHTML = '<li><a href="index.html">Inicio</a></li>'
          + '<li><a href="ong.html" class="active">ONG</a></li>';
      } else if (perfil.rol === 'rider' || (perfil.moover && perfil.moover.activo)) {
        links.innerHTML = '<li><a href="index.html">Inicio</a></li>'
          + '<li><a href="rider.html" class="active">Rider</a></li>';
      } else {
        links.innerHTML = '<li><a href="index.html">Inicio</a></li>'
          + '<li><a href="publicar.html">Publicar</a></li>';
      }
    }

    // Campanita con contador
    var bell = document.createElement('li');
    bell.className = 'nav-bell';
    bell.innerHTML = '<button type="button" id="ui-bell" aria-label="Notificaciones">'
      + '🔔'
      + (notif > 0 ? '<span class="notif-dot">' + notif + '</span>' : '')
      + '</button>';
    links.appendChild(bell);

    nav.appendChild(links);

    // Click en campanita → toast
    var bellBtn = document.getElementById('ui-bell');
    if (bellBtn) {
      bellBtn.addEventListener('click', function() {
        UI._notifCount = 0;
        UI._renderEncabezado();
        UI.toast('No hay notificaciones nuevas');
      });
    }
  },

  encabezado: function() {
    this._renderEncabezado();
  },

  // ===================== Contador de notificaciones =====================
  setNotifCount: function(n) {
    this._notifCount = n;
    this._renderEncabezado();
  },

  addNotif: function(n) {
    this._notifCount += n || 1;
    this._renderEncabezado();
  }
};
