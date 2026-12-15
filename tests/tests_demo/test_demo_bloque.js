// Bloque DEMO (15/12/26): la App elige Firebase, colección y clave de App Check según la dirección.
// Corre el código REAL del index (entre "// Detect environment" y "// ── fin bloque DEMO ──") con distintas direcciones.
// Uso: VNG_INDEX=/ruta/index.html node test_demo_bloque.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const IDX = process.env.VNG_INDEX || path.join(__dirname, '..', 'index.html');
const html = fs.readFileSync(IDX, 'utf8');
let ok = 0, fail = 0;
const t = (n, c) => { if (c) ok++; else { fail++; console.log('❌', n); } };

const mods = [...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)].filter(m => /module/.test(m[1])).map(m => m[2]);
const mod = mods.sort((a, b) => b.length - a.length)[0] || '';
const i0 = mod.indexOf('// Detect environment'), i1 = mod.indexOf('// ── fin bloque DEMO ──');
t('bloque DEMO presente en el módulo de Firebase', i0 >= 0 && i1 > i0);
const bloque = mod.slice(i0, i1);

function correr(host) {
  const ctx = { window: { location: { hostname: host } } };
  vm.createContext(ctx);
  vm.runInContext(bloque + '\n;globalThis.__r={VNG_COL,firebaseConfig,_APP_CHECK_KEY,_isProd,_isDemo};', ctx);
  return { r: ctx.__r, demoFlag: ctx.window.VNG_ES_DEMO };
}
const KEY_PROD = '6LdzmysuAAAAAOAwT2xLNSODe1e9DQvutZQGFZHw', KEY_DEMO = '6LeeqUcuAAAAAH1WD0fiuyFe5vhSY-SsjTNfR36e';

const casos = [
  ['vng-plataforma.vercel.app', 'vng', 'vng-plataforma', KEY_PROD, false],
  ['iglesiavng.vercel.app', 'vng', 'vng-plataforma', KEY_PROD, false],
  ['vng-plataforma-git-development-iglesiavngs-projects.vercel.app', 'vng_dev', 'vng-plataforma', KEY_PROD, false],
  ['localhost', 'vng_dev', 'vng-plataforma', KEY_PROD, false],
  ['app-ministerial-demo.vercel.app', 'demo', 'app-ministerial-demo', KEY_DEMO, true],
  // Vista previa de la rama demo en Vercel: NO es la Demo (cae en DEV y la clave de PROD la rechaza por dirección)
  ['app-ministerial-demo-git-demo-iglesiavngs-projects.vercel.app', 'vng_dev', 'vng-plataforma', KEY_PROD, false],
  ['APP-MINISTERIAL-DEMO.vercel.app.evil.com', 'vng_dev', 'vng-plataforma', KEY_PROD, false],
];
for (const [host, col, proj, key, esDemo] of casos) {
  const { r, demoFlag } = correr(host);
  t(host + ': colección ' + col, r.VNG_COL === col);
  t(host + ': proyecto ' + proj, r.firebaseConfig.projectId === proj && r.firebaseConfig.authDomain === proj + '.firebaseapp.com');
  t(host + ': clave App Check', r._APP_CHECK_KEY === key);
  t(host + ': window.VNG_ES_DEMO=' + esDemo, demoFlag === esDemo);
}
// PROD y DEV conservan exactamente la config de siempre
const p = correr('vng-plataforma.vercel.app').r.firebaseConfig;
t('PROD: apiKey de siempre', p.apiKey === 'AIzaSyCuyEMfRh_It13tBv71itzXW_OT1kliGMY');
t('PROD: appId de siempre', p.appId === '1:146170505190:web:0e3f37573da35cab7ad827');
const d = correr('app-ministerial-demo.vercel.app').r.firebaseConfig;
t('DEMO: apiKey del proyecto Demo', d.apiKey === 'AIzaSyDthW3wkYRm10dt73H38F6xwuvo0J1ZEYg');
t('DEMO: nunca toca vng ni vng_dev', correr('app-ministerial-demo.vercel.app').r.VNG_COL === 'demo');

// Orden del módulo: initializeApp → App Check (con la clave elegida) → getFirestore
const iInit = mod.indexOf('initializeApp(firebaseConfig)'), iAC = mod.indexOf('new ReCaptchaEnterpriseProvider(_APP_CHECK_KEY)'), iFs = mod.indexOf('getFirestore(fbApp)');
t('App Check usa _APP_CHECK_KEY', iAC > 0);
t('orden: bloque DEMO → initializeApp → App Check → getFirestore', i1 < iInit && iInit < iAC && iAC < iFs);
t('la clave de PROD aparece una sola vez (en el bloque)', html.split(KEY_PROD).length === 2);
t('no queda una clave fija en ReCaptchaEnterpriseProvider', !/ReCaptchaEnterpriseProvider\(\s*'/.test(mod));
t('VNG_COL_ACTUAL sigue expuesto', /window\.VNG_COL_ACTUAL\s*=\s*VNG_COL/.test(mod));

// Cartel "MODO DESARROLLO" de boot(): no en PROD ni en la Demo, sí en DEV
const b0 = html.indexOf("const _PROD = ['vng-plataforma.vercel.app','iglesiavng.vercel.app'];");
const b1 = html.indexOf('\n', html.indexOf('const _isDev', b0));
t('boot(): lista de la Demo presente', b0 > 0 && html.slice(b0, b1).indexOf('app-ministerial-demo.vercel.app') > 0);
const esDev = h => { const c = { window: { location: { hostname: h } } }; vm.createContext(c); vm.runInContext(html.slice(b0, b1) + ';globalThis.__d=_isDev;', c); return c.__d; };
t('boot(): PROD sin cartel', esDev('vng-plataforma.vercel.app') === false);
t('boot(): Demo sin cartel', esDev('app-ministerial-demo.vercel.app') === false);
t('boot(): DEV con cartel', esDev('vng-plataforma-git-development-iglesiavngs-projects.vercel.app') === true);

console.log((fail ? '❌' : '✅') + ' test_demo_bloque: ' + ok + ' OK · ' + fail + ' fallas');
process.exit(fail ? 1 : 0);
