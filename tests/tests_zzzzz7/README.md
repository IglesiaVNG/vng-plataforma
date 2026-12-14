# tests_zzzzz7 — Cronograma: Alta de Eventos + Tareas + 1.1 Involucrados Actividades + arreglo discRecords

- `crono_harness.js`: arma el código REAL (toda la región del Cronograma, de `var CRONO_K={` hasta Asistencia
  Celebraciones, + módulo de Firebase) contra una nube simulada que reintenta como Firestore, con reloj fijo
  que avanza 1 ms por consulta (cierre a las 00:00 de Buenos Aires).
- `test_crono_11.js` (98): actividades (celebraciones + eventos, próximos 4 con cambio de mes, semana/mes), permisos
  (Líder Propósito solo en el Propósito que lidera, otra Función vale para todo Adoración, Conexión no se asigna desde
  Adoración), asignar/aceptar (persona y líder), reemplazo, avisos, pedidos (motivo de 12, sin cambio con respuesta,
  con cambio, dos que resuelven a la vez → gana el primero), cierre, nube caída, WhatsApp, Tareas (reordenar,
  eliminar/inactivar), Mis tareas, `fbCronoSync(validar)`.
- `smoke_crono_11.js` (33): pantallas con jsdom (Involucrados, ventanas, Alta de Eventos, Tareas, solo lectura, Mis tareas).
- `test_disc_fix.js` (10): la corrección de `discRecords` lleva `_ts` nuevo, gana en la fusión y se sube una vez.

Correr: `VNG_INDEX=/ruta/index.html TZ=America/Argentina/Buenos_Aires node <test>.js` (jsdom en ../tests_zzz1/node_modules).
- `test_agenda_mover.js` (49): "Solo este encuentro" y "❌ Cancelar este encuentro" en la Agenda — mover un encuentro de una Habitual de día, hora
  o lugar (overrides[fechaSerie]), sin duplicarlo; validación (31 días, día ocupado); Editar/Eliminar por la fecha de
  la serie; el Cronograma conserva el id, se ve en el día real, cierra por el día real y Mis tareas muestra el día real.
