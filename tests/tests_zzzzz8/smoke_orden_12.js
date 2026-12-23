// Smoke de las pantallas de la 1.2 con jsdom: pestañas, 2. Orden de Celebraciones (lista y una celebración),
// formularios de momento / canción / indicación, Vista músicos, 🎵 Canciones (Cancionero) y Mis tareas con "Ver orden".
// Correr con: TZ=America/Argentina/Buenos_Aires node smoke_orden_12.js   (VNG_INDEX opcional)
const {JSDOM}=require('../tests_zzz1/node_modules/jsdom');
const {extraer,html}=require('../tests_zzzzz5/extract_fn');
let ok=0, fail=0;
function t(n,c,x){ if(c) ok++; else { fail++; console.log('❌ '+n+(x!==undefined?' → '+String(x).slice(0,300):'')); } }
const REGION=html.slice(html.indexOf('var CRONO_K={'),html.indexOf('function canCelebCargar(){'));
function armar(op){
  const dom=new JSDOM('<div id="screen-home"></div><div id="home-crono-wrap"></div><div id="screen-app"></div><div id="app-topbar-title"></div><div id="app-topbar-user"></div><div id="app-content"></div>',{runScripts:'outside-only',url:'https://vng.test/'});
  const w=dom.window; w._op=op;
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
    var S={members:[1,2,56].map(function(id){ return {id:id,nombre:'P'+id,apellido:'Ap',estado:'Activo',condicion:'Miembro'}; }),
      eventos:[{id:501,titulo:'Primera Celebración',hora:'10:00',fecha:'2026-11-01',recurrencia:{tipo:'semanal'},tipoActividad:'habitual',excepciones:[],overrides:{},estado:'Activo',mensajeAsignados:[{tipo:'externo',nombre:'Pr. Juan'}]}],
      ministerios:[{id:3,nombre:'Adoración',liderIds:[56]}],
      areasServicio:[{id:8,nombre:'Voces',propositoId:3,equipo:[{personaId:1},{personaId:2}]}]};`);
  w.localStorage.setItem('gdv_crono_config',JSON.stringify({eventosCelebracion:[501]}));
  w.localStorage.setItem('gdv_crono_puestos',JSON.stringify([{id:'cp_voces',nombre:'Voces',respTipo:'area',respId:8,cantidad:'varias',obligatorio:true,orden:1,activo:true,plantillas:['celebracion']}]));
  return w;
}
const q=(w,s)=>w.document.querySelector(s), qa=(w,s)=>[...w.document.querySelectorAll(s)];
const txt=w=>w.document.getElementById('app-content').textContent;
const LPP={usuario:{id:2,name:'César',memberId:56},roles:['lp1'],rolesPerm:{lp1:{crono_asignar_adoracion:'ejecuta',crono_orden_editar:'ejecuta',crono_canciones:'ejecuta'}}};
let w=armar(LPP);
const act=w.eval('cronoProximasActividades(4)[0].actId');
w.eval('openAdoracion()');
t('pestañas en Involucrados',/1\. Involucrados Actividades/.test(txt(w))&&/2\. Orden de Celebraciones/.test(txt(w))&&/🎵 Canciones/.test(txt(w))&&/3\. Ensayos/.test(txt(w))); // zzzzz9: "3. Ensayos" ya es una pestaña
w.eval("cronoIr('orden')");
t('Orden: una tarjeta por celebración (próximos 4)',qa(w,'#crono-content [style*="grid-template-columns"] > div').length===4);
t('Orden: "Todavía sin orden" y botón Armar orden',/Todavía sin orden/.test(txt(w))&&/✏️ Armar orden/.test(txt(w)));
w.eval("cronoAbrirOrden('"+act+"')");
t('Orden de una celebración vacía: usar un modelo (zzzzzzz4: Modelos de Orden) y ＋ Momento',/📋 Usar (orden habitual|este modelo)/.test(txt(w))&&/＋ Momento/.test(txt(w))&&/Bienvenida → (🎵 )?Canciones → Anuncios y Ofrendas → (🎵 )?Canciones → (🎤 )?Mensaje → (🎵 )?Canción final/.test(txt(w)));
// Cargar un orden en el dispositivo (sin nube: la lógica de guardado se prueba en test_orden_12)
w.localStorage.setItem('gdv_repertorio',JSON.stringify([{id:'cs1',titulo:'Grande es el Señor',youtube:'https://youtu.be/x1',tonoHabitual:{nota:'D',modo:'mayor'},activa:true},{id:'cs2',titulo:'Sin enlace',activa:true}]));
w.localStorage.setItem('gdv_crono_momentos',JSON.stringify([
  {id:'m1',actId:act,nombre:'Bienvenida',orden:1,hora:'10:00'},{id:'m2',actId:act,nombre:'Canciones',esMusica:true,orden:2},{id:'m3',actId:act,nombre:'Mensaje',esMensaje:true,orden:3,hora:'11:05'}]));
w.localStorage.setItem('gdv_crono_items',JSON.stringify([{id:'i1',actId:act,momentoId:'m2',cancionId:'cs1',orden:1,tono:{nota:'D',modo:'mayor'},vozPersonaId:1,vozNombre:'P1 Ap'},{id:'i2',actId:act,momentoId:'m2',cancionId:'cs2',orden:2}]));
w.localStorage.setItem('gdv_crono_indic',JSON.stringify([{id:'x1',actId:act,momentoId:'m3',puestoId:'cp_voces',texto:'Salir antes',orden:1}]));
w.localStorage.setItem('gdv_crono_asig',JSON.stringify([{id:'a1',actId:act,puestoId:'cp_voces',personaId:1,nombre:'P1 Ap',vigente:true}]));
w.eval('cronoRefrescar()');
let tx=txt(w);
t('momentos con hora estimada y 🎵 en los de canciones',/10:00\s*Bienvenida/.test(tx)&&/🎵 Canciones/.test(tx)&&/11:05\s*Mensaje/.test(tx),tx.slice(0,400));
t('canción con tono, quién canta y enlace',/Grande es el Señor/.test(tx)&&/Re \(D\)/.test(tx)&&/🎤 P1 Ap/.test(tx)&&qa(w,'a[href="https://youtu.be/x1"]').length===1);
t('avisos: canción sin tono y sin enlace',/⚠️ sin tono/.test(tx)&&/⚠️ sin enlace/.test(tx));
t('Mensaje: quién lo da según la Agenda',/💬 Pr\. Juan/.test(tx));
t('indicación por tarea',/📌 Voces: Salir antes/.test(tx));
t('botones de edición (▲▼ ✏️ 🗑, ＋ Canción, ＋ Indicación, ＋ Momento)',/＋ Canción/.test(tx)&&/＋ Indicación/.test(tx)&&/＋ Momento/.test(tx)&&qa(w,'button').some(b=>b.textContent==='▼'));
t('Vista músicos y WA',/👁 Vista músicos/.test(tx)&&qa(w,'button').some(b=>b.textContent==='WA'));
w.eval("cronoFormItem('"+act+"','m2',null)");
let ov=q(w,'#crono-ov');
t('formulario de canción: Cancionero, nueva, tono (mayor y menor) y quién canta',ov&&q(w,'#crono-i-cancion')&&/Es una canción nueva/.test(ov.textContent)&&qa(w,'#crono-i-tono option').length===25&&/P1 Ap/.test(q(w,'#crono-i-voz').textContent));
w.eval("document.getElementById('crono-i-cancion').value='cs1'; cronoItemTonoPorDefecto()");
t('al elegir la canción propone su tono por defecto',q(w,'#crono-i-tono').value==='D|mayor');
w.eval('cronoCerrarModal()');
w.eval("cronoFormItem('"+act+"','m2',null)"); w.eval("cronoGuardarItemUI('"+act+"','m2',null)");
t('sin canción elegida: avisa y no guarda',q(w,'#crono-i-err').style.display==='block');
w.eval("document.getElementById('crono-i-cancion').value='cs1'; cronoItemModoNueva(true)");
t('canción nueva: se oculta y se vacía "Canción del Cancionero"',q(w,'#crono-i-cancion-wrap').style.display==='none'&&q(w,'#crono-i-cancion').value==='');
t('canción nueva: el campo dice "Artista o banda original"',q(w,'#crono-i-na').placeholder.indexOf('Artista o banda original')===0);
w.eval("document.getElementById('crono-i-nueva').open=true; cronoGuardarItemUI('"+act+"','m2',null)");
t('canción nueva sin título: pide el título',/Escribí el título de la canción nueva/.test(q(w,'#crono-i-err').textContent));
w.eval("cronoItemModoNueva(false)");
t('al cerrar "canción nueva" vuelve a mostrarse el Cancionero',q(w,'#crono-i-cancion-wrap').style.display==='');
t('"Voz principal ese domingo" e "Indicación" (en lugar de Nota)',/🎤 Voz principal ese domingo/.test(q(w,'#crono-ov').textContent)&&/Indicación/.test(q(w,'#crono-ov').textContent)&&!/>Nota</.test(q(w,'#crono-ov').innerHTML.replace(/crono-m-nota/g,'')));
w.eval('cronoCerrarModal()');
w.eval("cronoFormMomento('"+act+"',null)");
t('formulario de momento con hora estimada',q(w,'#crono-m-hora')&&q(w,'#crono-m-hora').type==='time'&&q(w,'#crono-m-musica'));
w.eval('cronoCerrarModal()');
w.eval("cronoFormIndic('"+act+"','m3')");
t('formulario de indicación con tareas',/Voces/.test(q(w,'#crono-x-tarea').textContent));
w.eval('cronoCerrarModal()');
w.eval("cronoVistaMusicos('"+act+"')");
ov=q(w,'#crono-ov');
t('Vista músicos',ov&&/Grande es el Señor/.test(ov.textContent)&&/Re \(D\)/.test(ov.textContent)&&/💬 Pr\. Juan/.test(ov.textContent)&&/📌 Voces: Salir antes/.test(ov.textContent));
w.eval('cronoCerrarModal()');
// Canciones
w.eval("cronoIr('canciones')"); tx=txt(w);
t('Cancionero: tabla con tono por defecto, enlace y última vez',/Grande es el Señor/.test(tx)&&/Re \(D\)/.test(tx)&&/▶ abrir/.test(tx)&&/Última vez/.test(tx));
t('Cancionero: ＋ Nueva canción para quien tiene permiso',/＋ Nueva canción/.test(tx));
w.eval("cronoUI.buscarCancion='grande'; cronoRenderCanciones()");
t('Cancionero: búsqueda',/Grande es el Señor/.test(txt(w))&&!/Sin enlace/.test(txt(w)));
w.eval("cronoFormCancion(null)");
t('formulario de canción del Cancionero',q(w,'#crono-c-titulo')&&q(w,'#crono-c-yt')&&q(w,'#crono-c-tono'));
w.eval('cronoCerrarModal()');
// Integrante: solo lectura
const r=armar({usuario:{id:7,name:'P1 Ap',memberId:1},moduloActivo:true});
['gdv_repertorio','gdv_crono_momentos','gdv_crono_items','gdv_crono_indic','gdv_crono_asig'].forEach(k=>r.localStorage.setItem(k,w.localStorage.getItem(k)));
r.eval('openAdoracion()'); r.eval("cronoAbrirOrden('"+act+"')"); tx=txt(r);
t('integrante: ve el orden sin botones de edición',/Grande es el Señor/.test(tx)&&!/＋ Canción/.test(tx)&&!/＋ Momento/.test(tx));
r.eval("cronoIr('canciones')");
t('integrante: Cancionero sin ＋ Nueva canción',!/＋ Nueva canción/.test(txt(r))&&/Grande es el Señor/.test(txt(r)));
r.eval('renderHomeCronoMisTareas()');
t('Mis tareas: botón 🎵 Ver orden',/🎵 Ver orden/.test(q(r,'#home-crono-wrap').textContent));
console.log((fail?'❌':'✅')+' smoke_orden_12: '+ok+' OK · '+fail+' fallas');
process.exit(fail?1:0);
