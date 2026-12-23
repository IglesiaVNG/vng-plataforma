# tests_zzzzzzz5 — pedidos de Marito del 22/12/26 (probando zzzzzzz4 en DEV)

- `test_bienvenida_cambiar.js` (28, código real + nube simulada): **Bienvenida** como tarea pastoral (`cp_bienvenida`,
  hasta 3; se agrega sola al catálogo copiando a quién pertenece Anuncios; sin aceptación; bloque Pastoral; momento
  Bienvenida del Orden con 👋, sin volverse "pastoral naranja") y **🔄 Cambiar modelo** (reemplaza momentos, borra
  canciones e indicaciones, conserva y reubica los especiales, historial, nada si otro cambió el Orden o falla la nube).
- `smoke_recuadro_celeb.js` (22, jsdom con el armado de `tests_zzzzzz4/smoke_agenda_31.js`): orden del recuadro en las
  celebraciones, sin Título del encuentro ni Responsables, Propósito con Adoración elegido, Bienvenida, Responsables
  propuestos como Bienvenida; los demás eventos como antes.
- `test_tareas_config.js` (41, código real + nube simulada): **Tareas de la celebración configurables** — grupo, personas,
  ícono y "En el Orden" por tarea; Bienvenida y Anuncios como **momentos propios de Pastoral** (después de Apertura / antes de
  Ofrendas), se crean al cargar a alguien y se van al quitar a todos; Adoración no los quita; tarea pastoral nueva;
  inactiva; Cambiar modelo los conserva; "marcado" y "Sin lugar en el Orden"; "No se muestra"; líneas de Conexión ubicables;
  permisos (Super Admin y Pastor/a).
- `smoke_config_tareas.js` (14, jsdom): ⚙️ Configuración del Orden › Tareas de la celebración (grupos, columna "En el Orden",
  formulario de tarea pastoral / Mensaje / Conexión / nueva, Pastor/a sin "Propósito del módulo", sin permiso).
- `smoke_cambiar_modelo.js` (7, jsdom con el armado de `tests_zzzzzzz4/smoke_modelos_orden.js`): botón y ventana.

Ajustados en esta entrega: `smoke_agenda_31` (carga `agendaOvLayout` y las funciones del recuadro por catálogo; los
Responsables se proponen como Bienvenida), `test_especiales_orden` (control del editor del Orden), `smoke_crono_10`,
`smoke_crono_11` y `tests_zzzzzzz4/smoke_modelos_orden` (título "⚙️ Configuración del Orden").
