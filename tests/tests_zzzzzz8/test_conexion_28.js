// zzzzzz8 — Etapa 2 Conexión (decidido con Marito 15/12, ver claude/Diseno_Conexion_Etapa2.md):
// menú 1. Personas Nuevas · 2. Involucrados · 3. Dashboard · 4. Campañas; Anfitriones, Mesa de Conexión y Recepción las
// asignan los Coord. Conexión (crono_asignar_conexion); solo asignación (sin Acepto ni Pedir un cambio); Recepción por
// GRUPO (GdV y Comunidades NG activos, varios) y Mis tareas avisa al Facilitador / Líder NG; en el Orden, líneas de
// solo lectura (Anfitriones y Recepción antes de Bienvenida, Mesa después de la Canción final).
// Código REAL con crono_harness. Correr con: TZ=America/Argentina/Buenos_Aires node test_conexion_28.js
const H=require('../tests_zzzzz7/crono_harness');
const {html,dispositivo,reloj,ba,vm,nubeLista,err}=H;
let ok=0, fail=0;
function t(n,c,x){ if(c) ok++; else { fail++; console.log('❌ '+n+(x!==undefined?' → '+JSON.stringify(x).slice(0,400):'')); } }
const R=(d,c)=>vm.runInContext(c,d);
const A='cel_2026-12-20_1000';
const EXTRA=[
  {id:'cp_mesa',nombre:'Mesa de Conexión',respTipo:'area',respId:12,cantidad:'varias',obligatorio:true,orden:11,activo:true,plantillas:['celebracion']},
  {id:'cp_recepcion',nombre:'Recepción',respTipo:'area',respId:12,cantidad:'varias',obligatorio:true,orden:12,activo:true,plantillas:['celebracion']}
];
function preparar(d){
  const l=JSON.parse(d.localStorage.getItem('gdv_crono_puestos')).concat(EXTRA.map(p=>Object.assign({_ts:1},p)));
  d.localStorage.setItem('gdv_crono_puestos',JSON.stringify(l));
  d.S.groups=[{id:2,name:'2',facId:10,estado:'Activo'},{id:6,name:'Grupo 6',facId:11,facId2:3,estado:'Activo'},{id:9,name:'9',facId:4,estado:'Inactivo'}];
  d.S.ngComunidades=[{id:31,name:'Kids',liderIds:[56],estado:'Activo'}];
  d.S.areasServicio.find(a=>a.id===12).equipo.push({personaId:2,rol:'Colaborador/a'});
  R(d,'cronoCargarLS()');
  return d;
}
async function bajar(d){ await d.fbCronoSync(); R(d,'cronoCargarLS()'); return d; }
const asigs=()=>nubeLista('gdv_crono_asig').filter(a=>a.actId===A&&a.vigente!==false);
(async()=>{
  reloj.fijo=ba('2026-12-15','10:00');
  const SA=preparar(dispositivo('SA',{id:1,name:'Marito',memberId:55},{superAdmin:true,moduloActivo:true}));
  const CO=preparar(dispositivo('CO',{id:2,name:'Kari',memberId:70},{perms:{crono_asignar_conexion:'ejecuta'},moduloActivo:true}));
  const LP=preparar(dispositivo('LP',{id:3,name:'Cesar',memberId:56},{perms:{crono_asignar_adoracion:'ejecuta'},roles:['lp1'],moduloActivo:true}));
  const COL=preparar(dispositivo('COL',{id:4,name:'Colab',memberId:2},{moduloActivo:true}));
  const OTRO=preparar(dispositivo('OTRO',{id:5,name:'Otro',memberId:4},{moduloActivo:true}));

  // 1) Qué tareas son de Conexión, sin aceptación y por grupo
  const P=id=>'cronoTarea("'+id+'")';
  t('Anfitriones, Mesa y Recepción son de Conexión; Voces no',['cp_anfitriones','cp_mesa','cp_recepcion'].every(id=>R(SA,'cronoTareaEsConexion('+P(id)+')'))&&!R(SA,'cronoTareaEsConexion('+P('cp_voces')+')'));
  t('Conexión es solo asignación; Voces sigue con aceptación',R(SA,'cronoTareaSinAceptacion('+P('cp_mesa')+')')&&!R(SA,'cronoTareaSinAceptacion('+P('cp_voces')+')'));
  t('preparado por tarea: aceptacion "si" / "no" manda',R(SA,'!cronoTareaSinAceptacion(Object.assign({},'+P('cp_mesa')+',{aceptacion:"si"}))')&&R(SA,'cronoTareaSinAceptacion(Object.assign({},'+P('cp_voces')+',{aceptacion:"no"}))'));
  t('Recepción se asigna por grupo; Anfitriones no',R(SA,'cronoTareaEsPorGrupo('+P('cp_recepcion')+')')&&!R(SA,'cronoTareaEsPorGrupo('+P('cp_anfitriones')+')'));
  t('Recepción por grupo también por nombre (sin id fijo)',R(SA,'cronoTareaEsPorGrupo({id:"x9",nombre:"Recepción",respTipo:"area",respId:12})'));

  // 2) Permisos
  t('Coord. Conexión asigna Anfitriones, Mesa y Recepción',['cp_anfitriones','cp_mesa','cp_recepcion'].every(id=>R(CO,'cronoPuedeAsignarTarea('+P(id)+')')));
  t('Coord. Conexión NO asigna Voces ni Dirige',!R(CO,'cronoPuedeAsignarTarea('+P('cp_voces')+')')&&!R(CO,'cronoPuedeAsignarTarea('+P('cp_dirige')+')'));
  t('Líder Propósito de Adoración NO asigna Conexión',!R(LP,'cronoPuedeAsignarTarea('+P('cp_anfitriones')+')')&&R(LP,'cronoPuedeAsignarTarea('+P('cp_voces')+')'));
  t('ven 2. Involucrados: SA, Coord. y Colaborador de Conexión',R(SA,'cronoPuedeVerInvolucradosConexion()')&&R(CO,'cronoPuedeVerInvolucradosConexion()')&&R(COL,'cronoPuedeVerInvolucradosConexion()'));
  t('el Colaborador lo ve en solo lectura',!R(COL,'cronoPuedeAsignarTarea('+P('cp_anfitriones')+')'));
  t('otra persona sin permiso no ve 2. Involucrados',!R(OTRO,'cronoPuedeVerInvolucradosConexion()'));

  // 3) Ámbito: Conexión muestra solo lo suyo
  R(CO,'cronoUI.ambito="conexion"');
  t('ámbito Conexión: Anfitriones, Mesa, Recepción (sin Adoración)',JSON.stringify(R(CO,'cronoTareasAmbito("'+A+'").map(function(p){return p.id;})'))==='["cp_anfitriones","cp_mesa","cp_recepcion"]');
  R(CO,'cronoUI.ambito="adoracion"');
  t('ámbito Adoración: sin tareas de Conexión',!R(CO,'cronoTareasAmbito("'+A+'").some(function(p){return cronoTareaEsConexion(p);})'));

  // 4) Asignar una persona: queda "Asignado", no cuenta como sin aceptar
  await R(CO,`cronoAsignar(cronoActActual('${A}'),cronoTarea('cp_anfitriones'),{personaId:1},'equipo',null,{motivo:''})`); R(CO,'cronoCargarLS()');
  const an=asigs().find(a=>a.puestoId==='cp_anfitriones');
  t('Anfitriones guardado en la nube',!!an&&String(an.personaId)==='1');
  t('estado "asignado" (sin Acepto)',R(CO,'cronoEstadoAsig('+JSON.stringify(an)+')')==='asignado');
  const res=R(CO,`cronoResumenAct(cronoActActual('${A}'),cronoTareasConexion('${A}'))`);
  t('resumen: 0 sin aceptar, faltan Mesa y Recepción',res.sinAceptar===0&&res.faltan===2,res);

  // 5) Recepción por grupo: varios a la vez, en una operación
  t('elegibles: GdV activos primero, después NG; sin el inactivo',JSON.stringify(R(CO,'cronoGruposElegibles().map(function(x){return x.tipo+x.g.id;})'))==='["gdv2","gdv6","ng31"]');
  const logAntes=nubeLista('gdv_crono_log').length;
  vm.runInContext('var _s='+JSON.stringify([{tipo:'gdv',id:'2'},{tipo:'ng',id:'31'}]),CO);
  await R(CO,`cronoAsignarGrupos(cronoActActual('${A}'),cronoTarea('cp_recepcion'),_s,{motivo:''})`); R(CO,'cronoCargarLS()');
  const rec=asigs().filter(a=>a.puestoId==='cp_recepcion');
  t('Recepción: 2 asignaciones con grupo y sin persona',rec.length===2&&rec.every(a=>a.personaId===null&&a.origen==='grupo')&&rec.some(a=>a.grupoTipo==='gdv'&&String(a.grupoId)==='2')&&rec.some(a=>a.grupoTipo==='ng'&&String(a.grupoId)==='31'),rec);
  t('historial: un asig_crear por grupo',nubeLista('gdv_crono_log').length-logAntes===2&&nubeLista('gdv_crono_log').slice(-2).every(l=>l.accion==='asig_crear'));
  t('nombre: "Grupo 2 (Fac. P10 Ap)"',R(CO,'cronoNombreAsig('+JSON.stringify(rec.find(a=>a.grupoTipo==='gdv'))+')')==='Grupo 2 (Fac. P10 Ap)');
  t('nombre: "Comunidad Kids (Líder P56 Ap)"',R(CO,'cronoNombreAsig('+JSON.stringify(rec.find(a=>a.grupoTipo==='ng'))+')')==='Comunidad Kids (Líder P56 Ap)');
  t('nombre: "Grupo 6" no repite "Grupo" y lista los dos Facilitadores',R(CO,'cronoGrupoTxt("gdv",6)')==='Grupo 6 (Fac. P11 Ap, P3 Ap)');
  t('grupos en estado "asignado"',rec.every(a=>R(CO,'cronoEstadoAsig('+JSON.stringify(a)+')')==='asignado'));
  // repetidos e inactivos
  vm.runInContext('var _s='+JSON.stringify([{tipo:'gdv',id:'2'}]),CO);
  let e=await err(R(CO,`cronoAsignarGrupos(cronoActActual('${A}'),cronoTarea('cp_recepcion'),_s,{motivo:''})`));
  t('el mismo grupo dos veces: no se duplica',e&&e.cod==='CRONO_GRUPO_YA'&&asigs().filter(a=>a.puestoId==='cp_recepcion').length===2);
  vm.runInContext('var _s='+JSON.stringify([{tipo:'gdv',id:'9'}]),CO);
  e=await err(R(CO,`cronoAsignarGrupos(cronoActActual('${A}'),cronoTarea('cp_recepcion'),_s,{motivo:''})`));
  t('un grupo inactivo no se asigna',e&&e.cod==='CRONO_GRUPO_YA');
  e=await err(R(CO,`cronoAsignarGrupos(cronoActActual('${A}'),cronoTarea('cp_anfitriones'),[{tipo:'gdv',id:'6'}],{motivo:''})`));
  t('una tarea que no es por grupo no acepta grupos',!!e&&asigs().filter(a=>a.puestoId==='cp_anfitriones').length===1);
  // otro dispositivo con datos viejos asigna el mismo grupo → la nube lo frena
  vm.runInContext('var _s='+JSON.stringify([{tipo:'gdv',id:'2'}]),SA);
  e=await err(R(SA,`cronoAsignarGrupos(cronoActActual('${A}'),cronoTarea('cp_recepcion'),_s,{motivo:''})`));
  t('otro dispositivo sin actualizar: la nube no deja duplicar',e&&e.cod==='CRONO_GRUPO_YA'&&asigs().filter(a=>a.puestoId==='cp_recepcion').length===2,e&&e.message);
  t('…y el aviso dice que lo asignó otra persona',e&&/otra persona/.test(e.message));
  R(SA,'cronoCargarLS()');

  // 6) Mis tareas: el Facilitador del grupo y el Líder NG lo ven; el de otro grupo no
  const FAC=await bajar(preparar(dispositivo('FAC',{id:6,name:'Fac',memberId:10},{moduloActivo:true})));
  const mtF=R(FAC,'cronoMisTareasDatos()').filter(x=>x.tipo==='asig');
  t('Facilitador del Grupo 2: ve Recepción',mtF.length===1&&mtF[0].a.puestoId==='cp_recepcion');
  t('Mis tareas: "Recepción · Grupo 2"',R(FAC,'cronoTareaTxtAsig('+JSON.stringify(mtF[0].a)+',cronoTarea("cp_recepcion"))')==='Recepción · Grupo 2');
  t('Mis tareas: sin Acepto (estado asignado)',R(FAC,'cronoEstadoAsig('+JSON.stringify(mtF[0].a)+')')==='asignado');
  const LNG=await bajar(preparar(dispositivo('LNG',{id:7,name:'LiderNG',memberId:56},{moduloActivo:true})));
  t('Líder NG de Kids: ve Recepción',R(LNG,'cronoMisTareasDatos()').some(x=>x.tipo==='asig'&&x.a.grupoTipo==='ng'));
  const F6=await bajar(preparar(dispositivo('F6',{id:8,name:'Fac6',memberId:11},{moduloActivo:true})));
  t('Facilitador de otro grupo: no la ve',!R(F6,'cronoMisTareasDatos()').some(x=>x.tipo==='asig'));
  const P1=await bajar(preparar(dispositivo('P1',{id:9,name:'P1',memberId:1},{moduloActivo:true})));
  t('Anfitriones: la persona asignada lo ve en Mis tareas',R(P1,'cronoMisTareasDatos()').some(x=>x.tipo==='asig'&&x.a.puestoId==='cp_anfitriones'));

  // 7) WA: Conexión sin el Orden; Adoración sin Conexión
  R(CO,'cronoUI.ambito="conexion"');
  const wa=R(CO,`cronoTextoWA(cronoActActual('${A}'))`);
  t('WA Conexión: encabezado 🌱 Conexión',/🌱 Conexión/.test(wa),wa);
  t('WA Conexión: Recepción con los grupos',/• Recepción: Grupo 2 \(Fac\. P10 Ap\), Comunidad Kids \(Líder P56 Ap\)/.test(wa),wa);
  t('WA Conexión: Mesa "a confirmar"',/• Mesa de Conexión: a confirmar/.test(wa),wa);
  t('WA Conexión: sin Voces',!/Voces/.test(wa));
  R(CO,'cronoUI.ambito="adoracion"');
  t('WA Adoración: sin Recepción',!/Recepción/.test(R(CO,`cronoTextoWA(cronoActActual('${A}'))`)));

  // 8) Tarjeta de Conexión: sin 🔁 ni "sin aceptar"; el Colaborador sin ＋
  R(CO,'cronoUI.ambito="conexion"'); await bajar(COL); R(COL,'cronoUI.ambito="conexion"');
  await bajar(CO);
  const cardCO=R(CO,`cronoCardAct(cronoActActual('${A}'))`), cardCOL=R(COL,`cronoCardAct(cronoActActual('${A}'))`);
  t('tarjeta: muestra los grupos de Recepción',/Grupo 2 \(Fac\. P10 Ap\)/.test(cardCO));
  t('tarjeta: sin "sin aceptar" y con Falta en Mesa',!/sin aceptar/.test(cardCO)&&/Faltan 1/.test(cardCO));
  t('tarjeta del Coordinador: botón ＋',/cronoAbrirAsignar\(/.test(cardCO));
  t('tarjeta del Colaborador: sin ＋ y sin 🔁',!/cronoAbrirAsignar\(/.test(cardCOL)&&!/cronoAbrirPedido\(/.test(cardCOL));

  // 9) Orden: líneas de solo lectura en su lugar
  await R(SA,`cronoOrdenDesdeHabitual(cronoActActual('${A}'),{motivo:''})`); R(SA,'cronoCargarLS()');
  const seq=R(SA,`(function(){var a=cronoActActual('${A}');return cronoOrdenConConexion(a,cronoMomentosAct(a.actId)).map(function(e){return e.tipo==='cx'?'CX:'+e.nombre:e.m.nombre;});})()`);
  t('Orden: Anfitriones y Recepción antes de Bienvenida',seq[0]==='CX:Anfitriones'&&seq[1]==='CX:Recepción'&&seq[2]==='Bienvenida',seq);
  const iFin=seq.indexOf('Canción final');
  t('Orden: Mesa de Conexión después de la Canción final',iFin>0&&seq[iFin+1]==='CX:Mesa de Conexión',seq);
  t('Orden: las líneas no son momentos (no se guardan)',!nubeLista('gdv_crono_momentos').some(m=>/Recepci|Anfitri|Mesa/.test(m.nombre)));
  const pm=R(SA,`(function(){var a=cronoActActual('${A}'),ms=cronoMomentosAct(a.actId),r=cronoCxPorMomento(a,ms);return {a:(r.antes[ms[0].id]||[]).length,d:(r.despues[ms.filter(function(m){return m.nombre==='Canción final';})[0].id]||[]).length};})()`);
  t('pantalla del Orden: 2 líneas antes de Bienvenida y 1 después de la Canción final',pm.a===2&&pm.d===1,pm);
  const waO=R(SA,`cronoTextoOrdenWA(cronoActActual('${A}'))`);
  t('WA del Orden (para Adoración): sin Conexión',/Bienvenida/.test(waO)&&!/Recepción|Anfitriones|Mesa de Conexión|Conexión/.test(waO),waO);
  t('WA del Orden: sin Mensaje ni Anuncios (Pastoral)',!/\bMensaje\b/.test(waO)&&!/Anuncios/.test(waO)&&/Canción final/.test(waO),waO);
  // un momento de Pastoral con canciones sí va (sin quién lo da)
  const mMsj=R(SA,`cronoMomentosAct('${A}').filter(function(m){return cronoMomentoEsMensaje(m);})[0]`);
  vm.runInContext('var _ops='+JSON.stringify([{clave:'gdv_repertorio',registro:{id:'cz',titulo:'Digno',activa:true}},{clave:'gdv_crono_items',registro:{id:'it_z',actId:A,momentoId:mMsj.id,cancionId:'cz',orden:1,tono:'G'}}]),SA);
  await R(SA,'cronoLote(_ops,[],{})'); R(SA,'cronoCargarLS()');
  const waO2=R(SA,`cronoTextoOrdenWA(cronoActActual('${A}'))`);
  t('WA: momento de Pastoral con canciones sí va, sin quién lo da',/Mensaje\n   1\. Digno/.test(waO2),waO2);
  t('pastoral en naranja: Mensaje, Anuncios y especiales sí; Bienvenida no',R(SA,"cronoMomentoEsPastoral({nombre:'Mensaje'})&&cronoMomentoEsPastoral({nombre:'Anuncios y Ofrendas'})&&cronoMomentoEsPastoral({nombre:'Cena',origen:'especial'})&&!cronoMomentoEsPastoral({nombre:'Bienvenida'})"));
  t('lista y pantalla del Orden usan el fondo naranja',/past\?'background:'\+CRONO_PAST_BG/.test(html)&&/cronoMomentoEsPastoral\(m\)\?';background:'\+CRONO_PAST_BG/.test(html));
  t('Vista músicos: muestra Conexión',/Mesa de Conexión/.test(R(SA,`cronoVistaMusicosHtml(cronoActActual('${A}'))`)));
  t('quién canta: no ofrece grupos',!R(SA,`cronoPersonasAct('${A}')`).some(p=>/Grupo|Comunidad/.test(p.nombre)));
  // sin Bienvenida ni Canción final: al principio y al final
  const seq2=R(SA,`(function(){var a=cronoActActual('${A}');return cronoOrdenConConexion(a,[{id:'m1',nombre:'Oración'},{id:'m2',nombre:'Cierre'}]).map(function(e){return e.tipo==='cx'?'CX':e.m.nombre;});})()`);
  t('sin Bienvenida ni Canción final: al principio y al final',JSON.stringify(seq2)==='["CX","CX","Oración","Cierre","CX"]',seq2);

  // 10) Quitar un grupo
  const g2=asigs().find(a=>a.grupoTipo==='gdv');
  await R(CO,`cronoQuitarAsig(cronoActActual('${A}'),cronoAsig('${g2.id}'),{motivo:''})`); R(CO,'cronoCargarLS()');
  t('quitar un grupo de Recepción',!asigs().some(a=>a.id===g2.id)&&asigs().some(a=>a.grupoTipo==='ng'));

  // 11) Interfaz (código)
  t('menú: 1. Personas Nuevas · 2. Involucrados · 3. Dashboard · 4. Campañas',/🌱 1\. Personas Nuevas/.test(html)&&/🤝 2\. Involucrados/.test(html)&&/📊 3\. Dashboard/.test(html)&&/🌳 4\. Campañas/.test(html));
  t('menú: 2. Involucrados solo con permiso o del equipo',/\$\{cronoPuedeVerInvolucradosConexion\(\)\?`<button class="nav-btn" id="nv-btn-inv"/.test(html));
  t('detalle: un grupo no se "Reemplaza"',/if\(!cronoAsigEsGrupo\(a\)\) btns\.push\(cronoBtn\('↔️ Reemplazar'/.test(html));
  t('detalle: sin "Pedir un cambio" en tareas sin aceptación',/if\(!ped&&!cerrada&&!cronoTareaSinAceptacion\(p\)&&\(esMia/.test(html));
  t('Recepción abre la ventana de grupos',/if\(cronoTareaEsPorGrupo\(p\)\) return cronoAbrirAsignarGrupo\(act, p, cer\)/.test(html));
  t('APP_VERSION zzzzzz8 o posterior',((html.match(/APP_VERSION = '([^']+)'/)||[])[1]||'')>='2026-08-24-zzzzzz8');
  console.log((fail?'❌':'✅')+' test_conexion_28: '+ok+' OK · '+fail+' fallas'); process.exit(fail?1:0);
})().catch(e=>{ console.error(e); process.exit(1); });
