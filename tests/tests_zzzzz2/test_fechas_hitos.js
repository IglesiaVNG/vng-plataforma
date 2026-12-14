// Tests: Fecha de Conversión y Fecha de Bautismo (zzzzz1): validación, permiso de la matriz, motivo al corregir
const vm=require('vm'); const {fn,line,SRC}=require('./extract_hg'); const {JSDOM}=require('jsdom');
let pass=0,fail=0; const ok=(c,m)=>{if(c)pass++;else{fail++;console.log('  ✗ '+m);}}; const eq=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m+' → '+JSON.stringify(a)+' vs '+JSON.stringify(b));
const glob=SRC.slice(SRC.indexOf('window.validarFnac = function'),SRC.indexOf('window.markFieldError = function'));
function ctx(extra){
  const dom=new JSDOM('<!doctype html><body></body>');
  const c={console,Date,JSON,Math,Object,Array,String,Number,isNaN,parseInt,Promise,document:dom.window.document,window:{},
    COMENT_MIN:12,S:{members:[],groups:[{id:1,name:'G1'}],ngComunidades:[]},currentUser:{name:'Mario'},SK:{members:'m'},saves:0,alerts:[],motivos:0,
    saveK:async()=>{},showToast:()=>{},renderNuevos:()=>{},renderMiembrosStandalone:()=>{},saCloseMemberForm:()=>{},nvCerrarEditar:()=>{},
    isSuperAdmin:()=>false,permiso:'ejecuta',telNormalizar:t=>t,nvAsegurarDatosNuevo:()=>{},nvConfirmarAltaSiHayParecido:()=>true,altaFirma:()=>({}),
    canGestionarNuevos:()=>false,canEditarNuevos:()=>true,nvAplicarEtapaRegla:()=>false,respMotivo:'Estaba mal cargada la fecha',
    cambioRestaurarA:(m,p)=>{ if(p===undefined) delete m.cambios; else m.cambios=p; },grupoMovRequiereMotivo:()=>false,grupoRegCambios:()=>{}};
  c.canEjecutar=k=>k==='personas_hitos'&&c.permiso==='ejecuta';
  c.saPedirMotivo=async()=>{c.motivos++;return c.respMotivo;};
  c.alert=m=>c.alerts.push(m); c.window.fbUpload=async()=>{c.saves++; if(c.falla) throw new Error('x');};
  Object.assign(c,extra||{}); vm.createContext(c);
  vm.runInContext(glob+'\nvar validarFnac=window.validarFnac, fechaAAaDate=window.fechaAAaDate, fechaHitoError=window.fechaHitoError, markFieldError=function(){};\n'+
    line('var HITO_CAMPOS=')+'\n'+['fullName','nvRestaurarExacto','saSaveMember','nvGuardarEditar','nvGetGrupoIdFromVal','cambioReg','canHitosPersona','hitosCambios','hitosRequiereMotivo','hitosAplicar','hitoTexto','hitosPrepararInputs'].map(fn).join('\n')+
    '\nvar saEditingMemberId=null,saSelectedGruposExtra=[],saSelectedRoles=[],nvSelectedId=null;',c);
  return c;
}
function campo(doc,id,v,tag){const e=doc.createElement(tag||'input');e.id=id;if(tag==='select'){const o=doc.createElement('option');o.value=v;o.textContent=v;e.appendChild(o);}e.value=v;doc.body.appendChild(e);}
(async()=>{
  // Matriz de permisos
  ok(/key:'personas_hitos'/.test(SRC),'casillero personas_hitos en la matriz');
  ok(/\n  pastor\s*: \{[^\n]*personas_hitos:'ejecuta'/.test(SRC),'Pastor/a por defecto Ejecuta');
  ok(/\n  conexion_coord: \{[^\n]*personas_hitos:'ejecuta'/.test(SRC),'Coord. Conexión por defecto Ejecuta');
  ok(!/\n  conexion_colab: \{[^\n]*personas_hitos/.test(SRC),'Colab. Conexión no lo tiene');
  // Validación
  let c=ctx(); const E=v=>vm.runInContext('fechaHitoError('+JSON.stringify(v)+',"Fecha de bautismo")',c);
  eq(E(''),'','vacía está bien'); eq(E('15/03/98'),'','fecha válida');
  ok(E('31/02/20').includes('inválida'),'día inexistente'); ok(E('5/3/98').includes('inválida'),'formato incompleto');
  const hoy=new Date(), p=n=>String(n).padStart(2,'0'), man=new Date(hoy.getTime()+86400000*3);
  ok(man.getFullYear()!==hoy.getFullYear()||E(p(man.getDate())+'/'+p(man.getMonth()+1)+'/'+String(man.getFullYear()).slice(2)).includes('futura'),'futura rechazada');
  eq(vm.runInContext('fechaAAaDate("10/10/85").getFullYear()',c),1985,'aa mayor al año actual = 19aa');
  eq(vm.runInContext('hitoTexto({campo:"fechaBautismo",de:"",a:"01/02/03"})',c),'Fecha de bautismo cargada: 01/02/03','texto carga');
  eq(vm.runInContext('hitoTexto({campo:"fechaConversion",de:"01/02/03",a:"01/02/04"})',c),'Fecha de conversión corregida: 01/02/03 → 01/02/04','texto corrección');
  // Rebaños
  async function reb(conv,baut,extra,persona){
    const c=ctx(extra); c.S.members=[Object.assign({id:1,nombre:'Ana',apellido:'Sosa',grupoId:1,condicion:'Miembro',estado:'Activo',_ts:1},persona||{})];
    const d=c.document;[['sa-mf-nombre','Ana'],['sa-mf-apellido','Sosa'],['sa-mf-tel',''],['sa-mf-dir',''],['sa-mf-fnac',''],['sa-mf-dni',''],['sa-mf-fconversion',conv],['sa-mf-fbautismo',baut]].forEach(([i,v])=>campo(d,i,v));
    campo(d,'sa-mf-grupo','1','select');campo(d,'sa-mf-genero','M','select');campo(d,'sa-mf-condicion','Miembro','select');
    vm.runInContext('saEditingMemberId=1',c); await vm.runInContext('saSaveMember()',c); return c;
  }
  c=await reb('10/05/05','20/11/05'); let m=c.S.members[0];
  eq([m.fechaConversion,m.fechaBautismo,c.saves,c.motivos,m.cambios.length],['10/05/05','20/11/05',1,0,2],'Rebaños: primera carga sin motivo, queda en el historial');
  ok(m.cambios.every(x=>x.tipo==='fecha'&&!x.motivo&&x.autor==='Mario'&&x.ts),'Rebaños: registro de carga');
  c=await reb('10/05/05','21/11/05',{},{fechaConversion:'10/05/05',fechaBautismo:'20/11/05'}); m=c.S.members[0];
  eq([m.fechaBautismo,c.motivos,m.cambios.length,m.cambios[0].motivo,m.cambios[0].campo],['21/11/05',1,1,'Estaba mal cargada la fecha','fechaBautismo'],'Rebaños: corregir pide motivo y registra solo lo que cambió');
  c=await reb('10/05/05','',{},{fechaConversion:'10/05/05',fechaBautismo:'20/11/05'}); m=c.S.members[0];
  eq(['fechaBautismo' in m,c.motivos],[false,1],'Rebaños: borrar una fecha cargada pide motivo');
  c=await reb('10/05/05','21/11/05',{respMotivo:null},{fechaBautismo:'20/11/05'}); m=c.S.members[0];
  eq([m.fechaBautismo,c.saves,'cambios' in m],['20/11/05',0,false],'Rebaños: cancelar motivo no guarda nada');
  c=await reb('10/05/05','31/02/20'); eq([c.S.members[0].fechaConversion,c.saves,c.alerts.length],[undefined,0,1],'Rebaños: fecha inválida no guarda nada');
  c=await reb('10/05/05','',{falla:true}); eq(['fechaConversion' in c.S.members[0],'cambios' in c.S.members[0]],[false,false],'Rebaños: falla la nube → revierte todo');
  c=await reb('01/01/01','02/02/02',{permiso:'ninguno'},{fechaConversion:'10/05/05'}); m=c.S.members[0];
  eq([m.fechaConversion,'fechaBautismo' in m,'cambios' in m,c.saves],['10/05/05',false,false,1],'Rebaños: sin permiso no toca las fechas (el resto sí se guarda)');
  // Conexión
  async function con(conv,baut,extra,persona){
    const c=ctx(extra); c.S.members=[Object.assign({id:7,nombre:'Eva',apellido:'Gil',condicion:'Nuevo',estado:'Activo',_ts:1},persona||{})];
    const d=c.document;[['nv-edit-nombre','Eva'],['nv-edit-apellido','Gil'],['nv-edit-tel',''],['nv-edit-fnac',''],['nv-edit-edad',''],['nv-edit-barrio',''],['nv-edit-motivo',''],['nv-edit-dni',''],['nv-edit-fecha',''],['nv-edit-fconversion',conv],['nv-edit-fbautismo',baut]].forEach(([i,v])=>campo(d,i,v));
    campo(d,'nv-edit-genero','M','select');campo(d,'nv-edit-como','','select');campo(d,'nv-edit-grupo','','select');
    vm.runInContext('nvSelectedId=7',c); await vm.runInContext('nvGuardarEditar()',c); return c;
  }
  c=await con('01/02/26',''); m=c.S.members[0]; eq([m.fechaConversion,'fechaBautismo' in m,c.saves,c.motivos],['01/02/26',false,1,0],'Conexión: primera carga');
  c=await con('02/02/26','',{},{fechaConversion:'01/02/26'}); m=c.S.members[0]; eq([m.fechaConversion,c.motivos,m.cambios[0].motivo],['02/02/26',1,'Estaba mal cargada la fecha'],'Conexión: corrección con motivo');
  c=await con('99/99/99',''); eq([c.S.members[0].fechaConversion,c.saves],[undefined,0],'Conexión: inválida no toca nada');
  c=await con('01/02/26','03/04/26',{falla:true}); eq(['fechaConversion' in c.S.members[0],'cambios' in c.S.members[0]],[false,false],'Conexión: falla la nube → revierte');
  c=await con('05/05/05','',{permiso:'ninguno'},{fechaConversion:'01/02/26'}); eq([c.S.members[0].fechaConversion,c.saves],['01/02/26',1],'Conexión: sin permiso no toca las fechas');
  // Inputs bloqueados sin permiso
  c=ctx({permiso:'ninguno'}); campo(c.document,'x1',''); vm.runInContext('hitosPrepararInputs(["x1"])',c); ok(c.document.getElementById('x1').disabled,'sin permiso: campo bloqueado');
  c=ctx(); campo(c.document,'x1',''); vm.runInContext('hitosPrepararInputs(["x1"])',c); ok(!c.document.getElementById('x1').disabled,'con permiso: campo habilitado');
  console.log('test_fechas_hitos: '+pass+' ✅ · '+fail+' ❌'); process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
