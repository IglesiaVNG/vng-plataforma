// zzzzzzz5 — Agenda, recuadro "Solo el encuentro" de las CELEBRACIONES (pedido de Marito 22/12/26), con jsdom y el
// formulario real (buildAgendaHTML + agendaAbrirForm). Orden: Día/Hora/Lugar · Bienvenida · Anuncios · Mensaje ·
// Título del mensaje · Momentos especiales · Propósito (viene Adoración) · Serie/Descripción · ❌ Cancelar; sin
// "Título de este encuentro" ni "Responsables". Los demás eventos quedan como antes.
// Usa el mismo armado que tests_zzzzzz4/smoke_agenda_31.js. Correr con: TZ=America/Argentina/Buenos_Aires node smoke_recuadro_celeb.js
const fs=require('fs'), path=require('path');
const {JSDOM}=require('../tests_zzz1/node_modules/jsdom');
const {extraer,html}=require('../tests_zzzzz5/extract_fn');
let ok=0, fail=0;
function t(n,c,x){ if(c) ok++; else { fail++; console.log('❌ '+n+(x!==undefined?' → '+String(x).slice(0,300):'')); } }
const base=fs.readFileSync(path.join(__dirname,'..','tests_zzzzzz4','smoke_agenda_31.js'),'utf8');
eval(base.slice(base.indexOf('const REGION='),base.indexOf('const g=(w,id)')));
const g=(w,id)=>w.document.getElementById(id);
const vis=(w,id)=>{ const e=g(w,id); return !!e&&e.style.display!=='none'; };
const ord=(w,id)=>g(w,id).style.order;
const pasTxt=w=>g(w,'agenda-f-pas-wrap').textContent;

// ── Super Admin, celebración del 27/12 (sin nada cargado para ese encuentro) ──
let w=armar({superAdmin:true,usuario:{id:1,name:'Marito',memberId:55}});
w.eval("agendaAbrirForm(501,null,'2026-12-27')");
t('celebración: recuadro y lo pastoral visibles',vis(w,'agenda-f-override-wrap')&&vis(w,'agenda-f-pas-wrap'));
t('orden: Día/Hora/Lugar → lo pastoral → Propósito → Serie → Cancelar',['agenda-f-ovb-fecha','agenda-f-pas-wrap','agenda-f-ovb-min','agenda-f-ovb-desc','agenda-f-override-cancel'].map(id=>ord(w,id)).join()==='1,2,3,4,5');
t('el recuadro ordena en columna (flex)',/display:\s*flex/.test(g(w,'agenda-f-ov-body').getAttribute('style'))&&/flex-direction:\s*column/.test(g(w,'agenda-f-ov-body').getAttribute('style')));
t('sin "Título de este encuentro" ni "Responsables de este encuentro"',!vis(w,'agenda-f-ovb-titulo')&&!vis(w,'agenda-f-ovb-resp'));
const tx=pasTxt(w), pos=['Bienvenida','Anuncios','Mensaje','Título del mensaje','Momentos especiales'].map(s=>tx.indexOf(s));
t('lo pastoral: Bienvenida → Anuncios → Mensaje → Título del mensaje → Momentos especiales',pos.every(p=>p>=0)&&pos.every((p,i)=>!i||p>pos[i-1]),pos.join());
t('Bienvenida: hasta 3, con buscador de Rebaños',/Bienvenida\s*\(hasta 3 personas\)/.test(tx)&&!!g(w,'ap-in-bie'));
t('Propósito: con su nombre y viene elegido Adoración',/Propósito de este encuentro/.test(g(w,'agenda-f-override-ministerio-lbl').textContent)&&g(w,'agenda-f-override-ministerio').value==='3');
t('el Cancelar está al final',/Cancelar este encuentro/.test(g(w,'agenda-f-override-cancel').textContent));
// Bienvenida: elegir personas (máximo 3)
['1','2','55','70'].forEach(id=>w.eval("agendaPasElegir('bie',"+id+")"));
t('Bienvenida: se eligen hasta 3',w.eval('agendaPasState.bienvenida.length')===3&&w.eval('agendaPasCambio()')===true&&!g(w,'ap-in-bie'));
t('Bienvenida: chips con 👋',(pasTxt(w).match(/👋/g)||[]).length===3);
w.eval("agendaPasQuitar('bie',0)");
t('Bienvenida: quitar una',w.eval('agendaPasState.bienvenida.length')===2&&!!g(w,'ap-in-bie'));

// ── El 20/12 tenía "Responsables" del encuentro y otro Propósito: se respeta ──
w.eval('agendaCloseForm()'); w.eval("agendaAbrirForm(501,null,'2026-12-20')");
t('Propósito ya cargado para el encuentro: se respeta (no se pisa con Adoración)',g(w,'agenda-f-override-ministerio').value==='3');
t('los Responsables del encuentro se proponen como Bienvenida, con aviso',w.eval('JSON.stringify(agendaPasState.bienvenida)')==='[{"tipo":"miembro","id":1}]'&&/al guardar quedan como Bienvenida/.test(pasTxt(w)));
t('los Responsables siguen guardados en el encuentro (no se borran)',w.eval('JSON.stringify(agendaOvResp)')==='[1]');

// ── Otro evento (no celebración): como antes ──
w.eval('agendaCloseForm()'); w.eval("agendaAbrirForm(502,null,'2026-12-17')");
t('no celebración: sin orden especial y con Título y Responsables',['agenda-f-ovb-fecha','agenda-f-ovb-min','agenda-f-ovb-desc','agenda-f-override-cancel'].every(id=>ord(w,id)==='')&&vis(w,'agenda-f-ovb-titulo')&&vis(w,'agenda-f-ovb-resp'));
t('no celebración: Propósito como antes (vacío = el de la serie)',g(w,'agenda-f-override-ministerio').value===''&&/Propósito \/ Comunidades de este encuentro/.test(g(w,'agenda-f-override-ministerio-lbl').textContent));
// Volver a una celebración después de otro evento
w.eval('agendaCloseForm()'); w.eval("agendaAbrirForm(501,null,'2026-12-27')");
t('volver a una celebración: vuelve el orden de celebración',ord(w,'agenda-f-pas-wrap')==='2'&&!vis(w,'agenda-f-ovb-titulo'));

// ── Quien edita eventos sin permiso pastoral: lo ve para leer, en el mismo orden ──
w=armar({perms:{agenda_crear:'ejecuta'},usuario:{id:8,name:'Otro',memberId:2}});
w.eval("agendaAbrirForm(501,null,'2026-12-27')");
const tl=pasTxt(w), pl=['Bienvenida:','Anuncios:','Mensaje:','Título del mensaje:'].map(s=>tl.indexOf(s));
t('solo lectura: Bienvenida, Anuncios, Mensaje y Título del mensaje, en ese orden',pl.every(p=>p>=0)&&pl.every((p,i)=>!i||p>pl[i-1]),tl);
t('solo lectura: avisa quién lo carga',/Bienvenida, Anuncios, Mensaje y Momentos especiales los cargan los Pastores/.test(tl));

// ── Tareas pastorales de la iglesia (catálogo): una nueva y una renombrada aparecen en el recuadro ──
w=armar({superAdmin:true,usuario:{id:1,name:'Marito',memberId:55}});
const cat=JSON.parse(w.localStorage.getItem('gdv_crono_puestos'));
cat.find(p=>p.id==='cp_anuncios').nombre='Avisos';
cat.push({id:'cp_orofr',nombre:'Oración por la ofrenda',grupo:'pastoral',icono:'🙏',respTipo:'proposito',respId:4,cantidad:'una',maxPersonas:1,orden:2.5,activo:true,plantillas:['celebracion']});
w.localStorage.setItem('gdv_crono_puestos',JSON.stringify(cat)); w.eval('cronoCargarLS()');
w.eval("agendaAbrirForm(501,null,'2026-12-27')");
const tn=pasTxt(w), pn=['Bienvenida','Avisos','Oración por la ofrenda','Mensaje','Título del mensaje'].map(x=>tn.indexOf(x));
t('catálogo: la tarea nueva aparece con su nombre, en el orden del catálogo',pn.every(p=>p>=0)&&pn.every((p,i)=>!i||p>pn[i-1]),pn.join());
t('catálogo: Anuncios renombrado se ve "Avisos"',/Avisos\s*\(1 persona\)/.test(tn)&&!/Anuncios/.test(tn));
w.eval("agendaPasElegir('o_cp_orofr',56)");
t('catálogo: se elige en la tarea nueva (1 persona) con su ícono',w.eval("JSON.stringify(agendaPasState.otras.o_cp_orofr)")==='[{"tipo":"miembro","id":56}]'&&/🙏/.test(pasTxt(w))&&!g(w,'ap-in-o_cp_orofr')&&w.eval('agendaPasCambio()')===true);
console.log((fail?'❌':'✅')+' smoke_recuadro_celeb: '+ok+' OK · '+fail+' fallas');
process.exit(fail?1:0);
