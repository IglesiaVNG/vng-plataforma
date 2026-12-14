// Smoke de las pantallas de la 1.3 (Ensayos) con jsdom: pestaña 3. Ensayos (lista y un ensayo), Ensayo extra,
// Mover, No va, Alta de Eventos con 🎸 Ensayo habitual, Mis tareas y el detalle del día de la Agenda (solo para ver).
// Correr con: TZ=America/Argentina/Buenos_Aires node smoke_ensayos_13.js   (VNG_INDEX opcional)
const {JSDOM}=require('../tests_zzz1/node_modules/jsdom');
const {extraer,html}=require('../tests_zzzzz5/extract_fn');
let ok=0, fail=0;
function t(n,c,x){ if(c) ok++; else { fail++; console.log('❌ '+n+(x!==undefined?' → '+String(x).slice(0,300):'')); } }
const REGION=html.slice(html.indexOf('var CRONO_K={'),html.indexOf('function canCelebCargar(){'));
const HOY='2026-12-13T12:00:00-03:00';
function armar(op){
  const dom=new JSDOM('<div id="screen-home"></div><div id="home-crono-wrap"></div><div id="screen-app"></div><div id="app-topbar-title"></div><div id="app-topbar-user"></div><div id="app-content"></div>'
    +'<div id="agenda-cal-wrap"></div><div id="agenda-dia-overlay" style="display:none"><div id="agenda-dia-titulo"></div><div id="agenda-dia-lista"></div></div>',{runScripts:'outside-only',url:'https://vng.test/'});
  const w=dom.window; w._op=op;
  // reloj fijo: domingo 13/12/26 12:00 de Buenos Aires
  w.eval('(function(){ var R=Date, F='+Date.parse(HOY)+'; function D(){ var a=[].slice.call(arguments); if(!a.length) return new R(F); return new (Function.prototype.bind.apply(R,[null].concat(a)))(); } D.now=function(){ return F; }; D.parse=R.parse; D.UTC=R.UTC; D.prototype=R.prototype; window.Date=D; })();');
  w.eval(html.match(/const DIAS_SEMANA=\[[^\n]*\];/)[0].replace('const ','var ')+'\n'+
    extraer(['parseLocalDate','dateToStr','fmtAA','fmt','celebFechaTxt','agendaGetOcurrencias','agendaFechaEnPausa','agendaNesimoDiaSemanaDelMes','agendaOverrideTieneCambios','normName','fullName',
      'svcEsc','agendaSumarEnsayos','agendaOpenDia','agendaOrdenarOcurrencias','agendaPrioridadOcurrencia',
      'agendaRenderCalendario','agendaRenderCalendarioMes','agendaRenderCalendarioSemana','agendaCalToggleHtml','today','agendaDescribirPosicionMensual'])+'\n'+REGION+
    `\nvar COMENT_MIN=12, PERMISOS=_op.rolesPerm||{};
    function isSuperAdmin(){ return !!_op.superAdmin; }
    function canEjecutar(k){ if(_op.superAdmin) return true; return (_op.roles||[]).some(function(r){ return PERMISOS[r]&&PERMISOS[r][k]==='ejecuta'; }); }
    function canScreen(k){ return canEjecutar(k); }
    function rolCuenta(){ return (_op.roles||[])[0]||null; } function userRoles(){ return _op.roles||[]; } function funcLiderPropositoId(){ return 'lp1'; }
    function getLinkedMember(){ return S.members.find(function(x){ return String(x.id)===String(currentUser.memberId); })||null; }
    function getModulesConfig(){ return [{key:'adoracion',activo:!!_op.moduloActivo}]; }
    function saPedirMotivo(){ return Promise.resolve(null); } function showToast(){} function canCrearEventos(){ return false; }
    function agendaMinisterioLabel(){ return ''; } function agendaColorTipo(){ return {color:'#0891B2',icono:'●'}; } function agendaBadgeTipoHtml(){ return ''; } function agendaCanceladoHtml(){ return ''; }
    var agendaCalMonth=11, agendaCalYear=2026, agendaCalModoVista='mes', agendaCalSemanaAncla='2026-12-16';
    var MESES=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
    var currentUser=_op.usuario;
    var S={members:[1,2,56].map(function(id){ return {id:id,nombre:'P'+id,apellido:'Ap',estado:'Activo',condicion:'Miembro'}; }),
      eventos:[{id:501,titulo:'Primera Celebración',hora:'10:00',lugar:'Auditorio',fecha:'2026-11-01',recurrencia:{tipo:'semanal'},tipoActividad:'habitual',excepciones:[],overrides:{},estado:'Activo'},
        {id:601,titulo:'Noche de Adoración',hora:'20:00',fecha:'2027-01-07',tipoActividad:'especial',excepciones:[],overrides:{},estado:'Activo'},
        {id:801,titulo:'Reunion de Oracion Mensual',hora:'19:00',fecha:'2026-08-06',recurrencia:{tipo:'mensual',hasta:'2026-12-03',mensualModo:'dia_semana'},tipoActividad:'habitual',excepciones:[],overrides:{},estado:'Activo'},
        {id:802,titulo:'Reunión de Oración General',hora:'19:00',fecha:'2027-01-07',lugar:'Templo',recurrencia:{tipo:'mensual',mensualModo:'dia_semana'},tipoActividad:'habitual',excepciones:[],overrides:{},estado:'Activo'}],
      ministerios:[{id:3,nombre:'Adoración',liderIds:[56]}],
      areasServicio:[{id:8,nombre:'Voces',propositoId:3,equipo:[{personaId:1},{personaId:2}]}]};`);
  w.localStorage.setItem('gdv_crono_config',JSON.stringify({eventosCelebracion:[501],eventosActividad:[601],
    ensayosHabituales:{'501':{modo:'dia_anterior',dia:5,hora:'21:00',lugar:'Auditorio',enAgenda:true},'601':{modo:'mismo_dia',minutosAntes:90,enAgenda:false}}}));
  w.localStorage.setItem('gdv_crono_puestos',JSON.stringify([
    {id:'cp_voces',nombre:'Voces',respTipo:'area',respId:8,cantidad:'varias',obligatorio:true,orden:1,activo:true,plantillas:['celebracion','ensayo']},
    {id:'cp_multi',nombre:'Multimedia',respTipo:'area',respId:8,cantidad:'una',obligatorio:true,orden:2,activo:true,plantillas:['celebracion']}]));
  w.localStorage.setItem('gdv_crono_asig',JSON.stringify([
    {id:'a1',_ts:1,actId:'cel_2026-12-20_1000',puestoId:'cp_voces',personaId:1,nombre:'P1 Ap',origen:'equipo',vigente:true},
    {id:'a2',_ts:1,actId:'cel_2026-12-20_1000',puestoId:'cp_multi',personaId:2,nombre:'P2 Ap',origen:'equipo',vigente:true},
    {id:'nv',_ts:1,actId:'ens_cel_2026-12-20_1000',noVa:true,refAsigId:'a2',personaId:null,persona:'P2 Ap',motivo:'Viaja por trabajo',vigente:true}]));
  w.localStorage.setItem('gdv_crono_acept',JSON.stringify([{id:'ac1',_ts:1,actId:'cel_2026-12-20_1000',asigId:'a1',por:'persona'}]));
  return w;
}
const q=(w,s)=>w.document.querySelector(s), qa=(w,s)=>[...w.document.querySelectorAll(s)];
const txt=w=>w.document.getElementById('app-content').textContent;
const LPP={usuario:{id:2,name:'César',memberId:56},roles:['lp1'],rolesPerm:{lp1:{crono_asignar_adoracion:'ejecuta',crono_orden_editar:'ejecuta',crono_canciones:'ejecuta'}},moduloActivo:true};
let w=armar(LPP);
w.eval('openAdoracion()');
t('pestaña 3. Ensayos (sin "llega en la próxima etapa")',/3\. Ensayos/.test(txt(w))&&!/llega en la próxima etapa/.test(txt(w)));
w.eval("cronoIr('ensayos')");
t('3. Ensayos: título y botón Ensayo extra',/3\. Ensayos/.test(txt(w))&&/＋ Ensayo extra/.test(txt(w)));
const cards=qa(w,'#crono-content [style*="grid-template-columns"] > div');
t('3. Ensayos: próximos 4 tarjetas',cards.length===4,cards.length);
// zzzzzz2: las MISMAS actividades que Involucrados (incluye la de hoy: su ensayo del viernes ya está cerrado)
t('las mismas 4 actividades que Involucrados: hoy (ensayo cerrado) y las siguientes',/Viernes 11\/12\/26 · 21:00/.test(cards[0].textContent)&&/🔒 Cerrado/.test(cards[0].textContent),cards[0].textContent);
t('segunda tarjeta: Vie 18/12 · 21:00, prepara la celebración del domingo',/Viernes 18\/12\/26 · 21:00/.test(cards[1].textContent)&&/Prepara: ⛪ Domingo 20\/12\/26 · 10:00/.test(cards[1].textContent),cards[1].textContent);
t('tarjeta: convocados y no va',/1 convocado/.test(cards[1].textContent)&&/1 no va/.test(cards[1].textContent)&&/1 sin aceptar/.test(cards[1].textContent),cards[1].textContent);
w.eval("cronoSetVista('mes'); cronoMover(1)");
const cardsEne=qa(w,'#crono-content [style*="grid-template-columns"] > div');
t('Mes (enero): evento con ensayo el mismo día (Noche de Adoración 18:30) y "Solo en Adoración"',cardsEne.some(c=>/18:30/.test(c.textContent)&&/Noche de Adoración/.test(c.textContent)&&/Solo en Adoración/.test(c.textContent))&&cardsEne.some(c=>/En la Agenda/.test(c.textContent)));
// "Lo armo cada vez": la actividad aparece con "＋ Armar ensayo"
w.eval("var _c=cronoConfig(); _c.ensayosHabituales['501']={modo:'manual'}; localStorage.setItem('gdv_crono_config',JSON.stringify(_c)); cronoCargarLS(); cronoSetVista('prox4'); cronoIr('ensayos')");
const cardsMan=qa(w,'#crono-content [style*="grid-template-columns"] > div');
t('"Lo armo cada vez": las 4 actividades con "Todavía no tiene ensayo" y "＋ Armar ensayo"',cardsMan.length===4&&cardsMan.every(c=>/Todavía no tiene ensayo/.test(c.textContent)&&/＋ Armar ensayo/.test(c.textContent)),cardsMan.map(c=>c.textContent).join(' | ').slice(0,400));
w.eval("cronoEnsAbrirExtra('cel_2026-12-20_1000')");
t('"＋ Armar ensayo": abre con la actividad ya elegida',q(w,'#crono-ens-act').value==='cel_2026-12-20_1000'&&/Armar ensayo/.test(q(w,'#crono-ov').textContent));
w.eval("cronoCerrarModal()");
w.eval("var _c=cronoConfig(); _c.ensayosHabituales['501']={modo:'no'}; localStorage.setItem('gdv_crono_config',JSON.stringify(_c)); cronoCargarLS(); cronoIr('ensayos')");
t('"Sin ensayo": la actividad aparece como "Sin ensayo" (igual se puede armar uno)',qa(w,'#crono-content [style*="grid-template-columns"] > div').every(c=>/🎸 Sin ensayo/.test(c.textContent)));
w.eval("var _c=cronoConfig(); _c.ensayosHabituales['501']={modo:'dia_anterior',dia:5,hora:'21:00',lugar:'Auditorio',enAgenda:true}; localStorage.setItem('gdv_crono_config',JSON.stringify(_c)); cronoCargarLS(); cronoIr('ensayos')");
// Un ensayo
w.eval("cronoAbrirEnsayo('ens_cel_2026-12-20_1000')");
let tx=txt(w);
t('ensayo: datos (habitual, lugar, prepara, en la Agenda)',/Ensayo habitual/.test(tx)&&/Auditorio/.test(tx)&&/En la Agenda: Sí/.test(tx));
t('ensayo: botones WA, Historial, Mover, Nota, Cancelar',/WA/.test(tx)&&/📜 Historial/.test(tx)&&/✏️ Mover este ensayo/.test(tx)&&/📝 Nota/.test(tx)&&/❌ Cancelar este ensayo/.test(tx));
t('convocados en vivo: Voces P1 (aceptó el domingo, pendiente en el ensayo)',/Voces/.test(tx)&&/P1 Ap/.test(tx)&&/Pendiente/.test(tx));
t('Multimedia: opcional en el ensayo y "No va" con motivo, sigue en la actividad',/Multimedia \(opcional en el ensayo\)/.test(tx)&&/No va al ensayo: Viaja por trabajo/.test(tx)&&/sigue en la actividad/.test(tx));
t('acciones del líder: Me lo confirmó, No va, Vuelve',/Me lo confirmó/.test(tx)&&/No va/.test(tx)&&/Vuelve/.test(tx));
t('Solo para este ensayo + sumar',/Solo para este ensayo/.test(tx)&&/＋ Sumar a alguien solo al ensayo/.test(tx));
t('canciones: vacío con aviso',/Todavía no hay canciones en el orden de esa actividad/.test(tx));
w.eval("cronoEnsAbrirNoVa('ens_cel_2026-12-20_1000','a1')");
t('No va: ventana con motivo opcional',!!q(w,'#crono-nova-motivo')&&/Motivo \(opcional\)/.test(q(w,'#crono-ov').textContent));
w.eval('cronoCerrarModal()');
w.eval("cronoEnsAbrirSumar('ens_cel_2026-12-20_1000')");
t('Sumar: elige la tarea de Adoración',/¿En qué tarea\?/.test(q(w,'#crono-ov').textContent)&&/Voces/.test(q(w,'#crono-ov').textContent));
w.eval('cronoCerrarModal()');
w.eval("cronoEnsAbrirExtra()");
const ov=q(w,'#crono-ov');
t('Ensayo extra: fecha, hora, lugar, nombre, actividad obligatoria, Mostrar en la Agenda',!!q(w,'#crono-ens-fecha')&&!!q(w,'#crono-ens-hora')&&!!q(w,'#crono-ens-lugar')&&!!q(w,'#crono-ens-nombre')&&!!q(w,'#crono-ens-act')&&!!q(w,'#crono-ens-agenda')&&/obligatorio/.test(ov.textContent));
t('Ensayo extra: la lista de actividades no ofrece "suelto"',!/[Ss]uelto/.test(ov.textContent)&&qa(w,'#crono-ens-act option').length>1);
w.eval('cronoEnsGuardarExtraUI()');
t('Ensayo extra: sin actividad avisa',/Elegí la actividad/.test(q(w,'#crono-ens-err').textContent));
w.eval('cronoCerrarModal()');
// Equipo (solo lectura)
let we=armar({usuario:{id:6,name:'P1',memberId:1},moduloActivo:true});
we.eval('openAdoracion()'); we.eval("cronoAbrirEnsayo('ens_cel_2026-12-20_1000')");
tx=txt(we);
t('equipo: ve el ensayo sin Mover ni Cancelar',/Convocados/.test(tx)&&!/Mover este ensayo/.test(tx)&&!/Cancelar este ensayo/.test(tx)&&!/Sumar a alguien/.test(tx));
t('equipo: puede aceptar lo suyo y avisar que no puede ir',/✅ Acepto/.test(tx)&&/No puedo ir/.test(tx));
// Mis tareas
we.eval('renderHomeCronoMisTareas()');
const mt=we.document.getElementById('home-crono-wrap').textContent;
t('Mis tareas: el ensayo como tarjeta propia, con Acepto y No puedo ir',/🎸 Viernes 18\/12\/26 · 21:00/.test(mt)&&/No puedo ir/.test(mt)&&/prepara ⛪ Domingo 20\/12\/26/.test(mt),mt);
t('Mis tareas: la celebración sigue aparte (Aceptó)',/Domingo 20\/12\/26 · 10:00/.test(mt)&&/Aceptó/.test(mt));
let w2=armar({usuario:{id:7,name:'P2',memberId:2},moduloActivo:true});
w2.eval('renderHomeCronoMisTareas()');
t('Mis tareas: "Tu líder marcó que no vas" con el motivo',/Tu líder marcó que no vas a este ensayo: Viaja por trabajo/.test(w2.document.getElementById('home-crono-wrap').textContent));
// Alta de Eventos (zzzzzz1): una línea por evento; Elegidos / Disponibles; 🎸 Ensayo en una ventana chica
w.eval("cronoAltaAbrir()");
tx=txt(w);
t('Alta de Eventos: Elegidos (2) y Disponibles, una línea por evento',/Elegidos \(2\)/.test(tx)&&/Disponibles/.test(tx)&&qa(w,'.crono-alta-sel').length===2&&qa(w,'.crono-alta-otro').length===1,tx.slice(0,600));
t('línea del elegido: nombre · cuándo · botón del ensayo (Vie 21:00 / 1 h 30 min antes)',/Primera Celebración · Todos los domingos · 10:00 · Auditorio/.test(tx)&&/🎸 Vie 21:00/.test(tx)&&/🎸 1 h 30 min antes/.test(tx));
t('sin "Celebración / Otro evento", sin "Es…" ni textos de ayuda',!/Otro evento/.test(tx)&&!/Es…/.test(tx)&&!/se cruza con Asistencia/.test(tx));
t('disponible: el de serie futura con su recurrencia en palabras',/Reunión de Oración General · 1er jueves de cada mes · 19:00 · Templo/.test(tx));
t('vencido: no figura',!/Reunion de Oracion Mensual/.test(tx));
w.eval("cronoAltaBuscar('general')");
t('buscador: filtra la lista',qa(w,'.crono-alta-otro').filter(r=>r.style.display!=='none').length===1);
w.eval("cronoAltaBuscar('zzz')");
t('buscador: sin coincidencias oculta todo',qa(w,'.crono-alta-otro').filter(r=>r.style.display!=='none').length===0);
w.eval("cronoAltaBuscar('')");
w.eval("cronoAltaTildar('802',true)");
tx=txt(w);
t('al tildar: sube a Elegidos sin ensayo ("＋ Ensayo")',/Elegidos \(3\)/.test(tx)&&w.eval("cronoUI.alta.sel['802'].tipo")==='evento'&&/🎸 ＋ Ensayo/.test(tx));
w.eval("cronoAltaEnsModal('501')");
const ovT=()=>q(w,'#crono-ov').textContent;
t('ventana del ensayo: día, hora, lugar, Agenda y ejemplo con la próxima fecha',q(w,'#crono-ov .crono-alta-dia').value==='5'&&q(w,'#crono-ov .crono-alta-hora').value==='21:00'&&/Mostrar en la Agenda/.test(ovT())&&/Ej\.: Domingo 13\/12\/26 10:00 → ensayo Viernes 11\/12\/26 21:00/.test(ovT()),ovT());
t('opciones con nombres claros, incluida "Lo armo cada vez"',/Otro día, antes del evento \(elegís día y hora\)/.test(ovT())&&/El mismo día, antes del evento/.test(ovT())&&/Lo armo cada vez/.test(ovT())&&/Sin ensayo/.test(ovT())&&/Si cambia la época/.test(ovT()));
w.eval("cronoAltaEns('501','modo','manual')");
t('"Lo armo cada vez": explica y sin campos; el botón dice "Cada vez"',/＋ Armar ensayo/.test(ovT())&&!q(w,'#crono-ov .crono-alta-dia')&&w.eval("cronoAltaEnsCorto(cronoUI.alta.sel['501'].ens)")==='Cada vez'&&w.eval("cronoAltaValor().ens['501'].modo")==='manual');
w.eval("cronoAltaEns('501','modo','no')");
t('"Sin ensayo": sin campos',!q(w,'#crono-ov .crono-alta-dia')&&!/Mostrar en la Agenda/.test(ovT()));
w.eval("cronoAltaEns('501','modo','dia_anterior')");
w.eval("cronoCerrarModal(); cronoRenderAlta(); cronoAltaEnsModal('802'); cronoAltaEns('802','modo','mismo_dia'); cronoAltaEns('802','minutosAntes','60')");
t('evento mensual: ensayo el mismo día 1 h antes (ejemplo jue 07/01 18:00)',/Ej\.: Jueves 07\/01\/27 19:00 → ensayo Jueves 07\/01\/27 18:00/.test(ovT()),ovT());
w.eval("cronoCerrarModal(); cronoRenderAlta()");
t('el botón del elegido muestra el ensayo nuevo',/🎸 1 h antes/.test(txt(w)));
w.eval("cronoAltaEns('601','modo','no')");
const v=w.eval("cronoAltaValor()");
t('se arma lo que se guarda (lo ya cargado conserva su tipo)',v.cel.join()==='501'&&v.otros.map(String).sort().join()==='601,802'&&v.ens['501'].modo==='dia_anterior'&&v.ens['501'].hora==='21:00'&&v.ens['601'].modo==='no'&&v.ens['802'].minutosAntes===60&&!v.error,JSON.stringify(v));
w.eval("cronoAltaEns('501','hora','')");
t('un día anterior sin hora avisa',/Falta la hora del ensayo de "Primera Celebración"/.test(w.eval("cronoAltaValor().error")));
w.eval("cronoAltaEns('501','hora','21:00'); cronoUI.alta.sel['801']={tipo:'evento',ens:{modo:'no'}}; cronoRenderAlta()");
t('elegido con la serie terminada: no figura, pero se conserva al guardar',!/Reunion de Oracion Mensual/.test(txt(w))&&w.eval("cronoAltaValor().otros.map(String)").indexOf('801')>=0);
t('casillas de tamaño fijo (no se estiran)',qa(w,'#crono-content input[type="checkbox"]').every(c=>/width:20px|width:18px/.test(c.getAttribute('style')||'')));
// zzzzzz3: salir con cambios sin guardar avisa; si cancela, se queda en el Alta con su borrador
let pregunto=''; w.confirm=m=>{ pregunto=m; return false; };
w.eval("cronoCerrarModal(); cronoIr('involucrados')");
t('salir del Alta con cambios sin guardar: avisa y se queda',/cambios sin guardar/.test(pregunto)&&w.eval("cronoUI.pantalla")==='alta'&&w.eval("!!cronoUI.alta"));
w.confirm=m=>{ pregunto=m; return true; };
w.eval("cronoIr('involucrados')");
t('si confirma: sale y descarta el borrador',w.eval("cronoUI.pantalla")==='involucrados'&&w.eval("cronoUI.alta")===null);
pregunto=''; w.eval("cronoAltaAbrir(); cronoIr('involucrados')");
t('sin cambios: sale sin preguntar',pregunto===''&&w.eval("cronoUI.pantalla")==='involucrados');
// Agenda: detalle del día (solo para ver)
w.eval("agendaOpenDia('2026-12-18')");
const dia=w.document.getElementById('agenda-dia-lista').textContent;
t('Agenda, día 18/12: ensayo de Adoración solo para ver',/🎸 Ensayo de Adoración/.test(dia)&&/21:00/.test(dia)&&/Se edita en Adoración → 3\. Ensayos/.test(dia),dia);
w.eval("agendaOpenDia('2027-01-07')");
t('Agenda: el ensayo con "Mostrar en la Agenda: No" no aparece',!/Ensayo de Adoración/.test(w.document.getElementById('agenda-dia-lista').textContent));
w.eval('agendaRenderCalendario()');
const mes=w.document.getElementById('agenda-cal-wrap').innerHTML;
t('Agenda, Mes: el ensayo del viernes 18 con 🎸 (violeta)',/color:#7C3AED[^>]*>🎸 Ensayo/.test(mes)&&(mes.match(/🎸 Ensayo/g)||[]).length>=2,mes.length);
w.eval("agendaCalModoVista='semana'; agendaRenderCalendario()");
const sem=w.document.getElementById('agenda-cal-wrap').textContent;
t('Agenda, Semana: 🎸 21:00 — Ensayo — Primera Celebración',/🎸 21:00 — Ensayo — Primera Celebración/.test(sem),sem.slice(0,300));
// Flujo completo (caso DEV de Marito): elegir, poner el ensayo, Guardar → 3. Ensayos muestra las fechas de ensayo
(async()=>{
let wg=armar(LPP);
wg.eval("saveK=function(k,v){localStorage.setItem(k,JSON.stringify(v));}; window.fbCronoSync=function(){return Promise.resolve();};");
wg.localStorage.setItem('gdv_crono_config',JSON.stringify({eventosCelebracion:[501],eventosActividad:[]}));
wg.eval("cronoCargarLS(); openAdoracion(); cronoAltaAbrir(); cronoAltaTildar('802',true); cronoAltaEnsModal('501'); cronoAltaEns('501','modo','dia_anterior'); cronoAltaEns('501','hora','20:00'); cronoAltaEnsModal('802'); cronoAltaEns('802','modo','mismo_dia'); cronoAltaEns('802','minutosAntes','60'); cronoCerrarModal()");
await wg.eval("cronoGuardarAltaUI()");
wg.eval("cronoSetVista('mes'); cronoMover(1); cronoIr('ensayos')");
const tg=txt(wg);
t('guardado: Ensayos muestra Vie 20:00 para el domingo y el jueves 18:00 para la Reunión de Oración',/Viernes 01\/01\/27 · 20:00/.test(tg)&&/Jueves 07\/01\/27 · 18:00/.test(tg)&&!/Sin ensayo/.test(tg),tg.slice(0,500));
let wi=armar(Object.assign({},LPP,{moduloActivo:false}));
wi.eval("agendaOpenDia('2026-12-18')");
t('Agenda: con el módulo inactivo no muestra ensayos',!/Ensayo de Adoración/.test(wi.document.getElementById('agenda-dia-lista').textContent));
console.log((fail?'❌':'✅')+' smoke_ensayos_13: '+ok+' OK · '+fail+' fallas');
process.exit(fail?1:0);
})().catch(e=>{ console.log('❌ excepción: '+e.message); process.exit(1); });
