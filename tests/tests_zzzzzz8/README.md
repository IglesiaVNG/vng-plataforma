# tests_zzzzzz8 — Etapa 2 Conexión (15/12/26)

Ver `claude/Diseno_Conexion_Etapa2.md`.

- `test_conexion_28.js` (62): tareas de Conexión, solo asignación, permisos (Coord. / LP / Colaborador / otro),
  ámbito, Recepción por grupo (GdV + NG activos, varios, sin duplicar —también contra la nube—), Mis tareas del
  Facilitador / Líder NG, WA, tarjeta, líneas de Conexión en el Orden (antes de Bienvenida / después de la Canción final).
- `smoke_conexion_28.js` (23, jsdom): pestaña 2. Involucrados con `nvSetFiltro`, ventana de grupos, detalle, salir de la
  pestaña, Colaborador en solo lectura, Mis tareas del Facilitador.

Ajustados en esta versión: `test_pastoral_31` y `test_cambios_15_12` (aceptan `cronoTareaSinAceptacion`),
`test_dividir_unir` (acepta versiones posteriores a `zzzzzz7`).

`zzzzzz9` (15/12 tarde, pedido de Marito al probar en DEV): lo de Pastoral (Mensaje, Anuncios, Especiales) en naranja en el
Orden y el WA del Orden (para Adoración) sin Conexión ni Pastoral (+4 en `test_conexion_28`). Ajustados `test_orden_12`
(el WA ya no dice quién da el Mensaje) y `test_cambios_15_12` (la lista del Orden con color Pastoral).
`zzzzzzz` (15/12 16 h): Mis tareas de Conexión sin "Ver orden" (+2 en `smoke_conexion_28`).
