// zzzzzzz5 — 🔄 Cambiar modelo: pantalla con jsdom (mismo armado que tests_zzzzzzz4/smoke_modelos_orden.js).
// Correr con: TZ=America/Argentina/Buenos_Aires node smoke_cambiar_modelo.js
const fs=require('fs'), path=require('path');
const {JSDOM}=require('../tests_zzz1/node_modules/jsdom');
const {extraer,html}=require('../tests_zzzzz5/extract_fn');
let ok=0, fail=0;
function t(n,c,x){ if(c) ok++; else { fail++; console.log('❌ '+n+(x!==undefined?' → '+String(x).slice(0,300):'')); } }
const base=fs.readFileSync(path.join(__dirname,'..','tests_zzzzzzz4','smoke_modelos_orden.js'),'utf8');
const K=eval(base.slice(base.indexOf('const REGION='),base.indexOf('// ── Sin modelos guardados'))+';({LPP:LPP,SOLO:SOLO,MODS:MODS,btn:btn})');
const {LPP,SOLO,MODS,btn}=K;
let w=armar(LPP, MODS);
const act=w.eval('cronoProximasActividades(4)[0].actId');
w.eval('openAdoracion()'); w.eval("cronoAbrirOrden('"+act+"')");
t('Orden vacío: no hay "Cambiar modelo" (se elige con la lista)',!btn(w,/Cambiar modelo/));
w.localStorage.setItem('gdv_crono_momentos',JSON.stringify([{id:'m1',actId:act,nombre:'Bienvenida',orden:1},{id:'m2',actId:act,nombre:'Canciones',esMusica:true,orden:2}]));
w.localStorage.setItem('gdv_crono_items',JSON.stringify([{id:'i1',actId:act,momentoId:'m2',cancionId:'cs1',orden:1}]));
w.eval('cronoCargarLS(); cronoRender()');
t('Orden armado: botón 🔄 Cambiar modelo',!!btn(w,/🔄 Cambiar modelo/));
w.eval("cronoAbrirCambiarModelo('"+act+"')");
const ov=()=>w.document.getElementById('crono-ov');
t('ventana: lista de modelos, vista previa y aviso de lo que se borra',!!ov()&&w.document.querySelectorAll('#crono-cm-sel option').length===2&&/Se borran los 2 momentos actuales/.test(ov().textContent)&&/con 1 canción/.test(ov().textContent));
w.document.getElementById('crono-cm-sel').value='mod_or'; w.eval('cronoCambiarModeloVista()');
t('al elegir otro modelo cambia la vista previa',/Oración por motivos/.test(w.document.getElementById('crono-cm-vista').textContent));
t('botón rojo para confirmar y Cancelar',[...ov().querySelectorAll('button')].some(b=>b.textContent==='🔄 Cambiar modelo')&&[...ov().querySelectorAll('button')].some(b=>b.textContent==='Cancelar'));
const ws=armar(SOLO, MODS); ws.eval('openAdoracion()');
ws.localStorage.setItem('gdv_crono_momentos',JSON.stringify([{id:'m1',actId:act,nombre:'Bienvenida',orden:1}])); ws.eval('cronoCargarLS()');
ws.eval("cronoAbrirOrden('"+act+"')");
t('sin permiso de editar el Orden: no ve "Cambiar modelo"',!btn(ws,/Cambiar modelo/));
ws.eval("cronoAbrirCambiarModelo('"+act+"')");
t('sin permiso: la ventana no se abre',!ws.document.getElementById('crono-ov')&&/No tenés permiso/.test(ws._alertas.join(' ')));
console.log((fail?'❌':'✅')+' smoke_cambiar_modelo: '+ok+' OK · '+fail+' fallas');
process.exit(fail?1:0);
