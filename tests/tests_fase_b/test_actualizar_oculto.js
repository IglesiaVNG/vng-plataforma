// Parche 4 (19/12/26): el formulario público "Actualizar datos" queda fuera de servicio y oculto.
// Mostraba nombres de personas y su celular, fecha de nacimiento y barrio a cualquiera con el link.
const fs = require('fs'), path = require('path'), vm = require('vm');
const IDX = process.env.VNG_INDEX || path.join(__dirname, '..', 'index.html');
const html = fs.readFileSync(IDX, 'utf8');
let ok = 0, fail = 0;
const t = (n, c) => { if (c) ok++; else { fail++; console.log('❌', n); } };

t('no hay botón "QR Actualizar datos" en Rebaños', !/onclick="saShowActualizarQR\(\)"/.test(html));
t('el link ?form=actualizar no descarga la base', !/if\(form==='nuevo'\|\|form==='actualizar'/.test(html)
  && /if\(form==='nuevo'\|\|form==='disc-inscripcion'\)\{/.test(html));
t('Configuración ya no muestra el interruptor del QR Actualizar', /\(\(false&&isSuperAdmin\(\)\)\?\( \/\/ parche 4: QR Actualizar datos oculto\s*\n\s*'<div class="card" style="text-align:center;padding:1\.5rem">'\+\s*\n\s*'<div style="font-size:2\.5rem;margin-bottom:\.75rem">🔐<\/div>'/.test(html));

// Ejecuta showPublicForm('actualizar') real con un navegador mínimo y personas cargadas en el dispositivo
function fn(name){ const i = html.indexOf('function ' + name + '('); let d = 0, j = html.indexOf('{', i);
  for (let k = j; k < html.length; k++){ if (html[k] === '{') d++; else if (html[k] === '}'){ d--; if (!d) return html.slice(i, k + 1); } } }
const body = { style: {}, children: [], appendChild(c){ this.children.push(c); } };
const ctx = {
  document: { body, getElementById: () => ({ style: {} }), createElement: () => ({ style: {}, innerHTML: '' }) },
  localStorage: { getItem: k => k === 'gdv_m5' ? JSON.stringify([{ id: 1, nombre: 'Persona', apellido: 'DePrueba', tel: '1155550000', estado: 'Activo' }]) : null },
  buildPublicActualizarForm: () => { throw new Error('no debería llamarse'); },
  buildPublicNuevoForm: () => 'NUEVO', buildPublicDiscInscripcionForm: () => 'DISC'
};
vm.createContext(ctx);
vm.runInContext(fn('pauNoDisponible') + '\n' + fn('showPublicForm'), ctx);
let err = null; try { vm.runInContext("showPublicForm('actualizar')", ctx); } catch (e) { err = e; }
const out = body.children.length ? body.children[0].innerHTML : '';
t('showPublicForm("actualizar") no falla', !err);
t('muestra "Acceso no disponible"', /Acceso no disponible/.test(out));
t('no muestra nombres ni datos de personas', !/DePrueba|1155550000|<select|<option/.test(out));
vm.runInContext("showPublicForm('nuevo')", ctx);
t('el formulario de Nuevo contacto sigue igual', body.children[1] && body.children[1].innerHTML === 'NUEVO');
console.log((fail ? '❌' : '✅') + ' test_actualizar_oculto: ' + ok + ' OK · ' + fail + ' fallas');
process.exit(fail ? 1 : 0);
