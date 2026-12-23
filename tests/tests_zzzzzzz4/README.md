# tests_zzzzzzz4 — Modelos de Orden (22/12/26)

Decidido con Marito: cada iglesia arma **modelos de Orden con nombre** (uno predeterminado); al armar el Orden de una
actividad se elige el modelo (viene el último usado en ese evento, o el predeterminado); lo único se arma a mano con
＋ Momento. Se guardan en `gdv_crono_config.ordenHabitual` (campo ya reservado, sin claves nuevas de Firestore).
Cambiar un modelo no toca los Órdenes ya armados. Los editan quienes tienen `crono_orden_editar` y el Super Admin.

- `test_modelos_orden.js` (44): lógica con el código real y la nube simulada (`crono_harness`): modelo de siempre sin
  datos, validación, editor (borrador, marcas, mover, quitar, predeterminado), Guardar / falla de nube, armar el Orden
  con un modelo, sugerido por evento, modelo inexistente, cambiar un modelo sin tocar Órdenes, otro dispositivo, permisos.
- `smoke_modelos_orden.js` (23): pantallas con jsdom (lista + vista previa, editor, salir sin guardar, sin permiso).

Además en esta entrega: `tests_zzzzz8/smoke_orden_12.js` acepta "Usar este modelo"; `tests_zzzzzz4/smoke_agenda_31.js`
fija el reloj en 15/12/26 (sus fechas son de dic/26 y con el reloj real ya habían pasado).
