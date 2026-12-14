# Tests VNG — zzzz → zzzzz3 (Historial de Grupos, fechas de conversión/bautismo, etapas + Sin respuesta)

Probados con **Node 22.23** y **jsdom 24.1.3** contra `2026-08-24-zzzzz3`.

## Cómo correrlos
1. Poner esta carpeta al lado del `index.html` (ej. `repo/tests/`), o indicar la ruta con `VNG_INDEX=/ruta/index.html`.
2. `npm install` (instala jsdom).
3. `node test_hist_grupos.js && node test_fechas_hitos.js && node test_sin_respuesta.js && node smoke_zzzzz2.js`

| Archivo | Tests | Qué cubre |
|---|---|---|
| `test_hist_grupos.js` | 81 | Historial de Grupos (motivo obligatorio al salir, nombres guardados, inactivar/eliminar y reversión exacta, Movimientos por período con jsdom, historial unificado con hora, "En la etapa desde", Rebaños / Gestionar / Editar con cancelación y falla de nube) |
| `test_fechas_hitos.js` | 27 | Fecha de conversión / bautismo (validación, permiso `personas_hitos`, primera carga sin motivo, corrección con motivo, falla de nube) |
| `test_sin_respuesta.js` | 45 | Etapas editables (`etqEtapa`, Visita) y etapa `SinRespuesta` (permisos, botón Sin respuesta ↔ Respondió, reglas automáticas, Gestionar, cambio múltiple) |
| `smoke_zzzzz2.js` | 8 | Carga la página completa en jsdom y renderiza grilla, Tablero, ficha, Etiquetas, Historial y pestañas Movimientos |

`extract_hg.js` saca las funciones reales del `index.html` por nombre (mismo enfoque que `extract.js` de la suite `zzz1`, con otro nombre para no pisarlo). Busca el index en `VNG_INDEX` o `../index.html`.

Notas: los tests usan mocks mínimos; si una versión futura agrega llamadas nuevas dentro de las funciones probadas (por ejemplo, en `saSaveMember` o `nvGuardarEditar`), puede hacer falta sumar el mock correspondiente en `nuevoCtx()` / `ctx()`.
