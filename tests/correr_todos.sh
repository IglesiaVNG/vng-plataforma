#!/bin/bash
# Corre todas las suites contra el index indicado. Uso: correr_todos.sh /ruta/index.html
IDX="$1"; T="$(cd "$(dirname "$0")" && pwd)"
export VNG_INDEX="$IDX" TZ=America/Argentina/Buenos_Aires
FALLO=0
for d in tests_zzz1 tests_zzzzz2 tests_zzzzz5 tests_zzzzz6 tests_zzzzz7 tests_zzzzz8 tests_zzzzz9 tests_zzzzzz4 tests_zzzzzz5 tests_zzzzzz6 tests_zzzzzz7 tests_demo tests_zzzzzz8 tests_zzzzzzz1 tests_fase_b tests_zzzzzzz4 tests_zzzzzzz5 tests_zzzzzzz7 tests_zzzzzzz8; do
  [ -d "$T/$d" ] || continue
  for f in "$T/$d"/test_*.js "$T/$d"/smoke_*.js; do
    [ -f "$f" ] || continue
    out=$(cd "$T/$d" && node "$(basename "$f")" 2>&1); rc=$?
    ult=$(echo "$out" | grep -E "OK|fall|✅|❌" | tail -1)
    if [ $rc -ne 0 ] || echo "$ult" | grep -qE "(^|[^0-9])[1-9][0-9]* (fall|❌)"; then FALLO=1; echo "❌ $d/$(basename "$f"): $ult"; echo "$out" | grep "❌" | head -5
    else echo "✅ $d/$(basename "$f"): $ult"; fi
  done
done
exit $FALLO
