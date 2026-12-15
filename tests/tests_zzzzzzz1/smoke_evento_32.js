// zzzzzzz1 — Cronograma 3.2 (decidido con Marito 15/12, ver claude/Diseno_Cronograma_32.md): botones 👥 Involucrados y
// 📋 Orden en la etiqueta del encuentro (Inicio, Agenda Próximos y detalle del día / Calendario), SOLO LECTURA, sin WA.
// Permisos crono_home_involucrados / crono_home_orden (Super Admin siempre), módulo Adoración activo, encuentro elegido.
// En las celebraciones el Inicio ya no muestra quién da el Mensaje (para todos).
// Correr con: TZ=America/Argentina/Buenos_Aires node smoke_evento_32.js   (VNG_INDEX opcional)
const {JSDOM}=require('../tests_zzz1/node_modules/jsdom');
const {extraer,html}=require('../tests_zzzzz5/extract_fn');
let ok=0, fail=0;
function t(n,c,x){ if(c) ok++; else { fail++; console.log('❌ '+n+(x!==undefined?' → '+String(x).slice(0,300):'')); } }
const REGION=html.slice(html.indexOf('var CRONO_K={'),html.indexOf('function canCelebCargar(){'));
function armar(op){
  const dom=new JSDOM('<div id="home-crono-wrap"></div><div id="app-content"></div>',{runScripts:'outside-only',url:'https://vng.test/'});
  const w=dom.window;
  w._op=op; w.alert=m=>{ w._al=m; }; w.confirm=()=>true;
  w.eval(html.match(/const DIAS_SEMANA=\[[^\n]*\];/)[0].replace('const ','var ')+'\n'+
    extraer(['parseLocalDate','dateToStr','fmtAA','celebFechaTxt','agendaGetOcurrencias','agendaFechaEnPausa','agendaNesimoDiaSemanaDelMes','agendaOverrideTieneCambios','normName','fullName','homeOcurrenciaCardHtml'])+'\n'+REGION+
    `\nvar COMENT_MIN=12, PERMISOS={};
    function isSuperAdmin(){ return !!_op.superAdmin; }
    function canEjecutar(k){ return !!_op.superAdmin||(_op.perms||{})[k]==='ejecuta'; }
    function canScreen(k){ return canEjecutar(k); }
    function rolCuenta(){ return null; } function userRoles(){ return []; } function funcLiderPropositoId(){ return 'lp1'; }
    function getLinkedMember(){ return S.members.find(function(x){ return String(x.id)===String(currentUser.memberId); })||null; }
    function getModulesConfig(){ return [{key:'adoracion',activo:_op.moduloActivo!==false}]; }
    function saPedirMotivo(){ return Promise.resolve(null); } function showToast(){}
    function agendaMinisterioLabel(){ return ''; } function svcEsc(s){ return String(s); } function listName(m){ return m.nombre+' '+m.apellido; }
    function agendaCanceladoHtml(o){ return '<div>❌ Cancelado</div>'; }
    var currentUser=_op.usuario||{id:1,name:'X',memberId:1};
    var S={members:[1,2,10,55,56,70,80].map(function(id){ return {id:id,nombre:'P'+id,apellido:'Ap',estado:'Activo',condicion:'Miembro'}; }),
      eventos:[{id:501,titulo:'Primera Celebración',hora:'10:00',fecha:'2026-11-01',recurrencia:{tipo:'semanal'},tipoActividad:'habitual',excepciones:[],overrides:{},estado:'Activo'},
        {id:601,titulo:'Reunión de Oración',hora:'20:00',fecha:'2026-12-17',recurrencia:{tipo:'semanal'},tipoActividad:'habitual',excepciones:[],overrides:{},estado:'Activo'},
        {id:701,titulo:'Cena de fin de año',hora:'20:30',fecha:'2026-12-30',tipoActividad:'especial',excepciones:[],overrides:{},estado:'Activo'}],
      ministerios:[{id:3,nombre:'Adoración',liderIds:[56]},{id:4,nombre:'Pastoral',liderIds:[]}],
      areasServicio:[{id:8,nombre:'Voces',propositoId:3,equipo:[{personaId:1}]},{id:12,nombre:'Conexión',propositoId:4,equipo:[{personaId:70,rol:'Coordinador/a'}]}],
      groups:[{id:2,name:'2',facId:10,estado:'Activo'}], ngComunidades:[]};`);
  w.localStorage.setItem('gdv_crono_config',JSON.stringify({eventosCelebracion:[501],eventosActividad:[601]}));
  w.localStorage.setItem('gdv_crono_puestos',JSON.stringify([
    {id:'cp_voces',nombre:'Voces',respTipo:'area',respId:8,cantidad:'varias',obligatorio:true,orden:2,activo:true,plantillas:['celebracion']},
    {id:'cp_mensaje',nombre:'Mensaje',respTipo:'proposito',respId:4,cantidad:'una',obligatorio:true,orden:20,activo:true,plantillas:['celebracion']},
    {id:'cp_anuncios',nombre:'Anuncios',respTipo:'proposito',respId:4,cantidad:'una',obligatorio:true,orden:21,activo:true,plantillas:['celebracion']},
    {id:'cp_especiales',nombre:'Especiales',respTipo:'proposito',respId:4,cantidad:'varias',obligatorio:false,orden:22,activo:true,plantillas:['celebracion']},
    {id:'cp_anfitriones',nombre:'Anfitriones',respTipo:'area',respId:12,cantidad:'varias',obligatorio:true,orden:30,activo:true,plantillas:['celebracion']},
    {id:'cp_recepcion',nombre:'Recepción',respTipo:'area',respId:12,cantidad:'varias',obligatorio:true,orden:31,activo:true,plantillas:['celebracion']}]));
  return w;
}
const A='cel_2026-12-20_1000';
const occ={id:501,titulo:'Primera Celebración',fechaOcurrencia:'2026-12-20',fechaSerie:'2026-12-20',hora:'10:00',horaSerie:'10:00',tipoActividad:'habitual',mensajeAsignados:[{tipo:'miembro',id:80}]};
const ov=w=>w.document.getElementById('crono-ov');
function datos(w){
  w.localStorage.setItem('gdv_crono_asig',JSON.stringify([
    {id:'a1',actId:A,puestoId:'cp_voces',personaId:1,nombre:'P1 Ap',origen:'equipo',vigente:true},
    {id:'a2',actId:A,puestoId:'cp_mensaje',personaId:80,nombre:'P80 Ap',origen:'rebanos',vigente:true},
    {id:'a3',actId:A,puestoId:'cp_especiales',especialId:'es1',personaId:55,nombre:'P55 Ap',origen:'rebanos',vigente:true},
    {id:'a4',actId:A,puestoId:'cp_anfitriones',personaId:70,nombre:'P70 Ap',origen:'equipo',vigente:true},
    {id:'a5',actId:A,puestoId:'cp_recepcion',personaId:null,grupoId:2,grupoTipo:'gdv',nombre:'Grupo 2',origen:'grupo',vigente:true}]));
  w.localStorage.setItem('gdv_crono_mensaje',JSON.stringify([{id:'cmsj_'+A,actId:A,titulo:'Fe en acción'}]));
  w.localStorage.setItem('gdv_crono_especiales',JSON.stringify([{id:'es1',actId:A,titulo:'Cena del Señor'}]));
  w.eval('cronoCargarLS()');
}
(()=>{
  // ── Coordinadora de Conexión con los dos casilleros ──
  let w=armar({usuario:{id:2,name:'Kari',memberId:70},perms:{crono_home_involucrados:'ejecuta',crono_home_orden:'ejecuta'}});
  datos(w);
  t('actId de una celebración elegida',w.eval('cronoActIdDeOcurrencia('+JSON.stringify(occ)+')')===A);
  t('actId de un evento elegido (Alta de Eventos)',w.eval("cronoActIdDeOcurrencia({id:601,fechaOcurrencia:'2026-12-17',hora:'20:00'})")==='ev_601_2026-12-17');
  t('encuentro movido: usa la fecha y hora de la serie',w.eval("cronoActIdDeOcurrencia({id:501,fechaOcurrencia:'2026-12-21',fechaSerie:'2026-12-20',hora:'19:00',horaSerie:'10:00'})")===A);
  t('evento no elegido: sin actId',w.eval("cronoActIdDeOcurrencia({id:701,fechaOcurrencia:'2026-12-30',hora:'20:30'})")===null);
  const bt=w.eval('cronoBotonesEventoHtml('+JSON.stringify(occ)+',"lleno")');
  t('botones: Involucrados y Orden',/👥 Involucrados/.test(bt)&&/📋 Orden/.test(bt));
  t('botones: no en un evento no elegido',w.eval("cronoBotonesEventoHtml({id:701,fechaOcurrencia:'2026-12-30',hora:'20:30'},'lleno')")==='');
  // Involucrados
  w.eval('cronoVerInvolucradosEvento("'+A+'")');
  const tx=ov(w).textContent, hv=ov(w).innerHTML;
  t('Involucrados: tres bloques (Adoración, Pastoral, Conexión)',/🎵 Adoración/.test(tx)&&/📢 Pastoral/.test(tx)&&/🤝 Conexión/.test(tx),tx);
  t('Involucrados: "Solo lectura" y dónde se carga cada bloque',/Solo lectura/.test(tx)&&/Se carga en Adoración/.test(tx)&&/Se carga en la Agenda/.test(tx)&&/Se carga en Conexión/.test(tx));
  t('Involucrados: sin ＋, sin Pedir un cambio, sin WA, sin Historial',!/＋/.test(tx)&&!/Pedir un cambio/.test(tx)&&!/>WA</.test(hv)&&!/Historial/.test(tx)&&!/onclick="cronoAbrir/.test(hv));
  t('Adoración: Voces con su estado (Pendiente)',/P1 Ap\s*Pendiente/.test(tx),tx);
  t('Pastoral: Mensaje con título y quién',/“Fe en acción” · P80 Ap\s*Asignado/.test(tx),tx);
  t('Pastoral: Especial con su título',/Cena del Señor · P55 Ap/.test(tx),tx);
  t('Pastoral: Anuncios "Falta"',/Anuncios\s*Falta/.test(tx),tx);
  t('Conexión: Anfitriones y Recepción por grupo',/P70 Ap\s*Asignado/.test(tx)&&/Grupo 2 \(Fac\. P10 Ap\)/.test(tx),tx);
  t('resumen: Faltan 1 · 1 sin aceptar',/Faltan 1/.test(tx)&&/1 sin aceptar/.test(tx),tx);
  t('ventana ancha (consolidado)',ov(w).firstChild.style.maxWidth==='1100px');
  w.eval('cronoCerrarModal()');
  // Orden
  w.eval('cronoVerOrdenEvento("'+A+'")');
  t('Orden sin armar: "Todavía no hay orden"',/Todavía no hay orden/.test(ov(w).textContent));
  w.eval('cronoCerrarModal()');
  w.localStorage.setItem('gdv_crono_momentos',JSON.stringify([{id:'m1',actId:A,nombre:'Bienvenida',orden:1,hora:'10:15'},{id:'m2',actId:A,nombre:'Mensaje',orden:2,hora:'11:00'},{id:'m3',actId:A,nombre:'Canción final',orden:3,hora:'11:45'}]));
  w.eval('cronoCargarLS(); cronoVerOrdenEvento("'+A+'")');
  const ot=ov(w).textContent, oh=ov(w).innerHTML;
  t('Orden: Conexión en verde antes de Bienvenida',/Anfitriones[\s\S]*Recepción[\s\S]*Bienvenida/.test(ot)&&/#DCFCE7/.test(oh),ot);
  t('Orden: Mensaje en naranja con quién lo da',/Mensaje[\s\S]*Fe en acción/.test(ot)&&/#FFEDD5/.test(oh),ot);
  t('Orden: solo lectura (sin ▲ ✏️ 🗑, sin Armar orden, sin WA)',!/▲|✏️|🗑|Armar orden/.test(ot)&&!/>WA</.test(oh)&&/Solo lectura/.test(ot));
  w.eval('cronoCerrarModal()');
  // Inicio: sin Mensaje en celebraciones, con botones
  const home=w.eval('homeOcurrenciaCardHtml('+JSON.stringify(occ)+',new Date("2026-12-15T00:00:00"),"2026-12-15","🔁")');
  t('Inicio: la celebración ya no muestra quién da el Mensaje',!/💬/.test(home)&&!/P80/.test(home),home);
  t('Inicio: botones con borde',/👥 Involucrados/.test(home)&&/border:1px solid #1F4E79;color:#1F4E79/.test(home));
  const home2=w.eval("homeOcurrenciaCardHtml({id:701,titulo:'Cena',fechaOcurrencia:'2026-12-30',hora:'20:30',tipoActividad:'especial',mensajeAsignados:[{tipo:'miembro',id:80}]},new Date('2026-12-15T00:00:00'),'2026-12-15','📅')");
  t('Inicio: un evento que no es celebración conserva su Mensaje',/💬 P80 Ap/.test(home2)&&!/Involucrados/.test(home2),home2);

  // ── Solo el casillero de Involucrados ──
  w=armar({perms:{crono_home_involucrados:'ejecuta'}}); datos(w);
  const b2=w.eval('cronoBotonesEventoHtml('+JSON.stringify(occ)+',"lleno")');
  t('solo crono_home_involucrados: solo Involucrados',/Involucrados/.test(b2)&&!/📋 Orden/.test(b2));
  w.eval('cronoVerOrdenEvento("'+A+'")');
  t('sin permiso de Orden: avisa y no abre',/No tenés permiso/.test(w._al||'')&&!ov(w));
  // ── Módulo inactivo ──
  w=armar({perms:{crono_home_involucrados:'ejecuta',crono_home_orden:'ejecuta'},moduloActivo:false}); datos(w);
  t('módulo Adoración inactivo: sin botones',w.eval('cronoBotonesEventoHtml('+JSON.stringify(occ)+',"lleno")')==='');
  w=armar({superAdmin:true,moduloActivo:false}); datos(w);
  t('Super Admin: con botones aunque el módulo esté inactivo',/Involucrados/.test(w.eval('cronoBotonesEventoHtml('+JSON.stringify(occ)+',"lleno")')));
  // ── Sin casilleros ──
  w=armar({}); datos(w);
  t('sin casilleros: sin botones',w.eval('cronoBotonesEventoHtml('+JSON.stringify(occ)+',"lleno")')==='');
  // ── Cancelado ──
  w=armar({superAdmin:true}); datos(w);
  w.eval("S.eventos[0].overrides={'2026-12-20':{cancelado:{motivo:'Corte de luz en el barrio',por:'X',ts:1}}}");
  w.eval('cronoVerInvolucradosEvento("'+A+'")');
  t('cancelado: se ve el motivo',/❌ Cancelado: Corte de luz en el barrio/.test(ov(w).textContent),ov(w).textContent.slice(0,200));

  // ── Código ──
  t('Agenda Próximos: botones en la tarjeta',/cronoBotonesEventoHtml\(o,'lleno'\):''\)\+ \/\/ zzzzzzz1: 3\.2\n  '<\/div>';\n\}\n\nfunction agendaRenderOcurrenciasList/.test(html));
  t('detalle del día (Calendario Mes/Semana): botones',/o\.descripcion\?'<div style="font-size:12px;color:#374151;margin-top:6px">'\+o\.descripcion\+'<\/div>':''\)\+\n\s*\(typeof cronoBotonesEventoHtml==='function'\?cronoBotonesEventoHtml\(o,'lleno'\)/.test(html));
  t('matriz: textos de los casilleros actualizados',/Botón "Involucrados" en la etiqueta del encuentro/.test(html)&&/Botón "Orden" en la etiqueta del encuentro/.test(html));
  t('APP_VERSION zzzzzzz1 o posterior',((html.match(/APP_VERSION = '([^']+)'/)||[])[1]||'')>='2026-08-24-zzzzzzz1');
  console.log((fail?'❌':'✅')+' smoke_evento_32: '+ok+' OK · '+fail+' fallas'); process.exit(fail?1:0);
})();
