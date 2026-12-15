# tests_zzzzzz4 — Cronograma 3.1: lo pastoral en el recuadro "Solo el encuentro" (Agenda)

- `test_pastoral_31.js` (47): código REAL de la región del Cronograma contra la nube simulada (`../tests_zzzzz7/crono_harness.js`).
  Título del mensaje, Mensaje (Rebaños + invitado), Anuncios, Momentos especiales; una sola fuente del Mensaje (Agenda hasta que se guarda
  desde el recuadro); todo o nada con `cronoLote`; nube que falla; tarea que falta en el catálogo; especial sin título; dos Pastores a la vez;
  cierre (Pastor no, Super Admin con motivo = `cerrada_editar`); encuentro cancelado; Mis tareas (Especial con su título, sin "Pedir un cambio");
  Propósito y Responsables de este encuentro en `agendaGetOcurrencias` (no en reuniones de Grupos).
- `smoke_agenda_31.js` (48): jsdom con `buildAgendaHTML` + `agendaAbrirForm` reales. Calendario primera pestaña y por defecto; orden del
  recuadro; la serie de una celebración sin Serie/Propósito/Mensaje/Personas (conservan su valor); lo pastoral (buscador, máximo 2 en Mensaje,
  invitado sin `prompt()`, Anuncios 1 con Pastores sugeridos, especiales); Pastor sin `agenda_crear` = solo lo pastoral; sin permiso pastoral =
  solo lectura; encuentro cancelado; otro evento y la serie sin fecha como antes.

Ajuste a un test viejo: `tests_zzzzz7/test_agenda_mover.js` — "Editar usa la fecha de la serie" acepta 2 o más botones (zzzzzz4 suma el ✏️ pastoral).

Ajuste en zzzzzz5: lo pastoral ya no se acepta (Marito, 15/12): en lugar de "quien se asigna a sí mismo ya aceptó" se controla que no haya aceptaciones y que el estado sea "asignado".
