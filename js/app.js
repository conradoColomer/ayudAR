/* ayudAR — Lógica central (M3.2 / M3.3) */
/* window.App: sesión, donaciones, distancia, avisos, chat, suscripciones */

window.App = (() => {

  // ===================== Constantes =====================
  const V2_PREFIX = 'ayudar_v2_';
  const OLD_PREFIX = 'ayudar_';

  // Transiciones válidas por estado (producto.md §3)
  const TRANSICIONES = {
    'publicada':       ['aceptada', 'rechazada', 'sin_respuesta', 'cancelada'],
    'aceptada':        ['retiro_ong', 'lleva_donante', 'buscando_moover'],
    'retiro_ong':      ['en_camino', 'cancelada'],
    'lleva_donante':   ['en_camino', 'cancelada'],
    'buscando_moover': ['moover_asignado', 'cancelada'],
    'moover_asignado': ['en_camino', 'cancelada'],
    'en_camino':       ['entregada'],
    'entregada':       ['recibida'],
    'rechazada':       [],
    'sin_respuesta':   [],
    'cancelada':       [],
    'recibida':        []
  };

  // ===================== Datos internos =====================
  let _donaciones = [];
  let _usuarios = [];
  let _suscripciones = [];
  let _usuarioActual = null;
  let _avisos = [];
  let _mensajes = {}; // { donacionId: [msg1, msg2, ...] }

  // ===================== Persistencia =====================
  function _load(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw !== null ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function _save(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  // Migrar datos viejos de ayudar_* a ayudar_v2_*
  function _migrar() {
    const oldDonaciones = _load(OLD_PREFIX + 'donaciones', null);
    if (oldDonaciones && oldDonaciones.length > 0) {
      _save(V2_PREFIX + 'donaciones', oldDonaciones);
      localStorage.removeItem(OLD_PREFIX + 'donaciones');
    }
    const oldUsuarios = _load(OLD_PREFIX + 'usuarios', null);
    if (oldUsuarios && oldUsuarios.length > 0) {
      _save(V2_PREFIX + 'usuarios', oldUsuarios);
      localStorage.removeItem(OLD_PREFIX + 'usuarios');
    }
  }

  // Cargar todo desde AYUDAR_DATOS (datos de ejemplo) o localStorage
  function _cargarDesdeDatos() {
    if (!window.AYUDAR_DATOS) return;
    _donaciones = JSON.parse(JSON.stringify(window.AYUDAR_DATOS.donaciones));
    _usuarios = JSON.parse(JSON.stringify(window.AYUDAR_DATOS.usuarios));
    _suscripciones = JSON.parse(JSON.stringify(window.AYUDAR_DATOS.suscripciones));
    _save(V2_PREFIX + 'donaciones', _donaciones);
    _save(V2_PREFIX + 'usuarios', _usuarios);
    _save(V2_PREFIX + 'suscripciones', _suscripciones);
  }

  function _cargarDesdeLocalStorage() {
    _donaciones = _load(V2_PREFIX + 'donaciones', []);
    _usuarios = _load(V2_PREFIX + 'usuarios', []);
    _suscripciones = _load(V2_PREFIX + 'suscripciones', []);
    _avisos = _load(V2_PREFIX + 'avisos', []);
    const msgsRaw = _load(V2_PREFIX + 'mensajes', {});
    _mensajes = msgsRaw && typeof msgsRaw === 'object' ? msgsRaw : {};
  }

  function _inicializar() {
    _migrar();
    // Si ya se inicializó antes (hay datos en localStorage), cargarlos
    if (_load(V2_PREFIX + 'iniciado', false)) {
      _cargarDesdeLocalStorage();
    } else {
      // Primera vez: cargar desde AYUDAR_DATOS y marcar como iniciado
      if (window.AYUDAR_DATOS) {
        _cargarDesdeDatos();
      }
      _save(V2_PREFIX + 'iniciado', true);
    }
  }

  // ===================== Sesión =====================
  function _guardarSesion() {
    if (_usuarioActual) {
      _save(V2_PREFIX + 'sesion', _usuarioActual.id);
    } else {
      localStorage.removeItem(V2_PREFIX + 'sesion');
    }
  }

  function _cargarSesion() {
    const id = _load(V2_PREFIX + 'sesion', null);
    if (id) {
      _usuarioActual = _usuarios.find(u => u.id === id) || null;
    }
  }

  function entrar(id) {
    _usuarioActual = _usuarios.find(u => u.id === id) || null;
    _guardarSesion();
  }

  function registrarDonante(nombre, barrio) {
    const nuevo = {
      id: 'user-' + Date.now(),
      nombre: nombre,
      rol: 'donante',
      barrio: barrio,
      direccion: ''
    };
    _usuarios.push(nuevo);
    _save(V2_PREFIX + 'usuarios', _usuarios);
    _usuarioActual = nuevo;
    _guardarSesion();
    return nuevo;
  }

  function salir() {
    _usuarioActual = null;
    _guardarSesion();
  }

  function requiereRol(rol) {
    if (!_usuarioActual) return false;
    if (rol === 'donante') return _usuarioActual.rol === 'donante';
    if (rol === 'ong') return _usuarioActual.rol === 'ong';
    if (rol === 'admin') return _usuarioActual.rol === 'admin';
    if (rol === 'moover') return _usuarioActual.moover && _usuarioActual.moover.activo;
    return false;
  }

  // ===================== Donaciones =====================
  function donaciones(filtro) {
    if (!filtro) return _donaciones.slice();
    if (typeof filtro === 'function') return _donaciones.filter(filtro);
    if (typeof filtro === 'string') return _donaciones.filter(d => d.estado === filtro);
    if (filtro && filtro.categoria) {
      return _donaciones.filter(d => d.categoria && d.categoria.id === filtro.categoria);
    }
    if (filtro && filtro.donanteId) {
      return _donaciones.filter(d => d.donanteId === filtro.donanteId);
    }
    if (filtro && filtro.ongId) {
      return _donaciones.filter(d => d.ongId === filtro.ongId);
    }
    return _donaciones.slice();
  }

  function crearDonacion(datos) {
    const nueva = {
      id: Date.now(),
      categoria: datos.categoria,
      subcategoria: datos.subcategoria,
      barrio: datos.barrio,
      descripcion: datos.descripcion,
      foto: datos.foto || null,
      estado: 'publicada',
      fecha: new Date().toISOString(),
      donanteId: _usuarioActual ? _usuarioActual.id : null
    };
    _donaciones.push(nueva);
    _save(V2_PREFIX + 'donaciones', _donaciones);
    return nueva;
  }

  function cambiarEstado(id, nuevoEstado, extra) {
    const idx = _donaciones.findIndex(d => d.id === id);
    if (idx === -1) return { ok: false, error: 'donacion_no_encontrada' };

    const actual = _donaciones[idx].estado;
    const validas = TRANSICIONES[actual];
    if (!validas || !validas.includes(nuevoEstado)) {
      return { ok: false, error: 'transicion_invalida', de: actual, a: nuevoEstado };
    }

    _donaciones[idx].estado = nuevoEstado;
    if (extra) {
      Object.assign(_donaciones[idx], extra);
    }
    _save(V2_PREFIX + 'donaciones', _donaciones);
    return { ok: true, donacion: _donaciones[idx] };
  }

  // ===================== Distancia y tiempos =====================
  function distanciaKm(barrioA, barrioB) {
    const bA = window.AYUDAR_DATOS && window.AYUDAR_DATOS.barrios && window.AYUDAR_DATOS.barrios[barrioA.toLowerCase()];
    const bB = window.AYUDAR_DATOS && window.AYUDAR_DATOS.barrios && window.AYUDAR_DATOS.barrios[barrioB.toLowerCase()];
    if (!bA || !bB) return null;
    const dLat = (bB.lat - bA.lat) * Math.PI / 180;
    const dLng = (bB.lng - bA.lng) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(bA.lat * Math.PI / 180) * Math.cos(bB.lat * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(6371 * c * 1.3 * 100) / 100; // haversine × 1.3
  }

  function tiempos(km) {
    if (km === null || km === undefined) return null;
    return {
      pie: Math.round(km / 5 * 60),
      bici: Math.round(km / 15 * 60),
      auto: Math.round(km / 25 * 60),
      colectivo: Math.round(km / 18 * 60)
    };
  }

  // ===================== Avisos =====================
  function avisar(idUsuario, texto, link) {
    const aviso = {
      id: Date.now(),
      usuarioId: idUsuario,
      texto,
      link: link || null,
      leido: false,
      fecha: new Date().toISOString()
    };
    _avisos.push(aviso);
    _save(V2_PREFIX + 'avisos', _avisos);
    return aviso;
  }

  function avisos(idUsuario) {
    return _avisos.filter(a => a.usuarioId === idUsuario && !a.leido);
  }

  // ===================== Chat =====================
  function mensajes(idDonacion) {
    if (!_mensajes[idDonacion]) _mensajes[idDonacion] = [];
    return _mensajes[idDonacion].slice();
  }

  function enviarMensaje(idDonacion, texto) {
    if (!_mensajes[idDonacion]) _mensajes[idDonacion] = [];
    const msg = {
      id: Date.now(),
      texto,
      fecha: new Date().toISOString(),
      remitente: _usuarioActual ? _usuarioActual.id : 'anon'
    };
    _mensajes[idDonacion].push(msg);
    _save(V2_PREFIX + 'mensajes', _mensajes);
    return msg;
  }

  // ===================== Suscripciones =====================
  function suscripciones(idUsuario) {
    return _suscripciones.filter(s => s.usuarioId === idUsuario);
  }

  function guardarSuscripcion(s) {
    const idx = _suscripciones.findIndex(sub => sub.id === s.id);
    if (idx !== -1) {
      _suscripciones[idx] = { ..._suscripciones[idx], ...s };
    } else {
      _suscripciones.push({ id: 'sub-' + Date.now(), ...s });
    }
    _save(V2_PREFIX + 'suscripciones', _suscripciones);
  }

  // ===================== Reiniciar demo =====================
  function reiniciarDemo() {
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith(V2_PREFIX) || key.startsWith(OLD_PREFIX)) {
        localStorage.removeItem(key);
      }
    });
    _donaciones = [];
    _usuarios = [];
    _suscripciones = [];
    _avisos = [];
    _mensajes = {};
    _usuarioActual = null;
    _inicializar();
  }

  // ===================== Inicialización =====================
  _inicializar();
  _cargarSesion();

  // ===================== API pública =====================
  return {
    // Sesión
    usuarioActual: () => _usuarioActual,
    entrar,
    registrarDonante,
    salir,
    requiereRol,
    // Donaciones
    donaciones,
    crearDonacion,
    cambiarEstado,
    // Distancia
    distanciaKm,
    tiempos,
    // Avisos
    avisar,
    avisos,
    // Chat
    mensajes,
    enviarMensaje,
    // Suscripciones
    suscripciones,
    guardarSuscripcion,
    // Demo
    reiniciarDemo,
    // Datos estáticos (acceso directo)
    datos: () => window.AYUDAR_DATOS || null
  };

})();
