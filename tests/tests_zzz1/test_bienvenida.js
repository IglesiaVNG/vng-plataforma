const {extraer,main}=require('./extract.js');
let ok=0,fail=0; function t(n,c){ if(c){ok++;} else {fail++; console.log('❌',n);} }
const LS={}; global.localStorage={getItem:k=>k in LS?LS[k]:null,setItem:(k,v)=>{LS[k]=String(v);},removeItem:k=>delete LS[k]};
global.window=global; let alerts=[]; global.alert=m=>alerts.push(m); let toasts=[]; global.showToast=m=>toasts.push(m);
global.confirm=()=>true;
const DOM={}; global.document={getElementById:id=>DOM[id]||null};
global.renderNuevos=()=>{}; global.nvFichaRender=()=>{}; global.nvCloseContactar=()=>{}; global.nvRenderComentariosContactar=()=>{};
global.nvGruposDe=r=>r.id===50?[{name:'Grupo 23 Mujeres'}]:r.id===51?[{name:'Grupo 2 Hombres'}]:[];
global.fullName=m=>(m.nombre||'')+(m.apellido?' '+m.apellido:'');
global.listName=m=>(m.apellido?m.apellido+' ':'')+(m.nombre||'');
global.normName=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/\s+/g,' ').trim();
global.svcEsc=x=>String(x); global.nvEsc=x=>String(x==null?'':x);
let SUPER=false, CONTACTAR=true, EJEC=true, VERPRIV=true, LINKED=null;
global.isSuperAdmin=()=>SUPER; global.canEjecutar=k=>k==='nuevos_contactar'?CONTACTAR:(k==='nuevos'?EJEC:false);
global.canVerPrivadosNuevos=()=>VERPRIV; global.getLinkedMember=()=>LINKED?S.members.find(m=>m.id===LINKED):null;
let falla=false, subidas=0; global.fbUpload=async()=>{ if(falla) throw new Error('sin red'); subidas++; };
const code=["const SK={members:'gdv_m5'};","var COMENT_MIN=10;","function comentMsg(){return 'min';}",
 extraer(main,'ETQ_DEF')+';',(main.match(/function etq\(k\)\{[^\n]*/)||[''])[0],extraer(main,'etqEtapa'),extraer(main,'saveK'),extraer(main,'canContactarNuevos'),extraer(main,'nvEsNuevoActivo'),extraer(main,'nvRespAutoConfig'),extraer(main,'nvRespAutoAplicar'),
 extraer(main,'nvRespNombre'),extraer(main,'nvFmtFechaMs'),extraer(main,'nvFechaRegDate'),extraer(main,'nvDiasDesdeIngreso'),extraer(main,'nvDiasAlerta'),
 'var NV_DIAS_RESP_DEF=7;',extraer(main,'nvDiasContactoResp'),extraer(main,'nvDiasDesdeMs'),extraer(main,'nvAtraso'),extraer(main,'nvEsAtrasado'),
 extraer(main,'nvPuedeComentar'),extraer(main,'nvRestaurarExacto'),extraer(main,'nvEsResponsableYo'),extraer(main,'nvRegistrarBienvenida'),
 extraer(main,'nvRegistrarContactoResp'),extraer(main,'nvReglaComentario'),extraer(main,'nvBandaComentario'),
 extraer(main,'nvFichaGuardarComentario'),extraer(main,'nvGuardarComentarioContactar'),
 extraer(main,'nvComentariosContacto'),extraer(main,'nvNombresDeResponsable'),extraer(main,'nvRespTieneUsuario'),extraer(main,'nvIsoDeTs'),
 extraer(main,'nvMigBienvCalcular'),extraer(main,'nvMigBienvInforme'),extraer(main,'nvMigBienvAplicar'),'var cfgMigBienvExcluir={};',extraer(main,'cfgNvAplicarMigBienv'),
 extraer(main,'nvMarcarEtapaManual')].join('\n');
global.cfgNvVerMigBienv=()=>{};
require('vm').runInThisContext(code+'\nglobal.__f={nvFichaGuardarComentario,nvGuardarComentarioContactar,nvBandaComentario,nvAtraso,nvMigBienvInforme,cfgNvAplicarMigBienv,nvMarcarEtapaManual,nvReglaComentario};'+
 '\nglobal.__setSel=v=>{nvSelectedId=v;};global.__excl=o=>{cfgMigBienvExcluir=o;};');
const F=global.__f;
const canon=o=>JSON.stringify(o,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.keys(v).sort().reduce((a,x)=>(a[x]=v[x],a),{}):v);
const DIA=864e5, hoy=()=>{const d=new Date();d.setHours(12,0,0,0);return d;};
const fAA=d=>String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+String(d.getFullYear()).slice(2);
function reset(){
  for(const k in LS) delete LS[k]; alerts=[]; toasts=[]; falla=false; subidas=0; SUPER=false; CONTACTAR=true; EJEC=true; VERPRIV=true; LINKED=null;
  global.currentUser={name:'Romina Espinoza'};
  global.S={homeConfig:{nvRespAuto:{activo:true,mujerId:50,hombreId:51}},users:[{id:'u1',name:'Mario Campos',memberId:51},{id:'u2',name:'Karina Brancatisano',memberId:50},{id:'u3',name:'Romina Espinoza',memberId:60}],members:[
    {id:1,nombre:'Ana',genero:'M',condicion:'Nuevo',subEstado:'Ingresado',estado:'Activo',fechaRegistro:fAA(new Date(Date.now()-2*DIA)),_ts:100},
    {id:2,nombre:'Beto',genero:'H',condicion:'Nuevo',estado:'Activo',_ts:100},
    {id:3,nombre:'Caro',genero:'M',condicion:'Nuevo',subEstado:'Contactado',estado:'Activo',seguimientoId:50,seguimientoNombre:'Karina Brancatisano',_ts:100},
    {id:4,nombre:'Dani',genero:'M',condicion:'Miembro',subEstado:'Ingresado',estado:'Activo',_ts:100},
    {id:5,nombre:'Eze',genero:'H',condicion:'Nuevo',subEstado:'Bienvenida',estado:'Activo',seguimientoId:51,seguimientoNombre:'Mario Campos — Grupo 2 Hombres',bienvenidaPor:'Romina Espinoza',bienvenidaFecha:new Date(Date.now()-3*DIA).toISOString(),_ts:100},
    {id:50,nombre:'Karina',apellido:'Brancatisano',genero:'M',estado:'Activo'},{id:51,nombre:'Mario',apellido:'Campos',genero:'H',estado:'Activo'},{id:60,nombre:'Romina',apellido:'Espinoza',genero:'M',estado:'Activo'}]};
}
function escribir(txt){ DOM['nv-ficha-com']={value:txt}; DOM['nv-ficha-com-btn']={disabled:false}; }
const M=id=>S.members.find(m=>m.id===id);
(async()=>{
  // 1. Ingresado → Bienvenida (ficha), responsable automático
  reset(); escribir('Se envió mensaje de bienvenida'); await F.nvFichaGuardarComentario(1);
  let m=M(1);
  t('ingresado→bienvenida',m.subEstado==='Bienvenida');
  t('bienvenidaPor/Fecha',m.bienvenidaPor==='Romina Espinoza'&&/T/.test(m.bienvenidaFecha));
  t('sin contactado*',!m.contactadoPor&&!m.contactadoFecha);
  t('resp auto',m.seguimientoId===50&&m.seguimientoNombre==='Karina Brancatisano — Grupo 23 Mujeres');
  t('historial',m.subEstadoHistorial.length===1&&m.subEstadoHistorial[0].a==='Bienvenida');
  t('toast bienvenida',toasts.some(x=>x.includes('bienvenida registrada')));
  t('subió',subidas===1);
  // 2. Bienvenida: comenta otro (Romina) → sigue
  escribir('Le reenvié el mensaje ayer'); await F.nvFichaGuardarComentario(1);
  t('otro comenta: sigue Bienvenida',m.subEstado==='Bienvenida'&&m.comentarios.length===2&&m.subEstadoHistorial.length===1);
  // 3. Bienvenida: comenta Karina (Responsable) → Contactado
  global.currentUser={name:'Karina Brancatisano'}; LINKED=50; escribir('Hablamos, viene el jueves al grupo');
  await F.nvFichaGuardarComentario(1);
  t('responsable → Contactado',m.subEstado==='Contactado'&&m.contactadoPor==='Karina Brancatisano');
  t('historial 2',m.subEstadoHistorial.length===2&&m.subEstadoHistorial[1].de==='Bienvenida');
  t('toast contacto',toasts.some(x=>x.includes('contacto registrado')));
  // 4. Contactado: Romina comenta → no cambia
  global.currentUser={name:'Romina Espinoza'}; LINKED=60; escribir('Lo vi el domingo en la celebración');
  await F.nvFichaGuardarComentario(1);
  t('contactado no vuelve',m.subEstado==='Contactado'&&m.subEstadoHistorial.length===2&&m.comentarios.length===4);
  // 5. Responsable sin permiso Contactar igual pasa (si puede comentar por ser responsable)
  reset(); global.currentUser={name:'Mario Campos'}; LINKED=51; CONTACTAR=false; EJEC=false; escribir('Charlamos por teléfono un rato');
  await F.nvFichaGuardarComentario(5);
  t('resp sin permiso contactar → Contactado',M(5).subEstado==='Contactado');
  // 6. Sin permiso contactar en Ingresado: comenta pero no bienvenida
  reset(); CONTACTAR=false; escribir('Comentario sin permiso contactar'); await F.nvFichaGuardarComentario(1);
  t('sin permiso: sigue Ingresado',M(1).subEstado==='Ingresado'&&M(1).comentarios.length===1);
  // 7. Sin responsable en Bienvenida: nadie lo pasa
  reset(); M(5).seguimientoId=null; M(5).seguimientoNombre=null; global.currentUser={name:'Mario Campos'}; LINKED=51;
  escribir('Comentario de Mario sin ser resp'); await F.nvFichaGuardarComentario(5);
  t('sin responsable: sigue Bienvenida',M(5).subEstado==='Bienvenida');
  let b=F.nvBandaComentario(M(5)); t('banda sin resp',b&&b.txt.includes('todavía sin asignar'));
  // 8. Cambio de responsable: comenta el nuevo
  reset(); M(5).seguimientoId=50; M(5).seguimientoNombre='Karina Brancatisano'; global.currentUser={name:'Mario Campos'}; LINKED=51;
  escribir('Mario ya no es el responsable'); await F.nvFichaGuardarComentario(5);
  t('ex responsable no pasa',M(5).subEstado==='Bienvenida');
  global.currentUser={name:'Karina Brancatisano'}; LINKED=50; escribir('Ahora sí, comenta Karina');
  await F.nvFichaGuardarComentario(5); t('nuevo responsable pasa',M(5).subEstado==='Contactado');
  // 9. Bandas
  reset(); t('banda ingresado',F.nvBandaComentario(M(1)).txt.includes('Registrá la bienvenida'));
  LINKED=51; t('banda soy resp',F.nvBandaComentario(M(5)).txt.includes('Sos el Responsable'));
  LINKED=60; t('banda otro',F.nvBandaComentario(M(5)).txt.includes('cuando comente su Responsable, Mario Campos'));
  t('banda contactado',F.nvBandaComentario(M(3)).txt.includes('En seguimiento'));
  // 10. Falla nube: revierte exacto
  reset(); falla=true; const antes=JSON.stringify(M(1)); escribir('Mensaje que no sube'); await F.nvFichaGuardarComentario(1);
  t('falla revierte',JSON.stringify(M(1))===antes&&alerts.some(a=>a.includes('nube')));
  // 11. Modal 💬
  reset(); __setSel(1); DOM['nv-contactar-comentario-txt']={value:'Le escribí por WhatsApp'}; await F.nvGuardarComentarioContactar();
  t('modal: Bienvenida',M(1).subEstado==='Bienvenida'&&M(1).seguimientoId===50);
  t('modal: texto limpio',DOM['nv-contactar-comentario-txt'].value==='');
  reset(); falla=true; __setSel(1); const a2=JSON.stringify(M(1)); DOM['nv-contactar-comentario-txt']={value:'Le escribí por WhatsApp'}; await F.nvGuardarComentarioContactar();
  t('modal falla revierte y conserva texto',JSON.stringify(M(1))===a2&&DOM['nv-contactar-comentario-txt'].value==='Le escribí por WhatsApp');
  // 12. Atraso
  reset(); S.homeConfig.nvDiasContactoResp=7;
  t('bienvenida 3 días no atrasado',!F.nvAtraso(M(5)));
  M(5).bienvenidaFecha=new Date(Date.now()-8*DIA).toISOString(); let at=F.nvAtraso(M(5));
  t('bienvenida 8 días atrasado',at&&at.dias===8&&at.motivo.includes('Responsable'));
  S.homeConfig.nvDiasContactoResp=10; t('config 10 días',!F.nvAtraso(M(5)));
  S.homeConfig.nvDiasContactoResp=999; t('config inválida → 7',!!F.nvAtraso(M(5)));
  M(1).fechaRegistro=fAA(new Date(Date.now()-5*DIA)); at=F.nvAtraso(M(1)); t('ingresado 5 días atrasado (alerta 3)',at&&at.dias===5);
  t('contactado nunca atrasado',!F.nvAtraso(M(3)));
  // 13. Cambio manual
  reset(); let mm=M(1); mm.subEstado='Bienvenida'; F.nvMarcarEtapaManual(mm,'Ingresado','Bienvenida','Mario Campos','2026-11-18T10:00:00.000Z',true);
  t('manual: bienvenida + resp',mm.bienvenidaPor==='Mario Campos'&&mm.seguimientoId===50&&!mm.contactadoFecha);
  mm=M(2); F.nvMarcarEtapaManual(mm,'Ingresado','Contactado','Kari','2026-11-18T10:00:00.000Z',false);
  t('manual: ingresado→contactado completa ambas, sin resp',mm.bienvenidaPor==='Kari'&&mm.contactadoPor==='Kari'&&!mm.seguimientoId);
  // 14. Migración
  reset();
  const ts=d=>Date.parse(d);
  S.members.push(
    {id:10,nombre:'Brian',genero:'H',condicion:'Nuevo',estado:'Activo',subEstado:'Contactado',seguimientoId:51,seguimientoNombre:'Mario Campos — Grupo 2 Hombres',contactadoPor:'Romina Espinoza',contactadoFecha:'2026-11-09T07:01:14.000Z',
      comentarios:[{texto:'Contactado 9/11, solo se le envió mensaje de bienvenida',autor:'Romina Espinoza',ts:ts('2026-11-09T07:01:14Z')},{texto:'Esta contento de haber vuelto a visitar la igle',autor:'Mario Campos',ts:ts('2026-11-18T13:26:10Z')}],_ts:1},
    {id:11,nombre:'Diana',genero:'M',condicion:'Nuevo',estado:'Activo',subEstado:'Contactado',seguimientoId:50,seguimientoNombre:'Karina Brancatisano — Grupo 23 Mujeres',contactadoPor:'Romina Espinoza',contactadoFecha:'2026-11-16T15:00:00.000Z',
      comentarios:[{texto:'Se envio mensaje de bienvenida 16/11',autor:'Romina Espinoza',ts:ts('2026-11-16T15:00:00Z')}],subEstadoHistorial:[{de:'Ingresado',a:'Contactado',autor:'Romina Espinoza',fecha:'2026-11-16T15:00:00.000Z'}],_ts:1},
    {id:12,nombre:'Pedro',genero:'H',condicion:'Nuevo',estado:'Activo',subEstado:'Participando',seguimientoId:51,seguimientoNombre:'Mario Campos',contactadoPor:'Romina Espinoza',contactadoFecha:'2026-10-01T10:00:00.000Z',
      comentarios:[{texto:'Bienvenida',autor:'Romina Espinoza',ts:ts('2026-10-01T10:00:00Z')}],_ts:1},
    {id:13,nombre:'Sin Resp',genero:null,condicion:'Nuevo',estado:'Activo',subEstado:'Contactado',contactadoPor:'Romina Espinoza',contactadoFecha:'2026-11-10T10:00:00.000Z',
      comentarios:[{texto:'Sub-estado cambiado de "Ingresado" a "Contactado".',autor:'Mario Campos',ts:ts('2026-11-10T10:00:00Z')}],_ts:1},
    {id:14,nombre:'Manual',genero:'H',condicion:'Nuevo',estado:'Activo',subEstado:'Contactado',seguimientoId:51,seguimientoNombre:'Mario Campos',contactadoPor:'Mario Campos',contactadoFecha:'2026-11-11T10:00:00.000Z',
      subEstadoHistorial:[{de:'Ingresado',a:'Contactado',autor:'Mario Campos',fecha:'2026-11-11T10:00:00.000Z'}],_ts:1},
    {id:15,nombre:'Hombre Rebaños',genero:'H',condicion:'Nuevo',estado:'Activo',subEstado:'Ingresado',comentarios:[{texto:'Comentario desde Rebaños',autor:'X',ts:5,origen:'rebanos'}],_ts:1});
  let inf=F.nvMigBienvInforme(), by=id=>inf.find(x=>x.m.id===id);
  t('mig: Brian queda Contactado por Mario',by(10)&&by(10).a==='Contactado'&&by(10).cPor==='Mario Campos'&&by(10).bPor==='Romina Espinoza'&&by(10).bFecha==='2026-11-09T07:01:14.000Z');
  t('mig: Diana → Bienvenida',by(11)&&by(11).a==='Bienvenida'&&by(11).bPor==='Romina Espinoza'&&!by(11).cFecha);
  t('mig: Pedro Participando, sin contacto resp',by(12)&&by(12).a==='Participando'&&by(12).bPor==='Romina Espinoza'&&!by(12).cFecha);
  t('mig: sin resp → Bienvenida con aviso',by(13)&&by(13).a==='Bienvenida'&&by(13).aviso.includes('Responsable')&&by(13).bPor==='Romina Espinoza');
  t('mig: manual por el responsable queda Contactado',by(14)&&by(14).a==='Contactado'&&by(14).cPor==='Mario Campos');
  t('mig: rebaños no cuenta',!by(15));
  t('mig: Eze (Bienvenida) no se toca',!by(5));
  t('mig: Caro sin comentarios y sin fechas → Bienvenida',by(3)&&by(3).a==='Bienvenida'&&!by(3).bFecha);
  // excluir a Caro y aplicar
  SUPER=true; __excl({3:true}); const caroAntes=JSON.stringify(M(3));
  await F.cfgNvAplicarMigBienv();
  t('aplicó y subió',subidas===1);
  t('Brian Contactado con fechas',M(10).subEstado==='Contactado'&&M(10).contactadoPor==='Mario Campos'&&M(10).contactadoFecha==='2026-11-18T13:26:10.000Z'&&M(10).bienvenidaPor==='Romina Espinoza');
  t('Brian sin historial nuevo (no cambia etapa)',!M(10).subEstadoHistorial);
  t('Diana Bienvenida + historial',M(11).subEstado==='Bienvenida'&&!M(11).contactadoPor&&M(11).subEstadoHistorial.length===2&&M(11).subEstadoHistorial[1].autor.includes('corrección'));
  t('Pedro sigue Participando, sin contactado',M(12).subEstado==='Participando'&&!M(12).contactadoFecha&&M(12).bienvenidaPor==='Romina Espinoza');
  t('Caro excluida intacta',JSON.stringify(M(3))===caroAntes);
  __excl({}); inf=F.nvMigBienvInforme();
  t('idempotente (solo queda Caro)',inf.length===1&&inf[0].m.id===3);
  // falla en la migración revierte
  reset(); SUPER=true; S.members.push({id:11,nombre:'Diana',genero:'M',condicion:'Nuevo',estado:'Activo',subEstado:'Contactado',seguimientoId:50,seguimientoNombre:'Karina',contactadoPor:'Romina Espinoza',contactadoFecha:'2026-11-16T15:00:00.000Z',comentarios:[{texto:'Se envio mensaje',autor:'Romina Espinoza',ts:ts('2026-11-16T15:00:00Z')}],_ts:1});
  falla=true; const todo=canon(S.members); await F.cfgNvAplicarMigBienv();
  t('mig falla revierte todo',canon(S.members)===todo&&alerts.some(a=>a.includes('No se aplicó')));
  console.log(`bienvenida: ${ok} ok, ${fail} fallas`); process.exit(fail?1:0);
})();
