# tests_zzzzzz5 — Configuración → Usuarios

- `smoke_usuarios.js` (21): jsdom con el fragmento real de la pantalla Usuarios y sus funciones. El ✏️ vuelve a abrir el formulario
  después de Cancelar o Guardar (antes quedaba invisible: `cfgCloseUserForm` agregaba la clase `.hidden`, con `!important`, y nadie la quitaba);
  "Nuevo usuario" después de editar vuelve a mostrar todos los miembros sin cuenta; buscador por nombre, login o Función (sin tildes ni
  mayúsculas, con "N de M usuarios"); la etiqueta muestra el nombre de la Función (no el id, ej. `base1791769199271`); aviso
  "vinculado solo por nombre"; título sobre la foto en blanco con sombra.
