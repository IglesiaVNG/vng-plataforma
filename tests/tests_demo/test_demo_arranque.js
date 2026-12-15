// DEMO parche 2 (15/12/26): en la Demo nunca se usan los datos de arranque de la iglesia (nombres reales).
// Corre el código REAL (entre "// ── DEMO (parche 2" y "// ── fin DEMO (parche 2) ──") con una nube simulada.
// Uso: VNG_INDEX=/ruta/index.html node test_demo_arranque.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const IDX = process.env.VNG_INDEX || path.join(__dirname, '..', 'index.html');
const html = fs.readFileSync(IDX, 'utf8');
let ok = 0, fail = 0;
const t = (n, c) => { if (c) ok++; else { fail++; console.log('❌', n); } };

const i0 = html.indexOf('// ── DEMO (parche 2'), i1 = html.indexOf('// ── fin DEMO (parche 2) ──');
t('bloque DEMO parche 2 presente', i0 > 0 && i1 > i0);
const bloque = html.slice(i0, i1);

// initStorage: en la Demo, sin datos de arranque con nombres reales
const iInit = html.indexOf('async function initStorage(){');
const initTxt = html.slice(iInit, html.indexOf('S.roles', iInit));
t('initStorage: usuarios sin DEFAULT_USERS en la Demo', /load\(SK\.users,\s*_demoSinArranque\?\[\]:DEFAULT_USERS\)/.test(initTxt));
t('initStorage: grupos sin DEFAULT_GROUPS en la Demo', /load\(SK\.groups,\s*_demoSinArranque\?\[\]:DEFAULT_GROUPS\)/.test(initTxt));
t('initStorage: personas sin DEFAULT_MEMBERS en la Demo', /load\(SK\.members,\s*_demoSinArranque\?\[\]:DEFAULT_MEMBERS\)/.test(initTxt));
t('initStorage: _demoSinArranque = demoEsDemo()', /var _demoSinArranque=demoEsDemo\(\);/.test(initTxt));

// boot(): el control de la Demo va ANTES de initStorage
const iBoot = html.indexOf('async function boot(){');
const bootTxt = html.slice(iBoot, html.indexOf('await initStorage();', iBoot) + 30);
t('boot(): demoPrepararArranque antes de initStorage', /if\(demoEsDemo\(\) && !\(await demoPrepararArranque\(\)\)\) return;/.test(bootTxt));

const KG = { config: [], members: [], records: [], cronograma: [], cronograma_log: [], of: [] };
function escenario(o) {
  const LS = Object.assign({}, o.local || {});
  const log = { restaurado: null, recargas: 0, avisos: [], scripts: 0, limpio: null };
  const docsDemo = { config: { gdv_u5: '[]' }, members: { gdv_m5: '[]' } };
  const ctx = {
    console: { log() {}, error() {}, warn() {} },
    SK: { members: 'gdv_m5' },
    localStorage: { getItem: k => (k in LS ? LS[k] : null), setItem: (k, v) => { LS[k] = String(v); }, removeItem: k => { delete LS[k]; } },
    document: {
      body: { set innerHTML(v) { log.avisos.push(v); } },
      head: { appendChild(s) { log.scripts++; setTimeout(() => { if (o.scriptOk) { ctx.window.VNG_DEMO_DOCS = () => JSON.parse(JSON.stringify(docsDemo)); s.onload(); } else s.onerror(); }, 0); } },
      createElement: () => ({}),
    },
    esperarFirebaseListo: async () => o.fbListo !== false,
    vngValidarRespaldo: b => (b.docs.config && b.docs.members ? '' : 'faltan config o members'),
    vngLimpiarLocalPorRestauracion: e => { log.limpio = e; },
    location: { reload: () => { log.recargas++; } },
    setTimeout,
    Promise,
    Date,
  };
  ctx.window = {
    location: { hostname: o.host },
    VNG_KEY_GROUPS: KG,
    fbRespaldoLeer: async () => { if (o.leerFalla) throw new Error('sin red'); return { docs: o.nube || {} }; },
    fbRestaurarRespaldo: async d => { log.restaurado = d; return 777; },
  };
  vm.createContext(ctx);
  vm.runInContext(bloque + ';globalThis.__f={demoEsDemo,demoPrepararArranque};', ctx);
  return { f: ctx.__f, log, LS, ctx };
}
const DEMO = 'app-ministerial-demo.vercel.app';

(async () => {
  // Quién es la Demo
  for (const [h, esperado] of [[DEMO, true], ['vng-plataforma.vercel.app', false], ['iglesiavng.vercel.app', false],
    ['vng-plataforma-git-development-iglesiavngs-projects.vercel.app', false], ['app-ministerial-demo-git-demo-iglesiavngs-projects.vercel.app', false], ['localhost', false]]) {
    t('demoEsDemo(' + h + ') = ' + esperado, escenario({ host: h }).f.demoEsDemo() === esperado);
  }

  // 1. Dispositivo que ya tiene la Demo → arranque normal, sin restaurar
  let e = escenario({ host: DEMO, local: { gdv_m5: '[{"id":1}]' }, scriptOk: true });
  t('con datos locales: sigue', (await e.f.demoPrepararArranque()) === true);
  t('con datos locales: no restaura ni recarga', !e.log.restaurado && e.log.recargas === 0 && !e.log.avisos.length);

  // 1b. Con datos locales y sin demo-datos.js → igual sigue (el script solo hace falta para cargar o restablecer)
  e = escenario({ host: DEMO, local: { gdv_m5: '[{"id":1}]' }, scriptOk: false });
  t('con datos locales y sin script: sigue', (await e.f.demoPrepararArranque()) === true && !e.log.avisos.length);

  // 2. Dispositivo nuevo, la nube ya tiene la Demo → arranque normal (baja de la nube)
  e = escenario({ host: DEMO, scriptOk: true, nube: { config: {}, members: {} } });
  t('nube con datos: sigue', (await e.f.demoPrepararArranque()) === true);
  t('nube con datos: no restaura', !e.log.restaurado && e.log.recargas === 0);

  // 3. Dispositivo nuevo y nube vacía → carga los datos de ejemplo con la restauración oficial y recarga
  e = escenario({ host: DEMO, scriptOk: true, nube: {} });
  t('nube vacía: no sigue con el arranque normal', (await e.f.demoPrepararArranque()) === false);
  t('nube vacía: restaura', !!e.log.restaurado);
  t('nube vacía: restaura config y members del ejemplo', e.log.restaurado && e.log.restaurado.config.gdv_u5 === '[]' && e.log.restaurado.members.gdv_m5 === '[]');
  t('nube vacía: completa con {} los documentos que faltan', e.log.restaurado && Object.keys(KG).every(d => e.log.restaurado[d]) && JSON.stringify(e.log.restaurado.cronograma) === '{}' && JSON.stringify(e.log.restaurado.of) === '{}');
  t('nube vacía: limpia lo local con la época y recarga', e.log.limpio === 777 && e.log.recargas === 1);
  t('nube vacía: marca _vngRestaurando', e.ctx.window._vngRestaurando === true);

  // 3b. Nube con un documento suelto pero sin config/members → se carga el ejemplo
  e = escenario({ host: DEMO, scriptOk: true, nube: { cronograma: {} } });
  t('nube incompleta: restaura', (await e.f.demoPrepararArranque()) === false && !!e.log.restaurado);

  // 4. Dispositivo nuevo sin demo-datos.js → se frena con aviso (nunca sigue con datos de arranque)
  e = escenario({ host: DEMO, scriptOk: false, nube: {} });
  t('sin script: se frena', (await e.f.demoPrepararArranque()) === false);
  t('sin script: aviso y nada más', e.log.avisos.length === 1 && !e.log.restaurado && e.log.recargas === 0);

  // 5. Firebase no responde → se frena
  e = escenario({ host: DEMO, scriptOk: true, fbListo: false });
  t('Firebase no listo: se frena con aviso', (await e.f.demoPrepararArranque()) === false && e.log.avisos.length === 1 && !e.log.restaurado);

  // 6. No se puede leer la base → se frena (no restaura a ciegas)
  e = escenario({ host: DEMO, scriptOk: true, leerFalla: true });
  t('lectura falla: se frena sin restaurar', (await e.f.demoPrepararArranque()) === false && !e.log.restaurado && e.log.avisos.length === 1);

  // 7. Falla la restauración → aviso, sin recargar
  e = escenario({ host: DEMO, scriptOk: true, nube: {} });
  e.ctx.window.fbRestaurarRespaldo = async () => { throw new Error('sin red'); };
  t('restauración falla: aviso sin recargar', (await e.f.demoPrepararArranque()) === false && e.log.recargas === 0 && e.log.avisos.length === 1);

  console.log((fail ? '❌' : '✅') + ' test_demo_arranque: ' + ok + ' OK · ' + fail + ' fallas');
  process.exit(fail ? 1 : 0);
})();
