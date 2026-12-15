// zzzzzz4 — Cronograma 3.1: lo pastoral de cada celebración (Título del mensaje, Mensaje, Anuncios, Momentos especiales)
// se guarda en el Cronograma con cronoLote (todo o nada), nunca dentro del evento. Mensaje con una sola fuente.
// Código REAL (región del Cronograma + agendaGetOcurrencias) contra la nube simulada de crono_harness.
// Correr con: TZ=America/Argentina/Buenos_Aires node test_pastoral_31.js   (VNG_INDEX opcional)
const H=require('../tests_zzzzz7/crono_harness');
const {html,dispositivo,reloj,ba,vm,estado,nubeLista,lsLista,err}=H;
let ok=0, fail=0;
function t(n,c,x){ if(c) ok++; else { fail++; console.log('❌ '+n+(x!==undefined?' → '+JSON.stringify(x).slice(0,400):'')); } }
const R=(d,code)=>vm.runInContext(code,d);
const PAST=[
  {id:'cp_mensaje',nombre:'Mensaje',respTipo:'proposito',respId:4,cantidad:'una',obligatorio:true,orden:20,activo:true,plantillas:['celebracion']},
  {id:'cp_anuncios',nombre:'Anuncios',respTipo:'proposito',respId:4,cantidad:'una',obligatorio:true,orden:21,activo:true,plantillas:['celebracion']},
  {id:'cp_especiales',nombre:'Especiales',respTipo:'proposito',respId:4,cantidad:'varias',obligatorio:false,orden:22,activo:true,plantillas:['celebracion'],llevaTitulo:true}
];
function conPastorales(d, sin){
  const l=JSON.parse(d.localStorage.getItem('gdv_crono_puestos')).concat(PAST.filter(p=>!(sin||[]).includes(p.id)).map(p=>Object.assign({_ts:1},p)));
  d.localStorage.setItem('gdv_crono_puestos',JSON.stringify(l)); R(d,'cronoCargarLS()');
}
const ACT='cel_2026-12-20_1000';
(async()=>{
  reloj.fijo=ba('2026-12-15','10:00');
  // ── Permisos y celebraciones ──
  const SA=dispositivo('SA',{id:1,name:'Marito',memberId:55},{superAdmin:true});
  conPastorales(SA);
  t('celebración: 501 sí, 601 (evento) no',R(SA,'agendaEsCelebracion(501)')===true&&R(SA,'agendaEsCelebracion(601)')===false);
  const PA=dispositivo('PA',{id:7,name:'Charly',memberId:70},{perms:{crono_asignar_pastoral:'ejecuta'}});
  conPastorales(PA);
  const NO=dispositivo('NO',{id:8,name:'Otro',memberId:10},{perms:{agenda_crear:'ejecuta'}});
  t('permiso pastoral: Super Admin y crono_asignar_pastoral sí; editar eventos solo, no',R(SA,'agendaPuedePastoral()')&&R(PA,'agendaPuedePastoral()')&&!R(NO,'agendaPuedePastoral()'));

  // ── Actividad del encuentro ──
  let act=R(PA,"agendaPasActDe(S.eventos[0],'2026-12-20')");
  t('actividad del encuentro: id de la serie',act.actId===ACT&&act.tipo==='celebracion'&&act.fecha==='2026-12-20',act);
  R(PA,"S.eventos[0].overrides={'2026-12-20':{fecha:'2026-12-19',hora:'19:00'}}");
  act=R(PA,"agendaPasActDe(S.eventos[0],'2026-12-20')");
  t('encuentro movido: conserva el id de la serie y muestra el día real',act.actId===ACT&&act.fecha==='2026-12-19',act);
  R(PA,"S.eventos[0].overrides={}");
  act=R(PA,"agendaPasActDe(S.eventos[0],'2026-12-20')");

  // ── Mensaje: una sola fuente (antes de guardar, se lee la Agenda) ──
  let st=R(PA,"agendaPasLeer(cronoActActual('"+ACT+"'),[{tipo:'miembro',id:70},{tipo:'externo',nombre:'Pr. Invitado'}])");
  t('sin registro del Cronograma: Mensaje de la Agenda',st.deAgenda&&st.mensaje.length===2&&st.mensaje[1].nombre==='Pr. Invitado'&&st.titulo==='',st);
  R(PA,"S.eventos[0].mensajeAsignados=[{tipo:'miembro',id:70}]");
  t('cronoMensajeTxt sin registro: el de la Agenda',R(PA,"cronoMensajeTxt(cronoFechasCelebraciones('2026-12-20','2026-12-20')[0])")==='P70 Ap');

  // ── Guardar todo ──
  const log0=nubeLista('gdv_crono_log').length;
  let r=await R(PA,`agendaPasGuardar(cronoActActual('${ACT}'),{titulo:'Una fe que se ve',mensaje:[{tipo:'miembro',id:70},{tipo:'externo',nombre:'Pr. Invitado'}],
    anuncios:[{tipo:'miembro',id:56}],especiales:[{id:null,titulo:'Bautismos',personas:[{tipo:'miembro',id:1},{tipo:'miembro',id:2}]}]},{motivo:''})`);
  t('guardó',r===true);
  const asig=()=>nubeLista('gdv_crono_asig').filter(a=>a.actId===ACT);
  const rec=nubeLista('gdv_crono_mensaje').find(x=>x.actId===ACT);
  t('título del mensaje en gdv_crono_mensaje (id fijo por actividad)',rec&&rec.titulo==='Una fe que se ve'&&rec.id==='cmsj_'+ACT,rec);
  t('Mensaje: 2 asignaciones (una de Rebaños, una invitada)',asig().filter(a=>a.puestoId==='cp_mensaje').length===2&&asig().some(a=>a.puestoId==='cp_mensaje'&&a.origen==='invitado'&&a.nombreLibre==='Pr. Invitado'&&a.personaId===null));
  t('Anuncios: 1',asig().filter(a=>a.puestoId==='cp_anuncios').length===1);
  const esp=nubeLista('gdv_crono_especiales').filter(e=>e.actId===ACT);
  t('Momento especial guardado con orden',esp.length===1&&esp[0].titulo==='Bautismos'&&esp[0].orden===1,esp);
  t('Especial: 2 asignados con su especialId',asig().filter(a=>a.puestoId==='cp_especiales'&&a.especialId===esp[0].id).length===2);
  t('actividad registrada en gdv_crono_acts',nubeLista('gdv_crono_acts').some(a=>a.id===ACT));
  t('nada dentro del evento (overrides sin tocar)',JSON.stringify(R(PA,'S.eventos[0].overrides'))==='{}');
  const logs=nubeLista('gdv_crono_log').slice(log0);
  const acc=logs.map(l=>l.accion);
  t('historial: título, especial y 5 asignaciones',acc.includes('mensaje_titulo')&&acc.includes('especial_crear')&&acc.filter(a=>a==='asig_crear').length===5,acc);
  t('historial con usuario',logs.every(l=>l.por&&l.por.nombre==='Charly'&&l.actId===ACT));
  // zzzzzz5: lo pastoral es solo una asignación (sin aceptar ni pedir cambios)
  t('lo pastoral no genera aceptaciones',!nubeLista('gdv_crono_acept').some(x=>asig().some(a=>a.id===x.asigId)));
  R(PA,'cronoCargarLS()');
  t('estado de lo pastoral: "asignado"',asig().every(a=>R(PA,'cronoEstadoAsig('+JSON.stringify(a)+')')==='asignado'));
  R(PA,'cronoCargarLS()');
  t('cronoMensajeTxt: título · nombres (desde el Cronograma)',R(PA,"cronoMensajeTxt(cronoFechasCelebraciones('2026-12-20','2026-12-20')[0])")==='“Una fe que se ve” · P70 Ap, Pr. Invitado');
  R(PA,"S.eventos[0].mensajeAsignados=[{tipo:'miembro',id:10}]");
  t('con registro, la Agenda ya no manda (una sola fuente)',R(PA,"cronoMensajeTxt(cronoFechasCelebraciones('2026-12-20','2026-12-20')[0])").indexOf('P10')<0);
  st=R(PA,"agendaPasLeer(cronoActActual('"+ACT+"'),[{tipo:'miembro',id:10}])");
  t('leer: lo guardado, sin "de la Agenda"',!st.deAgenda&&st.titulo==='Una fe que se ve'&&st.mensaje.length===2&&st.anuncios.length===1&&st.especiales.length===1&&st.especiales[0].personas.length===2,st);

  // ── Sin cambios: no guarda ──
  const nlog=nubeLista('gdv_crono_log').length;
  r=await R(PA,`agendaPasGuardar(cronoActActual('${ACT}'),agendaPasLeer(cronoActActual('${ACT}'),[]),{motivo:''})`);
  t('sin cambios: no guarda nada',r===false&&nubeLista('gdv_crono_log').length===nlog);
  t('agendaPasNorm igual para lo mismo',R(PA,`agendaPasNorm(agendaPasLeer(cronoActActual('${ACT}'),[]))===agendaPasNorm(agendaPasLeer(cronoActActual('${ACT}'),[]))`));

  // ── Editar: quitar del Mensaje, cambiar Anuncios, renombrar especial, quitar un asignado ──
  st=R(PA,"agendaPasLeer(cronoActActual('"+ACT+"'),[])");
  st.mensaje=st.mensaje.slice(0,1); st.anuncios=[{tipo:'miembro',id:55}]; st.especiales[0].titulo='Bautismos en el río'; st.especiales[0].personas=st.especiales[0].personas.slice(0,1);
  vm.runInContext('var _st='+JSON.stringify(st),PA);
  await R(PA,`agendaPasGuardar(cronoActActual('${ACT}'),_st,{motivo:''})`);
  R(PA,'cronoCargarLS()');
  t('Mensaje: queda 1 (el invitado se quitó con tombstone)',asig().filter(a=>a.puestoId==='cp_mensaje').length===1&&JSON.parse(H.nube()['vng/cronograma']._tomb_gdv_crono_asig||'[]').length>=1);
  t('Anuncios: cambió de persona',asig().filter(a=>a.puestoId==='cp_anuncios').map(a=>a.personaId).join()==='55');
  t('Especial renombrado (mismo registro)',nubeLista('gdv_crono_especiales').filter(e=>e.actId===ACT).map(e=>e.titulo).join()==='Bautismos en el río');
  t('Especial: queda 1 asignado',asig().filter(a=>a.puestoId==='cp_especiales').length===1);
  const acc2=nubeLista('gdv_crono_log').slice(nlog).map(l=>l.accion);
  t('historial: quitar, crear, especial_editar',acc2.includes('asig_quitar')&&acc2.includes('asig_crear')&&acc2.includes('especial_editar'),acc2);
  t('el título no cambió: sin evento de título',!acc2.includes('mensaje_titulo'));

  // ── Validaciones (todo o nada) ──
  const antes=JSON.stringify(H.nube());
  st=R(PA,"agendaPasLeer(cronoActActual('"+ACT+"'),[])"); st.especiales.push({id:null,titulo:'  ',personas:[]}); st.titulo='Otro título';
  vm.runInContext('var _st2='+JSON.stringify(st),PA);
  let e=await err(R(PA,`agendaPasGuardar(cronoActActual('${ACT}'),_st2,{motivo:''})`));
  t('especial sin título: error y no guarda nada',e&&e.cod==='CRONO_ESP_TITULO'&&JSON.stringify(H.nube())===antes,e&&e.cod);
  st=R(PA,"agendaPasLeer(cronoActActual('"+ACT+"'),[])"); st.titulo='Título nuevo';
  vm.runInContext('var _st3='+JSON.stringify(st),PA);
  const asigLocal=PA.localStorage.getItem('gdv_crono_mensaje');
  estado.fallarNube=1;
  e=await err(R(PA,`agendaPasGuardar(cronoActActual('${ACT}'),_st3,{motivo:''})`));
  t('nube falla: error, la nube y el dispositivo quedan como estaban',e&&JSON.stringify(H.nube())===antes&&PA.localStorage.getItem('gdv_crono_mensaje')===asigLocal);
  estado.fallarNube=0;
  // Falta la tarea en el catálogo
  const SIN=dispositivo('SIN',{id:9,name:'Vero',memberId:71},{perms:{crono_asignar_pastoral:'ejecuta'}});
  conPastorales(SIN,['cp_anuncios']);
  e=await err(R(SIN,`agendaPasGuardar(cronoActActual('cel_2026-12-27_1000'),{titulo:'',mensaje:[],anuncios:[{tipo:'miembro',id:1}],especiales:[]},{motivo:''})`));
  t('falta la tarea Anuncios: error que la nombra',e&&e.cod==='CRONO_SIN_TAREA'&&/Anuncios/.test(e.message),e&&e.message);
  t('la tarea se encuentra también por el nombre',R(SIN,"(function(){ var l=JSON.parse(localStorage.getItem('gdv_crono_puestos')); l.push({_ts:1,id:'x_anu',nombre:'Anuncios',respTipo:'proposito',respId:4}); localStorage.setItem('gdv_crono_puestos',JSON.stringify(l)); cronoCargarLS(); return agendaPasPuesto('anuncios').id; })()")==='x_anu');

  // ── Quitar el especial: se va con sus asignados ──
  await PA.fbCronoSync(); R(PA,'cronoCargarLS()');
  st=R(PA,"agendaPasLeer(cronoActActual('"+ACT+"'),[])"); st.especiales=[];
  vm.runInContext('var _st4='+JSON.stringify(st),PA);
  await R(PA,`agendaPasGuardar(cronoActActual('${ACT}'),_st4,{motivo:''})`);
  t('especial quitado con sus asignados',nubeLista('gdv_crono_especiales').filter(e=>e.actId===ACT).length===0&&asig().filter(a=>a.puestoId==='cp_especiales').length===0);
  t('historial: especial_quitar',nubeLista('gdv_crono_log').some(l=>l.accion==='especial_quitar'));

  // ── Dos dispositivos: cosas distintas no se pisan ──
  const P2=dispositivo('P2',{id:12,name:'Vero',memberId:71},{perms:{crono_asignar_pastoral:'ejecuta'}});
  conPastorales(P2); await P2.fbCronoSync(); R(P2,'cronoCargarLS()');
  const A2='cel_2026-12-27_1000';
  const sA=R(PA,"agendaPasLeer(cronoActActual('"+A2+"'),[])"), sB=R(P2,"agendaPasLeer(cronoActActual('"+A2+"'),[])");
  sA.anuncios=[{tipo:'miembro',id:70}]; sB.especiales=[{id:null,titulo:'Santa Cena',personas:[{tipo:'miembro',id:3}]}];
  vm.runInContext('var _a='+JSON.stringify(sA),PA); vm.runInContext('var _b='+JSON.stringify(sB),P2);
  await R(PA,`agendaPasGuardar(cronoActActual('${A2}'),_a,{motivo:''})`);
  await R(P2,`agendaPasGuardar(cronoActActual('${A2}'),_b,{motivo:''})`);
  const a2=nubeLista('gdv_crono_asig').filter(a=>a.actId===A2);
  t('dos Pastores a la vez (Anuncios y un Especial): quedan los dos',a2.some(a=>a.puestoId==='cp_anuncios')&&a2.some(a=>a.puestoId==='cp_especiales')&&nubeLista('gdv_crono_especiales').some(e=>e.actId===A2&&e.titulo==='Santa Cena'));

  // ── Cierre y cancelado ──
  reloj.fijo=ba('2026-12-21','09:00');
  const actC=R(PA,"cronoActActual('"+ACT+"')");
  st=R(PA,"agendaPasLeer(cronoActActual('"+ACT+"'),[])"); st.titulo='Cambio tarde';
  vm.runInContext('var _c='+JSON.stringify(st),PA);
  e=await err(R(PA,`agendaPasGuardar(cronoActActual('${ACT}'),_c,{motivo:''})`));
  t('actividad cerrada: un Pastor no puede (CRONO_CERRADA)',e&&e.cod==='CRONO_CERRADA',e&&e.cod);
  await SA.fbCronoSync(); conPastorales(SA);
  vm.runInContext('var _c='+JSON.stringify(st),SA);
  r=await R(SA,`agendaPasGuardar(cronoActActual('${ACT}'),_c,{motivo:'Corrección del título'})`);
  t('Super Admin con motivo: guarda y queda como cerrada_editar',r===true&&nubeLista('gdv_crono_log').some(l=>l.accion==='cerrada_editar'&&l.sub==='mensaje_titulo'&&/Corrección/.test(l.motivo)));
  reloj.fijo=ba('2026-12-22','09:00');
  R(PA,"S.eventos[0].overrides={'2026-12-27':{cancelado:{motivo:'Retiro de la iglesia',por:'X',ts:1}}}");
  st=R(PA,"agendaPasLeer(cronoActActual('"+A2+"'),[])"); st.titulo='No va';
  vm.runInContext('var _x='+JSON.stringify(st),PA);
  e=await err(R(PA,`agendaPasGuardar(cronoActActual('${A2}'),_x,{motivo:''})`));
  t('encuentro cancelado: no se guarda (CRONO_CANCELADA)',e&&e.cod==='CRONO_CANCELADA',e&&e.cod);
  R(PA,"S.eventos[0].overrides={}");

  // ── Mis tareas ──
  const M=dispositivo('M',{id:20,name:'P3 Ap',memberId:3},{moduloActivo:true});
  conPastorales(M); await M.fbCronoSync(); R(M,'cronoCargarLS()');
  const mt=R(M,'cronoMisTareasDatos()');
  t('Mis tareas: el Momento especial asignado aparece',mt.some(x=>x.tipo==='asig'&&x.a.puestoId==='cp_especiales'),mt.map(x=>x.a&&x.a.puestoId));
  const ia=mt.find(x=>x.a&&x.a.puestoId==='cp_especiales');
  t('se muestra con el título del especial',R(M,"cronoTareaTxtAsig("+JSON.stringify(ia.a)+",cronoTarea('cp_especiales'))")==='Especial: Santa Cena');
  t('tareas pastorales reconocidas (sin "Pedir un cambio")',R(M,"cronoTareaEsPastoral(cronoTarea('cp_mensaje'))&&cronoTareaEsPastoral(cronoTarea('cp_especiales'))&&!cronoTareaEsPastoral(cronoTarea('cp_voces'))"));
  t('render: el botón Pedir un cambio no se ofrece en tareas pastorales',/!(cronoTareaEsPastoral|cronoTareaSinAceptacion)\(p\)\) h\+=cronoBtn\('🔁 Pedir un cambio'/.test(html));

  // ── Agenda: Propósito y Responsables de este encuentro ──
  R(SA,"S.eventos[0].ministerioId=3; S.eventos[0].responsablesIds=[70,71]; S.eventos[0].overrides={'2027-01-03':{ministerioId:4,responsablesIds:[1]}}");
  const o3=R(SA,"agendaGetOcurrencias(new Date('2027-01-03T00:00:00'),new Date('2027-01-03T23:59:59')).filter(function(o){return o.id===501;})[0]");
  const o10=R(SA,"agendaGetOcurrencias(new Date('2027-01-10T00:00:00'),new Date('2027-01-10T23:59:59')).filter(function(o){return o.id===501;})[0]");
  t('encuentro con Propósito y Responsables propios',o3.ministerioId===4&&JSON.stringify(o3.responsablesIds)==='[1]'&&o3.personalizadoEsteDia,o3);
  t('los demás, los de la serie',o10.ministerioId===3&&JSON.stringify(o10.responsablesIds)==='[70,71]'&&!o10.personalizadoEsteDia);
  t('agendaOverrideTieneCambios cuenta Propósito y Responsables',R(SA,"agendaOverrideTieneCambios({ministerioId:4})&&agendaOverrideTieneCambios({responsablesIds:[1]})&&!agendaOverrideTieneCambios({responsablesIds:[]})"));
  R(SA,"S.eventos[2].overrides={'2026-12-21':{ministerioId:4}}");
  t('reuniones de Grupos (origen): no se personalizan',R(SA,"agendaGetOcurrencias(new Date('2026-12-21T00:00:00'),new Date('2026-12-21T23:59:59')).filter(function(o){return o.id===701;}).every(function(o){return o.ministerioId!==4;})"));

  console.log((fail?'❌':'✅')+' test_pastoral_31: '+ok+' OK · '+fail+' fallas');
  process.exit(fail?1:0);
})().catch(e=>{ console.log('❌ test_pastoral_31 se cortó: '+(e&&e.stack||e)); process.exit(1); });
