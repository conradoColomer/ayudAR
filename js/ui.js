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
      'publicada':        'Publicada',
      'aceptada':         'Aceptada',
      'retiro_ong':       'La ONG lo retira',
      'lleva_donante':    'Lo lleva el donante',
      'buscando_moover':  'Buscando rider',
      'moover_asignado':  'Rider asignado',
      'en_camino':        'En camino',
      'entregada':        'Entregada',
      'recibida':         'Recibida',
      'rechazada':        'Rechazada',
      'sin_respuesta':    'Sin respuesta',
      'cancelada':        'Cancelada'
    };
    var cls = {
      'publicada':        'badge-publicada',
      'aceptada':         'badge-aceptada',
      'retiro_ong':       'badge-retiro_ong',
      'lleva_donante':    'badge-lleva_donante',
      'buscando_moover':  'badge-buscando_moover',
      'moover_asignado':  'badge-moover_asignado',
      'en_camino':        'badge-en_camino',
      'entregada':        'badge-entregada',
      'recibida':         'badge-recibida',
      'rechazada':        'badge-rechazada',
      'sin_respuesta':    'badge-sin_respuesta',
      'cancelada':        'badge-cancelada'
    };
    var label = labels[estado] || estado;
    var klass = cls[estado] || 'badge-publicada';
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

    var perfil = App ? App.usuarioActual() : null;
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
          + '<li><a href="mi-ayuda.html">Mi ayuda</a></li>'
          + '<li><a href="publicar.html">Publicar</a></li>';
      }
    } else {
      // Sin sesión: links genéricos
      links.innerHTML = '<li><a href="index.html">Inicio</a></li>'
        + '<li><a href="publicar.html">Publicar</a></li>';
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

    // Click en campanita → abrir/cerrar bandeja de avisos
    var bellBtn = document.getElementById('ui-bell');
    if (bellBtn) {
      bellBtn.addEventListener('click', function() {
        UI.toggleAvisos();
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
  },

  // ===================== Bandeja de avisos =====================
  _avisosPanel: null,

  _marcarLeidos: function() {
    if (!App || !App.usuarioActual()) return;
    var noLeidos = App.avisos(App.usuarioActual().id);
    for (var i = 0; i < noLeidos.length; i++) {
      noLeidos[i].leido = true;
    }
    App._avisos = noLeidos;
    this._notifCount = 0;
    this._renderEncabezado();
  },

  toggleAvisos: function() {
    var self = this;

    // Si ya está abierto, cerrarlo
    if (this._avisosPanel) {
      this._avisosPanel.remove();
      this._avisosPanel = null;
      this._marcarLeidos();
      return;
    }

    var perfil = App ? App.usuarioActual() : null;
    if (!perfil) {
      this.toast('Iniciá sesión para ver tus avisos');
      return;
    }

    var noLeidos = App.avisos(perfil.id);
    var todos = [];

    // Construir panel
    var panel = document.createElement('div');
    panel.className = 'avisos-panel';
    panel.innerHTML = '<div class="avisos-overlay"></div>'
      + '<div class="avisos-list">'
      + '<div class="avisos-header">'
      + '<h3>Tus avisos</h3>'
      + '<button type="button" class="avisos-cerrar">✕</button>'
      + '</div>'
      + (noLeidos.length > 0
        ? '<div class="avisos-items">' + noLeidos.map(function(a) {
            return '<div class="aviso-item">'
              + '<div class="aviso-texto">' + a.texto + '</div>'
              + '<div class="aviso-fecha">' + new Date(a.fecha).toLocaleDateString('es-AR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + '</div>'
              + '</div>';
          }).join('') + '</div>'
        : '<div class="avisos-vacio">No tenés avisos nuevos</div>');

    panel.appendChild(document.createElement('div'));
    // Rebuild properly
    panel.className = 'avisos-panel';
    panel.innerHTML = '';

    var overlay = document.createElement('div');
    overlay.className = 'avisos-overlay';
    overlay.addEventListener('click', function() {
      self._avisosPanel.remove();
      self._avisosPanel = null;
      self._marcarLeidos();
    });

    var listDiv = document.createElement('div');
    listDiv.className = 'avisos-list';

    var header = document.createElement('div');
    header.className = 'avisos-header';
    header.innerHTML = '<h3>Tus avisos</h3>';

    var cerrarBtn = document.createElement('button');
    cerrarBtn.type = 'button';
    cerrarBtn.className = 'avisos-cerrar';
    cerrarBtn.textContent = '✕';
    cerrarBtn.addEventListener('click', function() {
      self._avisosPanel.remove();
      self._avisosPanel = null;
      self._marcarLeidos();
    });

    header.appendChild(cerrarBtn);
    listDiv.appendChild(header);

    if (noLeidos.length > 0) {
      var itemsDiv = document.createElement('div');
      itemsDiv.className = 'avisos-items';
      for (var i = 0; i < noLeidos.length; i++) {
        var a = noLeidos[i];
        var item = document.createElement('div');
        item.className = 'aviso-item';
        item.innerHTML = '<div class="aviso-texto">' + a.texto + '</div>'
          + '<div class="aviso-fecha">' + new Date(a.fecha).toLocaleDateString('es-AR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + '</div>';
        itemsDiv.appendChild(item);
      }
      listDiv.appendChild(itemsDiv);
    } else {
      var vacio = document.createElement('div');
      vacio.className = 'avisos-vacio';
      vacio.textContent = 'No tenés avisos nuevos';
      listDiv.appendChild(vacio);
    }

    panel.appendChild(overlay);
    panel.appendChild(listDiv);
    document.body.appendChild(panel);
    this._avisosPanel = panel;
  },

  mostrarAvisoNuevo: function(idUsuario, texto) {
    App.avisar(idUsuario, texto);
    this.toast(texto);
    this.addNotif(1);
  },

  // ===================== Chat simulado =====================
  _chatPanel: null,

  chat: function(idDonacion) {
    var self = this;
    var donacion = App.donaciones().find(function(d) { return d.id === idDonacion; });
    if (!donacion) return;

    // Si ya está abierto, cerrarlo
    if (this._chatPanel) {
      this._chatPanel.remove();
      this._chatPanel = null;
      return;
    }

    var mensajes = App.mensajes(idDonacion);
    var perfil = App.usuarioActual();

    // Panel de chat
    var panel = document.createElement('div');
    panel.className = 'chat-panel';

    // Overlay
    var overlay = document.createElement('div');
    overlay.className = 'chat-overlay';
    overlay.addEventListener('click', function() {
      self._chatPanel.remove();
      self._chatPanel = null;
    });

    // Contenedor del chat
    var chatBox = document.createElement('div');
    chatBox.className = 'chat-box';

    // Header
    var header = document.createElement('div');
    header.className = 'chat-header';
    header.innerHTML = '<h3>Chat</h3>'
      + '<span class="chat-donacion-titulo">' + (donacion.categoria ? donacion.categoria.nombre : 'Donación') + '</span>'
      + '<button type="button" class="chat-cerrar">✕</button>';

    var cerrarBtn = header.querySelector('.chat-cerrar');
    cerrarBtn.addEventListener('click', function() {
      self._chatPanel.remove();
      self._chatPanel = null;
    });

    chatBox.appendChild(header);

    // Área de mensajes
    var msgArea = document.createElement('div');
    msgArea.className = 'chat-mensajes';

    if (mensajes.length === 0) {
      var vacio = document.createElement('div');
      vacio.className = 'chat-vacio';
      vacio.textContent = 'Sin mensajes aún. ¡Empezá la conversación!';
      msgArea.appendChild(vacio);
    } else {
      for (var i = 0; i < mensajes.length; i++) {
        var m = mensajes[i];
        var esMio = perfil && m.remitente === perfil.id;
        var bubble = document.createElement('div');
        bubble.className = 'chat-bubble ' + (esMio ? 'chat-bubble-mio' : 'chat-bubble-otro');
        bubble.innerHTML = '<div class="chat-bubble-texto">' + this._escapeHTML(m.texto) + '</div>'
          + '<div class="chat-bubble-hora">' + new Date(m.fecha).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }) + '</div>';
        msgArea.appendChild(bubble);
      }
    }

    chatBox.appendChild(msgArea);

    // Sugerencias rápidas (día y franja)
    var sugerencias = document.createElement('div');
    sugerencias.className = 'chat-sugerencias';
    var diasFranjas = [
      '📅 Mañana por la mañana',
      '📅 Mañana por la tarde',
      '📅 Mañana por la noche',
      '📅 Pasado mañana por la mañana',
      '📅 Pasado mañana por la tarde'
    ];
    for (var j = 0; j < diasFranjas.length; j++) {
      (function(dia) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'chat-sugerencia';
        btn.textContent = dia;
        btn.addEventListener('click', function() {
          self.enviarSugerencia(idDonacion, dia);
        });
        sugerencias.appendChild(btn);
      })(diasFranjas[j]);
    }

    chatBox.appendChild(sugerencias);

    // Input de mensaje
    var inputArea = document.createElement('div');
    inputArea.className = 'chat-input-area';

    var input = document.createElement('input');
    input.type = 'text';
    input.className = 'chat-input';
    input.placeholder = 'Escribí un mensaje...';
    input.setAttribute('aria-label', 'Mensaje');

    var enviarBtn = document.createElement('button');
    enviarBtn.type = 'button';
    enviarBtn.className = 'chat-enviar';
    enviarBtn.textContent = '→';

    enviarBtn.addEventListener('click', function() {
      var texto = input.value.trim();
      if (!texto) return;
      App.enviarMensaje(idDonacion, texto);
      input.value = '';
      self.chat(idDonacion); // Reabrir con el nuevo mensaje
    });

    input.addEventListener('keydown', function(e) {
      if (e.key === 'Enter') {
        enviarBtn.click();
      }
    });

    inputArea.appendChild(input);
    inputArea.appendChild(enviarBtn);
    chatBox.appendChild(inputArea);

    panel.appendChild(overlay);
    panel.appendChild(chatBox);
    document.body.appendChild(panel);
    this._chatPanel = panel;

    // Scroll al final
    setTimeout(function() {
      msgArea.scrollTop = msgArea.scrollHeight;
    }, 100);
  },

  enviarSugerencia: function(idDonacion, texto) {
    App.enviarMensaje(idDonacion, texto);
    this.toast('Sugerencia enviada');
    this.chat(idDonacion);
  },

  _escapeHTML: function(texto) {
    var div = document.createElement('div');
    div.appendChild(document.createTextNode(texto));
    return div.innerHTML;
  }
};
