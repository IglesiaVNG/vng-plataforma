# tests_zzzzzzz8 — Conexión en el Orden (23/12/26)

Pedido de Marito: en el 27/12 Anfitriones y Recepción quedaron en el medio (pegados a la Bienvenida de Pastoral) y no se
podían mover. (1) La regla de siempre ("antes de Bienvenida", Mesa "después de Canción final") mira solo los momentos de
Adoración: sin "Bienvenida" de Adoración, van al principio. (2) ▲▼ en cada línea de Conexión para quien edita el Orden;
queda solo en esa celebración (`gdv_crono_acts[actId].cxUbic`), con historial `orden_mover_conexion`.

- `test_cx_mover.js` (14): regla nueva, mover arriba/abajo, guardado en la actividad, historial, otra celebración igual,
  sin lugar adonde ir, cambio de modelo, botones solo para quien edita, sin permiso.
