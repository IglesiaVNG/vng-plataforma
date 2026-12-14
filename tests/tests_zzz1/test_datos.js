// Datos de integrantes desde la carga de asistencia (GdV y NG) — jsdom + funciones reales.
const {JSDOM}=require('jsdom'); const {extraer}=require('./extract.js'); const fs=require('fs');
const dom=new JSDOM('<!doctype html><html><head></head><body><div id="gdv-members"></div><div id="ng-asist-list"></div></body></html>');
global.window=global; global.document=dom.window.document;
const {main,html}=require('./extract.js');
let ok=0,fail=0; const t=(n,c)=>{ if(c) ok++; else { fail++; console.log('❌',n); } };
const LS={}; global.localStorage={getItem:k=>k in LS?LS[k]:null,setItem:(k,v)=>{LS[k]=String(v);}};
global.alert=m=>{ global._alert=m; }; global.showToast=m=>{ global._toast=m; };
// fmtFnac / validarFnac / markFieldError viven en el primer <script> (globales en window)
const pre=html.slice(html.indexOf('// ── Funciones de formato de fecha'),html.indexOf('// ── Instant session restore'));
const ini=main.indexOf('// DATOS DE INTEGRANTES desde la carga'), blk=main.slice(main.lastIndexOf('\n',ini-80), main.lastIndexOf('\nboot();'));
require('vm').runInThisContext([pre,
 extraer(main,'fmtAA'),extraer(main,'normName'),extraer(main,'nvRestaurarExacto'),extraer(main,'cambioRestaurarA'),extraer(main,'histEventos'),extraer(main,'histTsDe'),
 extraer(main,'gdvRenderFacMembers'),extraer(main,'ngBuildAsistList'),extraer(main,'permisosCompletarFaltantes'),
 'var gdvFacAtt={}, ngFacAtt={}, ngCurrentComunidadId=null;', blk].join('\n'));
global.svcEsc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
global.fullName=m=>m.nombre+' '+(m.apellido||''); global.listName=m=>(m.apellido||'')+' '+m.nombre;
global.dateToStr=d=>d.toISOString().slice(0,10); global.etqCond=x=>x; global.etqCat=x=>x; global.saComentariosPuedeVer=()=>false;
let SUPER=false, PERM={gdv_datos:'ejecuta',ng_datos:'ejecuta'};
global.isSuperAdmin=()=>SUPER; global.canEjecutar=k=>PERM[k]==='ejecuta';
global.currentUser={id:1,name:'Fac Uno'}; global.SK={members:'gdv_m5'};
global.saveK=(k,v)=>{ LS[k]=JSON.stringify(v); };
let falla=false; global.fbUpload=async()=>{ if(falla) throw new Error('sin red'); };
global.S={members:[
 {id:1,nombre:'Mario',apellido:'Campos',genero:'H',tel:'1158179838',fnac:'22/11/76',dir:'Lanus Oeste',_ts:1},
 {id:2,nombre:'Alfredo',apellido:'Acosta',genero:'H',tel:'',fnac:'',dir:'Gerli',_ts:1},
 {id:3,nombre:'Fernando',apellido:'',genero:'',tel:'11 5555-1234',fnac:'',dir:'',_ts:1},
 {id:9,nombre:'Otro',apellido:'Grupo',genero:'M',tel:'',fnac:'',dir:'',_ts:1}],ngComunidades:[{id:50,liderIds:[1]}]};
const $=id=>document.getElementById(id);
const inline=(el,tipo,ev)=>{ let n=el; while(n&&n.getAttribute){ const c=n.getAttribute('on'+tipo); if(c){ new Function('event',c).call(n,ev||{stopPropagation(){}}); return; } n=n.parentElement; } };
(async()=>{
  // Faltantes
  t('completo: 0 faltan', datosFaltantes(S.members[0]).length===0);
  t('faltan celular y fecha', datosFaltantes(S.members[1]).join()==='Celular,Fecha de nacimiento');
  t('faltan 4 (apellido, género, fecha, barrio); celular con espacios cuenta', datosFaltantes(S.members[2]).length===4);
  t('telNormalizar: solo números hasta 12', telNormalizar('+54 9 11-5555_1234 99')==='549115555123');
  // Lista GdV
  const lista=[S.members[0],S.members[1],S.members[2]]; lista.forEach(m=>gdvFacAtt[m.id]={state:'ausente'}); gdvFacAtt[1].esFac=true; gdvFacAtt[2].state='presente';
  gdvRenderFacMembers(lista);
  let H=$('gdv-members').innerHTML;
  t('aviso: 2 personas con datos incompletos', H.includes('<strong>2 personas</strong>'));
  t('marca chica Completar (2) y (4)', H.includes('⚠ Completar (2)')&&H.includes('⚠ Completar (4)')&&H.includes('class="datos-falta"'));
  t('lupa solo en el completo', (H.match(/class="datos-lapiz"/g)||[]).length===1);
  t('el presente sigue presente', H.includes('toggle-btn presente'));
  t('marca al lado del distintivo Facilitador/a (mismo bloque)', /Facilitador\/a<\/span>/.test(H));
  // Sin permiso: nada
  PERM={}; gdvRenderFacMembers(lista); t('sin permiso no aparece nada', !$('gdv-members').innerHTML.includes('Completar')&&!$('gdv-members').innerHTML.includes('datos-lapiz')); PERM={gdv_datos:'ejecuta',ng_datos:'ejecuta'};
  // Fuera del grupo
  datosAbrir(9,'gdv'); t('no edita a alguien de otro grupo', !$('datos-overlay')&&/Solo podés ver/.test(_alert));
  // Lupa en el completo: solo ver
  gdvRenderFacMembers(lista);
  t('lupa (ver) en el completo', $('gdv-members').innerHTML.includes('aria-label="Ver datos de Mario Campos"'));
  inline(document.querySelector('.datos-lapiz'),'click');
  t('ver: todo bloqueado y sin Guardar', $('dat-nombre').readOnly&&$('dat-tel').readOnly&&$('dat-dir').readOnly&&!$('dat-guardar')&&[...$('dat-genero').querySelectorAll('button')].every(x=>x.disabled));
  global.S.users=[{id:1,name:'Mario Campos',role:'super_admin'},{id:2,name:'Fac Uno',role:'facilitador'}];
  datosCerrar(); datosAbrir(1,'gdv');
  t('completar: mismo mensaje del Administrador', (datosCerrar(),datosAbrir(3,'gdv'),$('datos-overlay').innerHTML.includes('Si hay que corregir/actualizar algún dato, comunicarse con el Administrador.'))); datosCerrar(); datosAbrir(1,'gdv');
  t('ver: mensaje del Administrador', $('datos-overlay').innerHTML.includes('Si hay que corregir/actualizar algún dato, comunicarse con el Administrador.'));
  $('dat-dir').value='Otro barrio'; await datosGuardar(); t('ver: no guarda nada', S.members[0].dir==='Lanus Oeste');
  datosCerrar();
  // Completar parcial: solo los que faltan son editables
  gdvRenderFacMembers(lista);
  inline([...document.querySelectorAll('.datos-falta')].find(b=>b.textContent.includes('(4)')),'click');
  t('se abre la ventanita', !!$('datos-overlay')&&$('datos-overlay').innerHTML.includes('Datos de Fernando'));
  t('faltantes en rojo y editables', $('dat-apellido').className.includes('dat-err')&&!$('dat-apellido').readOnly&&$('dat-fnac').className.includes('dat-err'));
  t('lo ya cargado bloqueado (nombre y celular)', $('dat-nombre').readOnly&&$('dat-tel').readOnly);
  $('dat-nombre').value='Cambiado'; $('dat-tel').value='1199990000';
  $('dat-apellido').value='Baldan'; inline([...$('dat-genero').querySelectorAll('button')][0],'click');
  t('género elegido', datosEdit.genero==='H');
  $('dat-fnac').value='15/03/90'; $('dat-dir').value='lanus oeste';
  await datosGuardar();
  const f=S.members[2];
  t('guardado parcial de los faltantes', f.apellido==='Baldan'&&f.genero==='H'&&f.fnac==='15/03/90');
  t('lo ya cargado NO se pisó (nombre y celular)', f.nombre==='Fernando'&&f.tel==='11 5555-1234');
  t('barrio con la forma ya cargada', f.dir==='Lanus Oeste');
  t('_ts actualizado', f._ts>1);
  t('historial solo con lo completado', f.cambios.slice(-1)[0].tipo==='datos'&&f.cambios.slice(-1)[0].a==='Apellido, Género, Fecha de nacimiento, Barrio / Ciudad'&&f.cambios.slice(-1)[0].origen==='Grupos de Vida');
  t('historial visible en Rebaños', histEventos(f).some(e=>e.texto.startsWith('Datos actualizados desde Grupos de Vida:')));
  t('lista refrescada: ahora tiene lupa', !$('datos-overlay')&&!$('gdv-members').innerHTML.includes('⚠ Completar (4)')&&$('gdv-members').innerHTML.includes('Ver datos de Fernando'));
  t('presentes conservados', $('gdv-members').innerHTML.includes('toggle-btn presente'));
  // Fecha futura e inválida (Alfredo: faltan celular y fecha)
  datosAbrir(2,'gdv'); const hoyAA=new Date().getFullYear()%100;
  $('dat-fnac').value='31/12/'+String(hoyAA).padStart(2,'0'); await datosGuardar(); t('fecha futura rechazada', /futura/.test(_alert)&&!S.members[1].fnac);
  $('dat-fnac').value='31/13/90'; await datosGuardar(); t('fecha inválida rechazada', /inválida/.test(_alert));
  $('dat-fnac').value='';
  t('nombre y apellido bloqueados si ya estaban', $('dat-nombre').readOnly&&$('dat-apellido').readOnly);
  // Falla de la nube: revierte exacto
  $('dat-tel').value='1199998888'; falla=true; const antes=JSON.stringify(S.members[1]);
  await datosGuardar(); t('falla: se revierte exacto', JSON.stringify(S.members[1])===antes&&!!$('datos-overlay')&&/No se pudo guardar/.test(_alert)); falla=false;
  await datosGuardar(); t('reintento guarda', S.members[1].tel==='1199998888');
  datosCerrar();
  // Recién completado el celular: la próxima vez ya no se puede cambiar
  datosAbrir(2,'gdv'); t('lo completado recién queda bloqueado', $('dat-tel').readOnly&&!$('dat-fnac').readOnly); datosCerrar();
  // Super Admin sí corrige todo
  SUPER=true; datosAbrir(1,'gdv'); t('Super Admin: todo editable', !$('dat-nombre').readOnly&&!$('dat-tel').readOnly&&!!$('dat-guardar'));
  $('dat-tel').value='1100001111'; await datosGuardar(); t('Super Admin corrige', S.members[0].tel==='1100001111'); SUPER=false;
  // NG: conserva presentes al refrescar
  global.ngGetMembersOfComunidad=()=>[S.members[1],S.members[2]];
  ngCurrentComunidadId=50; ngBuildAsistList(50); ngFacAtt[2].state='presente';
  ngBuildAsistList(50); H=$('ng-asist-list').innerHTML;
  t('NG: presente conservado al refrescar', ngFacAtt[2].state==='presente'&&H.includes('toggle-btn presente'));
  t('NG: aviso, marca y lupa', H.includes('datos incompletos')&&H.includes('datos-falta')&&H.includes('Ver datos de'));
  datosAbrir(2,'ng'); $('dat-fnac').value='01/02/85'; await datosGuardar();
  t('NG: completa con origen NG', S.members[1].cambios.slice(-1)[0].origen==='Nuevas Generaciones'&&S.members[1].fnac==='01/02/85');
  // Permiso heredado una vez de Cargar Asistencia
  global.PERMISOS={facilitador:{gdv_cargar:'ejecuta'},otro:{gdv_cargar:'consulta'},lider:{ng_cargar:'ejecuta'}};
  { const a=main.indexOf('const MODULES_PERM='); const b=main.indexOf('\n];',a); global.MODULES_PERM=eval('('+main.slice(a+'const MODULES_PERM='.length,b)+'\n])'); global.SCREENS=MODULES_PERM.flatMap(m=>m.screens); global.savePermisos=()=>{}; }
  global.DEFAULT_PERMISOS={}; global.S.roles=[{id:'facilitador'},{id:'otro'},{id:'lider'}];
  try{ permisosCompletarFaltantes(); }catch(e){ console.log('permisos',e.message); }
  t('Facilitador hereda gdv_datos', PERMISOS.facilitador.gdv_datos==='ejecuta'); t('Consulta no hereda', PERMISOS.otro.gdv_datos!=='ejecuta'); t('Líder NG hereda ng_datos', PERMISOS.lider.ng_datos==='ejecuta');
  console.log(`test_datos: ${ok} ok, ${fail} fallas`); process.exit(fail?1:0);
})().catch(e=>{ console.log(e); process.exit(1); });
