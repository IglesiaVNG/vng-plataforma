# tests_demo — bloque DEMO (15/12/26)

`test_demo_bloque.js` (42): corre el bloque real "Detect environment … fin bloque DEMO" con distintas direcciones
(PROD, DEV, Demo, vista previa de la rama demo) y controla el orden initializeApp → App Check → getFirestore.
Ver `claude/Parche_Bloque_Demo.md`. El bloque no se toca sin coordinar con el chat de la Demo.

`test_demo_arranque.js` (29, desde `zzzzzzz2`): corre el bloque real "DEMO (parche 2 … fin DEMO (parche 2)" con una nube
simulada: en la Demo nunca se usan DEFAULT_USERS/GROUPS/MEMBERS; base vacía → datos de ejemplo con la restauración oficial;
si algo falla → aviso "Demo no disponible". Ver `claude/Parche2_Demo_Arranque.md`.
