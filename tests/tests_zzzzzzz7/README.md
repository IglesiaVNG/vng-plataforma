# tests_zzzzzzz7 — Hora fija de referencia en los Modelos de Orden (23/12/26)

Decidido con Marito: cada momento del modelo puede tener una **hora fija** de referencia (ej. Apertura 10:00); se copia al
armar el Orden y en 🔄 Cambiar modelo, y después se edita como siempre. Vacía = sin hora.

- `test_hora_modelo.js` (12): limpieza y guardado de la hora, copia al armar y al cambiar de modelo, edición posterior solo
  en ese Orden, y la pantalla del editor (campo Hora por momento, vaciar, vista previa con horas).
