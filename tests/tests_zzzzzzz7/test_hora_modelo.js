// zzzzzzz7 — Hora fija de referencia en los momentos de los Modelos de Orden (Marito 23/12/26).
// Lógica con el código real (crono_harness) + pantalla del editor con jsdom (armado de tests_zzzzzzz4/smoke_modelos_orden.js).
// Correr con: TZ=America/Argentina/Buenos_Aires node test_hora_modelo.js
const fs=require('fs'), path=require('path');
const H=require('../tests_zzzzz7/crono_harness');
const {dispositivo,reloj,ba,vm,nubeLista,nube,J}=H;
let ok=0, fail=0;
function t(n,c,x){ if(c) ok++; else { fail++; console.log('❌ '+n+(x!==undefined?' → '+JSON.stringify(x).slice(0,300):'')); } }
const R=(d,c)=>vm.runInContext(c,d);
const A1='cel_2026-12-20_1000', A2='cel_2026-12-27_1000';
const horas=act=>nubeLista('gdv_crono_momentos').filter(m=>m.actId===act).sort((a,b)=>a.orden-b.orden).map(m=>m.nombre+'@'+(m.hora||''));
const MOD={id:'mod_h',nombre:'Con horas',predeterminado:true,momentos:[{nombre:'Apertura',hora:'10:00'},{nombre:'Canciones',esMusica:true,hora:'10:05'},{nombre:'Mensaje',esMensaje:true,hora:'10:40'},{nombre:'Cierre'}]};
const SIN={id:'mod_s',nombre:'Sin horas',predeterminado:false,momentos:[{nombre:'Bienvenida'},{nombre:'Mensaje',esMensaje:true}]};
(async()=>{
  reloj.fijo=ba('2026-12-15','10:00');
  const SA=dispositivo('SA',{id:1,name:'Marito',memberId:55},{superAdmin:true,moduloActivo:true});
  t('limpiar: hora válida se guarda, inválida queda vacía',R(SA,"cronoMomModeloLimpio({nombre:'A',hora:'09:30'}).hora")==='09:30'&&R(SA,"cronoMomModeloLimpio({nombre:'A',hora:'9:3'}).hora")===''&&R(SA,"cronoMomModeloLimpio({nombre:'A'}).hora")==='');
  t('el modelo de siempre (sin configurar) no trae horas',R(SA,"cronoModelosOrden()[0].momentos.every(function(m){return m.hora==='';})")===true);
  R(SA,"cronoUI.modelos={lista:"+JSON.stringify([MOD,SIN])+",sel:'mod_h',dirty:true}"); await R(SA,'cronoModGuardar()');
  const cfg=J(nube()['vng/cronograma'].gdv_crono_config);
  t('Guardar: las horas quedan en el modelo (nube)',cfg.ordenHabitual[0].momentos.map(m=>m.hora).join()==='10:00,10:05,10:40,');
  await R(SA,`cronoOrdenDesdeHabitual(cronoActActual('${A1}'),{motivo:''},'mod_h')`); R(SA,'cronoCargarLS()');
  t('al armar el Orden se copia la hora de cada momento',JSON.stringify(horas(A1))==='["Apertura@10:00","Canciones@10:05","Mensaje@10:40","Cierre@"]',horas(A1));
  const mC=nubeLista('gdv_crono_momentos').find(m=>m.actId===A1&&m.nombre==='Canciones');
  await R(SA,`cronoGuardarMomento(cronoActActual('${A1}'),{id:'${mC.id}',nombre:'Canciones',hora:'10:08',esMusica:true,esMensaje:false,nota:''},{motivo:''})`); R(SA,'cronoCargarLS()');
  t('después se edita como siempre (solo ese Orden)',horas(A1)[1]==='Canciones@10:08'&&R(SA,"cronoModeloOrden('mod_h').momentos[1].hora")==='10:05');
  await R(SA,`cronoCambiarModelo(cronoActActual('${A1}'),{motivo:''},'mod_s')`); R(SA,'cronoCargarLS()');
  t('cambiar a un modelo sin horas: quedan vacías',JSON.stringify(horas(A1))==='["Bienvenida@","Mensaje@"]',horas(A1));
  await R(SA,`cronoCambiarModelo(cronoActActual('${A1}'),{motivo:''},'mod_h')`); R(SA,'cronoCargarLS()');
  t('cambiar a un modelo con horas: se cargan las del modelo',horas(A1).join()==='Apertura@10:00,Canciones@10:05,Mensaje@10:40,Cierre@');
  // Pantalla del editor
  const {JSDOM}=require('../tests_zzz1/node_modules/jsdom');
  const {extraer,html}=require('../tests_zzzzz5/extract_fn');
  const base=fs.readFileSync(path.join(__dirname,'..','tests_zzzzzzz4','smoke_modelos_orden.js'),'utf8');
  const K=eval(base.slice(base.indexOf('const REGION='),base.indexOf('// ── Sin modelos guardados'))+';({LPP:LPP,txt:txt})');
  const w=armar(K.LPP,[MOD]);
  w.eval('openAdoracion(); cronoAbrirModelos()');
  const inp=i=>w.document.getElementById('crono-mom-hora-'+i);
  t('editor: un campo Hora por momento, con la hora del modelo',inp(0)&&inp(0).type==='time'&&inp(0).value==='10:00'&&inp(3).value===''&&!!inp(0).getAttribute('aria-label'));
  w.eval("cronoMomHora(3,'11:00')");
  t('editor: cargar una hora marca cambios sin guardar',w.eval('cronoModSelObj().momentos[3].hora')==='11:00'&&w.eval('cronoUI.modelos.dirty')===true);
  w.eval("cronoMomHora(3,'')");
  t('editor: vaciar la hora',w.eval('cronoModSelObj().momentos[3].hora')==='');
  t('editor: explica que es una referencia',/La hora es una referencia/.test(K.txt(w)));
  const act=w.eval('cronoProximasActividades(4)[0].actId');
  w.eval('cronoUI.modelos=null'); w.eval("cronoAbrirOrden('"+act+"')");
  t('vista previa del modelo con las horas',/10:00 Apertura/.test(K.txt(w))&&/10:40 🎤 Mensaje/.test(K.txt(w)));
  console.log((fail?'❌':'✅')+' test_hora_modelo: '+ok+' OK · '+fail+' fallas');
  process.exit(fail?1:0);
})().catch(e=>{ console.log('❌ test_hora_modelo se cortó: '+(e&&e.stack||e)); process.exit(1); });
