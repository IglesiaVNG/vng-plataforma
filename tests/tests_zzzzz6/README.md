# Tests zzzzz6 — Cronograma de Celebraciones 1.0 (Cimientos)

- `test_crono_10.js` (85): código REAL de los helpers del Cronograma y del módulo de Firebase
  (fbCronoSync, fbUpload, fbDownload, fbRespaldoLeer) contra una nube simulada que, como Firestore,
  reintenta la transacción si otro dispositivo escribió en el medio. Estructura (claves, documentos,
  App Check, módulo), sellos y log, dos celulares a la vez, tombstones, nube caída (reversión exacta),
  cola de guardados, config sellada por campo, convivencia con el guardado general, restauración,
  hora de Buenos Aires, celebraciones desde la Agenda (varias por fecha, excepciones, pausas) y
  valores por defecto de los permisos `crono_*`.
- `smoke_crono_10.js` (12): la pantalla de Adoración de la 1.0 con jsdom (usa `../tests_zzz1/node_modules`).

Usa `../tests_zzzzz5/extract_fn.js`. Correr con `TZ=America/Argentina/Buenos_Aires`.
