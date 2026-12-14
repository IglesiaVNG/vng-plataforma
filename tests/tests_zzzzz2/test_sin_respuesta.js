// Tests: etapas editables (Etiquetas) + etapa Sin respuesta (zzzzz2)
const vm=require('vm'); const {fn,line,SRC}=require('./extract_hg'); const {JSDOM}=require('jsdom');
let pass=0,fail=0; const ok=(c,m)=>{if(c)pass++;else{fail++;console.log('  ✗ '+m);}}; const eq=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m+' → '+JSON.stringify(a)+' vs '+JSON.stringify(b));
const i0=SRC.indexOf('var ETQ_DEF='), ETQ=SRC.slice(i0,SRC.indexOf('};',i0)+2);
function ctx(extra){
  const dom=new JSDOM('<!doctype html><body></body>');
  const c={console,Date,JSON,Math,Object,Array,String,Number,isNaN,parseInt,Promise,document:dom.window.document,window:{},
    COMENT_MIN:12,S:{members:[],homeConfig:{}},currentUser:{name:'Kari'},SK:{members:'m'},saves:0,alerts:[],toasts:[],motivos:0,
    saveK:async()=>{},renderNuevos:()=>{},nvFichaRender:()=>{},nvFichaId:null,comentMsg:()=>'mínimo 12',
    gestiona:false,soyResp:false,respMotivo:'Le escribimos dos veces sin respuesta',confirm:()=>true,
    nvPuedeSeleccionar:()=>true,nvAsistencias:m=>m.asist||0,nvAsistParticipando:()=>3,nvRespAutoAplicar:()=>false,
    nvGestionRevertirGrupo:()=>{},nvGestionGrupoGuardado:()=>{},nvClosePromote:()=>{},nvDraftSeguimientoSet:false};
  c.canGestionarNuevos=()=>c.gestiona; c.nvEsResponsableYo=()=>c.soyResp;
  c.saPedirMotivo=async()=>{c.motivos++;return c.respMotivo;};
  c.showToast=t=>c.toasts.push(t); c.alert=m=>c.alerts.push(m); c.window.fbUpload=async()=>{c.saves++; if(c.falla) throw new Error('x');};
  Object.assign(c,extra||{}); vm.createContext(c);
  vm.runInContext(ETQ+'\n'+['etq','etqEtapa','nvEsc','fullName','nvRestaurarExacto','nvEsNuevoActivo','nvSubEstadoBadge','nvPuedeSinRespuesta','nvPuedeRespondio',
    'nvEtapaAntesDeSinResp','nvSinRespBoton','nvSinRespCambiar','nvBandaComentario','nvBandaHTML','nvEtapaPorRegla','nvAplicarEtapaRegla','nvCambiarSubEstadoManual',
    'nvMarcarEtapaManual','nvCambiarEtapaLote'].map(fn).join('\n')+'\nvar nvSelectedId=null; var nvRespNombre=function(){return "Mario";}, nvFmtFechaMs=function(){return "";}, canContactarNuevos=function(){return true;}, nvRespAutoConfig=function(){return {activo:false};};',c);
  return c;
}
const nuevo=(o)=>Object.assign({id:1,nombre:'Ana',apellido:'Sosa',condicion:'Nuevo',estado:'Activo',subEstado:'Contactado',_ts:1},o||{});
(async()=>{
  // Etiquetas
  let c=ctx();
  eq(vm.runInContext('etqEtapa("Ingresado")',c),'Visita','Ingresado se ve como Visita por defecto');
  eq(vm.runInContext('etqEtapa()',c),'Visita','sin etapa = Visita');
  eq(vm.runInContext('etqEtapa("SinRespuesta")',c),'Sin respuesta','nombre por defecto Sin respuesta');
  c.S.homeConfig={etiquetas:{'etapa:SinRespuesta':'No responde','etapa:Ingresado':'Primera visita'}};
  eq(vm.runInContext('etqEtapa("SinRespuesta")+"|"+etqEtapa("Ingresado")+"|"+etqEtapa("Campaña")',c),'No responde|Primera visita|Campaña','etiquetas editables; otros valores sin tocar');
  ok(vm.runInContext('nvSubEstadoBadge({subEstado:"SinRespuesta"})',c).includes('🔕 No responde'),'distintivo usa la etiqueta');
  ok(vm.runInContext('nvSubEstadoBadge({})',c).includes('Primera visita'),'distintivo Ingresado usa la etiqueta');
  ok(/'etapa:Ingresado','etapa:Bienvenida','etapa:Contactado','etapa:SinRespuesta','etapa:Participando'/.test(SRC),'Config → Etiquetas incluye las 5 etapas');
  ok(/VALID_SUBESTADOS=\['Ingresado','Bienvenida','Contactado','SinRespuesta','Participando'\]/.test(SRC),'cleanMembers acepta SinRespuesta');
  ok(/NV_ETAPAS=\['Ingresado','Bienvenida','Contactado','SinRespuesta','Participando'\]/.test(SRC),'orden de etapas');
  // Permisos
  c=ctx(); const P=(m)=>vm.runInContext('[nvPuedeSinRespuesta(mm),nvPuedeRespondio(mm)]',Object.assign(c,{mm:m}));
  c.gestiona=false;c.soyResp=false; eq(P(nuevo()),[false,false],'Contactado: sin rol no puede');
  c.soyResp=true; eq(P(nuevo()),[true,false],'Contactado: su Responsable puede marcar');
  c.soyResp=false;c.gestiona=true; eq(P(nuevo()),[true,false],'Contactado: Gestionar puede marcar');
  c.gestiona=false;c.soyResp=true; eq(P(nuevo({subEstado:'Bienvenida'})),[false,false],'Bienvenida: el Responsable no puede');
  c.gestiona=true; eq(P(nuevo({subEstado:'Bienvenida'})),[true,false],'Bienvenida: Gestionar puede');
  eq(P(nuevo({subEstado:'Ingresado'})),[false,false],'desde Visita no');
  eq(P(nuevo({subEstado:'Participando'})),[false,false],'desde Participando no');
  c.gestiona=false;c.soyResp=true; eq(P(nuevo({subEstado:'SinRespuesta'})),[false,true],'Sin respuesta: Responsable puede Respondió');
  c.soyResp=false; eq(P(nuevo({subEstado:'SinRespuesta'})),[false,false],'Sin respuesta: sin rol no');
  eq(P(nuevo({estado:'Baja'})),[false,false],'Histórico no');
  // Botón (un clic, mismo lugar)
  c.soyResp=true; c.mm=nuevo();
  ok(vm.runInContext('nvSinRespBoton(mm,"")',c).includes("nvSinRespCambiar(1,'marcar')"),'botón Sin respuesta');
  c.mm=nuevo({subEstado:'SinRespuesta'});
  ok(vm.runInContext('nvSinRespBoton(mm,"")',c).includes("'respondio'"),'mismo lugar: botón Respondió');
  ok(vm.runInContext('nvBandaHTML(mm)',c).includes('Respondió'),'banda del 💬 con el botón');
  c.soyResp=false; ok(vm.runInContext('nvSinRespBoton(mm,"")',c)==='','sin permiso no hay botón');
  // Marcar
  async function marcar(m,acc,extra){ const c=ctx(Object.assign({soyResp:true},extra||{})); c.S.members=[m]; await vm.runInContext('nvSinRespCambiar(1,"'+acc+'")',c); return c; }
  c=await marcar(nuevo({subEstadoHistorial:[{de:'Bienvenida',a:'Contactado'}]}),'marcar'); let m=c.S.members[0];
  eq([m.subEstado,c.motivos,c.saves],['SinRespuesta',1,1],'marcar: pide comentario y guarda');
  eq([m.subEstadoHistorial.length,m.subEstadoHistorial[1].de,m.subEstadoHistorial[1].comentario],[2,'Contactado','Le escribimos dos veces sin respuesta'],'queda en el historial de etapas');
  ok(m.comentarios[0].texto.startsWith('🔕 Sin respuesta: ')&&m.comentarios[0].origen==='conexion'&&m.comentarios[0].autor==='Kari','queda como comentario de Conexión');
  c=await marcar(nuevo(),'marcar',{respMotivo:null}); eq([c.S.members[0].subEstado,c.saves,'comentarios' in c.S.members[0]],['Contactado',0,false],'cancelar no cambia nada');
  c=await marcar(nuevo(),'marcar',{respMotivo:'corto'}); eq([c.S.members[0].subEstado,c.saves,c.alerts.length],['Contactado',0,1],'comentario corto no guarda');
  c=await marcar(nuevo(),'marcar',{falla:true}); m=c.S.members[0];
  eq([m.subEstado,'subEstadoHistorial' in m,'comentarios' in m],['Contactado',false,false],'falla la nube → revierte exacto');
  c=await marcar(nuevo(),'marcar',{soyResp:false}); eq([c.S.members[0].subEstado,c.motivos],['Contactado',0],'sin permiso: no pide ni cambia');
  // Respondió
  c=await marcar(nuevo({subEstado:'SinRespuesta',subEstadoHistorial:[{de:'Bienvenida',a:'SinRespuesta'}]}),'respondio',{respMotivo:'Contestó el mensaje, viene el domingo'}); m=c.S.members[0];
  eq([m.subEstado,m.subEstadoHistorial[1].a],['Bienvenida','Bienvenida'],'Respondió vuelve a la etapa de la que vino (Bienvenida)');
  ok(m.comentarios[0].texto.startsWith('✅ Respondió: '),'comentario Respondió');
  c=await marcar(nuevo({subEstado:'SinRespuesta'}),'respondio'); eq(c.S.members[0].subEstado,'Contactado','sin historial vuelve a Contactado');
  // Reglas automáticas
  c=ctx(); c.mm=nuevo({subEstado:'SinRespuesta',asist:3});
  eq(vm.runInContext('nvEtapaPorRegla(mm,false)',c),'Participando','con N asistencias pasa a Participando');
  c.mm=nuevo({subEstado:'SinRespuesta',asist:1});
  eq([vm.runInContext('nvEtapaPorRegla(mm,false)',c),vm.runInContext('nvEtapaPorRegla(mm,true)',c)],['SinRespuesta','SinRespuesta'],'recálculo no la toca');
  ok(/if\(!nvEsNuevoActivo\(m\)\|\|et==='Bienvenida'\|\|et==='SinRespuesta'\) return null;/.test(SRC),'corrección Bienvenida no la toca');
  c.mm=nuevo({subEstado:'SinRespuesta'}); eq(vm.runInContext('nvBandaComentario(mm).txt.includes("no cambian la etapa")',c),true,'banda: los comentarios no cambian la etapa');
  // Gestionar
  async function gest(m,nueva,txt,extra){
    const c=ctx(extra); c.S.members=[m]; const d=c.document; const t=d.createElement('textarea'); t.id='nv-comentario-txt'; t.value=txt||''; d.body.appendChild(t);
    vm.runInContext('nvSelectedId=1',c); await vm.runInContext('nvCambiarSubEstadoManual("'+nueva+'")',c); return c;
  }
  c=await gest(nuevo(),'SinRespuesta',''); eq([c.S.members[0].subEstado,c.saves],['Contactado',0],'Gestionar: sin comentario no pasa');
  c=await gest(nuevo(),'SinRespuesta','No contesta hace tres semanas'); m=c.S.members[0];
  eq([m.subEstado,c.saves,m.comentarios[0].texto.includes('"Contactado" a "Sin respuesta"')],['SinRespuesta',1,true],'Gestionar: con comentario pasa (texto con etiquetas)');
  c=await gest(nuevo({subEstado:'Ingresado'}),'SinRespuesta','No contesta hace tres semanas'); eq(c.S.members[0].subEstado,'Ingresado','Gestionar: desde Visita no');
  c=await gest(nuevo({subEstado:'SinRespuesta'}),'Contactado','corto'); eq(c.S.members[0].subEstado,'SinRespuesta','Gestionar: salir pide comentario');
  c=await gest(nuevo({subEstadoHistorial:[{de:'Bienvenida',a:'Contactado'}],comentarios:[{texto:'x'}]}),'SinRespuesta','No contesta hace tres semanas',{falla:true}); m=c.S.members[0];
  eq([m.subEstado,m.subEstadoHistorial.length,m.comentarios.length],['Contactado',1,1],'Gestionar: falla la nube revierte historial y comentarios');
  // Cambio múltiple
  c=ctx(); c.S.members=[nuevo({id:1}),nuevo({id:2,subEstado:'Ingresado'}),nuevo({id:3,subEstado:'Bienvenida'})];
  await vm.runInContext('nvCambiarEtapaLote([1,2,3],"SinRespuesta")',c);
  eq([c.S.members.map(x=>x.subEstado),c.motivos],[['SinRespuesta','Ingresado','SinRespuesta'],1],'lote: un comentario para todos; Visita no se toca');
  ok(c.S.members[0].comentarios[0].texto.includes('Le escribimos'),'lote: comentario en cada persona');
  c=ctx({respMotivo:null}); c.S.members=[nuevo({id:1})]; await vm.runInContext('nvCambiarEtapaLote([1],"SinRespuesta")',c);
  eq([c.S.members[0].subEstado,c.saves],['Contactado',0],'lote: cancelar no cambia');
  console.log('test_sin_respuesta: '+pass+' ✅ · '+fail+' ❌'); process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
