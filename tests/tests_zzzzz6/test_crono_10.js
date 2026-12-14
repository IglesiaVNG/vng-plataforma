// Tests de zzzzz6 — Cronograma de Celebraciones, subida 1.0 (Cimientos).
// Corre el código REAL (helpers del Cronograma del script principal + módulo de Firebase: fbCronoSync,
// fbUpload, fbDownload, fbRespaldoLeer) contra una nube simulada, con varios dispositivos.
// Correr con: TZ=America/Argentina/Buenos_Aires node test_crono_10.js   (VNG_INDEX=ruta/al/index.html opcional)
const vm=require('vm');
const {extraer,html}=require('../tests_zzzzz5/extract_fn');
let ok=0, fail=0;
function t(n,c,x){ if(c) ok++; else { fail++; console.log('❌ '+n+(x!==undefined?' → '+JSON.stringify(x).slice(0,400):'')); } }

// ── Código real ──
const iMod=html.indexOf('// ── Keys grouped by document'), jMod=html.indexOf("console.log('Firebase: initialized OK');");
const MODULO=html.slice(iMod,jMod);
const sliceVar=(ini,fin)=>{ const i=html.indexOf(ini); if(i<0) throw new Error('No está: '+ini); return html.slice(i,html.indexOf(fin,i)+fin.length); };
const MAIN=html.match(/var META_KEYS=\[[\s\S]*?\];/)[0]+'\n'+html.match(/var META_OPTS=\{[^\n]*\};/)[0]+'\n'+
  html.slice(html.indexOf('var META_APLANAR='),html.indexOf('function metaPrep(k,str){'))+'\n'+
  extraer(['metaPrep','metaKey','metaParse','metaPartes','metaJSON','metaSellarStr','metaSellar','metaFusionar','saveK','ss',
    'vngClavesNube','vngLimpiarLocalPorRestauracion','parseLocalDate','dateToStr',
    'agendaGetOcurrencias','agendaFechaEnPausa','agendaNesimoDiaSemanaDelMes'])+'\n'+
  sliceVar('var CRONO_K={','};')+'\n'+sliceVar('var CRONO_LISTAS=[','];')+'\n'+
  sliceVar('var CRONO_CONFIG_DEF=','};')+'\n'+sliceVar("var CRONO_TZ=",";")+'\n'+sliceVar('var _cronoCola=',';')+'\n'+
  extraer(['cronoLeerClave','cronoCargarLS','cronoConfig','cronoUsuario','cronoNuevoId','cronoActIdCeleb','cronoFechaBA','cronoHoyBA',
    'cronoResumen','cronoArmarLog','cronoEnCola','cronoFoto','cronoRestaurarFoto','cronoClavesFoto','cronoAplicarYSubir',
    'cronoGuardar','cronoQuitar','cronoLog','cronoGuardarConfig','cronoFechasCelebraciones','cronoProximasCelebraciones'])+
  '\nwindow.metaFusionar=metaFusionar; window.metaSellar=metaSellar; window.vngLimpiarLocalPorRestauracion=vngLimpiarLocalPorRestauracion;'+
  '\nwindow.cronoCargarLS=cronoCargarLS;'+
  '\nwindow.vngRestauracionDetectada='+html.match(/window\.vngRestauracionDetectada=(function\(epoca\)\{[\s\S]*?\n\};)/)[1];

// ── Nube simulada ──
let nube={}; const ver={}; let fallarNube=0; // >0: las próximas N transacciones fallan
const clon=o=>JSON.parse(JSON.stringify(o));
function fakeFirestore(){
  const doc=(db,col,name)=>({col,name,key:col+'/'+name});
  const getDoc=async ref=>({exists:()=>ref.key in nube, data:()=>clon(nube[ref.key]||{})});
  const setDoc=async (ref,data,opts)=>{ ver[ref.key]=(ver[ref.key]||0)+1; if(opts&&opts.merge) nube[ref.key]=Object.assign(nube[ref.key]||{},clon(data)); else nube[ref.key]=clon(data); };
  // Como Firestore: si un documento leído cambió antes de confirmar, se reintenta la transacción entera
  const runTransaction=async (db,fn)=>{
    for(let intento=0;intento<5;intento++){
      const leidas={}, pend=[];
      await fn({get:async ref=>{ leidas[ref.key]=ver[ref.key]||0; return getDoc(ref); },set:(ref,data,opts)=>pend.push([ref,data,opts])});
      await new Promise(r=>setTimeout(r,0)); // deja correr a las otras transacciones en el medio
      if(fallarNube>0){ fallarNube--; throw new Error('Sin conexión (simulada)'); }   // falla al confirmar: no escribe nada
      if(Object.keys(leidas).some(k=>(ver[k]||0)!==leidas[k])) continue;
      pend.forEach(([ref,data,opts])=>{ ver[ref.key]=(ver[ref.key]||0)+1; if(opts&&opts.merge) nube[ref.key]=Object.assign(nube[ref.key]||{},clon(data)); else nube[ref.key]=clon(data); });
      return;
    }
    throw new Error('Demasiados reintentos');
  };
  return {doc,getDoc,setDoc,runTransaction,onSnapshot:()=>()=>{}};
}
function dispositivo(nombre, usuario){
  const m={};
  const ls={getItem:k=>(k in m?m[k]:null),setItem:(k,v)=>{m[k]=String(v);},removeItem:k=>{delete m[k];},get length(){return Object.keys(m).length;},key:i=>Object.keys(m)[i]};
  const ctx={localStorage:ls,console:{log(){},warn(){},error(){}},alert:msg=>{ctx._alertas.push(msg);},location:{reload:()=>{ctx._recargas++;}},
    _alertas:[],_recargas:0,JSON,Date,Math,Number,String,Object,Array,Set,Promise,parseInt,Error,setTimeout,isNaN,Intl,
    S:{homeConfig:{},eventos:[]},loadPermisos:()=>{},PERMISOS:{},
    currentUser:usuario||{id:1,name:'Usuario '+nombre,memberId:100}};
  ctx.window=ctx;
  Object.assign(ctx,fakeFirestore(),{db:{},VNG_COL:'vng',APP_VERSION:'2026-08-24-zzzzz6'});
  vm.createContext(ctx);
  vm.runInContext(MAIN,ctx);
  vm.runInContext(MODULO.replace(/^const KEY_GROUPS/m,'var KEY_GROUPS'),ctx);
  ctx.nombre=nombre; ctx._m=m;
  vm.runInContext('cronoCargarLS()',ctx);
  return ctx;
}
const J=s=>JSON.parse(s||'null');
const nubeLista=k=>J((nube['vng/'+(k==='gdv_crono_log'?'cronograma_log':'cronograma')]||{})[k])||[];
const lsLista=(d,k)=>J(d.localStorage.getItem(k))||[];
async function err(p){ try{ await p; return null; }catch(e){ return e; } }

(async()=>{
  // ════ 0. Estructura (estático) ════
  const kg=html.slice(html.indexOf('const KEY_GROUPS = {'),html.indexOf('};',html.indexOf('const KEY_GROUPS = {')));
  t('0 documento cronograma en KEY_GROUPS',/'cronograma': \[/.test(kg));
  t('0 documento cronograma_log solo con el log',/'cronograma_log': \['gdv_crono_log'\]/.test(kg));
  const mk=[...html.match(/const MERGE_KEYS=\[([^\]]*)\]/)[1].matchAll(/'([^']+)'/g)].map(m=>m[1]);
  const LISTAS=['gdv_crono_puestos','gdv_crono_acts','gdv_crono_mensaje','gdv_crono_especiales','gdv_crono_asig','gdv_crono_acept','gdv_crono_pedidos','gdv_crono_momentos','gdv_crono_items','gdv_crono_indic','gdv_repertorio'];
  t('0 todas las listas y el log en MERGE_KEYS',LISTAS.concat(['gdv_crono_log']).every(k=>mk.includes(k)));
  const copias=html.match(/const MERGE_KEYS=\[[^\]]*\]/g);
  t('0 las dos copias de MERGE_KEYS iguales',copias.length===2&&copias[0]===copias[1]);
  const tms=html.match(/const TOMB_MAP=\{[^}]*\}/g);
  t('0 las dos copias de TOMB_MAP iguales y con las listas',tms.length===2&&tms[0]===tms[1]&&LISTAS.every(k=>tms[0].includes("'"+k+"':'_tomb_"+k+"'")));
  t('0 el log NO tiene tombstone',!tms[0].includes('gdv_crono_log'));
  t('0 config del Cronograma sellada (META_KEYS)',/var META_KEYS=\[[\s\S]*?'gdv_crono_config'\];/.test(html));
  t('0 versión zzzzz6 o posterior',(html.match(/APP_VERSION = '([^']+)'/)||[])[1]>='2026-08-24-zzzzz6');
  const iAC=html.indexOf('ReCaptchaEnterpriseProvider('), iGF=html.indexOf('const db = getFirestore(fbApp);'), iIA=html.indexOf('const fbApp = initializeApp(firebaseConfig);');
  t('0 App Check intacto: initializeApp → App Check → getFirestore',iIA>0&&iIA<iAC&&iAC<iGF);
  const dm=html.slice(html.indexOf('const DEFAULT_MODULES = ['),html.indexOf('];',html.indexOf('const DEFAULT_MODULES = [')));
  const iDisc=dm.indexOf("{key:'disc'"), iAdo=dm.indexOf("{key:'adoracion'"), iOf=dm.indexOf("{key:'of'");
  t('0 módulo adoracion entre disc y of',iDisc>0&&iDisc<iAdo&&iAdo<iOf);
  t('0 módulo adoracion arranca inactivo',/\{key:'adoracion'[^\n]*activo:false\}/.test(dm));
  t('0 accessMap con adoracion',/adoracion:canAccessAdoracion\(\)/.test(html));
  t('0 sin tocar gdv_eventos desde el Cronograma',!/saveK\(SK\.eventos/.test(html.slice(html.indexOf('// CRONOGRAMA DE CELEBRACIONES'),html.indexOf('function canCelebCargar(){'))));
  t('0 sin tocar Asistencia desde el Cronograma',!/gdv_celebraciones|gdv_celeb_marcas|SK\.celeb/.test(html.slice(html.indexOf('// CRONOGRAMA DE CELEBRACIONES'),html.indexOf('function canCelebCargar(){'))));

  // ════ 1. Alta, sellos y log ════
  const A=dispositivo('A',{id:7,name:'Marito',memberId:55}), B=dispositivo('B',{id:9,name:'César',memberId:66});
  const p1=await A.cronoGuardar('gdv_crono_puestos',{id:'cp_dirige',nombre:'Dirige',respTipo:'proposito',respId:3,cantidad:'una',obligatorio:true,orden:1,activo:true,plantillas:['celebracion','ensayo']},{accion:'config_puesto_crear'});
  t('1 devuelve el registro con _ts',p1&&p1.id==='cp_dirige'&&p1._ts>0);
  t('1 creadoPor y modPor copiados',p1.creadoPor.nombre==='Marito'&&p1.creadoPor.userId===7&&p1.creadoPor.memberId===55&&p1.modPor.nombre==='Marito');
  t('1 está en la nube',nubeLista('gdv_crono_puestos').some(x=>x.id==='cp_dirige'));
  let lg=nubeLista('gdv_crono_log');
  t('1 un evento en el historial',lg.length===1&&lg[0].accion==='config_puesto_crear'&&lg[0].entidad==='gdv_crono_puestos'&&lg[0].entidadId==='cp_dirige'&&lg[0].por.nombre==='Marito',lg);
  t('1 el evento se lee solo (despues con nombre, sin campos de control)',lg[0].despues&&lg[0].despues.nombre==='Dirige'&&!('creadoPor' in lg[0].despues)&&!('_ts' in lg[0].despues));
  t('1 memoria actualizada (S.crono)',A.S.crono.puestos.length===1&&A.S.crono.log.length===1);
  const idAuto=(await A.cronoGuardar('gdv_repertorio',{titulo:'Canción X',tonoHabitual:{nota:'D',modo:'mayor'}},{accion:'repertorio_crear'})).id;
  t('1 id generado único con prefijo',/^cr_[a-z0-9]+_[a-z0-9]{1,6}$/.test(idAuto),idAuto);

  // ════ 2. Otro dispositivo baja y edita ════
  await B.fbDownload(); vm.runInContext('cronoCargarLS()',B);
  t('2 B ve el puesto al bajar',B.S.crono.puestos.some(x=>x.id==='cp_dirige'));
  await new Promise(r=>setTimeout(r,3));
  const p1b=await B.cronoGuardar('gdv_crono_puestos',{id:'cp_dirige',obligatorio:false},{accion:'config_puesto_editar'});
  t('2 edición conserva los otros campos',p1b.nombre==='Dirige'&&p1b.obligatorio===false);
  t('2 edición conserva creadoPor y cambia modPor',p1b.creadoPor.nombre==='Marito'&&p1b.modPor.nombre==='César');
  lg=nubeLista('gdv_crono_log').filter(x=>x.accion==='config_puesto_editar');
  t('2 log de edición con antes y después',lg.length===1&&lg[0].antes.obligatorio===true&&lg[0].despues.obligatorio===false,lg);

  // ════ 3. Dos celulares, cosas distintas de la misma actividad ════
  const act='cel_2026-12-13_1000';
  await Promise.all([
    A.cronoGuardar('gdv_crono_asig',{id:'as_a',actId:act,puestoId:'cp_voces',personaId:1,vigente:true},{accion:'asig_crear'}),
    B.cronoGuardar('gdv_crono_asig',{id:'as_b',actId:act,puestoId:'cp_sonido',personaId:2,vigente:true},{accion:'asig_crear'})
  ]);
  const asN=nubeLista('gdv_crono_asig');
  t('3 quedan las dos asignaciones',asN.some(x=>x.id==='as_a')&&asN.some(x=>x.id==='as_b'),asN.map(x=>x.id));
  t('3 log con actId',nubeLista('gdv_crono_log').filter(x=>x.accion==='asig_crear'&&x.actId===act).length===2);
  // Mismo puesto de 1 persona asignado por los dos: quedan los DOS registros (la pantalla avisa en la 1.1)
  await A.cronoGuardar('gdv_crono_asig',{actId:act,puestoId:'cp_dirige',personaId:10,vigente:true},{accion:'asig_crear'});
  await B.cronoGuardar('gdv_crono_asig',{actId:act,puestoId:'cp_dirige',personaId:11,vigente:true},{accion:'asig_crear'});
  t('3 mismo puesto de 1 persona: quedan las 2 asignaciones',nubeLista('gdv_crono_asig').filter(x=>x.puestoId==='cp_dirige').length===2);
  t('3 el dispositivo que guardó primero recibe lo del otro al volver a sincronizar',(await A.fbCronoSync(),lsLista(A,'gdv_crono_asig').filter(x=>x.puestoId==='cp_dirige').length===2));

  // ════ 4. Quitar: no resucita ════
  await A.cronoQuitar('gdv_crono_asig','as_b',{accion:'asig_quitar'});
  t('4 quitado en la nube',!nubeLista('gdv_crono_asig').some(x=>x.id==='as_b'));
  t('4 tombstone en la nube',J(nube['vng/cronograma']._tomb_gdv_crono_asig).some(x=>x.id==='as_b'));
  t('4 log de quitar con antes',nubeLista('gdv_crono_log').some(x=>x.accion==='asig_quitar'&&x.entidadId==='as_b'&&x.antes&&x.antes.personaId===2));
  t('4 B todavía lo tiene (desactualizado)',lsLista(B,'gdv_crono_asig').some(x=>x.id==='as_b'));
  await B.cronoGuardar('gdv_crono_asig',{id:'as_c',actId:act,puestoId:'cp_bajo',personaId:3,vigente:true},{accion:'asig_crear'});
  t('4 B guarda otra cosa: lo quitado NO vuelve',!nubeLista('gdv_crono_asig').some(x=>x.id==='as_b')&&nubeLista('gdv_crono_asig').some(x=>x.id==='as_c'));
  t('4 y B lo pierde de su copia',!lsLista(B,'gdv_crono_asig').some(x=>x.id==='as_b'));
  t('4 guardar sobre un id quitado da error',(await err(A.cronoGuardar('gdv_crono_asig',{id:'as_b',personaId:9},{accion:'asig_crear'})))!==null);
  // un dispositivo viejo que edita lo quitado (no tenía el tombstone) tampoco lo resucita
  const C=dispositivo('C'); C.localStorage.setItem('gdv_crono_asig',JSON.stringify([{id:'as_b',actId:act,personaId:2,_ts:1}])); vm.runInContext('cronoCargarLS()',C);
  await C.cronoGuardar('gdv_crono_asig',{id:'as_b',personaId:99},{accion:'asig_cambiar'});
  t('4 edición de un dispositivo viejo sobre lo quitado no lo resucita',!nubeLista('gdv_crono_asig').some(x=>x.id==='as_b'));

  // ════ 5. La nube falla: se revierte todo, exacto ════
  const antesLS=JSON.stringify(A._m), antesMem=JSON.stringify(A.S.crono), antesNube=JSON.stringify(nube);
  fallarNube=1;
  let e5=await err(A.cronoGuardar('gdv_crono_momentos',{actId:act,nombre:'Bienvenida',duracionMin:5,orden:1},{accion:'momento_crear'}));
  t('5 guardar con la nube caída da error',e5&&/simulada/.test(e5.message));
  t('5 el dispositivo queda EXACTAMENTE igual',JSON.stringify(A._m)===antesLS);
  t('5 la memoria queda igual',JSON.stringify(A.S.crono)===antesMem);
  t('5 la nube no cambió',JSON.stringify(nube)===antesNube);
  fallarNube=1;
  let e5b=await err(A.cronoQuitar('gdv_crono_asig','as_a',{accion:'asig_quitar'}));
  t('5 quitar con la nube caída: error y sin tombstone ni cambios',e5b&&JSON.stringify(A._m)===antesLS&&!lsLista(A,'_tomb_gdv_crono_asig').some(x=>x.id==='as_a'));
  fallarNube=1;
  t('5 log suelto con la nube caída: error y sin cambios',(await err(A.cronoLog({accion:'orden_desde_plantilla',actId:act})))&&JSON.stringify(A._m)===antesLS);
  // Al reconectar no hay duplicados
  await A.cronoGuardar('gdv_crono_momentos',{id:'mo_1',actId:act,nombre:'Bienvenida',duracionMin:5,orden:1},{accion:'momento_crear'});
  await A.cronoGuardar('gdv_crono_momentos',{id:'mo_1',actId:act,nombre:'Bienvenida',duracionMin:5,orden:1},{accion:'momento_editar'});
  t('5 al reconectar, sin duplicados',nubeLista('gdv_crono_momentos').filter(x=>x.id==='mo_1').length===1);
  // Cola: el primero falla y el segundo (lanzado a la vez) igual se guarda, sin que la reversión lo borre
  fallarNube=1;
  const [r1,r2]=await Promise.all([err(A.cronoGuardar('gdv_crono_indic',{id:'in_1',actId:act,texto:'falla'},{accion:'indic_crear'})),
                                   err(A.cronoGuardar('gdv_crono_indic',{id:'in_2',actId:act,texto:'queda'},{accion:'indic_crear'}))]);
  t('5 cola: falla el primero, el segundo se guarda',r1&&!r2&&nubeLista('gdv_crono_indic').map(x=>x.id).join()==='in_2'&&lsLista(A,'gdv_crono_indic').map(x=>x.id).join()==='in_2');

  // ════ 6. Configuración sellada campo por campo ════
  await B.fbDownload(); vm.runInContext('cronoCargarLS()',B);
  t('6 config por defecto',B.S.crono.config.notacion==='ambas'&&Array.isArray(B.S.crono.config.eventosCelebracion));
  await A.cronoGuardarConfig({eventosCelebracion:[501]},{accion:'config_celebraciones'});
  await new Promise(r=>setTimeout(r,3));
  await B.cronoGuardarConfig({notacion:'latina'},{accion:'config_notacion'});  // B no había bajado lo de A
  const cfgN=J(nube['vng/cronograma'].gdv_crono_config);
  t('6 quedan los dos cambios de config',cfgN.eventosCelebracion[0]===501&&cfgN.notacion==='latina',cfgN);
  t('6 la ficha de sellos sube a la nube',!!nube['vng/cronograma']._meta_gdv_crono_config);
  t('6 log de config con antes y después',nubeLista('gdv_crono_log').some(x=>x.accion==='config_notacion'&&x.antes.notacion==='ambas'&&x.despues.notacion==='latina'));
  fallarNube=1; const fotoB=JSON.stringify(B._m);
  t('6 config con la nube caída: error y ficha intacta',(await err(B.cronoGuardarConfig({notacion:'americana'},{accion:'config_notacion'})))&&JSON.stringify(B._m)===fotoB);

  // ════ 7. Convivencia con el guardado general (fbUpload) y la descarga ════
  const D=dispositivo('D');
  D.localStorage.setItem('gdv_m5',JSON.stringify([1,2,3,4,5,6].map(i=>({id:i,_ts:1}))));
  await D.fbUpload(true);   // dispositivo sin nada del Cronograma guarda otra cosa
  t('7 un guardado general no borra nada del Cronograma',nubeLista('gdv_crono_asig').length>=4&&nubeLista('gdv_crono_log').length>=8);
  await D.fbDownload(); vm.runInContext('cronoCargarLS()',D);
  t('7 la descarga general trae el Cronograma',D.S.crono.asig.length===nubeLista('gdv_crono_asig').length&&D.S.crono.config.notacion==='latina');
  t('7 la descarga trae los tombstones',lsLista(D,'_tomb_gdv_crono_asig').some(x=>x.id==='as_b'));
  // el log solo se agrega: nunca pierde eventos aunque un dispositivo tenga una copia vieja
  const nLog=nubeLista('gdv_crono_log').length;
  const E=dispositivo('E'); E.localStorage.setItem('gdv_crono_log',JSON.stringify([{id:'lg_viejo',_ts:1,accion:'x'}]));
  await E.cronoLog({accion:'copiar_domingo_anterior',actId:act});
  t('7 el historial se une, no se pisa',nubeLista('gdv_crono_log').length===nLog+2);
  const resp=await D.fbRespaldoLeer();
  t('7 el respaldo completo incluye los dos documentos nuevos',!!resp.docs.cronograma&&!!resp.docs.cronograma_log);
  t('7 vngClavesNube incluye las claves nuevas (limpieza por restauración)',(()=>{ const c=vm.runInContext('vngClavesNube()',D); return LISTAS.concat(['gdv_crono_log','gdv_crono_config','_tomb_gdv_crono_asig']).every(k=>c.includes(k)); })());

  // ════ 8. Restauración: si la nube tiene una época más nueva, no se sube nada ════
  nube['vng/cronograma']._restore_epoch=Date.now()+100000;
  const F=dispositivo('F'); const nubeAntes=JSON.stringify(nube['vng/cronograma']);
  const e8=await err(F.cronoGuardar('gdv_crono_asig',{id:'as_z',actId:act,personaId:5},{accion:'asig_crear'}));
  t('8 guardar después de una restauración da error',e8&&/VNG_RESTAURADO/.test(e8.message));
  t('8 avisa y recarga',F._alertas.length===1&&F._recargas===1);
  t('8 no subió nada',JSON.stringify(nube['vng/cronograma'])===nubeAntes);
  t('8 la copia local quedó limpia (no revierte encima)',F.localStorage.getItem('gdv_crono_asig')===null);
  delete nube['vng/cronograma']._restore_epoch;

  // ════ 9. Hora de Buenos Aires ════
  const fb=vm.runInContext('cronoFechaBA(Date.UTC(2026,11,14,2,30))',A);
  t('9 domingo 23:30 de BA (lunes 02:30 UTC) sigue siendo domingo',fb.fecha==='2026-12-13'&&fb.hora==='23:30'&&fb.txt==='13/12/26 23:30',fb);
  t('9 ids de celebración con el formato de Asistencia',vm.runInContext("cronoActIdCeleb('2026-12-13','10:00')",A)==='cel_2026-12-13_1000');
  t('9 ids de celebración iguales a los de Asistencia (celebIdDe)',(()=>{ const c=vm.createContext({}); vm.runInContext(extraer(['celebIdDe']),c); return vm.runInContext("celebIdDe('2026-12-13','10:00')",c)==='cel_2026-12-13_1000'; })());

  // ════ 10. Celebraciones desde la Agenda (solo lee) ════
  const G=dispositivo('G');
  G.S.eventos=[
    {id:501,titulo:'Primera Celebración',hora:'10:00',fecha:'2026-11-01',recurrencia:{tipo:'semanal'},tipoActividad:'habitual',excepciones:['2026-12-20'],overrides:{},estado:'Activo'},
    {id:502,titulo:'Segunda Celebración',hora:'19:00',fecha:'2026-11-01',recurrencia:{tipo:'semanal'},tipoActividad:'habitual',excepciones:[],overrides:{},estado:'Activo',
     pausas:[{desde:'2026-12-27',hasta:'2027-01-10'}]},
    {id:503,titulo:'Reunión de líderes',hora:'20:00',fecha:'2026-11-03',recurrencia:{tipo:'semanal'},tipoActividad:'habitual',excepciones:[],overrides:{},estado:'Activo'},
    {id:504,titulo:'Sin hora',hora:'',fecha:'2026-11-01',recurrencia:{tipo:'semanal'},tipoActividad:'habitual',excepciones:[],overrides:{},estado:'Activo'}
  ];
  const evAntes=JSON.stringify(G.S.eventos);
  G.localStorage.setItem('gdv_crono_config',JSON.stringify({eventosCelebracion:[501,'502',504]})); vm.runInContext('cronoCargarLS()',G);
  const cel=vm.runInContext("cronoFechasCelebraciones('2026-12-06','2027-01-03')",G);
  const ids=cel.map(c=>c.actId);
  t('10 dos celebraciones el mismo domingo',ids.includes('cel_2026-12-06_1000')&&ids.includes('cel_2026-12-06_1900'),ids);
  t('10 ordenadas por fecha y hora',ids.indexOf('cel_2026-12-06_1000')<ids.indexOf('cel_2026-12-06_1900')&&ids.indexOf('cel_2026-12-06_1900')<ids.indexOf('cel_2026-12-13_1000'));
  t('10 respeta las excepciones de la Agenda',!ids.includes('cel_2026-12-20_1000')&&ids.includes('cel_2026-12-20_1900'));
  t('10 respeta las pausas de la Agenda',!ids.includes('cel_2026-12-27_1900')&&!ids.includes('cel_2027-01-03_1900')&&ids.includes('cel_2026-12-27_1000'));
  t('10 eventos no marcados no entran',!ids.some(x=>x.endsWith('_2000')));
  t('10 evento sin hora no arma celebración',cel.every(c=>c.horario));
  t('10 datos de la actividad',cel[0].tipo==='celebracion'&&cel[0].eventoId===501&&cel[0].fecha==='2026-12-06'&&cel[0].nombre==='Primera Celebración');
  t('10 la Agenda no se modificó',JSON.stringify(G.S.eventos)===evAntes);
  G.localStorage.setItem('gdv_crono_config',JSON.stringify({eventosCelebracion:[]})); vm.runInContext('cronoCargarLS()',G);
  t('10 sin eventos marcados: ninguna',vm.runInContext("cronoFechasCelebraciones('2026-12-06','2027-01-03')",G).length===0);

  // ════ 11. Validaciones ════
  t('11 clave desconocida da error',(await err(A.cronoGuardar('gdv_m5',{id:1},{accion:'x'})))!==null);
  t('11 registro inválido da error',(await err(A.cronoGuardar('gdv_crono_asig',[1],{accion:'x'})))!==null);
  t('11 quitar sin id da error',(await err(A.cronoQuitar('gdv_crono_asig','',{accion:'x'})))!==null);
  t('11 log sin acción da error',(await err(A.cronoLog({})))!==null);
  t('11 helpers expuestos en window',['cronoGuardar','cronoQuitar','cronoLog','cronoGuardarConfig','cronoNuevoId','cronoCargarLS','fbCronoSync'].every(f=>typeof A.window[f]==='function'));

  // ════ 12. Permisos: casilleros nuevos con sus valores por defecto ════
  const P=vm.createContext({console:{log(){},warn(){},error(){}}});
  vm.runInContext(html.slice(html.indexOf('const MODULES_PERM=['),html.indexOf('let PERMISOS={};'))
    .replace(/^const /gm,'var ')+'\nvar PERMISOS={};var S={roles:[]};\nfunction funcLiderPropositoId(){ return "lp_99"; }\n'+extraer(['permisosCompletarFaltantes']),P);
  vm.runInContext(`S.roles=[{id:'pastor'},{id:'conexion_coord'},{id:'conexion_colab'},{id:'lp_99'},{id:'facilitador'},{id:'super_admin'}];
    PERMISOS={pastor:{nuevos:'ejecuta'},conexion_coord:{nuevos:'ejecuta'},conexion_colab:{nuevos:'ejecuta'},lp_99:{crono_orden_editar:'ninguno'},facilitador:{}};
    permisosCompletarFaltantes();`,P);
  const PM=vm.runInContext('PERMISOS',P);
  const CR=['crono_home_involucrados','crono_home_orden','crono_asignar_adoracion','crono_asignar_conexion','crono_asignar_pastoral','crono_asignar_compa','crono_orden_editar','crono_config','crono_editar_cerrada'];
  t('12 hay 9 casilleros crono en la matriz',CR.every(k=>vm.runInContext('SCREENS',P).some(s=>s.key===k)));
  t('12 bloque de la matriz atado al módulo adoracion',vm.runInContext("MODULES_PERM.find(m=>m.key==='adoracion').screens.length",P)>=9); // zzzzz8 suma crono_canciones (10)
  t('12 Pastor/a: Inicio, pastoral y Orden',['crono_home_involucrados','crono_home_orden','crono_asignar_pastoral','crono_orden_editar'].every(k=>PM.pastor[k]==='ejecuta')&&PM.pastor.crono_asignar_adoracion==='ninguno'&&PM.pastor.crono_config==='ninguno',PM.pastor);
  t('12 Coord. Conexión: Inicio y asignar Conexión',['crono_home_involucrados','crono_home_orden','crono_asignar_conexion'].every(k=>PM.conexion_coord[k]==='ejecuta')&&PM.conexion_coord.crono_asignar_adoracion==='ninguno');
  t('12 Líder Propósito: Inicio, asignar Adoración (y Orden si no estaba)',['crono_home_involucrados','crono_home_orden','crono_asignar_adoracion'].every(k=>PM.lp_99[k]==='ejecuta')&&PM.lp_99.crono_asignar_conexion==='ninguno',PM.lp_99);
  t('12 no pisa un valor que ya estaba',PM.lp_99.crono_orden_editar==='ninguno');
  t('12 el resto en Ninguno',CR.every(k=>PM.conexion_colab[k]==='ninguno'&&PM.facilitador[k]==='ninguno'));
  t('12 Configuración y Editar cerrada: nadie (solo Super Admin)',['pastor','conexion_coord','lp_99'].every(r=>PM[r].crono_config==='ninguno'&&PM[r].crono_editar_cerrada==='ninguno'));

  console.log((fail?'❌':'✅')+' test_crono_10: '+ok+' OK · '+fail+' fallas');
  process.exit(fail?1:0);
})().catch(e=>{ console.log('❌ test_crono_10: error '+e.stack); process.exit(1); });
