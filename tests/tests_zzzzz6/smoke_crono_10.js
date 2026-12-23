// Smoke de la pantalla de Adoración de la 1.0, con jsdom. Desde zzzzz7 la configuración de la 1.0 se repartió en
// "📅 Alta de Eventos" (qué eventos tienen involucrados) y "⚙️ Tareas" (catálogo): los mismos controles, en esas pantallas.
// Correr con: TZ=America/Argentina/Buenos_Aires node smoke_crono_10.js   (VNG_INDEX opcional)
const {JSDOM}=require('../tests_zzz1/node_modules/jsdom');
const {extraer,html}=require('../tests_zzzzz5/extract_fn');
let ok=0, fail=0;
function t(n,c,x){ if(c) ok++; else { fail++; console.log('❌ '+n+(x!==undefined?' → '+String(x).slice(0,300):'')); } }
const dom=new JSDOM('<div id="screen-home"></div><div id="screen-app"></div><div id="app-topbar-title"></div><div id="app-topbar-user"></div><div id="app-content"></div>',{runScripts:'outside-only',url:'https://vng.test/'});
const w=dom.window;
const REGION=html.slice(html.indexOf('var CRONO_K={'),html.indexOf('function canCelebCargar(){'));
w.eval(html.match(/const DIAS_SEMANA=\[[^\n]*\];/)[0].replace('const ','var ')+'\n'+
  extraer(['parseLocalDate','dateToStr','fmtAA','celebFechaTxt','agendaGetOcurrencias','agendaFechaEnPausa','agendaNesimoDiaSemanaDelMes','normName','fullName'])+'\n'+
  REGION+'\nfunction getModulesConfig(){return [];} function rolCuenta(){return null;} function userRoles(){return [];} function funcLiderPropositoId(){return null;} var PERMISOS={};'+
  '\nvar superAdmin=true; function isSuperAdmin(){return superAdmin;} function canEjecutar(){return false;} function canScreen(){return false;}'+
  '\nvar currentUser={id:1,name:"Marito"};'+
  '\nvar S={eventos:[{id:501,titulo:"Primera Celebración",hora:"10:00",fecha:"2026-11-01",recurrencia:{tipo:"semanal"},tipoActividad:"habitual",excepciones:[],overrides:{},estado:"Activo"},'+
  '{id:503,titulo:"Reunión <b>líderes</b>",hora:"",fecha:"2026-11-03",recurrencia:{tipo:"semanal"},tipoActividad:"habitual",excepciones:[],overrides:{},estado:"Activo"}],'+
  'ministerios:[{id:3,nombre:"Adoración"}],areasServicio:[{id:8,nombre:"Voces"}]};');
w.localStorage.setItem('gdv_crono_config',JSON.stringify({eventosCelebracion:[501,777]}));
w.localStorage.setItem('gdv_crono_puestos',JSON.stringify([
  {id:'cp_voces',nombre:'Voces',respTipo:'area',respId:8,cantidad:'varias',obligatorio:true,orden:2,activo:true,plantillas:['celebracion','ensayo']},
  {id:'cp_dirige',nombre:'Dirige',respTipo:'proposito',respId:3,cantidad:'una',obligatorio:true,orden:1,activo:true,plantillas:['celebracion','ensayo']},
  {id:'cp_x',nombre:'Otro',respTipo:'area',respId:999,cantidad:'una',obligatorio:false,orden:3,activo:false,plantillas:[]}]));
w.eval('openAdoracion()');
t('pantalla principal: Involucrados Actividades con botones Alta de Eventos y Tareas',/1\. Involucrados Actividades/.test(w.document.getElementById('app-content').textContent)&&/Alta de Eventos/.test(w.document.getElementById('app-content').textContent)&&/⚙️ Tareas/.test(w.document.getElementById('app-content').textContent));
w.eval("cronoIr('alta')");
let txt=w.document.getElementById('app-content').textContent, inner=w.document.getElementById('app-content').innerHTML;
t('abre con el título',w.document.getElementById('app-topbar-title').textContent==='🎵 Adoración');
t('Alta de Eventos abre',/📅 Alta de Eventos/.test(txt));
// zzzzzz: Alta de Eventos rediseñada (Elegidos arriba en tarjetas; Otros eventos abajo, en lista)
// zzzzzz1: una línea por evento; "Elegidos" y "Disponibles"; lo que ya no está en la Agenda no figura
t('lista los eventos: elegidos y disponibles, una línea cada uno',/Elegidos \(1\)/.test(txt)&&w.document.querySelectorAll('.crono-alta-sel').length===1&&w.document.querySelectorAll('.crono-alta-otro').length===1);
t('marca el evento configurado',txt.indexOf('Primera Celebración')<txt.indexOf('Disponibles'));
t('avisa evento sin hora (no se puede elegir)',/sin hora en la Agenda/.test(txt)&&w.document.querySelector('.crono-alta-otro input').disabled);
t('evento marcado que ya no está en la Agenda: no figura',!/777/.test(txt));
t('escapa el HTML de los títulos',inner.includes('&lt;b&gt;líderes&lt;/b&gt;'));
w.eval("cronoIr('involucrados')");
t('muestra 4 próximas celebraciones',w.document.querySelectorAll('#crono-content [style*="grid-template-columns"] > div').length===4,w.document.getElementById('app-content').textContent.slice(0,300));
w.eval("cronoIr('tareas')"); txt=w.document.getElementById('app-content').textContent;
t('catálogo ordenado por orden',txt.indexOf('Dirige')<txt.indexOf('Voces'));
t('responsables legibles',/Propósito Adoración/.test(txt)&&/Área Voces/.test(txt)&&/Área no encontrada/.test(txt));
t('pantalla ⚙️ Tareas con la columna "Tarea"',/⚙️ (Tareas|Configuración del Orden)/.test(txt)&&[...w.document.querySelectorAll('th')].some(th=>th.textContent==='Tarea')&&![...w.document.querySelectorAll('th')].some(th=>th.textContent==='Puesto'));
w.eval("cronoIr('alta')"); txt=w.document.getElementById('app-content').textContent;
t('botón Guardar para Super Admin',/💾 Guardar/.test(txt));
w.eval('superAdmin=false');
let alerta=null; w.alert=m=>{alerta=m;};
w.eval('openAdoracion()');
t('sin permisos no entra',alerta&&/No tenés acceso/.test(alerta));
console.log((fail?'❌':'✅')+' smoke_crono_10: '+ok+' OK · '+fail+' fallas');
process.exit(fail?1:0);
