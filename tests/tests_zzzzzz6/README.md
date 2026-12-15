# tests_zzzzzz6 — Momentos especiales en el Orden

- `test_especiales_orden.js` (21): decidido con Marito el 15/12. El Pastor elige "Va antes de: [momento]" en el recuadro (opciones = momentos del
  Orden o, si no hay, los del orden habitual, con las dos "Canciones" numeradas; por defecto el Mensaje; "Al final"). Sin Orden, el especial entra
  al tocar "Usar orden habitual" en su lugar. Con Orden, el especial es un momento más (`origen:'especial'`, `especialId`): se crea, se renombra
  (conservando hora y lugar), se mueve si cambia "Va antes de" y se quita con el especial; desde Adoración no se quita. El Orden muestra ✨ quién
  está asignado. La hora la pone quien arma el Orden.
