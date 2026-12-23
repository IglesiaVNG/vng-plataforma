// Smoke de las pantallas de zzzzz7 con jsdom: Involucrados Actividades, ventanas de asignar / detalle / pedido /
// historial, Alta de Eventos, Tareas y Mis tareas del Inicio. Código real de la región del Cronograma.
// Correr con: TZ=America/Argentina/Buenos_Aires node smoke_crono_11.js   (VNG_INDEX opcional)
const {JSDOM}=require('../tests_zzz1/node_modules/jsdom');
const {extraer,html}=require('../tests_zzzzz5/extract_fn');
let ok=0, fail=0;
function t(n,c,x){ if(c) ok++; else { fail++; console.log('❌ '+n+(x!==undefined?' → '+String(x).slice(0,300):'')); } }
const REGION=html.slice(html.indexOf('var CRONO_K={'),html.indexOf('function canCelebCargar(){'));
function armar(op){
  const dom=new JSDOM('<div id="screen-home"></div><div id="home-crono-wrap"></div><div id="screen-app"></div><div id="app-topbar-title"></div><div id="app-topbar-user"></div><div id="app-content"></div>',{runScripts:'outside-only',url:'https://vng.test/'});
  const w=dom.window;
  w._op=op;
  w.eval(html.match(/const DIAS_SEMANA=\[[^\n]*\];/)[0].replace('const ','var ')+'\n'+
    extraer(['parseLocalDate','dateToStr','fmtAA','celebFechaTxt','agendaGetOcurrencias','agendaFechaEnPausa','agendaNesimoDiaSemanaDelMes','agendaOverrideTieneCambios','normName','fullName'])+'\n'+REGION+
    `\nvar COMENT_MIN=12, PERMISOS=_op.rolesPerm||{};
    function isSuperAdmin(){ return !!_op.superAdmin; }
    function canEjecutar(k){ if(_op.superAdmin) return true; return (_op.roles||[]).some(function(r){ return PERMISOS[r]&&PERMISOS[r][k]==='ejecuta'; }); }
    function canScreen(k){ return canEjecutar(k); }
    function rolCuenta(){ return (_op.roles||[])[0]||null; } function userRoles(){ return _op.roles||[]; } function funcLiderPropositoId(){ return 'lp1'; }
    function getLinkedMember(){ return S.members.find(function(x){ return String(x.id)===String(currentUser.memberId); })||null; }
    function getModulesConfig(){ return [{key:'adoracion',activo:!!_op.moduloActivo}]; }
    function saPedirMotivo(){ return Promise.resolve(null); } function showToast(){}
    var currentUser=_op.usuario;
    var S={members:[1,2,3,55,56].map(function(id){ return {id:id,nombre:'P'+id,apellido:'Ap',estado:'Activo',condicion:'Miembro'}; }),
      eventos:[{id:501,titulo:'Primera Celebración',hora:'10:00',fecha:'2026-11-01',recurrencia:{tipo:'semanal'},tipoActividad:'habitual',excepciones:[],overrides:{},estado:'Activo'},
        {id:601,titulo:'Cena <i>fin</i> de año',hora:'20:30',fecha:'2099-12-30',tipoActividad:'especial',excepciones:[],overrides:{},estado:'Activo'},
        {id:701,titulo:'Grupo 6',hora:'20:00',fecha:'2026-11-02',recurrencia:{tipo:'semanal'},tipoActividad:'habitual',origenTipo:'gdv',excepciones:[],overrides:{},estado:'Activo'}],
      ministerios:[{id:3,nombre:'Adoración',liderIds:[56]},{id:4,nombre:'Pastoral',liderIds:[]}],
      areasServicio:[{id:8,nombre:'Voces',propositoId:3,equipo:[{personaId:1},{personaId:2}]},{id:12,nombre:'Conexion',propositoId:4,equipo:[]}]};`);
  w.localStorage.setItem('gdv_crono_config',JSON.stringify({eventosCelebracion:[501],eventosActividad:[]}));
  w.localStorage.setItem('gdv_crono_puestos',JSON.stringify([
    {id:'cp_dirige',nombre:'Dirige',respTipo:'proposito',respId:3,cantidad:'una',obligatorio:true,orden:1,activo:true,plantillas:['celebracion']},
    {id:'cp_voces',nombre:'Voces',respTipo:'area',respId:8,cantidad:'varias',obligatorio:true,orden:2,activo:true,plantillas:['celebracion']},
    {id:'cp_anf',nombre:'Anfitriones',respTipo:'area',respId:12,cantidad:'varias',obligatorio:true,orden:3,activo:true,plantillas:['celebracion']}]));
  return w;
}
const q=(w,s)=>w.document.querySelector(s), qa=(w,s)=>[...w.document.querySelectorAll(s)];
const txt=w=>w.document.getElementById('app-content').textContent;

// ── Líder de Adoración ──
let w=armar({usuario:{id:2,name:'César',memberId:56},roles:['lp1'],rolesPerm:{lp1:{crono_asignar_adoracion:'ejecuta'}}});
const prox=w.eval('cronoProximasActividades(4)');
const act=prox[0].actId;
// una asignación pendiente y un pedido abierto en la primera actividad
w.localStorage.setItem('gdv_crono_asig',JSON.stringify([{id:'as1',actId:act,puestoId:'cp_voces',personaId:1,nombre:'P1 Ap',origen:'equipo',vigente:true,creadoPor:{nombre:'César'},creadoEn:Date.now()},
  {id:'as2',actId:act,puestoId:'cp_voces',personaId:2,nombre:'P2 Ap',origen:'equipo',vigente:true}]));
w.localStorage.setItem('gdv_crono_pedidos',JSON.stringify([{id:'pd1',actId:act,puestoId:'cp_voces',asigId:'as2',tipo:'no_puedo',motivo:'Viajo ese fin de semana',estado:'pendiente',creadoPor:{userId:99,nombre:'P2 Ap'}}]));
w.eval('openAdoracion()');
t('abre en 1. Involucrados Actividades',/1\. Involucrados Actividades/.test(txt(w)));
t('botón Alta de Eventos para Líder Propósito; Tareas no',/Alta de Eventos/.test(txt(w))&&!/⚙️ Tareas/.test(txt(w)));
t('vista por defecto: próximos 4 (4 tarjetas)',qa(w,'#crono-content [style*="grid-template-columns"] > div').length===4);
t('selector Próximos 4 / Semana / Mes',/Próximos 4/.test(txt(w))&&/Semana/.test(txt(w))&&/Mes/.test(txt(w)));
t('solo tareas de Adoración (sin Anfitriones)',/Dirige/.test(txt(w))&&/Voces/.test(txt(w))&&!/Anfitriones/.test(txt(w)));
const card1=qa(w,'#crono-content [style*="grid-template-columns"] > div')[0].textContent;
t('estados: Pendiente y Pidió cambio',/P1 Ap\s*Pendiente/.test(card1)&&/P2 Ap\s*Pidió cambio/.test(card1),card1);
t('resumen: Faltan 1 (Dirige), 2 sin aceptar, 1 pedido',/Faltan 1/.test(card1)&&/2 sin aceptar/.test(card1)&&/1 pedido/.test(card1),card1);
t('botón ＋ para asignar',qa(w,'button[title="Asignar"]').length>=8);
t('botón WA verde y Historial',qa(w,'button').some(b=>b.textContent==='WA')&&/Historial/.test(txt(w)));
// Ventana Asignar
w.eval("cronoAbrirAsignar('"+act+"','cp_dirige')");
setTimeout(()=>{
  let ov=q(w,'#crono-ov');
  t('ventana Asignar con equipo, Rebaños e invitado',ov&&/Asignar · Dirige/.test(ov.textContent)&&/Buscar en Rebaños/.test(ov.textContent)&&/Invitado externo/.test(ov.textContent),ov&&ov.textContent);
  t('propone el equipo de Adoración (y no a quien no es del equipo)',ov&&/P1 Ap/.test(ov.textContent)&&/P56 Ap/.test(ov.textContent)&&!/P55 Ap/.test(ov.textContent),ov&&ov.textContent);
  w.eval("cronoBuscarRebanos('p5')");
  t('buscar en Rebaños',/P55 Ap/.test(q(w,'#crono-buscar-res').textContent)&&/P56 Ap/.test(q(w,'#crono-buscar-res').textContent));
  w.eval('cronoCerrarModal()');
  // Detalle de la asignación con pedido: resolver
  w.eval("cronoAbrirAsig('as2')");
  ov=q(w,'#crono-ov');
  t('detalle con el pedido y los dos botones de resolución',/Viajo ese fin de semana/.test(ov.textContent)&&/Resolver con cambio/.test(ov.textContent)&&/Resolver sin cambio/.test(ov.textContent));
  w.eval("cronoAbrirAsig('as1')");
  ov=q(w,'#crono-ov');
  t('detalle pendiente: "Aceptado, me lo confirmó", Reemplazar y Quitar; "Asignado por"',/me lo confirmó/.test(ov.textContent)&&/Reemplazar/.test(ov.textContent)&&/Quitar/.test(ov.textContent)&&/Asignado por César/.test(ov.textContent));
  w.eval('cronoAbrirHistorial("'+act+'")');
  t('historial abre',/Historial/.test(q(w,'#crono-ov').textContent));
  w.eval('cronoCerrarModal()');
  // Vistas
  w.eval("cronoSetVista('mes')");
  t('vista Mes con ◀ ▶',qa(w,'button').some(b=>b.textContent==='◀')&&qa(w,'button').some(b=>b.textContent==='▶'));
  // Alta de Eventos
  w.eval("cronoIr('alta')");
  // zzzzzz: Alta de Eventos rediseñada
  // zzzzzz1: una línea por evento, sin elegir "Celebración / Otro evento"
  t('Alta de Eventos: elegidos y disponibles, sin Grupos',/Elegidos \(1\)/.test(txt(w))&&qa(w,'.crono-alta-otro').length===1&&!/Grupo 6/.test(txt(w))&&/Disponibles/.test(txt(w)));
  w.eval("cronoAltaTildar('601',true)");
  t('Alta de Eventos: al tildar sube a Elegidos; ya no se elige el tipo (lo cargado se conserva)',w.eval("cronoUI.alta.sel['601'].tipo")==='evento'&&w.eval("cronoUI.alta.sel['501'].tipo")==='celebracion'&&/Elegidos \(2\)/.test(txt(w))&&!/⛪ Celebración/.test(txt(w))&&!/Otro evento/.test(txt(w)));
  t('Alta de Eventos escapa títulos',q(w,'#crono-content').innerHTML.includes('&lt;i&gt;fin&lt;/i&gt;'));
  t('Volver y Guardar',/Volver/.test(txt(w))&&/💾 Guardar/.test(txt(w)));
  // Tareas: el Líder Propósito no entra
  w.confirm=()=>true; w.eval("cronoIr('tareas')");  // zzzzzz3: sale del Alta con cambios → confirma
  t('Tareas sin permiso vuelve a Involucrados',/1\. Involucrados Actividades/.test(txt(w)));

  // ── Super Admin: Tareas ──
  const s=armar({superAdmin:true,usuario:{id:1,name:'Marito',memberId:55}});
  s.eval('openAdoracion()'); s.eval("cronoIr('tareas')");
  t('Tareas: tabla con ▲▼, ✏️ y 🗑, y Propósito del módulo',/⚙️ (Tareas|Configuración del Orden)/.test(txt(s))&&qa(s,'button').some(b=>b.textContent==='▼')&&qa(s,'button').some(b=>b.textContent==='✏️')&&q(s,'#crono-prop-ador'));
  t('Tareas: marca las de Adoración',(txt(s).match(/Adoración/g)||[]).length>=2);
  s.eval("cronoTareaForm(null)");
  t('formulario de tarea con responsable por Propósito y Área',q(s,'#crono-t-resp')&&/Área Voces/.test(q(s,'#crono-t-resp').textContent)&&/Propósito Pastoral/.test(q(s,'#crono-t-resp').textContent));
  s.eval('cronoCerrarModal()');

  // ── Integrante del equipo (solo lectura) ──
  const r=armar({usuario:{id:7,name:'P1 Ap',memberId:1},moduloActivo:true});
  r.localStorage.setItem('gdv_crono_asig',w.localStorage.getItem('gdv_crono_asig'));
  t('el equipo de Adoración entra',r.eval('canAccessAdoracion()'));
  r.eval('openAdoracion()');
  t('solo lectura: sin ＋ ni Alta de Eventos',!qa(r,'button[title="Asignar"]').length&&!/Alta de Eventos/.test(txt(r)));
  t('puede pedir un cambio en su tarea (🔁)',qa(r,'button[title="Pedir un cambio en esta tarea"]').length>0);
  r.eval("cronoAbrirAsig('as1')");
  t('su asignación: Acepto y Pedir un cambio',/Acepto/.test(q(r,'#crono-ov').textContent)&&/Pedir un cambio/.test(q(r,'#crono-ov').textContent));
  r.eval("cronoAbrirPedido('"+act+"','cp_voces','as1')");
  t('pedir un cambio: 4 tipos y motivo',qa(r,'#crono-ped-tipo option').length===4&&q(r,'#crono-ped-motivo'));
  r.eval("document.getElementById('crono-ped-motivo').value='corto'; cronoEnviarPedido('"+act+"','cp_voces','as1')");
  t('motivo corto: avisa y no envía',q(r,'#crono-ped-err').style.display==='block'&&/al menos 12/.test(q(r,'#crono-ped-err').textContent));
  r.eval('cronoCerrarModal()');
  // Mis tareas del Inicio
  r.eval('renderHomeCronoMisTareas()');
  const home=q(r,'#home-crono-wrap').textContent;
  t('Mis tareas en el Inicio con Acepto y Pedir un cambio',/Mis tareas/.test(home)&&/Voces/.test(home)&&/Acepto/.test(home)&&/Pedir un cambio/.test(home),home);
  r._op.moduloActivo=false; r.eval('renderHomeCronoMisTareas()');
  t('Mis tareas oculto con el módulo inactivo',q(r,'#home-crono-wrap').innerHTML==='');
  // Sin permisos ni equipo
  const n=armar({usuario:{id:8,name:'Nadie',memberId:3}});
  let alerta=null; n.alert=m=>{alerta=m;};
  n.eval('openAdoracion()');
  t('sin permisos ni equipo no entra',alerta&&/No tenés acceso/.test(alerta));
  console.log((fail?'❌':'✅')+' smoke_crono_11: '+ok+' OK · '+fail+' fallas');
  process.exit(fail?1:0);
},20);
