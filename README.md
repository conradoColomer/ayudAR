# ayudAR — prototipo web (PWA)

Prototipo navegable de ayudAR: donantes, ONGs y riders (ver `~/hermes2brain/30-PROYECTOS/ayudar/idea.md`).
Lo construye de a poco el agente **ayudar-web** del bot (canal #app-ayudar), una tarea atómica cada dos días.

**Web pública:** https://conradocolomer.github.io/ayudAR/ (GitHub Pages, rama `master`; cada tarea guardada se sube sola).

## Reglas
- **Marca (elegida por Conrad):** azul marino `#172554`, blanco tiza `#f8fafc`, gris pizarra `#475569`, tipografía
  del sistema en negrita con letras juntas. Nada de verdes ni naranjas. Colores solo como variables en `:root`.
- HTML + CSS + JS sin frameworks ni build: se abre con doble clic (`open index.html`). Sin scripts externos
  (solo se permiten fuentes de Google).
- Mobile-first (390 px), después compu. Español rioplatense. Accesible (contraste, etiquetas, foco visible).
- Datos de ejemplo verosímiles en `js/datos.js` (nunca teléfonos, mails o links inventados que parezcan reales).
- Estructura sugerida:
  - `index.html` — presentación de ayudAR
  - `app/*.html` — pantallas de la app (publicar, mi-ayuda, ong, rider, admin)
  - `css/estilos.css` — sistema de diseño (variables de color, tipografía, componentes)
  - `js/` — comportamiento y datos de ejemplo
  - `img/` — íconos e imágenes livianas
  - `manifest.webmanifest` — instalable en la pantalla de inicio
- Cada tarea toca pocos archivos y se guarda con `ayudar_guardar` (valida, hace commit y tilda la tarea en
  `30-PROYECTOS/ayudar/milestones.md`).
