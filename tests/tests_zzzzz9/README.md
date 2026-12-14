# tests_zzzzz9 — Cronograma 1.3: Ensayos

Ver `claude/Diseno_Cronograma_13.md`.

- `test_ensayos_13.js` (72): código REAL del Cronograma contra la nube simulada (`../tests_zzzzz7/crono_harness.js`):
  cálculo del ensayo habitual (un día anterior / el mismo día antes, cruce de medianoche), configuración que viaja
  entre dispositivos, próximos 4, convocados en vivo, aceptación aparte del domingo (en los dos sentidos), "No va"
  con motivo opcional y sin duplicar, "No puedo ir" de la persona, sumar solo al ensayo, Mis tareas, mover solo
  ese ensayo, recálculo cuando la actividad se mueve en la Agenda (y aviso si el ensayo se movió a mano), volver al
  habitual, cancelar / reactivar, actividad cancelada, ensayos extra (siempre vinculados; no hay sueltos), eliminar
  sin que reviva, Agenda solo para ver (y no con el módulo inactivo), cierre de las 00:00 BA, historial.
- `smoke_ensayos_13.js` (42; desde zzzzzz suma la Alta de Eventos rediseñada: elegidos, otros eventos con buscador, recurrencia en palabras, vencidos ocultos, aviso de serie terminada, "Otro evento" por defecto): pantallas con jsdom: pestaña 3. Ensayos, tarjetas, un ensayo (líder y equipo),
  No va, Sumar, Ensayo extra, Alta de Eventos con 🎸 Ensayo habitual, Mis tareas, Agenda (Día, Mes y Semana).

Ajustados en `tests_zzzzz8`: `test_orden_12` y `smoke_orden_12` aceptan la pestaña "3. Ensayos" (antes: "llega en la próxima etapa").

- `smoke_foto_textos.js` (zzzzzz1): control "texto sobre la foto". Recorre Involucrados, Orden, Ensayos, un ensayo, Canciones,
  Alta de Eventos y Tareas, y marca todo texto que quede directamente sobre la foto de fondo (sin tarjeta, botón o campo claro
  debajo) y que no esté en blanco. Regla: fuera de las tarjetas, blanco con sombra.
