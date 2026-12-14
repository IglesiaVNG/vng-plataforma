// zzzzz7 — Arreglo de discRecords (Maia Iañez): la corrección del ID tiene que ganar en la fusión con la nube
// (antes, con el mismo _ts, la descarga traía de vuelta el ID viejo y el arreglo se repetía en cada carga) y subirse una vez.
// Código real: cleanMembers + mergeByTs. Correr con: node test_disc_fix.js   (VNG_INDEX opcional)
const vm=require('vm');
const {extraer}=require('../tests_zzzzz5/extract_fn');
let ok=0, fail=0;
function t(n,c,x){ if(c) ok++; else { fail++; console.log('❌ '+n+(x!==undefined?' → '+JSON.stringify(x).slice(0,300):'')); } }
(async()=>{
  const m={}, timers=[], subidas=[];
  const ctx={console:{log(){},warn(){},error(){}},JSON,Date,Math,Number,String,Object,Array,Set,Promise,parseInt,Error,
    localStorage:{getItem:k=>(k in m?m[k]:null),setItem:(k,v)=>{m[k]=String(v);},removeItem:k=>{delete m[k];}},
    setTimeout:(fn,ms)=>{ timers.push({fn,ms}); },
    SK:{members:'gdv_m5',discRecords:'gdv_disc_records'}, todayAA:()=>'09/12/26',
    saveK:async (k,v)=>{ m[k]=JSON.stringify(v); }};
  ctx.window=ctx;
  ctx.fbUpload=async force=>{ subidas.push(force); };
  vm.createContext(ctx);
  vm.runInContext(extraer(['normName','fullName','cleanMembers','mergeByTs']),ctx);
  const viejoTs=1700000000000;
  const recNube={id:'dr1',_ts:viejoTs,asistencia:{'1781478316799':{name:'Maia Iañez',presente:true}}};
  ctx.S={members:[{id:1781388969346,nombre:'Maia',apellido:'Iañez',condicion:'Miembro'}],discRecords:[JSON.parse(JSON.stringify(recNube))],discPasos:[{id:1},{id:2,miembros:[5]}]};
  await vm.runInContext('cleanMembers()',ctx);
  const r=ctx.S.discRecords[0];
  t('corrige el ID por nombre',r.asistencia['1781388969346']&&!r.asistencia['1781478316799']);
  t('la corrección lleva _ts nuevo',r._ts>viejoTs);
  t('queda guardada en el dispositivo',JSON.parse(m.gdv_disc_records)[0].asistencia['1781388969346']);
  t('no se cae con un paso de Discipulado sin miembros',true);
  // Fusión con la nube que todavía tiene el ID viejo: gana la corrección
  const fus=JSON.parse(vm.runInContext('mergeByTs(localStorage.getItem("gdv_disc_records"), '+JSON.stringify(JSON.stringify([recNube]))+', "_tomb_gdv_disc_records")',ctx));
  t('al bajar de la nube no vuelve el ID viejo',fus[0].asistencia['1781388969346']&&!fus[0].asistencia['1781478316799']);
  // Se sube una vez, sin bloquear el arranque
  const tm=timers.find(x=>x.ms===15000);
  t('programa la subida a la nube (no bloquea el arranque)',!!tm&&subidas.length===0);
  tm.fn(); await new Promise(r=>setImmediate(r));
  t('sube con fbUpload(true)',subidas.length===1&&subidas[0]===true);
  t('después de subir no queda pendiente',ctx._discFixSubir===false);
  // Segunda carga: ya no hay nada que corregir
  timers.length=0;
  await vm.runInContext('cleanMembers()',ctx);
  t('la segunda carga no repite el arreglo',!timers.some(x=>x.ms===15000));
  // Sin coincidencia de nombre: no toca
  ctx.S.discRecords=[{id:'dr2',_ts:5,asistencia:{'999':{name:'Nadie Igual'}}}]; timers.length=0;
  await vm.runInContext('cleanMembers()',ctx);
  t('sin coincidencia no cambia ni sube',ctx.S.discRecords[0]._ts===5&&!timers.length);
  console.log((fail?'❌':'✅')+' test_disc_fix: '+ok+' OK · '+fail+' fallas');
  process.exit(fail?1:0);
})().catch(e=>{ console.log('❌ test_disc_fix se cortó: '+(e&&e.stack||e)); process.exit(1); });
