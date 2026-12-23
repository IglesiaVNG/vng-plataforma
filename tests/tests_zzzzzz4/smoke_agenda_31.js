// Smoke de zzzzzz4 con jsdom: la Agenda abre en el Calendario; el formulario real (buildAgendaHTML + agendaAbrirForm)
// de un encuentro de una celebración muestra en el recuadro Propósito, Responsables, Título, Serie y lo pastoral; la
// serie no muestra lo de cada domingo; un Pastor sin permiso de editar eventos solo puede tocar lo pastoral;
// tarjetas de celebración sin Propósito ni Mensaje. Código real de la región del Cronograma y de la Agenda.
// Correr con: TZ=America/Argentina/Buenos_Aires node smoke_agenda_31.js   (VNG_INDEX opcional)
const {JSDOM}=require('../tests_zzz1/node_modules/jsdom');
const {extraer,html}=require('../tests_zzzzz5/extract_fn');
let ok=0, fail=0;
function t(n,c,x){ if(c) ok++; else { fail++; console.log('❌ '+n+(x!==undefined?' → '+String(x).slice(0,300):'')); } }
const REGION=html.slice(html.indexOf('var CRONO_K={'),html.indexOf('function canCelebCargar(){'));
const AGENDA_FN=['buildAgendaHTML','agendaHoraSelectHtml','agendaAbrirForm','agendaCloseForm','agendaSetTipoActividad','agendaSetHoraCombinada','agendaGetHoraCombinada',
  'agendaTogglePeriodo','agendaRenderResponsableChip','agendaRenderMensajeChip','agendaRenderPersonaChip','agendaToggleRecordatorio','agendaToggleRecurrencia',
  'agendaEstaPausado','agendaFormHabilitar','agendaPasCerrar','agendaPasAbrir','agendaPasCambio','agendaPasNombre','agendaPasChip','agendaPasBuscador','agendaPasLista',
  'agendaPasBuscar','agendaPasElegirEl','agendaPasElegir','agendaPasQuitar','agendaPasExterno','agendaPasAgregarExterno','agendaPasEspAgregar','agendaPasEspQuitar',
  'agendaPasEspTitulo','agendaPasEspAntes','agendaPasTitulo','agendaPasPastores','agendaPasRender','agendaOvRespRender','agendaPasGuardarSolo','agendaAvisoConsulta','agendaGuardarEvento','agendaGetOcurrencias','agendaFechaEnPausa',
  'agendaNesimoDiaSemanaDelMes','agendaOverrideTieneCambios','agendaPausaAbierta','parseLocalDate','dateToStr','fmtAA','fmt','celebFechaTxt','normName','fullName','listName'];
function opcional(n){ try{ return extraer([n]); }catch(e){ return ''; } }
// parche 3: bloque MARCA (si existe en esta versión)
const MARCA_SRC=html.indexOf('var MARCA=(function(){')>=0?html.slice(html.indexOf('var MARCA=(function(){'),html.indexOf('// Imagen de la marca'))+'\n':'';
// zzzzzzz5: orden del recuadro en las celebraciones (si existe en esta versión)
const OV_VARS=(html.match(/var AGENDA_OV_BLOQUES=[^\n]*\n/)||[''])[0]+(html.match(/var AGENDA_OV_ORDEN_CELEB=[^\n]*\n/)||[''])[0];
function armar(op){
  const dom=new JSDOM('<div id="app-content"></div>',{runScripts:'outside-only',url:'https://vng.test/'});
  const w=dom.window; w._op=op;
  const vars=html.match(/var agendaPasSoloPastoral=false;[\s\S]*?var agendaOvResp=\[\];[^\n]*\n/)[0];
  const globals=['agendaEditingId','agendaEditingFechaOcurrencia','agendaSelectedResponsablesIds','agendaSelectedMensaje','agendaSelectedPersonas','agendaSelectedTipoActividad']
    .map(v=>'var '+v+'=null;').join('\n');
  w.eval(MARCA_SRC+html.match(/const DIAS_SEMANA=\[[^\n]*\];/)[0].replace('const ','var ')+'\n'+globals+'\n'+vars+'\nvar AP_LBL='+JSON.stringify(html.match(/var AP_LBL='([^']*)';/)[1])+';\n'+
    extraer(AGENDA_FN)+'\n'+['agendaLeerMovimiento','agendaMinisterioLabel','agendaOvLayout','agendaPasSimplesDesc','agendaPasCampoDesc','agendaPasCampoMax'].map(opcional).join('\n')+'\n'+OV_VARS+REGION+
    `\nvar COMENT_MIN=12, PERMISOS={};
    function svcEsc(t){ return String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').split(String.fromCharCode(34)).join('&quot;'); }
    function isSuperAdmin(){ return !!_op.superAdmin; }
    function canEjecutar(k){ if(_op.superAdmin) return true; return (_op.perms||{})[k]==='ejecuta'; }
    function canScreen(k){ return canEjecutar(k); }
    function canCrearEventos(){ return isSuperAdmin()||canEjecutar('agenda_crear'); }
    function rolCuenta(){ return null; } function userRoles(){ return []; } function funcLiderPropositoId(){ return 'lp1'; }
    function getLinkedMember(){ return S.members.find(function(x){ return String(x.id)===String(currentUser.memberId); })||null; }
    function getModulesConfig(){ return [{key:'adoracion',activo:true}]; }
    function saPedirMotivo(){ return Promise.resolve(null); } function showToast(){} function today(){ return '2026-12-15'; }
    function agendaRefrescarTodo(){} function agendaRenderBanner(){}
    var currentUser=_op.usuario;
    var S={members:[1,2,55,70,71].map(function(id){ return {id:id,nombre:'P'+id,apellido:'Ap',estado:'Activo',condicion:'Miembro',roles:(id===70||id===71)?['pastor']:[]}; }),
      eventos:[{id:501,titulo:'Primera Celebración',descripcion:'Serie Navidad',ministerioId:4,hora:'10:00',fecha:'2026-11-01',lugar:'Auditorio',recurrencia:{tipo:'semanal'},tipoActividad:'habitual',
          responsablesIds:[70],personasAsignadas:[2],mensajeAsignados:[{tipo:'miembro',id:71}],excepciones:[],overrides:{'2026-12-20':{responsablesIds:[1],ministerioId:3}},estado:'Activo'},
        {id:502,titulo:'Reunión de Oración',hora:'20:00',fecha:'2026-11-05',recurrencia:{tipo:'semanal'},tipoActividad:'habitual',excepciones:[],overrides:{},estado:'Activo'}],
      ministerios:[{id:3,nombre:'Adoración',liderIds:[]},{id:4,nombre:'Pastoral',liderIds:[70]}], areasServicio:[]};`);
  w.localStorage.setItem('gdv_crono_config',JSON.stringify({eventosCelebracion:[501],eventosActividad:[]}));
  w.localStorage.setItem('gdv_crono_puestos',JSON.stringify([
    {id:'cp_mensaje',nombre:'Mensaje',respTipo:'proposito',respId:4,orden:1,activo:true,plantillas:['celebracion']},
    {id:'cp_anuncios',nombre:'Anuncios',respTipo:'proposito',respId:4,orden:2,activo:true,plantillas:['celebracion']},
    {id:'cp_especiales',nombre:'Especiales',respTipo:'proposito',respId:4,orden:3,activo:true,plantillas:['celebracion']}]));
  w.eval('cronoCargarLS()');
  w.eval("cronoHoyBA=function(){ return '2026-12-15'; }"); // 22/12/26: reloj fijo (las fechas del test son de dic/26; con el reloj real, el 20/12 ya pasó)
  w.document.getElementById('app-content').innerHTML=w.eval('buildAgendaHTML()');
  return w;
}
const g=(w,id)=>w.document.getElementById(id);
const vis=(w,id)=>{ const e=g(w,id); return !!e&&e.style.display!=='none'; };

// ── Estructura ──
const iCal=html.indexOf('id="agenda-tab-btn-cal"'), iAct=html.indexOf('id="agenda-tab-btn-activos"');
t('Calendario es la primera pestaña y viene marcada',iCal>0&&iCal<iAct&&/class="nav-btn active" id="agenda-tab-btn-cal"/.test(html));
t('la Agenda abre en el Calendario',/function openAgenda\(\)\{[\s\S]{0,500}agendaTab\('calendario', document\.getElementById\('agenda-tab-btn-cal'\)\)/.test(html));
const orden=['agenda-f-override-fecha','agenda-f-override-ministerio','agenda-f-ovresp-wrap','agenda-f-override-titulo','agenda-f-override-desc','agenda-f-pas-wrap','agenda-f-override-cancel'].map(id=>html.indexOf('id="'+id+'"'));
t('recuadro: Día/Hora/Lugar, Propósito, Responsables, Título, Serie, lo pastoral, Cancelar',orden.every((x,i)=>x>0&&(i===0||x>orden[i-1])),orden);
t('Título y Serie de este encuentro dicen (opcional)',/Título de este encuentro <span style="font-weight:400">\(opcional\)<\/span>/.test(html)&&/Serie \/ Descripción de este encuentro <span style="font-weight:400">\(opcional\)<\/span>/.test(html));
t('serie: Propósito / Comunidades (opcional)',/Propósito \/ Comunidades <span style="font-weight:400;color:#9CA3AF">\(opcional\)<\/span>/.test(html));
t('tarjetas de celebración: sin Propósito ni Mensaje (2 listados)',(html.match(/if\(_cel\)\{ minLabel=''; mensajeLabels=\[\]; \}/g)||[]).length===2&&/\(\(!_cel&&\(o\.personasAsignadas\|\|\[\]\)\.length\)/.test(html));
t('✏️ para Pastores sin permiso de editar eventos, solo en celebraciones (2 listados)',(html.match(/\(\(!canCrearEventos\(\)&&_cel&&o\.tipoActividad==='habitual'&&agendaPuedePastoral\(\)\)\?/g)||[]).length===2);
t('guardar: lo pastoral se controla antes de tocar el evento y se guarda después',html.indexOf('pasCer=await cronoChequearCierre(pasA.act);')<html.indexOf('var data={titulo,')&&html.indexOf('await agendaPasGuardar(pasA.act, pasA, pasCer);')>html.indexOf("if(typeof window.fbUpload==='function') await window.fbUpload(true);\n  }catch(e){\n    if(esNuevoEvento)"));
t('guardar: si lo pastoral falla, el evento vuelve atrás con _ts nuevo',/Lo pastoral no se pudo guardar: se vuelve atrás lo del evento[\s\S]{0,400}if\(ev\) ev\._ts=Date\.now\(\);/.test(html));
t('guardar: Propósito y Responsables de este encuentro en overrides',/if\(ovMin\) ovNuevo\.ministerioId=ovMin;/.test(html)&&/ovNuevo\.responsablesIds=agendaOvResp\.slice\(\)/.test(html));

// ── Super Admin abre el 20/12 de la celebración ──
let w=armar({superAdmin:true,usuario:{id:1,name:'Marito',memberId:55}});
w.eval("agendaAbrirForm(501,null,'2026-12-20')");
t('formulario abierto',g(w,'agenda-form-overlay').style.display==='flex');
t('recuadro visible con lo pastoral',vis(w,'agenda-f-override-wrap')&&vis(w,'agenda-f-pas-wrap'));
t('serie: sin Serie/Descripción, Propósito, Mensaje ni Personas asignadas',!vis(w,'agenda-f-desc-wrap')&&!vis(w,'agenda-f-ministerio-wrap')&&!vis(w,'agenda-f-msg-col')&&!vis(w,'agenda-f-personas-col'));
t('serie: quedan Título y Responsables, y el aviso de celebración',vis(w,'agenda-f-celeb-nota')&&g(w,'agenda-f-titulo').value==='Primera Celebración'&&g(w,'agenda-f-resp-chip').textContent.indexOf('Ap P70')>=0);
t('lo oculto conserva su valor (no se pierde al guardar)',g(w,'agenda-f-desc').value==='Serie Navidad'&&g(w,'agenda-f-ministerio').value==='4');
t('sin la nota "el Mensaje de más abajo"',!vis(w,'agenda-f-override-msgnota'));
t('Propósito de este encuentro precargado (Adoración)',g(w,'agenda-f-override-ministerio').value==='3'&&/Vacío = el de la serie/.test(g(w,'agenda-f-override-ministerio').innerHTML));
t('Responsables de este encuentro precargados',g(w,'agenda-f-ovresp-wrap').textContent.indexOf('Ap P1')>=0);
let pas=()=>g(w,'agenda-f-pas-wrap').textContent;
t('lo pastoral: Título del mensaje, Mensaje, Anuncios, Momentos especiales',/Título del mensaje/.test(pas())&&/Mensaje/.test(pas())&&/Anuncios/.test(pas())&&/Momento especial/.test(pas()));
t('sin el encabezado "Celebración — lo pastoral"',!/lo pastoral/.test(pas()));
t('Mensaje cargado antes en la Agenda se muestra (una sola fuente) y avisa',/Ap P71/.test(pas())&&/Cargado antes desde la Agenda/.test(pas()));
t('Anuncios sugiere Pastores',/Sugeridos/.test(pas())&&/Ap P70/.test(pas()));
if(/function agendaOvLayout/.test(html)){
  // zzzzzzz5: los "Responsables" del encuentro (id 1) se proponen como Bienvenida → cuenta como cambio a guardar
  t('sin cambios todavía (salvo la Bienvenida propuesta desde Responsables)',w.eval('agendaPasCambio()')===true&&w.eval('JSON.stringify(agendaPasState.bienvenida)')==='[{"tipo":"miembro","id":1}]'&&w.eval('agendaPasState.bieDeResp')===true);
  w.eval('agendaPasState.bienvenida=[]; agendaPasState.bieDeResp=false');
} else t('sin cambios todavía',w.eval('agendaPasCambio()')===false);
// Cargar
g(w,'ap-titulo').value='Una fe que se ve'; w.eval("agendaPasTitulo('Una fe que se ve')");
t('título: marca cambio',w.eval('agendaPasCambio()')===true);
w.eval("agendaPasBuscar('msj','p70')");
t('buscador de Rebaños',g(w,'ap-res-msj').style.display==='block'&&/Ap P70/.test(g(w,'ap-res-msj').textContent));
w.eval("agendaPasElegirEl('msj',document.querySelector('#ap-res-msj [data-id]'))");
t('Mensaje: 2 personas, sin buscador (máximo 2)',w.eval('agendaPasState.mensaje.length')===2&&!g(w,'ap-in-msj'));
w.eval("agendaPasQuitar('msj',0)");
w.eval('agendaPasExterno(true)'); g(w,'ap-ext').value='Pr. Invitado'; w.eval('agendaPasAgregarExterno()');
t('Mensaje: invitado externo sin prompt()',w.eval("agendaPasState.mensaje.map(function(p){return p.tipo+':'+(p.nombre||p.id);}).join()")==='miembro:70,externo:Pr. Invitado'&&/Pr\. Invitado \(externo\)/.test(pas()));
w.eval("agendaPasElegir('anu',71)"); w.eval("agendaPasElegir('anu',70)");
t('Anuncios: 1 sola persona (la última elegida)',w.eval("agendaPasState.anuncios.map(function(p){return p.id;}).join()")==='70');
w.eval('agendaPasEspAgregar()');
t('＋ Momento especial agrega una fila con título',!!g(w,'ap-esp-t0'));
t('zzzzzz6: el especial trae "Va antes de" (por defecto el Mensaje) y "Al final"',g(w,'ap-esp-a0')&&g(w,'ap-esp-a0').value==='mensaje#1'&&[...g(w,'ap-esp-a0').options].some(o=>o.value===''&&/Al final/.test(o.textContent)));
w.eval("agendaPasEspAntes(0,'canciones#2')");
t('zzzzzz6: cambiar "Va antes de" queda en el estado',w.eval('agendaPasState.especiales[0].antesDe')==='canciones#2');
w.eval("agendaPasEspTitulo(0,'Bautismos')"); w.eval("agendaPasElegir('esp0',1)"); w.eval("agendaPasElegir('esp0',2)");
t('especial con 2 asignados',w.eval('agendaPasState.especiales[0].personas.length')===2&&/Ap P2/.test(pas()));
w.eval("agendaPasQuitar('esp0',0)");
t('quitar un asignado del especial',w.eval('agendaPasState.especiales[0].personas.length')===1);
w.eval("agendaPasElegir('ovresp',2)");
t('Responsables de este encuentro: agrega',w.eval('agendaOvResp.join()')==='1,2');
w.eval("agendaPasQuitar('ovresp',0)");
t('Responsables de este encuentro: quita',w.eval('agendaOvResp.join()')==='2');
t('títulos escapados',(w.eval("agendaPasState.especiales[0].titulo='<b>x</b>'; agendaPasRender(); document.getElementById('ap-esp-t0').value"))==='<b>x</b>'&&!g(w,'agenda-f-pas-wrap').querySelector('b b'));

// ── Otro evento (no celebración): como antes ──
w.eval('agendaCloseForm()'); w.eval("agendaAbrirForm(502,null,'2026-12-17')");
t('evento que no es celebración: sin lo pastoral y la serie completa',!vis(w,'agenda-f-pas-wrap')&&vis(w,'agenda-f-desc-wrap')&&vis(w,'agenda-f-ministerio-wrap')&&vis(w,'agenda-f-msg-col')&&vis(w,'agenda-f-personas-col')&&vis(w,'agenda-f-override-msgnota'));
t('pero sí Propósito y Responsables de este encuentro',vis(w,'agenda-f-override-wrap')&&!!g(w,'agenda-f-override-ministerio')&&!!g(w,'ap-in-ovresp'));
w.eval('agendaCloseForm()'); w.eval("agendaAbrirForm(501)");
t('la serie sin fecha: sin recuadro, todo como antes',!vis(w,'agenda-f-override-wrap')&&!vis(w,'agenda-f-pas-wrap')&&vis(w,'agenda-f-desc-wrap'));

// ── Pastor sin permiso de editar eventos ──
w=armar({perms:{crono_asignar_pastoral:'ejecuta'},usuario:{id:7,name:'Charly',memberId:70}});
w.eval("agendaAbrirForm(501,null,'2026-12-20')");
t('Pastor: abre el encuentro de la celebración',g(w,'agenda-form-overlay').style.display==='flex'&&w.eval('agendaPasSoloPastoral')===true);
t('Pastor: lo pastoral editable',!g(w,'ap-titulo').disabled&&!!g(w,'ap-in-anu'));
t('Pastor: el resto bloqueado',g(w,'agenda-f-titulo').disabled&&g(w,'agenda-f-override-titulo').disabled&&g(w,'agenda-f-override-ministerio').disabled&&g(w,'agenda-f-lugar').disabled);
t('Pastor: sin Cancelar este encuentro ni buscador de Responsables',g(w,'agenda-f-override-cancel').innerHTML===''&&!g(w,'ap-in-ovresp'));
let alertas=[]; w.alert=m=>alertas.push(m);
w.eval('agendaCloseForm()'); w.eval("agendaAbrirForm(502,null,'2026-12-17')");
t('Pastor: otro evento no se abre',alertas.length===1&&g(w,'agenda-form-overlay').style.display!=='flex');
w.eval("agendaAbrirForm(501)");
t('Pastor: la serie sin fecha no se abre',alertas.length===2);
w.eval("agendaAbrirForm(501,null,'2026-12-20')"); w.eval('agendaFormHabilitar(true)');
t('al volver a habilitar, se destraba lo que se bloqueó',!g(w,'agenda-f-titulo').disabled);

// ── Quien edita eventos pero no tiene el permiso pastoral: lo ve para leer ──
w=armar({perms:{agenda_crear:'ejecuta'},usuario:{id:8,name:'Otro',memberId:2}});
w.eval("agendaAbrirForm(501,null,'2026-12-20')");
t('sin permiso pastoral: lo pastoral solo para leer',vis(w,'agenda-f-pas-wrap')&&!g(w,'ap-titulo')&&/los cargan los Pastores/.test(g(w,'agenda-f-pas-wrap').textContent)&&/Ap P71/.test(g(w,'agenda-f-pas-wrap').textContent));
t('sin permiso pastoral: el resto editable',!g(w,'agenda-f-titulo').disabled&&!g(w,'agenda-f-override-ministerio').disabled);

// ── Encuentro cancelado ──
w=armar({superAdmin:true,usuario:{id:1,name:'Marito',memberId:55}});
w.eval("S.eventos[0].overrides['2026-12-27']={cancelado:{motivo:'Retiro de la iglesia',por:'X',ts:1}}");
w.eval("agendaAbrirForm(501,null,'2026-12-27')");
t('encuentro cancelado: lo pastoral no se cambia',/Encuentro cancelado/.test(g(w,'agenda-f-pas-wrap').textContent)&&!g(w,'ap-titulo'));

// ── zzzzzz5: encuentro finalizado = solo consulta (salvo Super Admin) ──
{
  const wp=armar({perms:{agenda_crear:'ejecuta',crono_asignar_pastoral:'ejecuta'},usuario:{id:8,name:'Pastor',memberId:70}});
  wp.eval("cronoHoyBA=function(){ return '2026-12-21'; }");
  wp.eval("agendaAbrirForm(501,null,'2026-12-20')");
  const gp=id=>wp.document.getElementById(id);
  t('finalizado: se abre para consultar',gp('agenda-form-overlay').style.display==='flex'&&wp.eval('agendaSoloConsulta')===true);
  t('finalizado: aviso "Evento Finalizado. Comunicarse con el Administrador"',/Evento Finalizado\. Comunicarse con el Administrador/.test((gp('agenda-f-aviso-consulta')||{}).textContent||''));
  t('finalizado: todo bloqueado, también lo pastoral',gp('agenda-f-titulo').disabled&&gp('agenda-f-override-titulo').disabled&&!gp('ap-titulo')&&/solo consulta/.test(gp('agenda-f-pas-wrap').textContent));
  t('finalizado: sin botón Guardar',[...wp.document.querySelectorAll('[onclick*="agendaGuardarEvento"]')].every(b=>b.style.display==='none'));
  let al=[]; wp.alert=m=>al.push(m);
  wp.eval('agendaGuardarEvento()');
  t('finalizado: guardar no hace nada y avisa',al[0]==='Evento Finalizado. Comunicarse con el Administrador');
  wp.eval('agendaCloseForm()'); wp.eval("agendaAbrirForm(501,null,'2026-12-27')");
  t('el próximo encuentro vuelve a ser editable (sin aviso, con Guardar)',!wp.eval('agendaSoloConsulta')&&!gp('agenda-f-aviso-consulta')&&!gp('agenda-f-titulo').disabled&&!!gp('ap-titulo')
    &&[...wp.document.querySelectorAll('[onclick*="agendaGuardarEvento"]')].every(b=>b.style.display!=='none'));
  const ws=armar({superAdmin:true,usuario:{id:1,name:'Marito',memberId:55}});
  ws.eval("cronoHoyBA=function(){ return '2026-12-21'; }"); ws.eval("agendaAbrirForm(501,null,'2026-12-20')");
  t('Super Admin: el finalizado se edita',!ws.eval('agendaSoloConsulta')&&!ws.document.getElementById('agenda-f-titulo').disabled&&!!ws.document.getElementById('ap-titulo'));
}

// ── Textos sobre la foto: el recuadro y lo pastoral van en tarjetas (fondo amarillo / blanco) ──
t('lo pastoral va dentro de una tarjeta blanca',/background:#fff;border:1\.5px solid #C4B5FD/.test(html));

console.log((fail?'❌':'✅')+' smoke_agenda_31: '+ok+' OK · '+fail+' fallas');
process.exit(fail?1:0);
