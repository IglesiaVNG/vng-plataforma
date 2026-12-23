// zzzzzzz4 — Modelos de Orden: pantallas con jsdom (código REAL de la región del Cronograma).
// Actividad sin Orden: lista de modelos + vista previa + "Usar este modelo" / "＋ Momento (armar a mano)";
// ⚙️ Modelos de Orden: editor (lista, nombre, predeterminado, momentos con marcas, Guardar) y aviso al salir sin guardar.
// Correr con: TZ=America/Argentina/Buenos_Aires node smoke_modelos_orden.js   (VNG_INDEX opcional)
const {JSDOM}=require('../tests_zzz1/node_modules/jsdom');
const {extraer,html}=require('../tests_zzzzz5/extract_fn');
let ok=0, fail=0;
function t(n,c,x){ if(c) ok++; else { fail++; console.log('❌ '+n+(x!==undefined?' → '+String(x).slice(0,300):'')); } }
const REGION=html.slice(html.indexOf('var CRONO_K={'),html.indexOf('function canCelebCargar(){'));
function armar(op, modelos){
  const dom=new JSDOM('<div id="screen-home"></div><div id="home-crono-wrap"></div><div id="screen-app"></div><div id="app-topbar-title"></div><div id="app-topbar-user"></div><div id="app-content"></div>',{runScripts:'outside-only',url:'https://vng.test/'});
  const w=dom.window; w._op=op; w._confirm=true; w._alertas=[];
  w.confirm=()=>w._confirm; w.alert=m=>w._alertas.push(m);
  w.eval(html.match(/const DIAS_SEMANA=\[[^\n]*\];/)[0].replace('const ','var ')+'\n'+
    extraer(['parseLocalDate','dateToStr','fmtAA','celebFechaTxt','agendaGetOcurrencias','agendaFechaEnPausa','agendaNesimoDiaSemanaDelMes','agendaOverrideTieneCambios','normName','fullName'])+'\n'+REGION+
    `\nvar COMENT_MIN=12, PERMISOS=_op.rolesPerm||{};
    function isSuperAdmin(){ return !!_op.superAdmin; }
    function canEjecutar(k){ if(_op.superAdmin) return true; return (_op.roles||[]).some(function(r){ return PERMISOS[r]&&PERMISOS[r][k]==='ejecuta'; }); }
    function canScreen(k){ return canEjecutar(k); }
    function rolCuenta(){ return (_op.roles||[])[0]||null; } function userRoles(){ return _op.roles||[]; } function funcLiderPropositoId(){ return 'lp1'; }
    function getLinkedMember(){ return S.members.find(function(x){ return String(x.id)===String(currentUser.memberId); })||null; }
    function getModulesConfig(){ return [{key:'adoracion',activo:true}]; }
    function saPedirMotivo(){ return Promise.resolve(null); } function showToast(){}
    var currentUser=_op.usuario;
    var S={members:[1,2,56].map(function(id){ return {id:id,nombre:'P'+id,apellido:'Ap',estado:'Activo',condicion:'Miembro'}; }),
      eventos:[{id:501,titulo:'Primera Celebración',hora:'10:00',fecha:'2026-11-01',recurrencia:{tipo:'semanal'},tipoActividad:'habitual',excepciones:[],overrides:{},estado:'Activo'}],
      ministerios:[{id:3,nombre:'Adoración',liderIds:[56]}],
      areasServicio:[{id:8,nombre:'Voces',propositoId:3,equipo:[{personaId:1},{personaId:2}]}]};`);
  w.eval("cronoHoyBA=function(){ return '2026-12-15'; }");
  const cfg={eventosCelebracion:[501]}; if(modelos) cfg.ordenHabitual=modelos;
  w.localStorage.setItem('gdv_crono_config',JSON.stringify(cfg));
  w.localStorage.setItem('gdv_crono_puestos',JSON.stringify([{id:'cp_voces',nombre:'Voces',respTipo:'area',respId:8,cantidad:'varias',obligatorio:true,orden:1,activo:true,plantillas:['celebracion']}]));
  return w;
}
const q=(w,s)=>w.document.querySelector(s), qa=(w,s)=>[...w.document.querySelectorAll(s)];
const txt=w=>w.document.getElementById('app-content').textContent;
const btn=(w,re)=>qa(w,'#crono-content button').find(b=>re.test(b.textContent));
const LPP={usuario:{id:2,name:'César',memberId:56},roles:['lp1'],rolesPerm:{lp1:{crono_asignar_adoracion:'ejecuta',crono_orden_editar:'ejecuta',crono_canciones:'ejecuta'}}};
const SOLO={usuario:{id:7,name:'Equipo',memberId:1},roles:['base'],rolesPerm:{base:{crono_home_orden:'ejecuta'}}};
const MODS=[{id:'mod_base',nombre:'Celebración',predeterminado:true,momentos:[{nombre:'Bienvenida'},{nombre:'Canciones',esMusica:true},{nombre:'Mensaje',esMensaje:true}]},
  {id:'mod_or',nombre:'Reunión de Oración',predeterminado:false,momentos:[{nombre:'Bienvenida'},{nombre:'Oración por motivos'},{nombre:'Palabra',esMensaje:true}]}];

// ── Sin modelos guardados: el de siempre ──
let w=armar(LPP);
const act=w.eval('cronoProximasActividades(4)[0].actId');
w.eval('openAdoracion()'); w.eval("cronoIr('orden')");
t('2. Orden: botón ⚙️ (Modelos | Configuración) del Orden para quien edita el Orden',!!btn(w,/⚙️ (Modelos de Orden|Configuración del Orden)/));
w.eval("cronoAbrirOrden('"+act+"')");
let tx=txt(w);
t('actividad sin Orden: elegir un modelo o armar a mano',/Elegí un modelo o armalo a mano/.test(tx)&&/📋 Usar este modelo/.test(tx)&&/＋ Momento \(armar a mano\)/.test(tx));
t('lista de modelos: el de siempre, ★ predeterminado',qa(w,'#crono-modelo-sel option').length===1&&/Celebración ★ predeterminado/.test(q(w,'#crono-modelo-sel').textContent));
t('vista previa con los momentos de siempre',/Bienvenida → 🎵 Canciones → Anuncios y Ofrendas → 🎵 Canciones → 🎤 Mensaje → 🎵 Canción final/.test(tx),tx);
t('la lista tiene su etiqueta (accesible)',!!q(w,'label[for="crono-modelo-sel"]'));
t('el botón ⚙️ (Modelos | Configuración) del Orden también está en la actividad',!!btn(w,/⚙️ (Modelos de Orden|Configuración del Orden)/));

// ── Con modelos guardados ──
w=armar(LPP, MODS);
w.eval('openAdoracion()'); w.eval("cronoAbrirOrden('"+act+"')");
t('la lista muestra los modelos guardados, con el predeterminado elegido',qa(w,'#crono-modelo-sel option').map(o=>o.textContent).join('|')==='Celebración ★ predeterminado|Reunión de Oración'&&q(w,'#crono-modelo-sel').value==='mod_base');
w.eval("cronoModeloElegir('"+act+"','mod_or')");
tx=txt(w);
t('al elegir otro modelo cambia la vista previa',/Vista previa del modelo “Reunión de Oración”/.test(tx)&&/Oración por motivos/.test(tx)&&q(w,'#crono-modelo-sel').value==='mod_or');

// ── Sin permiso de editar el Orden: solo ve, sin lista ni botones ──
const ws=armar(SOLO, MODS);
ws.eval('openAdoracion()'); ws.eval("cronoIr('orden')");
t('sin crono_orden_editar: no ve ⚙️ Modelos de Orden',!btn(ws,/Modelos de Orden/));
ws.eval("cronoAbrirOrden('"+act+"')");
t('sin crono_orden_editar: sin lista ni "Usar este modelo"',!q(ws,'#crono-modelo-sel')&&!/Usar este modelo/.test(txt(ws))&&/Modelo “Celebración”/.test(txt(ws)));

// ── Editor ──
w.eval('cronoAbrirModelos()');
tx=txt(w);
t('editor: título, quién puede y la lista de modelos',/⚙️ (Modelos de Orden|Configuración del Orden)/.test(tx)&&/Modelos de Orden/.test(tx)&&/Pueden editarlos: Pastor\/a, Líder de Adoración y Super Admin/.test(tx)&&/Modelos de la iglesia/.test(tx)&&/★ Predeterminado/.test(tx));
t('editor: nombre, casilla predeterminado y momentos',q(w,'#crono-mod-nombre').value==='Celebración'&&q(w,'#crono-mod-pred').checked&&qa(w,'[id^="crono-mom-nom-"]').length===3);
t('editor: marcas 🎵 Mensaje 📢 por momento',qa(w,'#crono-content button[aria-pressed]').length===9&&qa(w,'button[aria-pressed="true"]').length===2);
t('editor: Guardar, Cancelar, Duplicar, Eliminar, ＋ Nuevo modelo, ＋ Agregar momento',['💾 Guardar','Cancelar','⧉ Duplicar','🗑 Eliminar modelo','＋ Nuevo modelo','＋ Agregar momento'].every(s=>qa(w,'#crono-content button').some(b=>b.textContent===s)));
t('editor: los títulos sobre la foto van en blanco con sombra',/color:#fff/.test(w.eval('CRONO_TIT'))&&/text-shadow/.test(w.eval('CRONO_TIT')));
t('editor: inputs con nombre accesible',qa(w,'[id^="crono-mom-nom-"]').every(i=>i.getAttribute('aria-label'))&&!!q(w,'label[for="crono-mod-nombre"]'));
w.eval("cronoModElegir('mod_or')");
t('editor: elegir otro modelo',q(w,'#crono-mod-nombre').value==='Reunión de Oración'&&!q(w,'#crono-mod-pred').checked);
w.eval('cronoMomAgregar()');
t('agregar momento: aparece la fila y "Cambios sin guardar"',qa(w,'[id^="crono-mom-nom-"]').length===4&&/Cambios sin guardar/.test(txt(w)));
w.eval("cronoMomTipo(3,'anuncios')");
t('marcar 📢 Anuncios',qa(w,'button[aria-pressed="true"]').some(b=>/📢 Anuncios/.test(b.textContent)));
// Salir sin guardar: pregunta
w._confirm=false; w.eval("cronoIr('involucrados')");
t('salir con cambios sin guardar: pregunta y se queda si dice que no',w.eval('cronoUI.pantalla')==='modelos');
w._confirm=true; w.eval('cronoModVolver()');
t('salir confirmando: vuelve al Orden y descarta el borrador',w.eval('cronoUI.pantalla')==='orden_act'&&w.eval('cronoUI.modelos')===null);
t('el borrador descartado no cambió los modelos',JSON.parse(w.localStorage.getItem('gdv_crono_config')).ordenHabitual[1].momentos.length===3);
// El editor no se abre por URL/estado sin permiso
ws.eval("cronoUI.modelos={lista:[],sel:null,dirty:false}; cronoUI.pantalla='modelos'; cronoRender()");
t('sin permiso: la pantalla del editor no se muestra',ws.eval('cronoUI.pantalla')==='orden'&&!/Modelos de la iglesia/.test(txt(ws)));

console.log((fail?'❌':'✅')+' smoke_modelos_orden: '+ok+' OK · '+fail+' fallas');
process.exit(fail?1:0);
