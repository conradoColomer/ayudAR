/* ayudAR — Mi ayuda (M5.1) */
/* Panel del donante: donaciones activas, historial, impacto, acciones pendientes */

(function() {
  'use strict';

  // Verificar que el usuario es donante
  if (!App || !App.usuarioActual()) {
    window.location.href = 'entrar.html';
    return;
  }

  if (App.usuarioActual().rol !== 'donante') {
    window.location.href = 'index.html';
    return;
  }

  var usuarioId = App.usuarioActual().id;
  var todas = App.donaciones({ donanteId: usuarioId });

  // Separar activas vs historial
  var estadosActivos = ['publicada', 'aceptada', 'retiro_ong', 'lleva_donante', 'buscando_moover', 'moover_asignado', 'en_camino'];
  var activas = todas.filter(function(d) { return estadosActivos.indexOf(d.estado) !== -1; });
  var historial = todas.filter(function(d) { return estadosActivos.indexOf(d.estado) === -1; });

  // Ordenar: más recientes primero
  activas.sort(function(a, b) { return new Date(b.fecha) - new Date(a.fecha); });
  historial.sort(function(a, b) { return new Date(b.fecha) - new Date(a.fecha); });

  // Renderizar encabezado
  UI.encabezado();

  // Renderizar lista de donaciones
  function renderDonaciones(lista, contenedorId) {
    var contenedor = document.getElementById(contenedorId);
    if (!contenedor) return;

    if (lista.length === 0) {
      contenedor.innerHTML = '<p class="ma-vacio">No hay donaciones aquí.</p>';
      return;
    }

    for (var i = 0; i < lista.length; i++) {
      var d = lista[i];
      var card = document.createElement('div');
      card.className = 'ma-card';

      var icono = d.categoria && d.categoria.icono ? d.categoria.icono : '📦';
      var catNombre = d.categoria && d.categoria.nombre ? d.categoria.nombre : d.categoria;
      var subcat = d.subcategoria || '';

      // Línea de tiempo de estados
      var timeline = UI.badgeEstado(d.estado);

      var estadosChat = ['aceptada', 'retiro_ong', 'lleva_donante', 'buscando_moover', 'moover_asignado', 'en_camino'];
      var btnEscribir = estadosChat.indexOf(d.estado) !== -1
        ? '<button class="btn btn-escribir-ma" data-id="' + d.id + '" style="margin-top: 8px; width: 100%;">✉️ Escribir a la ONG</button>'
        : '';

      card.innerHTML = '<div class="ma-card-header">'
        + '<span class="ma-card-icon">' + icono + '</span>'
        + '<div class="ma-card-info">'
        + '<strong>' + (catNombre || 'Sin categoría') + '</strong>'
        + (subcat ? '<span class="ma-card-sub">' + subcat + '</span>' : '')
        + '<span class="ma-card-barrio">📍 ' + (d.barrio || 'Desconocido') + '</span>'
        + '</div>'
        + '</div>'
        + '<div class="ma-card-desc">' + (d.descripcion || '') + '</div>'
        + '<div class="ma-card-timeline">'
        + '<span class="ma-card-estado"></span>'
        + '<span class="ma-card-fecha">' + new Date(d.fecha).toLocaleDateString('es-AR', { day: 'numeric', month: 'short', year: 'numeric' }) + '</span>'
        + '</div>'
        + btnEscribir;

      card.querySelector('.ma-card-estado').appendChild(timeline);
      contenedor.appendChild(card);
    }
  }

  renderDonaciones(activas, 'ma-activas-list');
  renderDonaciones(historial, 'ma-historial-list');

  // Renderizar impacto
  var recibidas = todas.filter(function(d) { return d.estado === 'recibida'; });
  var entregadasMano = todas.filter(function(d) { return d.estado === 'lleva_donante' || d.estado === 'retiro_ong'; });
  var ongsAlcanzadas = [];
  for (var i = 0; i < todas.length; i++) {
    if (todas[i].ongId && ongsAlcanzadas.indexOf(todas[i].ongId) === -1) {
      ongsAlcanzadas.push(todas[i].ongId);
    }
  }
  // Contar agradecimientos (donaciones recibidas con agradecimiento)
  var agradecimientos = recibidas.filter(function(d) { return d.agradecimiento; }).length;

  var impactoGrid = document.getElementById('ma-impacto-grid');
  if (impactoGrid) {
    impactoGrid.innerHTML = ''
      + '<div class="ma-impacto-item">'
      + '<span class="ma-impacto-num">' + todas.length + '</span>'
      + '<span class="ma-impacto-label">Objetos donados</span>'
      + '</div>'
      + '<div class="ma-impacto-item">'
      + '<span class="ma-impacto-num">' + recibidas.length + '</span>'
      + '<span class="ma-impacto-label">Recibidas</span>'
      + '</div>'
      + '<div class="ma-impacto-item">'
      + '<span class="ma-impacto-num">' + ongsAlcanzadas.length + '</span>'
      + '<span class="ma-impacto-label">ONGs alcanzadas</span>'
      + '</div>'
      + '<div class="ma-impacto-item">'
      + '<span class="ma-impacto-num">' + agradecimientos + '</span>'
      + '<span class="ma-impacto-label">Agradecimientos</span>'
      + '</div>';
  }

  // Mensaje de agradecimiento
  var agrDiv = document.getElementById('ma-agradecimiento');
  if (agrDiv) {
    if (todas.length > 0) {
      agrDiv.innerHTML = '<strong>¡Gracias por tu ayuda!</strong> Cada objeto que donás tiene una segunda vida.';
    } else {
      agrDiv.innerHTML = '<strong>¿Querés ayudar?</strong> Publicá tu primera donación y empezá a hacer la diferencia.';
    }
  }

  // Renderizar acciones pendientes
  var pendientes = [];

  // Donaciones que esperan acción: buscando_moover (rider), retiro_ong/lleva_donante (confirmar código)
  for (var i = 0; i < activas.length; i++) {
    var a = activas[i];
    if (a.estado === 'buscando_moover') {
      pendientes.push({
        donacion: a,
        texto: 'Buscando un rider para llevarte esto...',
        accion: 'ma-pending-waiting'
      });
    } else if (a.estado === 'retiro_ong' || a.estado === 'lleva_donante') {
      var codigo = a.codigoEntrega ? 'Tu código de entrega: ' + a.codigoEntrega : '';
      pendientes.push({
        donacion: a,
        texto: 'Tu donación está en camino. ' + codigo,
        accion: 'ma-pending-code'
      });
    } else if (a.estado === 'publicada') {
      pendientes.push({
        donacion: a,
        texto: 'Esperando que una ONG acepte tu donación.',
        accion: 'ma-pending-waiting'
      });
    }
  }

  var pendientesList = document.getElementById('ma-pendientes-list');
  if (pendientesList) {
    if (pendientes.length === 0) {
      pendientesList.innerHTML = '<p class="ma-vacio">¡Todo en orden! No hay acciones pendientes.</p>';
    } else {
      for (var i = 0; i < pendientes.length; i++) {
        var p = pendientes[i];
        var item = document.createElement('div');
        item.className = 'ma-pending-item';
        item.innerHTML = '<span class="ma-pending-texto">' + p.texto + '</span>'
          + '<span class="ma-pending-estado"></span>';
        item.querySelector('.ma-pending-estado').appendChild(UI.badgeEstado(p.donacion.estado));
        pendientesList.appendChild(item);
      }
    }
  }

  // Botones "Escribir a la ONG" en tarjetas
  document.querySelectorAll('.btn-escribir-ma').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var id = parseInt(btn.dataset.id);
      UI.chat(id);
    });
  });

})();
