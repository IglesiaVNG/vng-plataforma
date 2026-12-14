# Tests de VNG — Plataforma Ministerial

Prueban funciones reales del `index.html` (se extraen por nombre, no hay copias del código).

## Instalar
```
npm install        # jsdom y fake-indexeddb
```

## Dónde busca el index.html
1. Variable `VNG_INDEX=/ruta/al/index.html`, o
2. `../index.html` (esta carpeta dentro de la del proyecto), o
3. `/home/claude/vng/index.html`.

## Correr
```
for f in test_roles.js test_fin.js test_fin_ui.js test_datos.js test_bienvenida.js smoke_bienv.js; do node $f || break; done
```
Cada uno termina con `nombre: N ok, 0 fallas` y sale con código 1 si algo falla.
Los mensajes de error en consola durante test_fin / test_bienvenida son esperados (prueban fallas de nube simuladas).

| Archivo | Qué cubre | Casos (zzz1) |
|---|---|---|
| test_roles.js | Funciones (roles) a merge + tombstone, permisos de la matriz | 36 |
| test_fin.js | Finanzas: cifrado, llave de Tesorería, movimientos, cierres | 75 |
| test_fin_ui.js | Finanzas en pantalla (jsdom + fake-indexeddb), desbloqueo recordado | 57 |
| test_datos.js | Datos de integrantes desde la carga de asistencia (GdV / NG) | 42 |
| test_bienvenida.js | Etapa Bienvenida, reglas de comentario, Atrasado, corrección hacia atrás | 50 |
| smoke_bienv.js | Render de grilla, tablero, tarjetas y Configuración → Conexión | 13 |

`extract.js` = extractor por nombre. `splice.js` = herramienta para reemplazar funciones en el index (no es un test).

Notas para multi-tenancy: los tests usan `S` y `localStorage` simulados; si `saveK`/`fbUpload` pasan a recibir el tenant
(vngDocRef), los stubs `global.fbUpload` y `localStorage` de cada test se adaptan en un solo lugar al principio del archivo.
