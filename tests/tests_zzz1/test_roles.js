const {extraer,main,fb}=require('./extract.js');
let ok=0,fail=0; function t(n,c){ if(c){ok++;} else {fail++; console.log('❌',n);} }
// ── entorno ──
const LS={}; global.localStorage={getItem:k=>k in LS?LS[k]:null,setItem:(k,v)=>{LS[k]=String(v);},removeItem:k=>delete LS[k]};
global.window=global; global.alert=()=>{}; global.showToast=()=>{}; let confirmar=true; global.confirm=()=>confirmar;
const code=[
 extraer(fb,'mergeByTs'), extraer(fb,'mergeTombstones'), extraer(fb,'addTombstone'),
 "const SK={roles:'gdv_roles5',members:'gdv_m5'};",
 "function metaSellar(){} // zzzzz5: saveK sella META_KEYS (gdv_permisos); aquí fbSavePermisos está simulado",
 extraer(main,'saveK'), extraer(main,'normName'),
 "var FUNC_AUTO_IDS=['facilitador','lider','colaborador1783645248659','coord_area','conexion_coord','conexion_colab'];",
 "var FUNC_AUTO_TIPO_LP='lider_proposito';",
 extraer(main,'funcLiderPropositoId'), extraer(main,'funcAutoIds'), extraer(main,'esFuncionAutomatica'), extraer(main,'avisoFuncionAutomatica'),
 extraer(main,'funcionBaseId'), extraer(main,'funcionBaseSiVacio'),
 extraer(main,'funcionesAutoDefs'), extraer(main,'funcionesAutoAsegurarDefs'),
 extraer(main,'funcionEliminadaAProposito'), extraer(main,'funcionRestaurarExacto'), extraer(main,'funcionQuitarTombstoneLocal'),
 extraer(main,'funcionEliminar'), extraer(main,'deleteRoleGlobal'), extraer(main,'cfgDeleteRole'),
 extraer(main,'savePermisos'),
].join('\n');
// mergeByTs del módulo hace JSON.parse(localStorage tomb) — OK
const vm=require('vm'); vm.runInThisContext(code+'\nglobal.__f={mergeByTs,mergeTombstones,funcionEliminar,funcionesAutoAsegurarDefs,deleteRoleGlobal,cfgDeleteRole,funcionEliminadaAProposito};');
const F=global.__f;
global.S={}; global.PERMISOS={};
// nube simulada: documento config + members, con la lógica de fusión real del módulo
let CLOUD={}, fallaUpload=false, fallaPerm=false;
const MK=['gdv_m5','gdv_roles5'], TM={'gdv_m5':'_tomb_gdv_m5','gdv_roles5':'_tomb_gdv_roles5'};
global.fbUpload=async function(){
  if(fallaUpload) throw new Error('sin red');
  ['_tomb_gdv_m5','_tomb_gdv_roles5'].forEach(k=>{ if(CLOUD[k]!==undefined) LS[k]=F.mergeTombstones(LS[k],CLOUD[k]); });
  MK.forEach(k=>{ if(CLOUD[k]!==undefined) LS[k]=F.mergeByTs(LS[k],CLOUD[k],TM[k],k==='gdv_roles5'?{descartarLocalesSinTs:true}:undefined); });
  ['_tomb_gdv_m5','_tomb_gdv_roles5','gdv_m5','gdv_roles5'].forEach(k=>{ if(LS[k]) CLOUD[k]=LS[k]; });
};
global.fbSavePermisos=async function(str){ if(fallaPerm) throw new Error('x'); CLOUD.gdv_permisos=str; return Date.now(); };
function reset(){
  for(const k in LS) delete LS[k]; CLOUD={}; fallaUpload=false; fallaPerm=false; confirmar=true;
  S.roles=[{id:'super_admin',name:'Super Admin'},{id:'base',name:'Base'},{id:'pastor',name:'Pastor / Pastora'},
    {id:'conexion',name:'Conexion'},{id:'coord_cx',name:'Coordinador de Conexión'}].concat(funcionesAutoDefs());
  S.members=[{id:1,nombre:'A',roles:['conexion'],_ts:100},{id:2,nombre:'B',roles:['pastor','conexion'],rolesManuales:['conexion'],_ts:100},{id:3,nombre:'C',roles:['pastor'],_ts:100}];
  PERMISOS={pastor:{nuevos:'ejecuta'},conexion:{nuevos:'consulta'},coord_cx:{nuevos:'ejecuta'}};
  LS.gdv_roles5=JSON.stringify(S.roles); LS.gdv_m5=JSON.stringify(S.members); LS.gdv_permisos=JSON.stringify(PERMISOS);
  CLOUD.gdv_roles5=LS.gdv_roles5; CLOUD.gdv_m5=LS.gdv_m5; CLOUD.gdv_permisos=LS.gdv_permisos;
}
(async()=>{
  // 1. Eliminar Función: nube sin la Función, tombstone, personas con _ts, permisos en la nube
  reset();
  t('elimina ok', await F.funcionEliminar('conexion'));
  let cr=JSON.parse(CLOUD.gdv_roles5);
  t('nube sin la Función', !cr.some(r=>r.id==='conexion'));
  t('tombstone en la nube', JSON.parse(CLOUD._tomb_gdv_roles5).some(x=>x.id==='conexion'));
  let cm=JSON.parse(CLOUD.gdv_m5);
  t('A pasa a Base', JSON.stringify(cm.find(m=>m.id===1).roles)==='["base"]');
  t('A con _ts nuevo', cm.find(m=>m.id===1)._ts>100);
  t('B sin la Función y con _ts', !cm.find(m=>m.id===2).roles.includes('conexion')&&cm.find(m=>m.id===2)._ts>100);
  t('B sin la Función en rolesManuales', !cm.find(m=>m.id===2).rolesManuales.includes('conexion'));
  t('C no se toca', cm.find(m=>m.id===3)._ts===100);
  t('permisos nube sin fila', !('conexion' in JSON.parse(CLOUD.gdv_permisos)));
  t('permisos nube conserva el resto', JSON.parse(CLOUD.gdv_permisos).pastor.nuevos==='ejecuta');
  t('memoria sin la Función', !S.roles.some(r=>r.id==='conexion'));

  // 2. Celular desactualizado (lista vieja CON la Función) sube: no revive
  const viejo=JSON.parse(CLOUD.gdv_roles5).concat([{id:'conexion',name:'Conexion'}]);
  // a) con tombstone conocido (otro dispositivo ya sincronizado)
  LS.gdv_roles5=JSON.stringify(viejo); await fbUpload();
  t('viejo con tombstone: no revive', !JSON.parse(CLOUD.gdv_roles5).some(r=>r.id==='conexion'));
  // b) dispositivo sin tombstone local (sin _ts): la regla de "locales sin _ts" + tombstone de la nube
  delete LS._tomb_gdv_roles5; LS.gdv_roles5=JSON.stringify(viejo); await fbUpload();
  t('viejo sin tombstone local: no revive', !JSON.parse(CLOUD.gdv_roles5).some(r=>r.id==='conexion'));
  // c) Función vieja borrada ANTES de zzw (sin tombstone en ningún lado) — "Coordinador de Conexión"
  reset(); CLOUD.gdv_roles5=JSON.stringify(JSON.parse(CLOUD.gdv_roles5).filter(r=>r.id!=='coord_cx'));
  await fbUpload();
  t('borrada antes de zzw sin tombstone: no revive', !JSON.parse(CLOUD.gdv_roles5).some(r=>r.id==='coord_cx'));
  t('el resto de las Funciones sigue', JSON.parse(CLOUD.gdv_roles5).length===S.roles.length-1);

  // 3. Función nueva creada en un dispositivo (con _ts) sobrevive al merge aunque la nube no la tenga
  reset(); const nueva={id:'tesoreria123',name:'Tesorería',_ts:Date.now()};
  LS.gdv_roles5=JSON.stringify(S.roles.concat([nueva])); await fbUpload();
  t('nueva con _ts sube', JSON.parse(CLOUD.gdv_roles5).some(r=>r.id==='tesoreria123'));
  // edición más nueva gana sobre la nube
  let arr=JSON.parse(LS.gdv_roles5); arr.find(r=>r.id==='pastor').name='Pastor/a'; arr.find(r=>r.id==='pastor')._ts=Date.now()+5;
  LS.gdv_roles5=JSON.stringify(arr); await fbUpload();
  t('edición con _ts gana', JSON.parse(CLOUD.gdv_roles5).find(r=>r.id==='pastor').name==='Pastor/a');
  // edición vieja sin _ts no pisa
  arr=JSON.parse(LS.gdv_roles5); arr.find(r=>r.id==='pastor').name='VIEJO'; delete arr.find(r=>r.id==='pastor')._ts;
  LS.gdv_roles5=JSON.stringify(arr); await fbUpload();
  t('copia vieja sin _ts no pisa', JSON.parse(CLOUD.gdv_roles5).find(r=>r.id==='pastor').name==='Pastor/a');

  // 4. Falla de la nube en Funciones → reversión exacta (incluye Permisos en la nube)
  reset(); fallaUpload=true;
  const antesM=JSON.stringify(S.members), antesR=S.roles;
  t('falla devuelve false', (await F.funcionEliminar('conexion'))===false);
  t('roles revertidos', S.roles===antesR && S.roles.some(r=>r.id==='conexion'));
  t('personas revertidas exacto (sin _ts nuevo)', JSON.stringify(S.members)===antesM);
  t('tombstone local quitado', !F.funcionEliminadaAProposito('conexion'));
  t('permisos memoria restaurados', PERMISOS.conexion&&PERMISOS.conexion.nuevos==='consulta');
  t('permisos nube restaurados', 'conexion' in JSON.parse(CLOUD.gdv_permisos));
  // 5. Falla de Permisos → no se toca nada
  reset(); fallaPerm=true; const r0=S.roles;
  t('falla permisos → false', (await F.funcionEliminar('conexion'))===false);
  t('falla permisos: roles intactos', S.roles===r0 && !LS._tomb_gdv_roles5);
  t('falla permisos: fila local restaurada', !!PERMISOS.conexion);
  // 6. Protecciones
  reset();
  t('no elimina automática', (await F.funcionEliminar('facilitador'))===false && S.roles.some(r=>r.id==='facilitador'));
  t('no elimina Super Admin', (await F.funcionEliminar('super_admin'))===false);
  t('no elimina Base', (await F.funcionEliminar('base'))===false);
  confirmar=false; t('cancelar no hace nada', (await F.funcionEliminar('conexion'))===false && S.roles.some(r=>r.id==='conexion'));
  // 7. Sin fila de Permisos: no llama fbSavePermisos
  reset(); delete PERMISOS.conexion; let llamo=false; const orig=fbSavePermisos; global.fbSavePermisos=async s=>{llamo=true;return orig(s);};
  await F.funcionEliminar('conexion'); t('sin fila no sube permisos', !llamo); global.fbSavePermisos=orig;
  // 8. deleteRoleGlobal y cfgDeleteRole delegan + callback
  reset(); let cb=0; await F.deleteRoleGlobal('conexion',()=>cb++); t('deleteRoleGlobal delega y llama callback', cb===1 && !S.roles.some(r=>r.id==='conexion'));
  reset(); global.cfgRenderRoles=()=>cb++; await F.cfgDeleteRole('coord_cx'); t('cfgDeleteRole delega', cb===2 && !S.roles.some(r=>r.id==='coord_cx'));
  // 9. Funciones automáticas re-creadas llevan _ts y sobreviven al merge
  reset(); S.roles=S.roles.filter(r=>r.id!=='conexion_colab'); CLOUD.gdv_roles5=JSON.stringify(S.roles);
  F.funcionesAutoAsegurarDefs(); LS.gdv_roles5=JSON.stringify(S.roles); await fbUpload();
  const cc=JSON.parse(CLOUD.gdv_roles5).find(r=>r.id==='conexion_colab');
  t('auto re-creada con _ts sube', !!cc && !!cc._ts);
  // 10. merge genérico sin opción: comportamiento anterior intacto
  t('mergeByTs sin opción conserva local sin _ts', JSON.parse(F.mergeByTs('[{"id":1}]','[]')).length===1);
  console.log(`test_roles: ${ok} ok, ${fail} fallas`); process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
