# Tests de la App Ministerial (todas las suites, al día con zzzzzz7)

Probado el 19/12/26 contra zzzzzzz3 + **parche 4** (sin nombres reales, `claude/Parche4_Sin_Nombres_Reales.md`): **1.620 OK, 0 fallas** (+11 `tests_fase_b/test_sin_nombres.js` y +7 `tests_fase_b/test_actualizar_oculto.js`; esos tests fallan a propósito contra `main` sin el parche, 7 OK · 4 fallas y 2 OK · 5 fallas). Contra `main` = zzzzzzz3 sin parche: todo lo demás 1.602 OK.
Probado el 15/12/26 contra 2026-08-24-zzzzzz7: **1.367 OK, 0 fallas** (especiales "sin ubicar"; ✂️ Dividir / 🔗 Unir momentos; pedido de Pastoral para Adoración).
Antes: Probado el 15/12/26 contra 2026-08-24-zzzzzz6: **1.339 OK, 0 fallas** (Momentos especiales en el Orden; evento finalizado = solo consulta con el aviso "Evento Finalizado. Comunicarse con el Administrador"; Anuncios en el Orden).
contra 2026-08-24-zzzzzz5: **1.303 OK, 0 fallas** (+21 Usuarios: ✏️ que no respondía y buscador; +21 pedidos del 15/12: lo pastoral sin aceptación, Mensaje en el Orden, pasado = solo Super Admin).
Antes: contra zzzzzz4, **1.261 OK, 0 fallas** (1.166 + 95 de Cronograma 3.1: lo pastoral en el recuadro "Solo el encuentro").
Antes: contra zzzzzz3, 1.166 OK (aviso al salir del Alta sin guardar + flujo completo Guardar → Ensayos).
Antes: contra zzzzzz2, 1.162 OK (3. Ensayos por actividad; "Lo armo cada vez").
Antes: contra 2026-08-24-zzzzzz1, 1.156 OK (Alta de Eventos en una línea por evento + control de textos sobre la foto).
Antes: contra 2026-08-24-zzzzzz, 1.138 OK (Alta de Eventos rediseñada; zzzzzz va después de zzzzz9).
Antes: contra 2026-08-24-zzzzz9, 1.130 OK (1.024 de zzzzz8 + 106 nuevos de Ensayos).
Antes: contra 2026-08-24-zzzzz8, 1.024 OK (949 de zzzzz7 + 75 nuevos).

| Carpeta | Tests |
|---|---|
| tests_zzz1 | roles 36, fin 75, fin_ui 57, datos 42, bienvenida 50, smoke_bienv 13 |
| tests_zzzzz2 | hist_grupos 81, fechas_hitos 27, sin_respuesta 45, smoke_zzzzz2 8 |
| tests_zzzzz5 | agenda_pausa 105, blindaje 60, zzzzz5 54 |
| tests_zzzzz6 | crono_10 85, smoke_crono_10 14, cumples_zzzzz6 7 |
| tests_zzzzz7 | crono_11 98, smoke_crono_11 33, disc_fix 10, agenda_mover 49 |
| tests_zzzzz8 | orden_12 46, smoke_orden_12 29 |
| tests_zzzzz9 | ensayos_13 73, smoke_ensayos_13 54 (zzzzzz3: aviso sin guardar y flujo Guardar → Ensayos), smoke_foto_textos 15 |
| tests_zzzzzz4 | pastoral_31 47, smoke_agenda_31 57 (zzzzzz6: + solo consulta y "Va antes de") |
| tests_zzzzzz5 | smoke_usuarios 21, cambios_15_12 27 (zzzzzz6: + Anuncios en el Orden) |
| tests_zzzzzz6 | especiales_orden 26 (zzzzzz7: + especiales sin ubicar) |
| tests_zzzzzz7 | dividir_unir 23 |

Ajustes en zzzzzz4:
- test_agenda_mover (tests_zzzzz7): "Editar usa la fecha de la serie" acepta 2 o más botones (se suma el ✏️ pastoral en las dos listas).
- correr_todos.sh suma tests_zzzzzz4.

Ajustes en zzzzzz1:
- smoke_foto_textos (nuevo): recorre las pantallas del Cronograma y falla si un texto queda sobre la foto de fondo sin estar en blanco.
- test_crono_11 (#6): las tareas obligatorias cuentan en "Faltan" también en los eventos (decisión de Marito, 14/12/26).
- smoke_crono_10, smoke_crono_11, smoke_ensayos_13: Alta de Eventos con Elegidos / Disponibles, sin elegir el tipo; lo vencido no figura.

Ajustes a tests viejos en zzzzzz (Alta de Eventos rediseñada: Elegidos en tarjetas + Otros eventos en lista; sin eventos vencidos):
- smoke_crono_10 y smoke_crono_11: controles de Alta de Eventos con la pantalla nueva (Elegidos / Otros eventos, "Otro evento" por defecto).
- test_agenda_pausa y test_blindaje: el control de versión acepta versiones posteriores en texto (`zzzzzz` > `zzzzz9`).

Ajustes a tests viejos en zzzzz9:
- test_orden_12 y smoke_orden_12: aceptan la pestaña "3. Ensayos" (antes esperaban "3. Ensayos llega en la próxima etapa").
- correr_todos.sh suma tests_zzzzz9.

Ajustes a tests viejos en zzzzz8:
- test_crono_10: el bloque de la matriz de Adoración tiene 9 casilleros o más (zzzzz8 suma `crono_canciones`).
- correr_todos.sh suma tests_zzzzz8.

Ajustes a tests viejos en zzzzz7:
- test_crono_10: el control de versión acepta versiones posteriores (`APP_VERSION` >= zzzzz6).
- smoke_crono_10: la pantalla "en construcción" de la 1.0 se reemplazó; los mismos controles ahora se hacen en
  "📅 Alta de Eventos" (eventos con casilla, sin hora, evento que ya no está, títulos escapados, Guardar) y en
  "⚙️ Tareas" (catálogo ordenado, responsables, columna "Tarea"), más uno nuevo de la pantalla principal (14).
- correr_todos.sh suma tests_zzzzz7.
- Los zip no traen node_modules: en tests_zzz1 y tests_zzzzz2 hacer `npm install jsdom fake-indexeddb`.

Total sobre zzzzz7: **949 OK** (758 + 1 + 190).

Ajustes a tests viejos (la App no se tocó):
- test_zzzzz5 (en zzzzz6): los dos controles estáticos aceptan versiones posteriores (`APP_VERSION` >= zzzzz5) y más claves después de `gdv_permisos` en META_KEYS.
- test_bienvenida y smoke_bienv: cargan etqEtapa, nvEtapaDesde y las funciones de Sin respuesta (zzzzz2).
- test_roles: agrega un metaSellar vacío, porque desde zzzzz4/5 saveK lo llama y el test no lo cargaba (sin eso, saveK no guardaba nada en el test y fallaban 5 casos).

Correr: en cada carpeta `npm install` (o reusar node_modules con jsdom y fake-indexeddb) y
`VNG_INDEX=/ruta/index.html TZ=America/Argentina/Buenos_Aires node <test>.js`.
O todo junto: `bash correr_todos.sh /ruta/index.html` (sale con error si algo falla).
