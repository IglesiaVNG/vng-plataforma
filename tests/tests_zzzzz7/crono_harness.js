// Armado común de los tests de zzzzz7: código REAL del Cronograma (toda la región del script principal, desde
// CRONO_K hasta Asistencia Celebraciones) + módulo de Firebase (fbCronoSync, fbUpload, fbDownload) contra una nube
// simulada que reintenta como Firestore. Reloj controlable (para el cierre de las 00:00 de Buenos Aires).
const vm=require('vm');
const {extraer,html}=require('../tests_zzzzz5/extract_fn');
const iMod=html.indexOf('// ── Keys grouped by document'), jMod=html.indexOf("console.log('Firebase: initialized OK');");
const MODULO=html.slice(iMod,jMod);
const REGION=html.slice(html.indexOf('var CRONO_K={'),html.indexOf('function canCelebCargar(){'));
const MAIN=html.match(/var META_KEYS=\[[\s\S]*?\];/)[0]+'\n'+html.match(/var META_OPTS=\{[^\n]*\};/)[0]+'\n'+
  html.slice(html.indexOf('var META_APLANAR='),html.indexOf('function metaPrep(k,str){'))+'\n'+
  html.match(/const DIAS_SEMANA=\[[^\n]*\];/)[0].replace('const ','var ')+'\n'+
  extraer(['metaPrep','metaKey','metaParse','metaPartes','metaJSON','metaSellarStr','metaSellar','metaFusionar','saveK','ss',
    'vngClavesNube','vngLimpiarLocalPorRestauracion','parseLocalDate','dateToStr','fmtAA','celebFechaTxt','normName','fullName',
    'agendaGetOcurrencias','agendaFechaEnPausa','agendaNesimoDiaSemanaDelMes','agendaOverrideTieneCambios'])+'\n'+REGION+
  '\nwindow.metaFusionar=metaFusionar; window.metaSellar=metaSellar; window.vngLimpiarLocalPorRestauracion=vngLimpiarLocalPorRestauracion;'+
  '\nwindow.vngRestauracionDetectada='+html.match(/window\.vngRestauracionDetectada=(function\(epoca\)\{[\s\S]*?\n\};)/)[1];

let nube={}; const ver={}; const estado={fallarNube:0};
const clon=o=>JSON.parse(JSON.stringify(o));
function fakeFirestore(){
  const doc=(db,col,name)=>({col,name,key:col+'/'+name});
  const getDoc=async ref=>({exists:()=>ref.key in nube, data:()=>clon(nube[ref.key]||{})});
  const setDoc=async (ref,data,opts)=>{ ver[ref.key]=(ver[ref.key]||0)+1; if(opts&&opts.merge) nube[ref.key]=Object.assign(nube[ref.key]||{},clon(data)); else nube[ref.key]=clon(data); };
  const runTransaction=async (db,fn)=>{
    for(let intento=0;intento<5;intento++){
      const leidas={}, pend=[];
      await fn({get:async ref=>{ leidas[ref.key]=ver[ref.key]||0; return getDoc(ref); },set:(ref,data,opts)=>pend.push([ref,data,opts])});
      await new Promise(r=>setTimeout(r,0));
      if(estado.fallarNube>0){ estado.fallarNube--; throw new Error('Sin conexión (simulada)'); }
      if(Object.keys(leidas).some(k=>(ver[k]||0)!==leidas[k])) continue;
      pend.forEach(([ref,data,opts])=>{ ver[ref.key]=(ver[ref.key]||0)+1; if(opts&&opts.merge) nube[ref.key]=Object.assign(nube[ref.key]||{},clon(data)); else nube[ref.key]=clon(data); });
      return;
    }
    throw new Error('Demasiados reintentos');
  };
  return {doc,getDoc,setDoc,runTransaction,onSnapshot:()=>()=>{}};
}
// Reloj: reloj.fijo = epoch ms (null = real)
const reloj={fijo:null};
class FD extends Date{
  constructor(...a){ if(!a.length&&reloj.fijo!==null) super(reloj.fijo); else super(...a); }
  // el reloj fijo avanza 1 ms por consulta (como el real: cada guardado tiene un _ts distinto)
  static now(){ return reloj.fijo!==null?(reloj.fijo+=1):Date.now(); }
}
// Datos de la iglesia de prueba: Propósito Adoración (3) con Áreas Voces (8) y Músicos (9); Pastoral (4) con Área Conexión (12)
function datosBase(){
  return {
    homeConfig:{},
    eventos:[
      {id:501,titulo:'Primera Celebración',hora:'10:00',fecha:'2026-11-01',recurrencia:{tipo:'semanal'},tipoActividad:'habitual',excepciones:[],overrides:{},estado:'Activo'},
      {id:601,titulo:'Cena de fin de año',hora:'20:30',fecha:'2026-12-30',tipoActividad:'especial',excepciones:[],overrides:{},estado:'Activo'},
      {id:701,titulo:'Grupo 6',hora:'20:00',fecha:'2026-11-02',recurrencia:{tipo:'semanal'},tipoActividad:'habitual',origenTipo:'gdv',excepciones:[],overrides:{},estado:'Activo'}
    ],
    ministerios:[{id:3,nombre:'Adoración',liderIds:[55,56]},{id:4,nombre:'Pastoral',liderIds:[70]}],
    areasServicio:[
      {id:8,nombre:'Voces',propositoId:3,equipo:[{personaId:1,rol:'Integrante'},{personaId:2,rol:'Integrante'}]},
      {id:9,nombre:'Músicos',propositoId:3,equipo:[{personaId:3,rol:'Integrante'}]},
      {id:12,nombre:'Conexion',propositoId:4,equipo:[{personaId:55,rol:'Coordinador/a'}]}
    ],
    members:[1,2,3,4,10,11,55,56,70].map(id=>({id,nombre:'P'+id,apellido:'Ap',estado:'Activo',condicion:'Miembro'})).concat([{id:20,nombre:'Baja',apellido:'X',estado:'Baja',condicion:'Historico'}])
  };
}
const PUESTOS=[
  {id:'cp_dirige',nombre:'Dirige',respTipo:'proposito',respId:3,cantidad:'una',obligatorio:true,orden:1,activo:true,plantillas:['celebracion','ensayo']},
  {id:'cp_voces',nombre:'Voces',respTipo:'area',respId:8,cantidad:'varias',obligatorio:true,orden:2,activo:true,plantillas:['celebracion','ensayo']},
  {id:'cp_guitarra',nombre:'Guitarra',respTipo:'area',respId:9,cantidad:'una',obligatorio:false,orden:3,activo:true,plantillas:['celebracion','ensayo']},
  {id:'cp_anfitriones',nombre:'Anfitriones',respTipo:'area',respId:12,cantidad:'varias',obligatorio:true,orden:10,activo:true,plantillas:['celebracion']}
];
// opciones: {superAdmin, perms:{screen:'ejecuta'}, rolesPerm:{rolId:{screen:'ejecuta'}}, roles:[...], lpId}
function dispositivo(nombre, usuario, op){
  op=op||{};
  const m={};
  const ls={getItem:k=>(k in m?m[k]:null),setItem:(k,v)=>{m[k]=String(v);},removeItem:k=>{delete m[k];},get length(){return Object.keys(m).length;},key:i=>Object.keys(m)[i]};
  const ctx={localStorage:ls,console:{log(){},warn(){},error(){}},alert:msg=>{ctx._alertas.push(msg);},confirm:()=>ctx._confirmar,location:{reload:()=>{}},
    _alertas:[],_confirmar:true,JSON,Date:FD,Math,Number,String,Object,Array,Set,Promise,parseInt,Error,setTimeout,isNaN,Intl,
    document:{getElementById:()=>null,querySelectorAll:()=>[],querySelector:()=>null,body:{appendChild(){}}},
    S:datosBase(), loadPermisos:()=>{}, COMENT_MIN:12,
    currentUser:usuario||{id:1,name:'Usuario '+nombre,memberId:100}};
  ctx.window=ctx;
  Object.assign(ctx,fakeFirestore(),{db:{},VNG_COL:'vng',APP_VERSION:'test'});
  vm.createContext(ctx);
  vm.runInContext(MAIN,ctx);
  vm.runInContext(MODULO.replace(/^const KEY_GROUPS/m,'var KEY_GROUPS'),ctx);
  // Permisos simulados (la matriz se prueba en otros tests; acá importa cómo los usa el Cronograma)
  ctx._op=op;
  vm.runInContext(`
    var PERMISOS=_op.rolesPerm||{};
    function isSuperAdmin(){ return !!_op.superAdmin; }
    function canEjecutar(k){ if(_op.superAdmin) return true; if((_op.perms||{})[k]==='ejecuta') return true; return (_op.roles||[]).some(function(r){ return PERMISOS[r]&&PERMISOS[r][k]==='ejecuta'; }); }
    function canScreen(k){ return canEjecutar(k); }
    function rolCuenta(){ return (_op.roles||[])[0]||null; }
    function userRoles(){ return _op.roles||[]; }
    function funcLiderPropositoId(){ return _op.lpId||'lp1'; }
    function getLinkedMember(){ return S.members.find(function(x){ return String(x.id)===String(currentUser.memberId); })||null; }
    function getModulesConfig(){ return [{key:'adoracion',activo:!!_op.moduloActivo}]; }
    function saPedirMotivo(){ return Promise.resolve(_op.motivo===undefined?null:_op.motivo); }
    function showToast(){}
  `,ctx);
  ctx.localStorage.setItem('gdv_crono_puestos',JSON.stringify(PUESTOS.map(p=>Object.assign({_ts:1},p))));
  ctx.localStorage.setItem('gdv_crono_config',JSON.stringify({eventosCelebracion:[501],eventosActividad:[601]}));
  ctx.nombre=nombre; ctx._m=m;
  vm.runInContext('cronoCargarLS()',ctx);
  return ctx;
}
const J=s=>JSON.parse(s||'null');
const nubeLista=k=>J((nube['vng/'+(k==='gdv_crono_log'?'cronograma_log':'cronograma')]||{})[k])||[];
const lsLista=(d,k)=>J(d.localStorage.getItem(k))||[];
async function err(p){ try{ await p; return null; }catch(e){ return e; } }
// Epoch de una fecha/hora de Buenos Aires (UTC-3, sin horario de verano)
const ba=(f,h)=>Date.parse(f+'T'+(h||'12:00')+':00-03:00');
module.exports={html,dispositivo,nube:()=>nube,estado,reloj,nubeLista,lsLista,err,J,ba,vm,MODULO,REGION,extraer};
