# Rama `tests` — suite de tests de VNG (App Ministerial)

Esta rama guarda **solo los tests**. No tiene `index.html` y **no se publica**: Vercel despliega `main` (producción) y
`development` (DEV), no esta rama. Existe para que cualquier chat de Claude baje la suite con un `git clone`, sin pasar
documentos de un lado al otro (decidido con Marito el 13-14/12/26).

## Cómo se usa (Claude, en cada chat de desarrollo)
```bash
git clone --depth 1 https://github.com/IglesiaVNG/vng-plataforma app          # main = PROD
git clone --depth 1 -b tests https://github.com/IglesiaVNG/vng-plataforma t    # esta rama
cd t/tests
(cd tests_zzz1 && npm init -y >/dev/null && npm i jsdom fake-indexeddb)
(cd tests_zzzzz2 && npm init -y >/dev/null && npm i jsdom fake-indexeddb)
TZ=America/Argentina/Buenos_Aires bash correr_todos.sh /ruta/al/index.html     # tiene que terminar sin ❌
```
`node_modules` no se guarda en la rama (se instala con el `npm i` de arriba).

## Cómo se actualiza (cada entrega que sume o cambie tests)
1. Copiar la suite nueva a `tests/` (misma estructura: `LEEME.md`, `correr_todos.sh`, `tests_*`).
2. Actualizar en `tests/LEEME.md` la versión y el total de OK.
3. Commit en la rama `tests` con el mensaje `tests: <versión> — <total> OK` y push.
4. El Prompt de Contexto del Proyecto dice la versión vigente de la suite.

## Estado
- Al día con `2026-08-24-zzzzzz3`: **1.166 OK, 0 fallas** (ver `tests/LEEME.md`).
- Respaldo: el mismo zip queda en el Proyecto de Claude como `claude/Tests_VNG_todos_<versión>.py`, por si la rama no está disponible.
