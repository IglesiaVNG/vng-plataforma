// Tests de zzzzz5: Respaldo completo, Restauración con época, Permisos por casillero, días de alerta.
// Corre el código REAL del módulo de Firebase (fbUpload, fbDownload, fbSavePermisos, fbRespaldoLeer,
// fbRestaurarRespaldo, fbPatchUsuario, fbCelebSync) contra una nube simulada, con varios dispositivos.
// Correr con: node test_zzzzz5.js   (VNG_INDEX=ruta/al/index.html opcional)
const vm=require('vm');
const {extraer,html}=require('./extract_fn');
let ok=0, fail=0;
function t(n,c,x){ if(c) ok++; else { fail++; console.log('❌ '+n+(x!==undefined?' → '+JSON.stringify(x).slice(0,300):'')); } }

// ── Código real ──
const iMod=html.indexOf('// ── Keys grouped by document'), jMod=html.indexOf("console.log('Firebase: initialized OK');");
const MODULO=html.slice(iMod,jMod);
// parche 3: bloque MARCA (si existe en esta versión)
const MARCA_SRC=html.indexOf('var MARCA=(function(){')>=0?html.slice(html.indexOf('var MARCA=(function(){'),html.indexOf('// Imagen de la marca'))+'\n':'';
const MAIN=MARCA_SRC+html.match(/var META_KEYS=\[[\s\S]*?\];/)[0]+'\n'+html.match(/var META_OPTS=\{[^\n]*\};/)[0]+'\n'+
  html.slice(html.indexOf('var META_APLANAR='),html.indexOf('function metaPrep(k,str){'))+'\n'+
  extraer(['metaPrep','metaKey','metaParse','metaPartes','metaJSON','metaSellarStr','metaSellar','metaFusionar','saveK','ss',
    'vngClavesNube','vngLimpiarLocalPorRestauracion','vngResumenRespaldo','vngValidarRespaldo','nvDiasAlerta'])+
  '\nwindow.metaFusionar=metaFusionar; window.metaSellar=metaSellar; window.vngLimpiarLocalPorRestauracion=vngLimpiarLocalPorRestauracion;'+
  '\nwindow.vngRestauracionDetectada='+html.match(/window\.vngRestauracionDetectada=(function\(epoca\)\{[\s\S]*?\n\};)/)[1];

// ── Nube simulada (Firestore mínimo) ──
const nube={};
const clon=o=>JSON.parse(JSON.stringify(o));
function fakeFirestore(){
  const doc=(db,col,name)=>({col,name,key:col+'/'+name});
  const getDoc=async ref=>({exists:()=>ref.key in nube, data:()=>clon(nube[ref.key]||{})});
  const setDoc=async (ref,data,opts)=>{ if(opts&&opts.merge) nube[ref.key]=Object.assign(nube[ref.key]||{},clon(data)); else nube[ref.key]=clon(data); };
  const runTransaction=async (db,fn)=>fn({get:getDoc,set:(ref,data,opts)=>{ if(opts&&opts.merge) nube[ref.key]=Object.assign(nube[ref.key]||{},clon(data)); else nube[ref.key]=clon(data); }});
  return {doc,getDoc,setDoc,runTransaction,onSnapshot:()=>()=>{}};
}
// ── Dispositivo: contexto propio con localStorage propio y el código real ──
function dispositivo(nombre){
  const m={};
  const ls={getItem:k=>(k in m?m[k]:null),setItem:(k,v)=>{m[k]=String(v);},removeItem:k=>{delete m[k];},get length(){return Object.keys(m).length;},key:i=>Object.keys(m)[i]};
  const ctx={localStorage:ls,console:{log(){},warn(){},error(){}},alert:msg=>{ctx._alertas.push(msg);},location:{reload:()=>{ctx._recargas++;}},
    _alertas:[],_recargas:0,JSON,Date,Math,Number,String,Object,Array,Set,Promise,parseInt,Error,setTimeout,isNaN,
    S:{homeConfig:{}},loadPermisos:()=>{ctx._loadPermisos++;},_loadPermisos:0,PERMISOS:{}};
  ctx.window=ctx;
  Object.assign(ctx,fakeFirestore(),{db:{},VNG_COL:'vng',APP_VERSION:'2026-08-24-zzzzz5'});
  vm.createContext(ctx);
  vm.runInContext(MAIN,ctx);
  vm.runInContext(MODULO.replace(/^const KEY_GROUPS/m,'var KEY_GROUPS'),ctx);
  ctx.nombre=nombre; ctx._m=m;
  return ctx;
}
const J=s=>JSON.parse(s);
const run=(d,code)=>vm.runInContext(code,d);

(async()=>{
  // ════ 1. Permisos casillero por casillero ════
  const A=dispositivo('A'), B=dispositivo('B');
  const base={pastor:{nuevos:'consulta',agenda:'ejecuta'},facilitador:{nuevos:'ninguno'}};
  // estado inicial: nube y ambos dispositivos con la misma matriz (sin fichas: como antes de zzzzz5)
  nube['vng/config']={gdv_permisos:JSON.stringify(base),gdv_permisos_ts:1};
  [A,B].forEach(d=>d.localStorage.setItem('gdv_permisos',JSON.stringify(base)));
  // A cambia pastor.nuevos; B cambia facilitador.nuevos (copia vieja de la matriz)
  let pA=clon(base); pA.pastor.nuevos='ejecuta'; run(A,'saveK("gdv_permisos",'+JSON.stringify(pA)+')');
  let pB=clon(base); pB.facilitador.nuevos='consulta'; run(B,'saveK("gdv_permisos",'+JSON.stringify(pB)+')');
  const mA=J(A.localStorage.getItem('_meta_gdv_permisos'));
  t('1 el sello es por casillero',Object.keys(mA.c).length===1&&Object.keys(mA.c)[0]==='p:pastor\u001fnuevos',mA);
  await A.fbSavePermisos(A.localStorage.getItem('gdv_permisos'));
  await B.fbSavePermisos(B.localStorage.getItem('gdv_permisos'));
  let pN=J(nube['vng/config'].gdv_permisos);
  t('1 queda el cambio de A',pN.pastor.nuevos==='ejecuta',pN);
  t('1 queda el cambio de B',pN.facilitador.nuevos==='consulta',pN);
  t('1 lo no tocado intacto',pN.pastor.agenda==='ejecuta');
  t('1 B queda con lo fusionado en el dispositivo',J(B.localStorage.getItem('gdv_permisos')).pastor.nuevos==='ejecuta');
  t('1 B recargó la matriz en memoria',B._loadPermisos>=1);
  // mismo casillero: gana el último guardado
  pA=J(A.localStorage.getItem('gdv_permisos')); pA.pastor.agenda='consulta'; run(A,'saveK("gdv_permisos",'+JSON.stringify(pA)+')');
  pB=J(B.localStorage.getItem('gdv_permisos')); pB.pastor.agenda='ninguno'; run(B,'saveK("gdv_permisos",'+JSON.stringify(pB)+')');
  await B.fbSavePermisos(B.localStorage.getItem('gdv_permisos')); await A.fbSavePermisos(A.localStorage.getItem('gdv_permisos'));
  t('1 mismo casillero: gana el último GUARDADO (B)',J(nube['vng/config'].gdv_permisos).pastor.agenda==='ninguno',J(nube['vng/config'].gdv_permisos));
  // borrar una fila (Función eliminada)
  pA=J(A.localStorage.getItem('gdv_permisos')); delete pA.facilitador; run(A,'saveK("gdv_permisos",'+JSON.stringify(pA)+')');
  await A.fbSavePermisos(A.localStorage.getItem('gdv_permisos'));
  t('1 fila de Función borrada en la nube',!('facilitador' in J(nube['vng/config'].gdv_permisos)));
  // un dispositivo viejo (B sin bajar) guarda otra cosa: la fila borrada no revive
  pB=J(B.localStorage.getItem('gdv_permisos')); pB.pastor.nuevos='consulta'; run(B,'saveK("gdv_permisos",'+JSON.stringify(pB)+')');
  await B.fbSavePermisos(B.localStorage.getItem('gdv_permisos'));
  pN=J(nube['vng/config'].gdv_permisos);
  t('1 fila borrada no revive desde copia vieja',!('facilitador' in pN),pN);
  t('1 y el cambio de B entra',pN.pastor.nuevos==='consulta');
  // aplanar/desaplanar ida y vuelta
  const rt=run(A,'JSON.stringify(metaDesaplanar(metaAplanar({a:{x:1,y:"z"},b:{},c:5})))');
  t('1 aplanar ida y vuelta',rt==='{"a":{"x":1,"y":"z"},"c":5}',rt);

  // ════ 2. Respaldo completo: lee TODO ════
  for(const k in nube) delete nube[k];
  const D=dispositivo('D');
  D.localStorage.setItem('gdv_g5',JSON.stringify([{id:1,name:'G1'},{id:2,name:'G2'}]));
  D.localStorage.setItem('gdv_m5',JSON.stringify([{id:10,nombre:'Ana',_ts:1}]));
  D.localStorage.setItem('gdv_eventos',JSON.stringify([{id:100,titulo:'Culto',_ts:1}]));
  D.localStorage.setItem('gdv_home_config',JSON.stringify({nvDiasAlerta:5}));
  await D.fbUpload(true);
  nube['vng/config'].gdv_permisos='{"pastor":{"nuevos":"ejecuta"}}';
  const r=await D.fbRespaldoLeer();
  t('2 trae la colección',r.coleccion==='vng');
  t('2 trae todos los documentos',['config','members','agenda','homeConfig'].every(d=>r.docs[d]),Object.keys(r.docs));
  t('2 incluye Permisos',!!r.docs.config.gdv_permisos);
  t('2 incluye fichas de sellos',!!r.docs.config._meta_gdv_g5);
  const res=run(D,'vngResumenRespaldo('+JSON.stringify(r.docs)+')');
  t('2 resumen cuenta registros',res.gdv_g5===2&&res.gdv_m5===1&&res.gdv_eventos===1&&res._total>=4,res);
  const resp={formato:'vng-respaldo-2',fecha:new Date().toISOString(),coleccion:'vng',docs:r.docs};
  t('2 respaldo válido',run(D,'vngValidarRespaldo('+JSON.stringify(resp)+')')==='');
  t('2 respaldo viejo rechazado',/VIEJO/.test(run(D,'vngValidarRespaldo({version:"1.0",gdv:{},of:{}})')));
  t('2 archivo cualquiera rechazado',run(D,'vngValidarRespaldo({hola:1})')!=='');

  // ════ 3. Restauración con época ════
  // Después del respaldo pasan cosas: se borra el Grupo 2, se crea el Grupo 3, se agrega una persona
  const E=dispositivo('E'); await E.fbDownload();  // E es otro celular, bajó antes de los cambios
  let g=J(D.localStorage.getItem('gdv_g5')).filter(x=>x.id!==2).concat([{id:3,name:'G3'}]);
  run(D,'saveK("gdv_g5",'+JSON.stringify(g)+')');
  let mm=J(D.localStorage.getItem('gdv_m5')).concat([{id:11,nombre:'Beto',_ts:Date.now()}]);
  run(D,'saveK("gdv_m5",'+JSON.stringify(mm)+')');
  await D.fbUpload(true);
  t('3 (antes de restaurar: nube con G3 y sin G2)',J(nube['vng/config'].gdv_g5).map(x=>x.id).join()==='1,3');
  // Restaurar el respaldo
  nube['vng/config'].gdv_campo_nuevo='agregado después del respaldo';
  const epoca=await D.fbRestaurarRespaldo(r.docs);
  t('3 lo agregado en la nube después del respaldo desaparece (reemplazo, no merge)',!('gdv_campo_nuevo' in nube['vng/config']));
  t('3 nube vuelve al respaldo (G1,G2)',J(nube['vng/config'].gdv_g5).map(x=>x.id).join()==='1,2',J(nube['vng/config'].gdv_g5));
  t('3 nube sin Beto',J(nube['vng/members'].gdv_m5).length===1);
  t('3 todos los documentos llevan la época',Object.keys(nube).every(k=>nube[k]._restore_epoch===epoca),Object.keys(nube).map(k=>k+':'+nube[k]._restore_epoch));
  t('3 Permisos restaurados',nube['vng/config'].gdv_permisos==='{"pastor":{"nuevos":"ejecuta"}}');
  // El dispositivo que restauró limpia y baja
  run(D,'vngLimpiarLocalPorRestauracion('+epoca+')');
  await D.fbDownload();
  t('3 D queda con lo restaurado',J(D.localStorage.getItem('gdv_g5')).map(x=>x.id).join()==='1,2');
  // E (copia de antes de restaurar, con datos "más nuevos" locales) intenta GUARDAR: no sube nada y se limpia
  let gE=J(E.localStorage.getItem('gdv_g5')); gE.push({id:9,name:'G9 viejo'}); run(E,'saveK("gdv_g5",'+JSON.stringify(gE)+')');
  let err=null; try{ await E.fbUpload(true); }catch(e){ err=e; }
  t('3 E: la subida se rechaza',err&&/VNG_RESTAURADO/.test(err.message),err&&err.message);
  t('3 E: la nube no cambió',J(nube['vng/config'].gdv_g5).map(x=>x.id).join()==='1,2',J(nube['vng/config'].gdv_g5));
  t('3 E: avisó y recargó',E._alertas.some(a=>/restauró un respaldo/.test(a))&&E._recargas===1);
  t('3 E: copia local borrada',E.localStorage.getItem('gdv_g5')===null&&E.localStorage.getItem('_meta_gdv_g5')===null);
  t('3 E: guarda la época',Number(E.localStorage.getItem('_vng_restore_epoch'))===epoca);
  t('3 E: mientras recarga, saveK no escribe',(run(E,'saveK("gdv_g5",[{id:77}])'),E.localStorage.getItem('gdv_g5')===null));
  // F: otro celular con copia vieja que NO intenta guardar: al abrir (bajar) se limpia antes de fusionar
  const F=dispositivo('F');
  F.localStorage.setItem('gdv_g5',JSON.stringify([{id:1,name:'G1'},{id:3,name:'G3'},{id:8,name:'G8 local'}]));
  F.localStorage.setItem('_meta_gdv_g5',JSON.stringify({c:{'i:8':Date.now()+999999},b:{'i:2':Date.now()+999999}}));
  F.localStorage.setItem('gdv_m5',JSON.stringify([{id:10,nombre:'Ana',_ts:1},{id:11,nombre:'Beto',_ts:Date.now()+999999}]));
  await F.fbDownload();
  t('3 F: al bajar descarta su copia y queda lo restaurado',J(F.localStorage.getItem('gdv_g5')).map(x=>x.id).join()==='1,2',F.localStorage.getItem('gdv_g5'));
  t('3 F: tampoco revive Beto',J(F.localStorage.getItem('gdv_m5')).length===1);
  await F.fbUpload(true);
  t('3 F: subir después no cambia lo restaurado',J(nube['vng/config'].gdv_g5).map(x=>x.id).join()==='1,2'&&J(nube['vng/members'].gdv_m5).length===1);
  // Vida normal después de restaurar: los cambios nuevos se guardan bien
  g=J(F.localStorage.getItem('gdv_g5')).concat([{id:4,name:'G4'}]); run(F,'saveK("gdv_g5",'+JSON.stringify(g)+')');
  await F.fbUpload(true);
  t('3 después de restaurar se puede seguir trabajando',J(nube['vng/config'].gdv_g5).map(x=>x.id).join()==='1,2,4');
  // Permisos y cambios puntuales de usuario también respetan la época
  const G=dispositivo('G'); G.localStorage.setItem('gdv_permisos','{"x":{"y":"ejecuta"}}');
  err=null; try{ await G.fbSavePermisos('{"x":{"y":"ejecuta"}}'); }catch(e){ err=e; }
  t('3 Permisos desde copia vieja: rechazado',err&&/VNG_RESTAURADO/.test(err.message)&&nube['vng/config'].gdv_permisos==='{"pastor":{"nuevos":"ejecuta"}}');
  const H=dispositivo('H'); err=null; try{ await H.fbPatchUsuario(1,{role:'base'}); }catch(e){ err=e; }
  t('3 Cambio puntual de usuario desde copia vieja: rechazado',err&&/restauró/.test(err.message));
  nube['vng/celebraciones']=Object.assign(nube['vng/celebraciones']||{},{_restore_epoch:epoca});
  const I=dispositivo('I'); err=null; try{ await I.fbCelebSync(); }catch(e){ err=e; }
  t('3 Celebraciones desde copia vieja: rechazado',err&&/VNG_RESTAURADO/.test(err.message));
  // Documento que el respaldo no tenía: solo recibe la época, conserva lo suyo
  nube['vng/finanzas']={gdv_fin_movs:'[{"id":1}]'};
  const ep2=await D.fbRestaurarRespaldo({config:r.docs.config,members:r.docs.members});
  t('3 doc fuera del respaldo conserva datos y recibe época',nube['vng/finanzas'].gdv_fin_movs==='[{"id":1}]'&&nube['vng/finanzas']._restore_epoch===ep2);
  // La limpieza local no toca la sesión ni otras preferencias
  const K=dispositivo('K'); K.localStorage.setItem('vng_sesion','abc'); K.localStorage.setItem('gdv_g5','[]');
  run(K,'vngLimpiarLocalPorRestauracion(5)');
  t('3 limpiar no toca la sesión',K.localStorage.getItem('vng_sesion')==='abc'&&K.localStorage.getItem('gdv_g5')===null);

  // ════ 4. Días de alerta en la Configuración general ════
  const L=dispositivo('L');
  run(L,'S.homeConfig={nvDiasAlerta:5}'); t('4 lee de la Configuración general',run(L,'nvDiasAlerta()')===5);
  run(L,'S.homeConfig={}'); L.localStorage.setItem('gdv_nv_dias_alerta','4'); t('4 si no hay, usa el valor viejo del dispositivo',run(L,'nvDiasAlerta()')===4);
  L.localStorage.removeItem('gdv_nv_dias_alerta'); t('4 por defecto 3',run(L,'nvDiasAlerta()')===3);
  t('4 el guardado de Conexión lo pone en la Configuración general',/celebHorarioDef:caH,nvDiasAlerta:al,_ts:Date\.now\(\)\}\)/.test(html));
  t('4 ya no se guarda solo en el dispositivo',!/saveK\('gdv_nv_dias_alerta'/.test(html));

  // ════ 5. Controles estáticos ════
  t('5 versión zzzzz5 o posterior',(html.match(/APP_VERSION = '([^']+)'/)||[])[1]>='2026-08-24-zzzzz5');
  t('5 texto "Comunidad NG inactiva"',/'Comunidad NG inactiva':'Grupo de Vida inactivo'/.test(html));
  t('5 Respaldo y Restaurar solo Super Admin (UI)',/\(isSuperAdmin\(\)\?\(\s*'<div class="card" style="text-align:center;padding:1\.5rem">'\+\s*'<div style="font-size:2\.5rem;margin-bottom:\.75rem">💾<\/div>'/.test(html));
  t('5 exportarTodo e importarTodo exigen Super Admin',/async function exportarTodo\(opts\)\{\s*opts=opts\|\|\{\};\s*if\(!isSuperAdmin\(\)\)/.test(html)&&/if\(!isSuperAdmin\(\)\)\{ alert\('Solo el Super Admin puede restaurar/.test(html));
  t('5 restaurar descarga antes un respaldo de seguridad',/const previo=await exportarTodo\(\{silencioso:true, prefijo:'ANTES-DE-RESTAURAR_'\}\);\s*if\(!previo\)/.test(html));
  t('5 restaurar pide dos confirmaciones',(html.match(/if\(!confirm\([^\n]*\)\) return;/g)||[]).filter(x=>/RESTAURAR|Última confirmación|msg/.test(x)).length>=2);
  t('5 gdv_permisos sellado',/'of5_tarea_comentario','gdv_permisos'[,\]]/.test(html));
  t('5 App Check antes de getFirestore',html.indexOf('initializeApp(firebaseConfig)')<html.indexOf('ReCaptchaEnterpriseProvider')&&html.indexOf('ReCaptchaEnterpriseProvider')<html.indexOf('getFirestore(fbApp)'));

  console.log((fail?'❌':'✅')+' test_zzzzz5: '+ok+' OK · '+fail+' fallas');
  process.exit(fail?1:0);
})().catch(e=>{ console.log('❌ error del test:',e); process.exit(1); });
