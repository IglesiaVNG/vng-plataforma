# tests_zzzzzzz5 — pedidos de Marito del 22/12/26 (probando zzzzzzz4 en DEV)

- `test_bienvenida_cambiar.js` (28, código real + nube simulada): **Bienvenida** como tarea pastoral (`cp_bienvenida`,
  hasta 3; se agrega sola al catálogo copiando a quién pertenece Anuncios; sin aceptación; bloque Pastoral; momento
  Bienvenida del Orden con 👋, sin volverse "pastoral naranja") y **🔄 Cambiar modelo** (reemplaza momentos, borra
  canciones e indicaciones, conserva y reubica los especiales, historial, nada si otro cambió el Orden o falla la nube).
- `smoke_recuadro_celeb.js` (19, jsdom con el armado de `tests_zzzzzz4/smoke_agenda_31.js`): orden del recuadro en las
  celebraciones, sin Título del encuentro ni Responsables, Propósito con Adoración elegido, Bienvenida, Responsables
  propuestos como Bienvenida; los demás eventos como antes.
- `smoke_cambiar_modelo.js` (7, jsdom con el armado de `tests_zzzzzzz4/smoke_modelos_orden.js`): botón y ventana.

Ajustados en esta entrega: `smoke_agenda_31` (carga `agendaOvLayout`; los Responsables se proponen como Bienvenida) y
`test_especiales_orden` (acepta el momento Bienvenida en el control del editor del Orden).
