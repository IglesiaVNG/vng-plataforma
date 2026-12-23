// zzzzzzz5 (pedidos de Marito 22/12/26), código REAL con crono_harness:
// (1) 🔄 Cambiar modelo en un Orden ya armado — versión simple: reemplaza los momentos (se pierden canciones e
//     indicaciones), los Momentos especiales de Pastoral se conservan y se reubican, historial; nada si otro cambió el Orden.
// (2) Bienvenida = tarea pastoral como Anuncios (cp_bienvenida, hasta 3): se guarda desde el recuadro de la Agenda,
//     la tarea se agrega sola al catálogo si falta, sin aceptación, se ve en el momento Bienvenida del Orden.
// Correr con: TZ=America/Argentina/Buenos_Aires node test_bienvenida_cambiar.js
const H=require('../tests_zzzzz7/crono_harness');
const {html,dispositivo,reloj,ba,vm,nubeLista,estado,nube}=H;
let ok=0, fail=0;
function t(n,c,x){ if(c) ok++; else { fail++; console.log('❌ '+n+(x!==undefined?' → '+JSON.stringify(x).slice(0,400):'')); } }
const R=(d,c)=>vm.runInContext(c,d);
const A1='cel_2026-12-20_1000', A2='cel_2026-12-27_1000';
const nombres=act=>nubeLista('gdv_crono_momentos').filter(m=>m.actId===act).sort((a,b)=>a.orden-b.orden).map(m=>m.nombre);
const PAST=[['cp_mensaje','Mensaje','una',20],['cp_anuncios','Anuncios','una',21],['cp_especiales','Especiales','varias',22]].map(x=>({_ts:1,id:x[0],nombre:x[1],
  respTipo:'proposito',respId:4,cantidad:x[2],obligatorio:x[0]!=='cp_especiales',orden:x[3],activo:true,plantillas:['celebracion']}));
function conPast(d){ const l=JSON.parse(d.localStorage.getItem('gdv_crono_puestos')).concat(PAST); d.localStorage.setItem('gdv_crono_puestos',JSON.stringify(l)); R(d,'cronoCargarLS()'); }
const guardar=async(d,act,st)=>{ vm.runInContext('var _st='+JSON.stringify(st),d); return R(d,`agendaPasGuardar(cronoActActual('${act}'),_st,{motivo:''})`); };
const ORACION={id:'mod_or',nombre:'Reunión de Oración',predeterminado:false,momentos:[{nombre:'Bienvenida'},{nombre:'Oración por motivos'},{nombre:'Palabra',esMensaje:true},{nombre:'Oración final'}]};
(async()=>{
  reloj.fijo=ba('2026-12-15','10:00');
  const SA=dispositivo('SA',{id:1,name:'Marito',memberId:55},{superAdmin:true,moduloActivo:true}); conPast(SA);
  R(SA,"cronoUI.modelos={lista:cronoModelosOrden().concat(["+JSON.stringify(ORACION)+"]),sel:'mod_base',dirty:true}");
  await R(SA,'cronoModGuardar()');

  // ════ (2) Bienvenida ════
  t('Bienvenida: la tarea todavía no está en el catálogo',!R(SA,"agendaPasPuesto('bienvenida')"));
  let st=R(SA,"agendaPasLeer(cronoActActual('"+A1+"'),[])");
  t('leer: trae la lista de Bienvenida (vacía)',Array.isArray(st.bienvenida)&&st.bienvenida.length===0);
  st.bienvenida=[{tipo:'miembro',id:1},{tipo:'miembro',id:2},{tipo:'miembro',id:3},{tipo:'miembro',id:4}];
  st.especiales=[{id:null,titulo:'Cena del Señor',antesDe:'mensaje#1',personas:[{tipo:'miembro',id:70}]}];
  await guardar(SA,A1,st); R(SA,'cronoCargarLS()');
  const pb=nubeLista('gdv_crono_puestos').find(p=>p.id==='cp_bienvenida');
  t('Bienvenida: la tarea se agrega sola al catálogo, del Propósito de Pastoral (como Anuncios)',pb&&pb.nombre==='Bienvenida'&&pb.respTipo==='proposito'&&pb.respId===4&&pb.activo&&pb.cantidad==='varias'&&pb.orden<21);
  const bies=nubeLista('gdv_crono_asig').filter(a=>a.puestoId==='cp_bienvenida'&&a.actId===A1);
  t('Bienvenida: hasta 3 personas (la 4ª no entra)',bies.length===3&&bies.map(a=>a.personaId).join()==='1,2,3');
  t('Bienvenida: es pastoral y sin aceptación (estado "Asignado")',R(SA,"cronoTareaEsPastoral(cronoTarea('cp_bienvenida'))")===true&&R(SA,"cronoTareaSinAceptacion(cronoTarea('cp_bienvenida'))")===true);
  t('Bienvenida: va en el bloque Pastoral de Involucrados del evento',R(SA,"cronoBloquesEvento('"+A1+"').find(function(b){return b.clave==='past';}).tareas.some(function(p){return p.id==='cp_bienvenida';})")===true);
  t('Bienvenida: no aparece en las tareas de Adoración',R(SA,"cronoTareasAdoracion('"+A1+"').some(function(p){return p.id==='cp_bienvenida';})")===false);
  t('historial: tarea creada sola y las asignaciones',nubeLista('gdv_crono_log').some(l=>l.accion==='tarea_crear'&&l.entidadId==='cp_bienvenida')&&nubeLista('gdv_crono_log').filter(l=>l.accion==='asig_crear'&&l.despues&&l.despues.tarea==='Bienvenida').length===3);
  st=R(SA,"agendaPasLeer(cronoActActual('"+A1+"'),[])");
  t('leer de nuevo: la Bienvenida guardada',st.bienvenida.map(p=>p.id).join()==='1,2,3');
  st.bienvenida=[{tipo:'miembro',id:2}];
  await guardar(SA,A1,st); R(SA,'cronoCargarLS()');
  t('quitar personas de la Bienvenida',nubeLista('gdv_crono_asig').filter(a=>a.puestoId==='cp_bienvenida'&&a.actId===A1).map(a=>a.personaId).join()==='2'&&nubeLista('gdv_crono_puestos').filter(p=>p.id==='cp_bienvenida').length===1);
  // En el Orden: el momento Bienvenida muestra quién la da (👋), sin volverse "pastoral naranja"
  await R(SA,`cronoOrdenDesdeHabitual(cronoActActual('${A1}'),{motivo:''},'mod_base')`); R(SA,'cronoCargarLS()');
  const mB=nubeLista('gdv_crono_momentos').find(m=>m.actId===A1&&m.nombre==='Bienvenida');
  t('Orden: el momento Bienvenida muestra quién la da',R(SA,"cronoMomentoPastoralTxt(cronoActActual('"+A1+"'),"+JSON.stringify(mB)+")")==='P2 Ap'&&R(SA,'cronoMomentoIcono('+JSON.stringify(mB)+')')==='👋');
  t('Orden: Bienvenida no pasa a "pastoral naranja" (sigue en el WA de Adoración)',R(SA,'cronoMomentoEsPastoral('+JSON.stringify(mB)+')')===false);
  t('un momento que no es Bienvenida no muestra nada',R(SA,"cronoMomentoEsBienvenida({nombre:'Canciones'})")===false&&R(SA,"cronoMomentoEsBienvenida({nombre:'Bienvenida y oración'})")===true);
  // Sin la tarea Anuncios ni Mensaje en el catálogo: no inventa a quién pertenece
  const D3=dispositivo('D3',{id:8,name:'Sin cat',memberId:56},{superAdmin:true,moduloActivo:true});
  const e3=await H.err(guardar(D3,A2,{titulo:'',mensaje:[],anuncios:[],bienvenida:[{tipo:'miembro',id:1}],especiales:[]}));
  t('sin Anuncios ni Mensaje en el catálogo: avisa y no guarda',e3&&e3.cod==='CRONO_SIN_TAREA'&&!nubeLista('gdv_crono_asig').some(a=>a.actId===A2&&a.puestoId==='cp_bienvenida'));

  // ════ (1) 🔄 Cambiar modelo ════
  R(SA,'cronoCargarLS()');
  const momsA=nubeLista('gdv_crono_momentos').filter(m=>m.actId===A1);
  const mCan=momsA.find(m=>m.nombre==='Canciones');
  await R(SA,`cronoLote([{clave:CRONO_K.items, registro:{id:'it1', actId:'${A1}', momentoId:'${mCan.id}', cancionId:'cs1', orden:1}},{clave:CRONO_K.indic, registro:{id:'ix1', actId:'${A1}', momentoId:'${mCan.id}', puestoId:'cp_voces', texto:'Entrar suave', orden:1}}],[],{})`);
  R(SA,'cronoCargarLS()');
  const res=R(SA,"cronoOrdenResumenCambio('"+A1+"')");
  t('resumen antes de cambiar: momentos, canciones, indicaciones y especiales',res.momentos===6&&res.canciones===1&&res.indicaciones===1&&res.especiales===1,res);
  const espAntes=nubeLista('gdv_crono_momentos').find(m=>m.actId===A1&&m.origen==='especial');
  await R(SA,`cronoCambiarModelo(cronoActActual('${A1}'),{motivo:''},'mod_or')`); R(SA,'cronoCargarLS()');
  t('cambiar modelo: quedan los momentos del modelo nuevo y el especial antes del Mensaje… que no existe → al final',JSON.stringify(nombres(A1))===JSON.stringify(['Bienvenida','Oración por motivos','Palabra','Oración final','Cena del Señor']),nombres(A1));
  t('cambiar modelo: se borran las canciones e indicaciones del Orden anterior',!nubeLista('gdv_crono_items').some(i=>i.actId===A1)&&!nubeLista('gdv_crono_indic').some(i=>i.actId===A1));
  const espDesp=nubeLista('gdv_crono_momentos').find(m=>m.actId===A1&&m.origen==='especial');
  t('cambiar modelo: el Momento especial es el mismo (no se duplica) y conserva su vínculo',espDesp.id===espAntes.id&&espDesp.especialId===espAntes.especialId&&nubeLista('gdv_crono_momentos').filter(m=>m.actId===A1&&m.origen==='especial').length===1);
  t('cambiar modelo: órdenes 1..n sin huecos',JSON.stringify(nubeLista('gdv_crono_momentos').filter(m=>m.actId===A1).map(m=>m.orden).sort((a,b)=>a-b))==='[1,2,3,4,5]');
  t('cambiar modelo: las marcas del modelo nuevo (Palabra = Mensaje)',nubeLista('gdv_crono_momentos').find(m=>m.actId===A1&&m.nombre==='Palabra').esMensaje===true);
  t('cambiar modelo: queda en el historial con lo que se perdió',nubeLista('gdv_crono_log').some(l=>l.accion==='orden_cambiar_modelo'&&l.actId===A1&&l.despues.modeloId==='mod_or'&&l.antes.canciones===1&&l.antes.indicaciones===1));
  t('cambiar modelo: el siguiente encuentro del evento sugiere el modelo nuevo',R(SA,"cronoModeloSugerido('"+A2+"').id")==='mod_or');
  // Otro dispositivo cambió el Orden mientras tanto → no se guarda nada
  const D2=dispositivo('D2',{id:9,name:'Otro',memberId:56},{superAdmin:true,moduloActivo:true}); conPast(D2);
  await R(D2,'fbDownload()'); R(D2,'cronoCargarLS()');
  await R(SA,`cronoGuardarMomento(cronoActActual('${A1}'),{nombre:'Testimonio',hora:'',esMusica:false,esMensaje:false,nota:''},{motivo:''})`);
  const antes=JSON.stringify(nombres(A1));
  const e=await H.err(R(D2,`cronoCambiarModelo(cronoActActual('${A1}'),{motivo:''},'mod_base')`));
  t('si otro cambió el Orden recién: CRONO_ORDEN_CAMBIADO y no cambia nada',e&&e.cod==='CRONO_ORDEN_CAMBIADO'&&JSON.stringify(nombres(A1))===antes,[e&&e.cod,nombres(A1)]);
  // Modelo que no existe y Orden vacío
  const e2=await H.err(R(SA,`cronoCambiarModelo(cronoActActual('${A1}'),{motivo:''},'mod_nada')`));
  t('modelo que no existe: CRONO_MODELO_NO',e2&&e2.cod==='CRONO_MODELO_NO'&&JSON.stringify(nombres(A1))===antes);
  const e4=await H.err(R(SA,`cronoCambiarModelo(cronoActActual('${A2}'),{motivo:''},'mod_base')`));
  t('sin Orden armado no hay nada que cambiar (CRONO_ORDEN_CAMBIADO)',e4&&e4.cod==='CRONO_ORDEN_CAMBIADO'&&nombres(A2).length===0);
  // Falla de la nube: todo o nada
  estado.fallarNube=5;
  const e5=await H.err(R(SA,`cronoCambiarModelo(cronoActActual('${A1}'),{motivo:''},'mod_base')`));
  estado.fallarNube=0; R(SA,'cronoCargarLS()');
  t('falla la nube: no cambia nada (ni en la nube ni en el dispositivo)',!!e5&&JSON.stringify(nombres(A1))===antes&&R(SA,"cronoMomentosAct('"+A1+"').map(function(m){return m.nombre;}).join('|')")===JSON.parse(antes).join('|'));
  // Interfaz
  t('botón 🔄 Cambiar modelo en un Orden armado, solo para quien edita',/if\(puede\) h\+='<div style="display:flex;justify-content:flex-end;margin-bottom:8px">'\+cronoBtn\('🔄 Cambiar modelo'/.test(html));
  t('la ventana avisa lo que se borra',/Se borran los '\+res\.momentos\+' momentos actuales/.test(html));
  console.log((fail?'❌':'✅')+' test_bienvenida_cambiar: '+ok+' OK · '+fail+' fallas');
  process.exit(fail?1:0);
})().catch(e=>{ console.log('❌ test_bienvenida_cambiar se cortó: '+(e&&e.stack||e)); process.exit(1); });
