// zzzzzzz5 — ⚙️ Configuración del Orden › Tareas de la celebración: pantalla y formulario con jsdom
// (mismo armado que tests_zzzzzzz4/smoke_modelos_orden.js). Correr con: TZ=America/Argentina/Buenos_Aires node smoke_config_tareas.js
const fs=require('fs'), path=require('path');
const {JSDOM}=require('../tests_zzz1/node_modules/jsdom');
const {extraer,html}=require('../tests_zzzzz5/extract_fn');
let ok=0, fail=0;
function t(n,c,x){ if(c) ok++; else { fail++; console.log('❌ '+n+(x!==undefined?' → '+String(x).slice(0,300):'')); } }
const base=fs.readFileSync(path.join(__dirname,'..','tests_zzzzzzz4','smoke_modelos_orden.js'),'utf8');
const K=eval(base.slice(base.indexOf('const REGION='),base.indexOf('// ── Sin modelos guardados'))+';({btn:btn,txt:txt})');
const {btn,txt}=K;
const MODS=[{id:'mod_ad',nombre:'Adoración domingo',predeterminado:true,momentos:[{nombre:'Apertura'},{nombre:'Canciones',esMusica:true},{nombre:'Ofrendas'},{nombre:'Mensaje',esMensaje:true}]}];
const CAT=[{id:'cp_voces',nombre:'Voces',respTipo:'area',respId:8,cantidad:'varias',obligatorio:true,orden:1,activo:true,plantillas:['celebracion']},
  {id:'cp_bienvenida',nombre:'Bienvenida',respTipo:'proposito',respId:4,cantidad:'varias',orden:5,activo:true,plantillas:['celebracion'],enOrden:{modo:'propio',pos:'despues',momento:'Apertura'}},
  {id:'cp_anuncios',nombre:'Anuncios',respTipo:'proposito',respId:4,cantidad:'una',orden:6,activo:true,plantillas:['celebracion']},
  {id:'cp_mensaje',nombre:'Mensaje',respTipo:'proposito',respId:4,cantidad:'una',orden:7,activo:true,plantillas:['celebracion']},
  {id:'cp_mesa',nombre:'Mesa de Conexión',respTipo:'area',respId:12,cantidad:'varias',orden:8,activo:true,plantillas:['celebracion']}];
function prep(op){
  const w=armar(op, MODS);
  w.eval("S.ministerios.push({id:4,nombre:'Pastoral',liderIds:[]}); S.areasServicio.push({id:12,nombre:'Conexion',propositoId:4,equipo:[]});");
  w.localStorage.setItem('gdv_crono_puestos',JSON.stringify(CAT)); w.eval('cronoCargarLS(); openAdoracion()');
  return w;
}
const qa=(w,s)=>[...w.document.querySelectorAll(s)];
let w=prep({usuario:{id:1,name:'Marito',memberId:55},superAdmin:true});
w.eval("cronoIr('orden')");
t('2. Orden: botón ⚙️ Configuración del Orden',!!btn(w,/⚙️ Configuración del Orden/));
w.eval('cronoAbrirConfigOrden()');
let tx=txt(w);
t('abre en "Tareas de la celebración", con las dos pestañas',w.eval('cronoUI.pantalla')==='tareas'&&/⚙️ Configuración del Orden/.test(tx)&&!!btn(w,/^Tareas de la celebración$/)&&!!btn(w,/^Modelos de Orden$/));
t('agrupadas: Pastoral, Conexión y Adoración, cada una con ＋ Nueva tarea',/📢 Pastoral/.test(tx)&&/🤝 Conexión/.test(tx)&&/🎵 Adoración/.test(tx)&&qa(w,'#crono-content button').filter(b=>b.textContent==='＋ Nueva tarea').length===3);
t('columna "En el Orden" con lo configurado',qa(w,'th').some(th=>th.textContent==='En el Orden')&&/Momento propio · después de “Apertura”/.test(tx)&&/En el momento marcado/.test(tx)&&/En el momento 🎤 del modelo/.test(tx)&&/Línea · después de “Canción final”/.test(tx));
t('quién puede y Propósito del módulo (Super Admin)',/Pueden cambiarlas: Pastor\/a y Super Admin/.test(tx)&&!!w.document.getElementById('crono-prop-ador'));
// Formulario de una tarea pastoral
w.eval("cronoTareaForm('cp_bienvenida')");
const ov=()=>w.document.getElementById('crono-ov');
t('editar Bienvenida: nombre, ícono, a cargo de, personas (hasta 3)',!!ov()&&w.document.getElementById('crono-t-nombre').value==='Bienvenida'&&!!w.document.getElementById('crono-t-icono')&&w.document.getElementById('crono-t-max').value==='3');
t('editar Bienvenida: "En el Orden" con Momento propio / marcado / no se muestra',qa(w,'input[name="crono-t-eo"]').map(r=>r.value).join()==='propio,marcado,no'&&w.document.querySelector('input[name="crono-t-eo"]:checked').value==='propio');
t('editar Bienvenida: después de “Apertura” (momentos de los modelos)',w.document.getElementById('crono-t-pos').value==='despues'&&w.document.getElementById('crono-t-mom').value==='Apertura'&&qa(w,'#crono-t-mom option').map(o=>o.value).join()==='Apertura,Canciones,Ofrendas,Mensaje');
t('pastoral: sin aceptación (se aclara)',!w.document.getElementById('crono-t-acep')&&/solo asignación/.test(ov().textContent));
w.eval('cronoCerrarModal()'); w.eval("cronoTareaForm('cp_mensaje')");
t('Mensaje: "En el Orden" fijo (como hoy)',!w.document.querySelector('input[name="crono-t-eo"]')&&/como hoy/.test(ov().textContent));
w.eval('cronoCerrarModal()'); w.eval("cronoTareaForm('cp_mesa')");
t('Conexión: línea ubicable o no se muestra, y aceptación',qa(w,'input[name="crono-t-eo"]').map(r=>r.value).join()==='linea,no'&&!!w.document.getElementById('crono-t-pos')&&!!w.document.getElementById('crono-t-acep')&&!w.document.getElementById('crono-t-acep').checked);
w.eval('cronoCerrarModal()'); w.eval("cronoTareaForm(null,'pastoral')");
t('nueva tarea pastoral: grupo Pastoral y "A cargo de" Pastoral por defecto',/Grupo: 📢 Pastoral/.test(ov().textContent)&&w.document.getElementById('crono-t-resp').value==='proposito:4');
// Pastor/a: ve Tareas, sin Propósito del módulo
const wp=prep({usuario:{id:3,name:'Pastor',memberId:70},roles:['pastor'],rolesPerm:{pastor:{crono_asignar_pastoral:'ejecuta'}}});
wp.eval("cronoIr('tareas')");
t('Pastor/a: entra a Tareas de la celebración, sin "Propósito del módulo"',wp.eval('cronoUI.pantalla')==='tareas'&&/📢 Pastoral/.test(txt(wp))&&!wp.document.getElementById('crono-prop-ador'));
// Sin permiso
const wf=prep({usuario:{id:7,name:'Equipo',memberId:1},roles:['base'],rolesPerm:{base:{crono_home_orden:'ejecuta'}}});
wf.eval("cronoIr('tareas')");
t('sin permiso: no entra a Tareas',wf.eval('cronoUI.pantalla')!=='tareas'&&!/Tareas de la celebración/.test(txt(wf)));
console.log((fail?'❌':'✅')+' smoke_config_tareas: '+ok+' OK · '+fail+' fallas');
process.exit(fail?1:0);
