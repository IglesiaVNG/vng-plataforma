// Parche 4 (19/12/26): el código no trae personas, grupos ni usuarios de ejemplo (el repo es público).
// Uso: VNG_INDEX=/ruta/index.html node test_sin_nombres.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const IDX = process.env.VNG_INDEX || path.join(__dirname, '..', 'index.html');
const html = fs.readFileSync(IDX, 'utf8');
let ok = 0, fail = 0;
const t = (n, c) => { if (c) ok++; else { fail++; console.log('❌', n); } };

function decl(name){
  const i = html.indexOf('const ' + name + '=');
  if (i < 0) return undefined;
  const j = html.indexOf(';', i);
  const ctx = {}; vm.createContext(ctx);
  try { vm.runInContext(html.slice(i, j + 1).replace('const ' + name, 'var ' + name), ctx); } catch (e) { return 'ERR'; }
  return ctx[name];
}
['DEFAULT_GROUPS','DEFAULT_MEMBERS','DEFAULT_USERS'].forEach(function(n){
  const v = decl(n);
  t(n + ' existe y es una lista', Array.isArray(v));
  t(n + ' está vacía', Array.isArray(v) && v.length === 0);
});
// Ninguna contraseña por defecto escrita en el código
t('sin "pass:\'...\'" literales en el código', !/\bpass\s*:\s*'[^']+'/.test(html));
// initStorage sigue usando los DEFAULT_* (y el bloque de la Demo sigue igual)
const iInit = html.indexOf('async function initStorage(){');
const initTxt = html.slice(iInit, html.indexOf('S.roles', iInit));
t('initStorage usa DEFAULT_USERS', /load\(SK\.users,\s*_demoSinArranque\?\[\]:DEFAULT_USERS\)/.test(initTxt));
// Con el dispositivo vacío: load() devuelve [] y fbHasRealData() dice que no hay datos reales (no se sube nada)
const iLoad = html.indexOf('function load(key,def)');
const loadSrc = html.slice(iLoad, html.indexOf('\n', iLoad));
const iHas = html.indexOf('function fbHasRealData()');
const hasSrc = html.slice(iHas, html.indexOf('window.fbHasRealData', iHas));
const store = {};
const ctx = { localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } }, JSON };
vm.createContext(ctx);
vm.runInContext(loadSrc + '\n' + hasSrc + '\nvar DEFAULT_USERS=[];var DEFAULT_MEMBERS=[];', ctx);
t('dispositivo vacío: usuarios = []', vm.runInContext('load("gdv_u5", DEFAULT_USERS).length', ctx) === 0);
t('dispositivo vacío: personas = []', vm.runInContext('load("gdv_m5", DEFAULT_MEMBERS).length', ctx) === 0);
t('dispositivo vacío: no hay datos reales para subir', vm.runInContext('fbHasRealData()', ctx) === false);
console.log((fail ? '❌' : '✅') + ' test_sin_nombres: ' + ok + ' OK · ' + fail + ' fallas');
process.exit(fail ? 1 : 0);
