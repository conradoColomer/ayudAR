/* ayudAR — Datos de ejemplo (M3.1) */
/* window.AYUDAR_DATOS: barrios, categorías, ONGs, usuarios, suscripciones, donaciones */

window.AYUDAR_DATOS = {

  // ===================== Barrios de Buenos Aires (lat, lng) =====================
  barrios: {
    'palermo':       { lat: -34.5889, lng: -58.4289 },
    'belgrano':      { lat: -34.5636, lng: -58.4578 },
    'recoleta':      { lat: -34.5875, lng: -58.3974 },
    'caballito':     { lat: -34.6197, lng: -58.4372 },
    'flores':        { lat: -34.6253, lng: -58.4381 },
    'villa crespo':  { lat: -34.5947, lng: -58.4336 },
    'villa urquiza': { lat: -34.5453, lng: -58.4686 },
    'san telmo':     { lat: -34.6219, lng: -58.3719 },
    'puerto madero': { lat: -34.6190, lng: -58.3630 },
    'almagro':       { lat: -34.6167, lng: -58.4197 },
    'banfield':      { lat: -34.7281, lng: -58.4153 },
    'lomas de zamora': { lat: -34.7492, lng: -58.4069 },
    'avellaneda':    { lat: -34.6643, lng: -58.3695 },
    'quilmes':       { lat: -34.7204, lng: -58.2543 },
    'moron':         { lat: -34.6564, lng: -58.6193 },
    'castelar':      { lat: -34.6453, lng: -58.6867 },
    'san isidro':    { lat: -34.4707, lng: -58.5275 },
    'vicente lopez': { lat: -34.5270, lng: -58.4780 },
    'tigre':         { lat: -34.4368, lng: -58.5993 },
    'las conchas':   { lat: -34.4920, lng: -58.5130 },
    'microcentro':   { lat: -34.6037, lng: -58.3816 }
  },

  // ===================== Categorías y subcategorías =====================
  categorias: [
    { id: 'mudanza', nombre: 'Mudanza', icono: '📦', sub: ['Juguetes', 'Libros', 'Vajilla', 'Decoración', 'Otros'] },
    {
      id: 'ropa', nombre: 'Ropa y calzado', icono: '👕', sub: [
        { nombre: 'Adultos', sub: ['Invierno', 'Verano'] },
        { nombre: 'Niños', sub: ['Invierno', 'Verano'] },
        'Calzado',
        'Accesorios'
      ]
    },
    { id: 'hogar', nombre: 'Hogar y muebles', icono: '🏠', sub: ['Muebles', 'Electrodomésticos', 'Herramientas', 'Otros'] },
    { id: 'tech', nombre: 'Tecnología', icono: '💻', sub: ['Celulares', 'Computadoras', 'Tablets', 'Periféricos', 'Otros'] },
    { id: 'alimentos', nombre: 'Alimentos no perecederos', icono: '🥫', sub: ['Enlatados', 'Arroz y legumbres', 'Latas', 'Otros'] },
    { id: 'otros', nombre: 'Otros', icono: '📋', sub: ['Sin categoría específica'] }
  ],

  // ===================== ONGs de ejemplo =====================
  ongs: [
    {
      id: 'ong-1',
      nombre: 'Fundación Semilla',
      barrio: 'palermo',
      estado: 'aprobada',
      categorias: ['mudanza', 'ropa', 'hogar'],
      horarios: 'Lun a Vie 9 a 17',
      retiraPropio: true,
      lat: -34.5889,
      lng: -58.4289,
      equivalencia: '$5.000 = 100 comidas'
    },
    {
      id: 'ong-2',
      nombre: 'Techo para mi Tierra',
      barrio: 'belgrano',
      estado: 'aprobada',
      categorias: ['ropa', 'hogar', 'tech'],
      horarios: 'Lun a Vie 10 a 18',
      retiraPropio: true,
      lat: -34.5636,
      lng: -58.4578,
      equivalencia: '$3.000 = 1 kit escolar'
    },
    {
      id: 'ong-3',
      nombre: 'Banco de Alimentos',
      barrio: 'caballito',
      estado: 'aprobada',
      categorias: ['alimentos', 'mudanza'],
      horarios: 'Lun a Sab 8 a 14',
      retiraPropio: true,
      lat: -34.6197,
      lng: -58.4372,
      equivalencia: '$2.000 = 50 kg de alimentos'
    },
    {
      id: 'ong-4',
      nombre: 'Red Solidaria Villa Crespo',
      barrio: 'villa crespo',
      estado: 'aprobada',
      categorias: ['ropa', 'alimentos'],
      horarios: 'Lun a Vie 10 a 16',
      retiraPropio: false,
      lat: -34.5947,
      lng: -58.4336,
      equivalencia: '$4.000 = 80 ropa limpia'
    },
    {
      id: 'ong-5',
      nombre: 'Asilo Patios de la Santa',
      barrio: 'recoleta',
      estado: 'aprobada',
      categorias: ['ropa', 'hogar', 'alimentos'],
      horarios: 'Lun a Vie 9 a 15',
      retiraPropio: false,
      lat: -34.5875,
      lng: -58.3974,
      equivalencia: '$6.000 = 1 abrigo completo'
    },
    {
      id: 'ong-6',
      nombre: 'Centro San Martín',
      barrio: 'flores',
      estado: 'pendiente',
      categorias: ['ropa', 'hogar'],
      horarios: 'Pendiente de aprobación',
      retiraPropio: false,
      lat: -34.6253,
      lng: -58.4381,
      equivalencia: 'Pendiente'
    }
  ],

  // ===================== Usuarios de ejemplo =====================
  usuarios: [
    { id: 'user-1', nombre: 'Conrado', rol: 'donante', barrio: 'palermo', direccion: 'Av. Scalabrini Ortiz 1234' },
    { id: 'user-2', nombre: 'María', rol: 'donante', barrio: 'belgrano', direccion: 'Av. Cabildo 2345', moover: { activo: true, radioKm: 10, medio: 'bici' } },
    { id: 'ong-user-1', nombre: 'Fundación Semilla', rol: 'ong', barrio: 'palermo', direccion: 'Av. Santa Fe 1500' },
    { id: 'ong-user-2', nombre: 'Centro San Martín', rol: 'ong', ongId: 'ong-6', barrio: 'flores', direccion: 'Av. Rivadavia 5600' },
    { id: 'admin-1', nombre: 'Admin Potenciar', rol: 'admin', barrio: 'microcentro', direccion: 'Av. 9 de Julio 1' }
  ],

  // ===================== Suscripciones de ejemplo =====================
  suscripciones: [
    { id: 'sub-1', usuarioId: 'user-1', ongId: 'ong-1', monto: 5000, dia: 15, metodo: 'tarjeta ****4521', estado: 'activa' },
    { id: 'sub-2', usuarioId: 'user-1', ongId: 'ong-2', monto: 3000, dia: 20, metodo: 'transferencia', estado: 'activa' },
    { id: 'sub-3', usuarioId: 'user-2', ongId: 'ong-3', monto: 2000, dia: 10, metodo: 'tarjeta ****7890', estado: 'pausada' }
  ],

  // ===================== Donaciones de ejemplo =====================
  donaciones: [
    {
      id: 1700000001,
      categoria: { id: 'mudanza', nombre: 'Mudanza', icono: '📦' },
      subcategoria: 'Libros',
      barrio: 'palermo',
      descripcion: '3 cajas con libros de literatura y ensayo, bien conservados.',
      estado: 'entregada',
      donanteId: 'user-1',
      fecha: '2026-12-05T10:00:00',
      ongId: 'ong-1',
      fechaAceptacion: '2026-12-05T14:00:00',
      codigoEntrega: '4821'
    },
    {
      id: 1700000002,
      categoria: { id: 'ropa', nombre: 'Ropa y calzado', icono: '👕' },
      subcategoria: 'Adultos / Invierno',
      barrio: 'belgrano',
      descripcion: '5 camperas de lana talla M y L, poco uso.',
      estado: 'retiro_ong',
      donanteId: 'user-2',
      fecha: '2026-12-10T09:00:00',
      ongId: 'ong-2',
      fechaAceptacion: '2026-12-10T16:00:00'
    },
    {
      id: 1700000003,
      categoria: { id: 'tech', nombre: 'Tecnología', icono: '💻' },
      subcategoria: 'Computadoras',
      barrio: 'caballito',
      descripcion: 'Notebook HP Core i5, 8GB RAM, funciona perfecto.',
      donanteId: 'user-1',
      estado: 'publicada',
      fecha: '2026-12-12T11:00:00'
    },
    {
      id: 1700000004,
      categoria: { id: 'hogar', nombre: 'Hogar y muebles', icono: '🏠' },
      subcategoria: 'Muebles',
      barrio: 'san Telmo',
      descripcion: 'Mesa extensible de madera para 6 personas.',
      estado: 'rechazada',
      donanteId: 'user-1',
      fecha: '2026-12-08T15:00:00',
      ongId: 'ong-3',
      fechaAceptacion: '2026-12-08T18:00:00',
      fechaRechazo: '2026-12-09T10:00:00',
      rechazadaPor: 'ong-3'
    },
    {
      id: 1700000005,
      categoria: { id: 'mudanza', nombre: 'Mudanza', icono: '📦' },
      subcategoria: 'Juguetes',
      barrio: 'palermo',
      descripcion: '2 cajas con juguetes de madera, ideales para niños de 3 a 8 años.',
      estado: 'buscando_moover',
      donanteId: 'user-1',
      fecha: '2026-12-19T10:00:00',
      ongId: 'ong-1'
    }
  ]
};
