// zzzzzzz5 — Tareas de la celebración configurables por iglesia (Marito 22/12/26; maqueta pantallas 3 a 5).
// Bienvenida y Anuncios son momentos que nacen de la Pastoral ("Momento propio"): aparecen en el Orden cuando se carga a
// alguien, en el lugar configurado (ej. Bienvenida después de "Apertura", Anuncios antes de "Ofrendas"); Adoración los
// puede mover, no quitar. También "dentro del momento marcado" (como antes) o "no se muestra". Tareas pastorales nuevas,
// líneas de Conexión ubicables, red de seguridad "Sin lugar en el Orden", permisos (Super Admin y Pastor/a).
// Código REAL con crono_harness. Correr con: TZ=America/Argentina/Buenos_Aires node test_tareas_config.js
const H=require('../tests_zzzzz7/crono_harness');
const {html,dispositivo,reloj,ba,vm,nubeLista}=H;
let ok=0, fail=0;
function t(n,c,x){ if(c) ok++; else { fail++; console.log('❌ '+n+(x!==undefined?' → '+JSON.stringify(x).slice(0,400):'')); } }
const R=(d,c)=>vm.runInContext(c,d);
// las funciones del recuadro de la Agenda (fuera de la región del Cronograma)
const AGENDA_SRC=require('../tests_zzzzz5/extract_fn').extraer(['agendaPasSimplesDesc','agendaPasCampoDesc','agendaPasCampoMax']);
const conAgenda=d=>{ vm.runInContext(AGENDA_SRC,d); return d; };
const A1='cel_2026-12-20_1000', A2='cel_2026-12-27_1000', A3='cel_2027-01-03_1000';
const nombres=act=>nubeLista('gdv_crono_momentos').filter(m=>m.actId===act).sort((a,b)=>a.orden-b.orden).map(m=>m.nombre);
const mom=(act,n)=>nubeLista('gdv_crono_momentos').find(m=>m.actId===act&&m.nombre===n);
const EXTRA=[['cp_mensaje','Mensaje','una',20,'proposito',4],['cp_anuncios','Anuncios','una',21,'proposito',4],['cp_especiales','Especiales','varias',22,'proposito',4],
  ['cp_bienvenida','Bienvenida','varias',19,'proposito',4],['cp_anfitriones','Anfitriones','varias',30,'area',12],['cp_mesa','Mesa de Conexión','varias',31,'area',12]]
  .map(x=>({_ts:1,id:x[0],nombre:x[1],respTipo:x[4],respId:x[5],cantidad:x[2],obligatorio:false,orden:x[3],activo:true,plantillas:['celebracion']}));
function conCat(d){ const l=JSON.parse(d.localStorage.getItem('gdv_crono_puestos')).concat(EXTRA); d.localStorage.setItem('gdv_crono_puestos',JSON.stringify(l)); R(d,'cronoCargarLS()'); }
const guardar=async(d,act,st)=>{ vm.runInContext('var _st='+JSON.stringify(st),d); return R(d,`agendaPasGuardar(cronoActActual('${act}'),_st,{motivo:''})`); };
const tarea=async(d,reg)=>{ await R(d,'cronoGuardar(CRONO_K.puestos,'+JSON.stringify(reg)+',{accion:"config_tarea_editar"})'); R(d,'cronoCargarLS()'); };
const MOD={id:'mod_ad',nombre:'Adoración domingo',predeterminado:true,momentos:[{nombre:'Apertura'},{nombre:'Canciones',esMusica:true},{nombre:'Ofrendas'},{nombre:'Canciones',esMusica:true},{nombre:'Mensaje',esMensaje:true},{nombre:'Canción final',esMusica:true}]};
(async()=>{
  reloj.fijo=ba('2026-12-15','10:00');
  const SA=conAgenda(dispositivo('SA',{id:1,name:'Marito',memberId:55},{superAdmin:true,moduloActivo:true})); conCat(SA);
  R(SA,"cronoUI.modelos={lista:["+JSON.stringify(MOD)+"],sel:'mod_ad',dirty:true}"); await R(SA,'cronoModGuardar()');
  const P=id=>"cronoTarea('"+id+"')";

  // ── Lo de siempre, sin configurar ──
  t('grupos: Bienvenida/Anuncios pastorales, Mesa de Conexión, Voces de Adoración',R(SA,`[cronoTareaGrupo(${P('cp_bienvenida')}),cronoTareaGrupo(${P('cp_anuncios')}),cronoTareaGrupo(${P('cp_mesa')}),cronoTareaGrupo(${P('cp_voces')})].join()`)==='pastoral,pastoral,conexion,adoracion');
  t('personas por defecto: Bienvenida 3, Anuncios 1, Mensaje 2',R(SA,`[cronoTareaMax(${P('cp_bienvenida')}),cronoTareaMax(${P('cp_anuncios')}),cronoTareaMax(${P('cp_mensaje')})].join()`)==='3,1,2');
  t('"En el Orden" sin configurar: Anuncios y Bienvenida en el momento marcado (como antes); Mensaje fijo',R(SA,`cronoTareaEnOrden(${P('cp_anuncios')}).modo`)==='marcado'&&R(SA,`cronoTareaEnOrden(${P('cp_mensaje')}).fijo`)===true);
  t('el recuadro pastoral: Bienvenida y Anuncios del catálogo (en su orden)',R(SA,"agendaPasSimplesDesc().map(function(d){return d.campo+':'+d.nombre+':'+d.max;}).join('|')")==='bie:Bienvenida:3|anu:Anuncios:1');

  // ── Configuración de Marito: Bienvenida después de Apertura; Anuncios antes de Ofrendas ──
  await tarea(SA,{id:'cp_bienvenida',grupo:'pastoral',enOrden:{modo:'propio',pos:'despues',momento:'Apertura'}});
  await tarea(SA,{id:'cp_anuncios',grupo:'pastoral',enOrden:{modo:'propio',pos:'antes',momento:'Ofrendas'}});
  t('"En el Orden" configurado (texto de la tabla)',R(SA,`cronoEnOrdenTxt(${P('cp_bienvenida')})`)==='Momento propio · después de “Apertura”'&&R(SA,`cronoEnOrdenTxt(${P('cp_anuncios')})`)==='Momento propio · antes de “Ofrendas”');
  // El Pastor carga antes de que se arme el Orden
  await guardar(SA,A1,{titulo:'Gratitud',mensaje:[{tipo:'miembro',id:70}],anuncios:[{tipo:'miembro',id:3}],bienvenida:[{tipo:'miembro',id:1}],especiales:[]});
  R(SA,'cronoCargarLS()');
  t('sin Orden armado todavía: no crea momentos',nombres(A1).length===0);
  await R(SA,`cronoOrdenDesdeHabitual(cronoActActual('${A1}'),{motivo:''},'mod_ad')`); R(SA,'cronoCargarLS()');
  t('al armar el Orden: Bienvenida después de Apertura y Anuncios antes de Ofrendas, como momentos propios',
    JSON.stringify(nombres(A1))===JSON.stringify(['Apertura','Bienvenida','Canciones','Anuncios','Ofrendas','Canciones','Mensaje','Canción final']),nombres(A1));
  const mB=mom(A1,'Bienvenida'), mA=mom(A1,'Anuncios');
  t('son momentos de Pastoral (origen "pastoral", con su tarea)',mB.origen==='pastoral'&&mB.puestoId==='cp_bienvenida'&&mA.origen==='pastoral'&&mA.puestoId==='cp_anuncios');
  t('muestran quién (y en naranja)',R(SA,`cronoMomentoPastoralTxt(cronoActActual('${A1}'),${JSON.stringify(mB)})`)==='P1 Ap'&&R(SA,`cronoMomentoPastoralTxt(cronoActActual('${A1}'),${JSON.stringify(mA)})`)==='P3 Ap'&&R(SA,'cronoMomentoEsPastoral('+JSON.stringify(mB)+')')===true);
  t('íconos de la tarea',R(SA,'cronoMomentoIcono('+JSON.stringify(mB)+')')==='👋'&&R(SA,'cronoMomentoIcono('+JSON.stringify(mA)+')')==='📢');
  t('Apertura y Ofrendas siguen siendo de Adoración (sin nombres ni naranja)',R(SA,'cronoMomentoEsPastoral('+JSON.stringify(mom(A1,'Ofrendas'))+')')===false&&R(SA,`cronoMomentoPastoralTxt(cronoActActual('${A1}'),${JSON.stringify(mom(A1,'Apertura'))})`)==='');
  t('sin avisos de "Sin lugar"',R(SA,`cronoPastoralSinLugar('${A1}').length`)===0);
  // Desde Adoración: se puede mover, no quitar
  SA._alertas.length=0; R(SA,`cronoAccionQuitarMomento('${A1}','${mB.id}')`);
  t('Adoración no puede quitar un momento de Pastoral (avisa)',/momento de Pastoral/.test(SA._alertas.join('|'))&&nombres(A1).includes('Bienvenida'));
  // Quitar a todos de la Bienvenida → el momento se va; volver a cargar → vuelve en su lugar
  let st=R(SA,"agendaPasLeer(cronoActActual('"+A1+"'),[])"); st.bienvenida=[];
  await guardar(SA,A1,st); R(SA,'cronoCargarLS()');
  t('sin personas en Bienvenida: su momento se va',!nombres(A1).includes('Bienvenida')&&nombres(A1).length===7);
  st=R(SA,"agendaPasLeer(cronoActActual('"+A1+"'),[])"); st.bienvenida=[{tipo:'miembro',id:2}];
  await guardar(SA,A1,st); R(SA,'cronoCargarLS()');
  t('se vuelve a cargar: vuelve después de Apertura',nombres(A1)[1]==='Bienvenida'&&nombres(A1).length===8,nombres(A1));
  t('órdenes 1..n sin huecos',JSON.stringify(nubeLista('gdv_crono_momentos').filter(m=>m.actId===A1).map(m=>m.orden).sort((a,b)=>a-b))==='[1,2,3,4,5,6,7,8]');
  t('historial: momento de Pastoral creado y quitado',nubeLista('gdv_crono_log').some(l=>l.accion==='momento_crear'&&l.despues&&l.despues.pastoral)&&nubeLista('gdv_crono_log').some(l=>l.accion==='momento_quitar'&&l.antes&&l.antes.pastoral));

  // ── Tarea pastoral nueva de la iglesia ──
  await tarea(SA,{id:'cp_orofr',nombre:'Oración por la ofrenda',grupo:'pastoral',icono:'🙏',respTipo:'proposito',respId:4,cantidad:'una',maxPersonas:1,orden:23,activo:true,plantillas:['celebracion'],enOrden:{modo:'propio',pos:'despues',momento:'Ofrendas'}});
  t('la tarea nueva aparece en el recuadro con su nombre',R(SA,"agendaPasSimplesDesc().map(function(d){return d.campo+':'+d.nombre;}).join('|')")==='bie:Bienvenida|anu:Anuncios|o_cp_orofr:Oración por la ofrenda');
  t('es pastoral y sin aceptación',R(SA,`cronoTareaEsPastoral(${P('cp_orofr')})&&cronoTareaSinAceptacion(${P('cp_orofr')})`)===true);
  st=R(SA,"agendaPasLeer(cronoActActual('"+A1+"'),[])");
  t('leer: trae la lista de la tarea nueva (vacía)',JSON.stringify(st.otras)==='{"o_cp_orofr":[]}');
  st.otras.o_cp_orofr=[{tipo:'miembro',id:56},{tipo:'miembro',id:2}];
  await guardar(SA,A1,st); R(SA,'cronoCargarLS()');
  t('guardar: 1 persona como máximo (la configurada)',nubeLista('gdv_crono_asig').filter(a=>a.actId===A1&&a.puestoId==='cp_orofr').map(a=>a.personaId).join()==='56');
  t('su momento propio va después de Ofrendas',JSON.stringify(nombres(A1).slice(3,6))==='["Anuncios","Ofrendas","Oración por la ofrenda"]',nombres(A1));
  st=R(SA,"agendaPasLeer(cronoActActual('"+A1+"'),[])");
  t('leer de nuevo',JSON.stringify(st.otras.o_cp_orofr)==='[{"tipo":"miembro","id":56}]');
  // Inactiva: deja de aparecer en el recuadro
  await tarea(SA,{id:'cp_orofr',activo:false});
  t('inactiva: no aparece en el recuadro',R(SA,"agendaPasSimplesDesc().some(function(d){return d.campo==='o_cp_orofr';})")===false);
  await tarea(SA,{id:'cp_orofr',activo:true});

  // ── 🔄 Cambiar modelo: los momentos de Pastoral se conservan y se reubican ──
  await R(SA,`cronoCambiarModelo(cronoActActual('${A1}'),{motivo:''},'mod_ad')`); R(SA,'cronoCargarLS()');
  t('cambiar modelo: los momentos propios se conservan en su lugar',JSON.stringify(nombres(A1))===JSON.stringify(['Apertura','Bienvenida','Canciones','Anuncios','Ofrendas','Oración por la ofrenda','Canciones','Mensaje','Canción final']),nombres(A1));
  t('cambiar modelo: son los mismos momentos (no se duplican)',mom(A1,'Bienvenida').id===nubeLista('gdv_crono_momentos').find(m=>m.actId===A1&&m.puestoId==='cp_bienvenida').id&&nubeLista('gdv_crono_momentos').filter(m=>m.actId===A1&&m.origen==='pastoral').length===3);

  // ── "Dentro del momento marcado" (como antes) y "Sin lugar en el Orden" ──
  await tarea(SA,{id:'cp_anuncios',enOrden:{modo:'marcado'}});
  await guardar(SA,A2,{titulo:'',mensaje:[],anuncios:[{tipo:'miembro',id:3}],bienvenida:[],especiales:[]}); R(SA,'cronoCargarLS()');
  await R(SA,`cronoOrdenDesdeHabitual(cronoActActual('${A2}'),{motivo:''},'mod_ad')`); R(SA,'cronoCargarLS()');
  t('marcado: no crea momento propio',!nombres(A2).includes('Anuncios'));
  t('marcado sin un momento que se llame igual: aviso "Sin lugar en el Orden"',R(SA,`cronoPastoralSinLugar('${A2}').map(function(p){return p.id;}).join()`)==='cp_anuncios'&&/Sin lugar en el Orden: <b>Anuncios — P3 Ap<\/b>/.test(R(SA,`cronoAvisoSinUbicarHtml('${A2}')`)));
  await R(SA,`cronoGuardarMomento(cronoActActual('${A2}'),{id:'${mom(A2,'Ofrendas').id}',nombre:'Anuncios y Ofrendas',hora:'',esMusica:false,esMensaje:false,nota:''},{motivo:''})`); R(SA,'cronoCargarLS()');
  const mAO=mom(A2,'Anuncios y Ofrendas');
  t('marcado con el momento "Anuncios y Ofrendas": muestra quién y se va el aviso',R(SA,`cronoMomentoPastoralTxt(cronoActActual('${A2}'),${JSON.stringify(mAO)})`)==='P3 Ap'&&R(SA,`cronoPastoralSinLugar('${A2}').length`)===0);
  await tarea(SA,{id:'cp_anuncios',enOrden:{modo:'propio',pos:'antes',momento:'Ofrendas'}});
  t('con Anuncios como momento propio, "Anuncios y Ofrendas" de Adoración no se pinta ni muestra quién',R(SA,'cronoMomentoEsPastoral('+JSON.stringify(mAO)+')')===false&&R(SA,`cronoMomentoPastoralTxt(cronoActActual('${A2}'),${JSON.stringify(mAO)})`)==='');
  await tarea(SA,{id:'cp_anuncios',enOrden:{modo:'no'}});
  t('"No se muestra": sin aviso',R(SA,`cronoPastoralSinLugar('${A2}').length`)===0&&R(SA,`cronoEnOrdenTxt(${P('cp_anuncios')})`)==='No se muestra');
  // Momento que no está en el Orden → al final (y se ve, no hay aviso)
  await tarea(SA,{id:'cp_anuncios',enOrden:{modo:'propio',pos:'antes',momento:'Santa Cena'}});
  st=R(SA,"agendaPasLeer(cronoActActual('"+A2+"'),[])"); st.anuncios=[{tipo:'miembro',id:70}];
  await guardar(SA,A2,st); R(SA,'cronoCargarLS()');
  t('si el Orden no tiene ese momento, va al final',nombres(A2)[nombres(A2).length-1]==='Anuncios',nombres(A2));

  // ── Conexión: líneas ubicables ──
  await R(SA,`cronoLote([{clave:CRONO_K.asig, registro:{id:'cx1',actId:'${A3}',puestoId:'cp_mesa',personaId:2,nombre:'P2 Ap',origen:'rebanos',vigente:true}},{clave:CRONO_K.asig, registro:{id:'cx2',actId:'${A3}',puestoId:'cp_anfitriones',personaId:1,nombre:'P1 Ap',origen:'rebanos',vigente:true}}],[],{})`);
  await R(SA,`cronoOrdenDesdeHabitual(cronoActActual('${A3}'),{motivo:''},'mod_ad')`); R(SA,'cronoCargarLS()');
  const ord=()=>R(SA,`cronoOrdenConConexion(cronoActActual('${A3}'),cronoMomentosAct('${A3}')).map(function(e){return e.tipo==='cx'?'['+e.nombre+']':e.m.nombre;}).join('|')`);
  t('Conexión sin configurar: como antes (Anfitriones al principio, Mesa después de Canción final)',ord()==='[Anfitriones]|Apertura|Canciones|Ofrendas|Canciones|Mensaje|Canción final|[Mesa de Conexión]',ord());
  await tarea(SA,{id:'cp_mesa',grupo:'conexion',enOrden:{modo:'linea',pos:'antes',momento:'Mensaje'}});
  await tarea(SA,{id:'cp_anfitriones',grupo:'conexion',enOrden:{modo:'linea',pos:'despues',momento:'Apertura'}});
  t('Conexión configurada: Anfitriones después de Apertura, Mesa antes del Mensaje',ord()==='Apertura|[Anfitriones]|Canciones|Ofrendas|Canciones|[Mesa de Conexión]|Mensaje|Canción final',ord());
  t('la pantalla de una actividad ubica las líneas igual',R(SA,`(function(){var r=cronoCxPorMomento(cronoActActual('${A3}'),cronoMomentosAct('${A3}'));var ms=cronoMomentosAct('${A3}');return (r.despues[ms[0].id]||[]).map(function(e){return e.nombre;}).join()+'/'+(r.antes[ms[4].id]||[]).map(function(e){return e.nombre;}).join();})()`)==='Anfitriones/Mesa de Conexión');
  await tarea(SA,{id:'cp_mesa',enOrden:{modo:'no'}});
  t('Conexión "No se muestra": sin línea',ord().indexOf('Mesa')<0);
  t('el grupo queda fijo aunque cambie "A cargo de"',R(SA,`cronoTareaGrupo(Object.assign({},${P('cp_mesa')},{respTipo:'proposito',respId:4}))`)==='conexion');

  // ── Permisos: Super Admin y Pastor/a ──
  const PAS=dispositivo('PAS',{id:3,name:'Pastor',memberId:70},{moduloActivo:true,roles:['pastor'],rolesPerm:{pastor:{crono_asignar_pastoral:'ejecuta'}}});
  t('Pastor/a puede configurar las tareas',R(PAS,'cronoPuedeConfigTareas()')===true);
  const FAC=dispositivo('FAC',{id:5,name:'Facilitador',memberId:10},{moduloActivo:true,roles:['facilitador'],rolesPerm:{facilitador:{}}});
  t('sin permiso: no',R(FAC,'cronoPuedeConfigTareas()')===false);
  FAC._alertas.length=0; await R(FAC,"cronoTareaGuardar('cp_mesa','conexion')");
  t('sin permiso: no guarda (avisa)',/No tenés permiso/.test(FAC._alertas.join(' ')));
  t('Propósito del módulo: solo Super Admin',/if\(canCronoConfig\(\)\) h\+='<div style="'\+CRONO_CARD\+';font-size:13px"><b>Propósito del módulo Adoración:/.test(html));
  console.log((fail?'❌':'✅')+' test_tareas_config: '+ok+' OK · '+fail+' fallas');
  process.exit(fail?1:0);
})().catch(e=>{ console.log('❌ test_tareas_config se cortó: '+(e&&e.stack||e)); process.exit(1); });
