// Smoke jsdom de zzzzzz8: Conexión → 2. Involucrados (pantalla, ventana de Recepción por grupo, cambio de pestaña) y
// el Orden con las líneas de Conexión. Código real de la región del Cronograma + nvSetFiltro.
// Correr con: TZ=America/Argentina/Buenos_Aires node smoke_conexion_28.js   (VNG_INDEX opcional)
const {JSDOM}=require('../tests_zzz1/node_modules/jsdom');
const {extraer,html}=require('../tests_zzzzz5/extract_fn');
let ok=0, fail=0;
function t(n,c,x){ if(c) ok++; else { fail++; console.log('❌ '+n+(x!==undefined?' → '+String(x).slice(0,300):'')); } }
const REGION=html.slice(html.indexOf('var CRONO_K={'),html.indexOf('function canCelebCargar(){'));
function armar(op){
  const dom=new JSDOM('<div id="screen-home"></div><div id="home-crono-wrap"></div><div id="app-topbar-title"></div><div id="app-topbar-user"></div><div id="app-content">'
    +'<div class="nav"><button class="nav-btn active" id="nv-btn-nuevos"></button><button class="nav-btn" id="nv-btn-inv"></button><button class="nav-btn" id="nv-btn-dash"></button></div>'
    +'<div id="nv-list-section">LISTA</div><div id="nv-involucrados-section" style="display:none"></div><div id="nv-dashboard-section" style="display:none"></div><div id="nv-campana-section" style="display:none"></div></div>',
    {runScripts:'outside-only',url:'https://vng.test/'});
  const w=dom.window;
  w._op=op; w.alert=m=>{ w._al=m; }; w.confirm=()=>true;
  w.eval(html.match(/const DIAS_SEMANA=\[[^\n]*\];/)[0].replace('const ','var ')+'\n'+
    extraer(['parseLocalDate','dateToStr','fmtAA','celebFechaTxt','agendaGetOcurrencias','agendaFechaEnPausa','agendaNesimoDiaSemanaDelMes','agendaOverrideTieneCambios','normName','fullName','nvSetFiltro'])+'\n'+REGION+
    `\nvar COMENT_MIN=12, PERMISOS={}, nvFiltro='nuevos', nvSel={}, nvIndFiltro='';
    function isSuperAdmin(){ return !!_op.superAdmin; }
    function canEjecutar(k){ return !!_op.superAdmin||(_op.perms||{})[k]==='ejecuta'; }
    function canScreen(k){ return canEjecutar(k); }
    function rolCuenta(){ return null; } function userRoles(){ return []; } function funcLiderPropositoId(){ return 'lp1'; }
    function getLinkedMember(){ return S.members.find(function(x){ return String(x.id)===String(currentUser.memberId); })||null; }
    function getModulesConfig(){ return [{key:'adoracion',activo:true}]; }
    function saPedirMotivo(){ return Promise.resolve(null); } function showToast(){}
    function nvFichaCerrar(){} function renderNuevos(){ document.getElementById('nv-list-section').textContent='LISTA'; } function nvRenderDashboard(){} function nvRenderCampanaTab(){}
    var currentUser=_op.usuario;
    var S={members:[1,2,10,55,56,70].map(function(id){ return {id:id,nombre:'P'+id,apellido:'Ap',estado:'Activo',condicion:'Miembro'}; }),
      eventos:[{id:501,titulo:'Primera Celebración',hora:'10:00',fecha:'2026-11-01',recurrencia:{tipo:'semanal'},tipoActividad:'habitual',excepciones:[],overrides:{},estado:'Activo'}],
      ministerios:[{id:3,nombre:'Adoración',liderIds:[56]},{id:4,nombre:'Pastoral',liderIds:[]}],
      areasServicio:[{id:8,nombre:'Voces',propositoId:3,equipo:[{personaId:1}]},{id:12,nombre:'Conexión',propositoId:4,equipo:[{personaId:70,rol:'Coordinador/a'},{personaId:2,rol:'Colaborador/a'}]}],
      groups:[{id:2,name:'2',facId:10,estado:'Activo'},{id:9,name:'9',facId:1,estado:'Inactivo'}],
      ngComunidades:[{id:31,name:'Kids',liderIds:[56],estado:'Activo'}]};`);
  w.localStorage.setItem('gdv_crono_config',JSON.stringify({eventosCelebracion:[501],eventosActividad:[]}));
  w.localStorage.setItem('gdv_crono_puestos',JSON.stringify([
    {id:'cp_voces',nombre:'Voces',respTipo:'area',respId:8,cantidad:'varias',obligatorio:true,orden:2,activo:true,plantillas:['celebracion']},
    {id:'cp_anfitriones',nombre:'Anfitriones',respTipo:'area',respId:12,cantidad:'varias',obligatorio:true,orden:10,activo:true,plantillas:['celebracion']},
    {id:'cp_mesa',nombre:'Mesa de Conexión',respTipo:'area',respId:12,cantidad:'varias',obligatorio:true,orden:11,activo:true,plantillas:['celebracion']},
    {id:'cp_recepcion',nombre:'Recepción',respTipo:'area',respId:12,cantidad:'varias',obligatorio:true,orden:12,activo:true,plantillas:['celebracion']}]));
  return w;
}
const qa=(w,s)=>[...w.document.querySelectorAll(s)];
const sec=w=>w.document.getElementById('nv-involucrados-section');
(async()=>{
  // ── Coordinadora de Conexión ──
  let w=armar({usuario:{id:2,name:'Kari',memberId:70},perms:{crono_asignar_conexion:'ejecuta'}});
  const act=w.eval('cronoProximasActividades(4)')[0].actId;
  w.localStorage.setItem('gdv_crono_asig',JSON.stringify([
    {id:'a1',actId:act,puestoId:'cp_anfitriones',personaId:1,nombre:'P1 Ap',origen:'equipo',vigente:true},
    {id:'a2',actId:act,puestoId:'cp_recepcion',personaId:null,grupoId:2,grupoTipo:'gdv',nombre:'Grupo 2',origen:'grupo',vigente:true}]));
  w.eval("nvSetFiltro('involucrados',document.getElementById('nv-btn-inv'))");
  const tx=sec(w).textContent;
  t('2. Involucrados se ve y la lista se oculta',sec(w).style.display==='block'&&w.document.getElementById('nv-list-section').style.display==='none');
  t('pestaña activa: 2. Involucrados',w.document.getElementById('nv-btn-inv').classList.contains('active')&&!w.document.getElementById('nv-btn-nuevos').classList.contains('active'));
  t('título de Conexión',/2\. Involucrados — Anfitriones, Mesa de Conexión y Recepción/.test(tx),tx);
  t('sin pestañas de Adoración ni Alta de Eventos ni Tareas',!/1\. Involucrados Actividades/.test(tx)&&!/Alta de Eventos/.test(tx)&&!/⚙️ Tareas/.test(tx)&&!/2\. Orden/.test(tx));
  t('4 tarjetas (próximos 4)',qa(w,'#nv-involucrados-section [style*="grid-template-columns"] > div').length===4);
  t('solo Conexión (sin Voces)',/Anfitriones/.test(tx)&&/Mesa de Conexión/.test(tx)&&/Recepción/.test(tx)&&!/Voces/.test(tx));
  const card=qa(w,'#nv-involucrados-section [style*="grid-template-columns"] > div')[0].textContent;
  t('tarjeta: "Asignado" y el grupo con su Facilitador',/P1 Ap\s*Asignado/.test(card)&&/Grupo 2 \(Fac\. P10 Ap\)\s*Asignado/.test(card),card);
  t('tarjeta: Faltan 1 (Mesa), sin "sin aceptar"',/Faltan 1/.test(card)&&!/sin aceptar/.test(card),card);
  // ventana de Recepción por grupo
  await w.eval("cronoAbrirAsignar('"+act+"','cp_recepcion')");
  const ov=w.document.getElementById('crono-ov');
  t('Recepción abre la ventana de grupos',!!ov&&/Asignar · Recepción/.test(ov.textContent));
  const cbs=qa(w,'.crono-grp-cb').map(c=>c.getAttribute('data-tipo')+c.value);
  t('ventana: Comunidad Kids; sin el Grupo 2 (ya está) ni el 9 (inactivo)',JSON.stringify(cbs)==='["ng31"]',JSON.stringify(cbs));
  t('ventana: secciones GdV/NG y "Ya asignados"',/Ya asignados: Grupo 2/.test(ov.textContent)&&/Comunidades de Nueva Generación/.test(ov.textContent),ov.textContent);
  w.eval('cronoConfirmarGrupos()');
  t('Asignar sin tildar ninguno avisa',/Elegí al menos un Grupo/.test(w._al||''),w._al);
  w.eval('cronoCerrarModal()');
  // Anfitriones abre la ventana de personas (no la de grupos)
  await w.eval("cronoAbrirAsignar('"+act+"','cp_anfitriones')");
  t('Anfitriones abre la ventana de personas',/Equipo de Conexión/.test(w.document.getElementById('crono-ov').textContent)&&!qa(w,'.crono-grp-cb').length);
  w.eval('cronoCerrarModal()');
  // detalle de un grupo: Quitar sí, Reemplazar y Pedir un cambio no
  w.eval("cronoAbrirAsig('a2')");
  const det=w.document.getElementById('crono-ov').textContent;
  t('detalle del grupo: Quitar, sin Reemplazar ni Pedir un cambio',/Quitar/.test(det)&&!/Reemplazar/.test(det)&&!/Pedir un cambio/.test(det),det);
  w.eval('cronoCerrarModal()');
  // volver a 1. Personas Nuevas: se vacía la sección y vuelve el ámbito de Adoración
  w.eval("nvSetFiltro('nuevos',document.getElementById('nv-btn-nuevos'))");
  t('al salir: se vacía 2. Involucrados y vuelve la lista',sec(w).innerHTML===''&&sec(w).style.display==='none'&&w.document.getElementById('nv-list-section').style.display==='block');
  t('al salir: ámbito Adoración',w.eval('cronoAmbito()')==='adoracion');

  // ── Colaborador de Conexión: solo lectura ──
  w=armar({usuario:{id:3,name:'Colab',memberId:2}});
  w.localStorage.setItem('gdv_crono_asig',JSON.stringify([{id:'a1',actId:act,puestoId:'cp_anfitriones',personaId:1,nombre:'P1 Ap',origen:'equipo',vigente:true}]));
  t('Colaborador: ve la pestaña',w.eval('cronoPuedeVerInvolucradosConexion()'));
  w.eval("nvSetFiltro('involucrados',document.getElementById('nv-btn-inv'))");
  t('Colaborador: sin ＋ ni 🔁',!qa(w,'#nv-involucrados-section button[title="Asignar"]').length&&!qa(w,'#nv-involucrados-section button[title^="Pedir"]').length);
  t('Colaborador: sin Historial',!/Historial/.test(sec(w).textContent));

  // ── Facilitador del Grupo 2: Mis tareas ──
  w=armar({usuario:{id:4,name:'Fac',memberId:10}});
  w.localStorage.setItem('gdv_crono_asig',JSON.stringify([{id:'a2',actId:act,puestoId:'cp_recepcion',personaId:null,grupoId:2,grupoTipo:'gdv',nombre:'Grupo 2',origen:'grupo',vigente:true}]));
  w.localStorage.setItem('gdv_crono_momentos',JSON.stringify([{id:'m1',actId:act,nombre:'Bienvenida',orden:1,hora:'10:15'}]));
  w.eval('cronoCargarLS(); renderHomeCronoMisTareas()');
  const mt=w.document.getElementById('home-crono-wrap').textContent;
  t('Mis tareas del Facilitador: "Recepción · Grupo 2" Asignado',/Recepción · Grupo 2\s*Asignado/.test(mt),mt);
  t('Mis tareas: sin Acepto ni Pedir un cambio',!/Acepto/.test(mt)&&!/Pedir un cambio/.test(mt),mt);
  t('Mis tareas de Conexión: sin "Ver orden" (zzzzzz9)',!/Ver orden/.test(mt),mt);
  // Voces (Adoración) con orden armado: sí "Ver orden"
  w=armar({usuario:{id:5,name:'P1',memberId:1}});
  w.localStorage.setItem('gdv_crono_asig',JSON.stringify([{id:'a9',actId:act,puestoId:'cp_voces',personaId:1,nombre:'P1 Ap',origen:'equipo',vigente:true}]));
  w.localStorage.setItem('gdv_crono_momentos',JSON.stringify([{id:'m1',actId:act,nombre:'Bienvenida',orden:1,hora:'10:15'}]));
  w.eval('cronoCargarLS(); renderHomeCronoMisTareas()');
  t('Mis tareas de Adoración: sigue "Ver orden"',/Ver orden/.test(w.document.getElementById('home-crono-wrap').textContent));
  console.log((fail?'❌':'✅')+' smoke_conexion_28: '+ok+' OK · '+fail+' fallas'); process.exit(fail?1:0);
})().catch(e=>{ console.error(e); process.exit(1); });
