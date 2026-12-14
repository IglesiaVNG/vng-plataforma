// Saca funciones / variables reales del index.html por nombre (para tests con Node).
const fs = require('fs');
const path = require('path');
const IDX = process.env.VNG_INDEX || path.join(__dirname, '..', 'index.html');
const SRC = fs.readFileSync(IDX, 'utf8');

function matchEnd(src, i) {
  // i apunta a la primera '{'; devuelve índice después de la '}' que la cierra
  let depth = 0, q = null, esc = false, lineC = false, blockC = false, tpl = [];
  for (; i < src.length; i++) {
    const c = src[i], n = src[i + 1];
    if (lineC) { if (c === '\n') lineC = false; continue; }
    if (blockC) { if (c === '*' && n === '/') { blockC = false; i++; } continue; }
    if (q) {
      if (esc) { esc = false; continue; }
      if (c === '\\') { esc = true; continue; }
      if (q === '`' && c === '$' && n === '{') { tpl.push(depth); depth++; i++; q = null; continue; }
      if (c === q) q = null;
      continue;
    }
    if (c === '/' && n === '/') { lineC = true; i++; continue; }
    if (c === '/' && n === '*') { blockC = true; i++; continue; }
    if (c === "'" || c === '"' || c === '`') { q = c; continue; }
    if (c === '/') {
      // regex literal heurística: después de ( , = : [ ! & | ? { } ; o inicio
      let j = i - 1; while (j >= 0 && /\s/.test(src[j])) j--;
      if (j < 0 || /[(,=:[!&|?{};]/.test(src[j]) || /\breturn$/.test(src.slice(Math.max(0, j - 6), j + 1))) {
        let k = i + 1, cls = false;
        for (; k < src.length; k++) {
          const d = src[k];
          if (d === '\\') { k++; continue; }
          if (d === '[') cls = true; else if (d === ']') cls = false;
          else if (d === '/' && !cls) break;
          else if (d === '\n') break;
        }
        if (src[k] === '/') { i = k; continue; }
      }
    }
    if (c === '{') depth++;
    else if (c === '}') {
      depth--;
      if (tpl.length && depth === tpl[tpl.length - 1]) { tpl.pop(); q = '`'; continue; }
      if (depth === 0) return i + 1;
    }
  }
  throw new Error('no cierra');
}

function fn(name) {
  const re = new RegExp('(^|\\n)\\s*(async\\s+)?function\\s+' + name.replace(/\$/g, '\\$') + '\\s*\\(', 'g');
  const m = re.exec(SRC);
  if (!m) throw new Error('No encontré function ' + name);
  const start = m.index + m[1].length;
  const brace = SRC.indexOf('{', SRC.indexOf(')', start));
  return SRC.slice(start, matchEnd(SRC, brace));
}
function line(startsWith) {
  const i = SRC.indexOf(startsWith);
  if (i < 0) throw new Error('No encontré ' + startsWith);
  return SRC.slice(i, SRC.indexOf('\n', i));
}
module.exports = { fn, line, SRC };
