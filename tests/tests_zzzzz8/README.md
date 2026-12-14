# tests_zzzzz8 — Cronograma 1.2: Orden de Celebraciones + Canciones (Cancionero)

- `test_orden_12.js` (46): código REAL contra la nube simulada (usa `../tests_zzzzz7/crono_harness.js`).
  Permisos (Líder de Adoración edita orden y canciones; Líder de otro Propósito no; Pastor/a edita el orden pero no
  canciones; integrante solo lectura), orden habitual (6 momentos, "Canciones", dos a la vez → no se duplica),
  momentos (hora estimada manual, mover, quitar con sus canciones), canciones en el orden (tono, quién canta; tono
  distinto actualiza el Cancionero; canción nueva desde el orden entra al Cancionero; título repetido usa la existente;
  sin permiso no crea), indicaciones, vista músicos, WhatsApp con el orden, Mensaje de la Agenda, Cancionero (títulos
  repetidos, enlaces, quitar = eliminar si nunca se usó / inactivar si se usó —también por historial—, activar),
  cierre, cancelación y nube caída.
- `smoke_orden_12.js` (29): pantallas con jsdom (pestañas, lista del Orden, orden de una celebración, formularios,
  Vista músicos, Cancionero con búsqueda, integrante en solo lectura, "Ver orden" en Mis tareas).

Correr: `VNG_INDEX=/ruta/index.html TZ=America/Argentina/Buenos_Aires node <test>.js` (jsdom en ../tests_zzz1/node_modules).
