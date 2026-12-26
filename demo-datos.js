/* ════════════════════════════════════════════════════════════════════════════
   Datos de ejemplo de la DEMO de la App Ministerial — SOLO en la rama "demo" del repo.
   Todo es INVENTADO: ninguna persona, teléfono ni dirección es real.
   - window.VNG_DEMO_DOCS(hoy): arma un respaldo "vng-respaldo-2" (documentos con claves en texto JSON),
     con fechas relativas a "hoy" (asistencias de las últimas semanas, próximos domingos armados).
   - Botón "↺ Restablecer Demo" (solo Super Admin, solo en la dirección de la Demo).
   Lo usa el bloque DEMO del index (parche 2: demoPrepararArranque). Plan: claude/Traspaso_Demo_App_Ministerial.md
   ════════════════════════════════════════════════════════════════════════════ */
(function(){
'use strict';
var DEMO_HOST='app-ministerial-demo.vercel.app';
var VERSION_DATOS='2026-12-26a';

// ── Utilidades de fecha (hora local) ──
function d0(d){ var x=new Date(d); x.setHours(0,0,0,0); return x; }
function mas(d,n){ var x=new Date(d); x.setDate(x.getDate()+n); return x; }
function p2(n){ return (n<10?'0':'')+n; }
function iso(d){ return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate()); }           // AAAA-MM-DD
function aa(d){ return p2(d.getDate())+'/'+p2(d.getMonth()+1)+'/'+String(d.getFullYear()).slice(2); } // DD/MM/AA
function fnac(hoy,edad,dd,mm){ // DD/MM/AAAA con esa edad hoy
  var y=hoy.getFullYear()-edad, cumple=new Date(hoy.getFullYear(),mm-1,dd);
  if(cumple>hoy) y-=1;
  return p2(dd)+'/'+p2(mm)+'/'+y;
}
function proxDia(hoy,dow){ var x=d0(hoy); while(x.getDay()!==dow) x=mas(x,1); return x; }   // hoy o el próximo
function ultDia(hoy,dow){ var x=mas(d0(hoy),-1); while(x.getDay()!==dow) x=mas(x,-1); return x; } // el último ANTES de hoy
function tsDe(d,h){ var x=new Date(d); x.setHours(h||12,0,0,0); return x.getTime(); }
function isoTs(d,h){ return new Date(tsDe(d,h)).toISOString(); }

// ── Ids fijos (no chocan entre sí: Grupos y Comunidades NG comparten el campo grupoId) ──
var G={hombres:2001, mujeres:2002, matrimonios:2003, jovenes:2004};
var NG={ninos:2101, adolescentes:2102, jovenes:2103};
var MIN={pastoral:3001, adoracion:3002};
var AREA={musicos:3101, voces:3102, sonido:3103, multimedia:3104, conexion:3105, oracion:3106};
var EV={celebracion:4001, oracion:4002, retiro:4003, gHombres:4011, gMujeres:4012, gMatrimonios:4013, gJovenes:4014, ngNinos:4021, ngAdol:4022, ngJov:4023, cena:4031};

// ── Las 32 personas (aprobadas por Marito el 15/12/26) ──
// [id, nombre, apellido, genero, edad, dd, mm, condicion, grupoId, roles manuales, extra]
var P=[
  [1001,'Ricardo','Molina','H',58,12,3,'Miembro',G.matrimonios,['pastor']],
  [1002,'Silvia','Molina','M',55,27,8,'Miembro',G.matrimonios,['pastor']],
  [1003,'Andrés','Quiroga','H',41,5,6,'Miembro',G.hombres,[]],
  [1004,'Valeria','Ortiz','M',36,19,11,'Miembro',G.mujeres,[]],
  [1005,'Natalia','Herrera','M',44,2,2,'Miembro',G.mujeres,['contactar']],
  [1006,'Gabriel','Herrera','H',46,23,9,'Miembro',G.matrimonios,['contactar']],
  [1007,'Martín','Sosa','H',39,14,1,'Miembro',G.hombres,[]],
  [1008,'Laura','Benítez','M',33,30,4,'Miembro',G.mujeres,[]],
  [1009,'Diego','Ferreyra','H',31,8,10,'Miembro',G.matrimonios,[]],
  [1010,'Paula','Ferreyra','M',30,17,7,'Miembro',G.matrimonios,[]],
  [1011,'Tomás','Rinaldi','H',24,3,12,'Miembro',G.jovenes,[]],
  [1012,'Camila','Rojas','M',22,21,5,'Asistente Bautizado',G.jovenes,[]],
  [1013,'Federico','Luna','H',28,9,9,'Asistente Bautizado',G.jovenes,[]],
  [1014,'Julián','Paz','H',35,26,2,'Asistente Bautizado',G.hombres,[]],
  [1015,'Esteban','Vidal','H',50,11,8,'Miembro',G.hombres,[]],
  [1016,'Sofía','Acuña','M',19,6,3,'Asistente NO Bautizado',G.jovenes,[]],
  [1017,'Mónica','Ríos','M',62,15,10,'Miembro',G.mujeres,[]],
  [1018,'Hugo','Castro','H',67,28,6,'Miembro',G.hombres,[]],
  [1019,'Elena','Suárez','M',74,1,4,'Miembro',G.mujeres,[]],
  [1020,'Raúl','Medina','H',70,22,1,'Asistente Bautizado',G.hombres,[]],
  // Nuevos (Conexión)
  [1021,'Lucía','Carrizo','M',27,13,7,'Nuevo',null,[]],
  [1022,'Nicolás','Bravo','H',34,4,11,'Nuevo',null,[]],
  [1023,'Carolina','Godoy','M',45,29,9,'Nuevo',null,[]],
  [1024,'Javier','Ledesma','H',29,16,2,'Nuevo',null,[]],
  [1025,'Rocío','Peralta','M',38,7,12,'Nuevo',null,[]],
  [1026,'Matías','Correa','H',52,20,3,'Nuevo',G.hombres,[]],
  // Niños y adolescentes (NG)
  [1027,'Juana','Ferreyra','M',7,10,6,'Asistente NO Bautizado',NG.ninos,[]],
  [1028,'Bautista','Molina','H',10,25,4,'Asistente NO Bautizado',NG.ninos,[]],
  [1029,'Thiago','Ortiz','H',9,2,9,'Asistente NO Bautizado',NG.ninos,[]],
  [1030,'Mía','Herrera','M',13,18,1,'Asistente NO Bautizado',NG.adolescentes,[]],
  [1031,'Lautaro','Sosa','H',15,30,8,'Asistente NO Bautizado',NG.adolescentes,[]],
  [1032,'Abril','Quiroga','M',16,12,11,'Asistente Bautizado',NG.adolescentes,[]]
];
var BARRIOS=['Centro','Barrio Norte','Villa Esperanza','Los Álamos','San Martín','La Florida','Parque Sur'];
function nom(id){ var x=P.find(function(p){return p[0]===id;}); return x?x[1]+' '+x[2]:''; }

function personas(hoy){
  var T=tsDe(mas(hoy,-60));
  return P.map(function(p,i){
    var m={id:p[0], nombre:p[1], apellido:p[2], genero:p[3], fnac:fnac(hoy,p[4],p[5],p[6]),
      tel:'11 5555-01'+p2(i+1), dir:BARRIOS[i%BARRIOS.length], condicion:p[7], estado:'Activo',
      grupoId:p[8], roles:p[9].slice(), comentarios:[], cambios:[],
      fechaIngreso:p[7]==='Nuevo'?'':aa(mas(hoy,-(400+i*37))), _ts:T+i};
    return m;
  });
}

function armarPersonas(hoy){
  var M=personas(hoy), by={}; M.forEach(function(m){ by[m.id]=m; });
  var hace=function(n,h){ return isoTs(mas(hoy,-n),h||19); };
  // Sofía (Jóvenes) también participa de la Comunidad NG Jóvenes
  by[1016].grupoIds=[G.jovenes,NG.jovenes];
  // Fechas de conversión y bautismo (DD/MM/AA)
  by[1012].fechaConversion=aa(mas(hoy,-900)); by[1012].fechaBautismo=aa(mas(hoy,-700));
  by[1013].fechaConversion=aa(mas(hoy,-1500)); by[1013].fechaBautismo=aa(mas(hoy,-1300));
  by[1016].fechaConversion=aa(mas(hoy,-120));
  by[1032].fechaConversion=aa(mas(hoy,-400)); by[1032].fechaBautismo=aa(mas(hoy,-200));
  // Comentarios pastorales (Rebaños)
  by[1020].comentarios.push({texto:'Hace unas semanas que no viene: lo llamé y está con un tema de salud de la esposa. Pidió oración.',autor:'Martín Sosa',ts:tsDe(mas(hoy,-6),20),origen:'rebanos'});
  by[1014].comentarios.push({texto:'Se sumó a Músicos (teclado). Muy comprometido con los ensayos de los viernes.',autor:'Andrés Quiroga',ts:tsDe(mas(hoy,-30),21),origen:'rebanos'});
  // Historial de grupos: Matías entra a Hombres Centro; Federico pasó de Hombres a Jóvenes
  by[1026].cambios.push({tipo:'grupo',de:{p:null,x:[]},a:{p:G.hombres,x:[]},entra:[G.hombres],sale:[],nombres:{},tipos:{},ts:tsDe(mas(hoy,-25),20),autor:'Martín Sosa',motivo:'Alta desde Cargar Asistencia',auto:true,alta:true});
  by[1013].cambios.push({tipo:'grupo',de:{p:G.hombres,x:[]},a:{p:G.jovenes,x:[]},entra:[G.jovenes],sale:[G.hombres],nombres:{},tipos:{},ts:tsDe(mas(hoy,-150),20),autor:'Administrador Demo',motivo:'Prefiere el grupo de jóvenes por horario y edad.'});

  // ── Nuevos en las 5 etapas ──
  var nat='Natalia Herrera', gab='Gabriel Herrera';
  function nuevo(id,diasReg,como){ var m=by[id]; m.fechaRegistro=aa(mas(hoy,-diasReg)); m.origen='Web Nuevos Contactos'; m.comoNosConocio=como; m.cargadoPor=nat; m.subEstado='Ingresado'; m.subEstadoHistorial=[]; m.ts=hace(diasReg,12); return m; }
  function resp(m){ var r=m.genero==='M'?1005:1006; m.seguimientoId=r; m.seguimientoNombre=nom(r); }
  // Lucía: Visita, atrasada (sin bienvenida hace 12 días)
  nuevo(1021,12,'Invitación de una amiga');
  // Nicolás: Visita reciente
  nuevo(1022,2,'Redes sociales');
  // Carolina: Bienvenida
  var c=nuevo(1023,9,'Pasaba por la puerta'); c.subEstado='Bienvenida'; c.bienvenidaPor=nat; c.bienvenidaFecha=hace(8,18); resp(c);
  c.subEstadoHistorial=[{de:'Ingresado',a:'Bienvenida',autor:nat,fecha:c.bienvenidaFecha,comentario:'Le escribí por WhatsApp dándole la bienvenida. Respondió muy contenta.'}];
  c.comentarios.push({texto:'Le escribí por WhatsApp dándole la bienvenida. Respondió muy contenta.',autor:nat,ts:tsDe(mas(hoy,-8),18),origen:'conexion'});
  // Javier: Contactado, atrasado (último contacto hace 15 días)
  var j=nuevo(1024,24,'Familiar en la iglesia'); resp(j); j.subEstado='Contactado';
  j.bienvenidaPor=nat; j.bienvenidaFecha=hace(23,19); j.contactadoPor=gab; j.contactadoFecha=hace(15,20);
  j.subEstadoHistorial=[{de:'Ingresado',a:'Bienvenida',autor:nat,fecha:j.bienvenidaFecha,comentario:'Mensaje de bienvenida enviado. Vino con su primo Matías.'},
    {de:'Bienvenida',a:'Contactado',autor:gab,fecha:j.contactadoFecha,comentario:'Hablamos por teléfono: le interesa un grupo de hombres los martes.'}];
  j.comentarios.push({texto:'Mensaje de bienvenida enviado. Vino con su primo Matías.',autor:nat,ts:tsDe(mas(hoy,-23),19),origen:'conexion'},
    {texto:'Hablamos por teléfono: le interesa un grupo de hombres los martes.',autor:gab,ts:tsDe(mas(hoy,-15),20),origen:'conexion'});
  // Rocío: Sin respuesta
  var r=nuevo(1025,30,'Evento de Navidad'); resp(r); r.subEstado='SinRespuesta';
  r.bienvenidaPor=nat; r.bienvenidaFecha=hace(29,18);
  r.subEstadoHistorial=[{de:'Ingresado',a:'Bienvenida',autor:nat,fecha:r.bienvenidaFecha,comentario:'Le mandé la bienvenida y la invitación al grupo de mujeres.'},
    {de:'Bienvenida',a:'SinRespuesta',autor:nat,fecha:hace(10,19),comentario:'Tres mensajes y dos llamadas sin respuesta. Probamos de nuevo en un mes.'}];
  r.comentarios.push({texto:'Le mandé la bienvenida y la invitación al grupo de mujeres.',autor:nat,ts:tsDe(mas(hoy,-29),18),origen:'conexion'},
    {texto:'🔕 Sin respuesta: Tres mensajes y dos llamadas sin respuesta. Probamos de nuevo en un mes.',autor:nat,ts:tsDe(mas(hoy,-10),19),origen:'conexion'});
  // Matías: Participando (ya va a Hombres Centro; suma asistencias en los registros)
  var m=nuevo(1026,26,'Familiar en la iglesia'); resp(m); m.subEstado='Participando';
  m.bienvenidaPor=nat; m.bienvenidaFecha=hace(25,18); m.contactadoPor=gab; m.contactadoFecha=hace(22,20);
  m.subEstadoHistorial=[{de:'Ingresado',a:'Bienvenida',autor:nat,fecha:m.bienvenidaFecha,comentario:'Bienvenida enviada. Lo trajo su primo Javier.'},
    {de:'Bienvenida',a:'Contactado',autor:gab,fecha:m.contactadoFecha,comentario:'Lo llamé y lo invité al grupo de Martín los martes.'},
    {de:'Contactado',a:'Participando',autor:'Sistema',fecha:hace(4,22),comentario:'3 asistencias'}];
  return M;
}

// ── Grupos de Vida y Comunidades NG ──
function grupos(){
  return [
    {id:G.hombres, name:'Grupo Hombres Centro', type:'Hombres', facId:1007, facId2:null, dia:'Martes', horario:'20:00', estado:'Activo'},
    {id:G.mujeres, name:'Grupo Mujeres Norte', type:'Mujeres', facId:1008, facId2:null, dia:'Miércoles', horario:'19:30', estado:'Activo'},
    {id:G.matrimonios, name:'Grupo Matrimonios', type:'Mixto', facId:1009, facId2:1010, dia:'Viernes', horario:'21:00', estado:'Activo'},
    {id:G.jovenes, name:'Grupo Jóvenes', type:'Mixto', facId:1011, facId2:null, dia:'Sábado', horario:'18:00', estado:'Activo'}
  ];
}
function comunidades(T){
  return [
    {id:NG.ninos, name:'Niños', tipo:'Niños', dia:'Domingo', horario:'10:00', liderIds:[1010], colaboradorIds:[], estado:'Activo', _ts:T},
    {id:NG.adolescentes, name:'Adolescentes', tipo:'Adolescentes', dia:'Sábado', horario:'17:00', liderIds:[1008], colaboradorIds:[], estado:'Activo', _ts:T+1},
    {id:NG.jovenes, name:'Jóvenes', tipo:'Jóvenes', dia:'Sábado', horario:'20:00', liderIds:[1011], colaboradorIds:[1012], estado:'Activo', _ts:T+2}
  ];
}

// ── Asistencias de las últimas 9 semanas ──
// Patrón: 1 = presente. Cada persona tiene su constancia; Raúl dejó de venir hace 4 semanas (Reconectar).
var CONSTANCIA={1001:9,1002:9,1003:8,1004:7,1005:9,1006:8,1007:9,1008:9,1009:9,1010:8,1011:9,1012:8,1013:7,1014:8,1015:6,1016:6,1017:8,1018:7,1019:5,1020:5};
function presente(id,semana){ // semana 0 = la más reciente
  if(id===1020) return semana>=4&&semana%2===0;          // Raúl: nada en las últimas 4 semanas
  var c=CONSTANCIA[id]||7;
  return ((id*7+semana*3)%9)<c;
}
function registrosGdv(hoy,M){
  var out=[], dows={}; dows[G.hombres]=2; dows[G.mujeres]=3; dows[G.matrimonios]=5; dows[G.jovenes]=6;
  var fac={}; grupos().forEach(function(g){ fac[g.id]=g; });
  Object.keys(dows).forEach(function(gid){
    gid=Number(gid); var g=fac[gid], ult=ultDia(hoy,dows[gid]);
    for(var s=0;s<9;s++){
      var f=mas(ult,-7*s), at={};
      M.filter(function(m){ return m.grupoId===gid&&m.condicion!=='Nuevo'||(m.grupoIds||[]).indexOf(gid)>=0&&m.condicion!=='Nuevo'; }).forEach(function(m){
        at[m.id]={name:m.nombre+' '+m.apellido, genero:m.genero, state:presente(m.id,s)?'presente':'ausente'};
        if(m.id===g.facId||m.id===g.facId2) at[m.id].esFac=true;
      });
      // Matías (Nuevo) en Hombres Centro: presente en las últimas 3 semanas
      if(gid===G.hombres&&s<3) at[1026]={name:'Matías Correa', genero:'H', state:'presente'};
      out.push({id:tsDe(f,22)+gid, grupoId:gid, grupoName:g.name, groupType:g.type, facId:gid===G.hombres?9005:null, facName:nom(g.facId),
        fecha:iso(f), sinEncuentro:false, motivo:'', asistencia:at, visitsOther:[], visitsNew:[], ts:isoTs(f,22), _ts:tsDe(f,22)+gid});
    }
  });
  return out;
}
function registrosNg(hoy,M){
  var out=[], dows={}; dows[NG.ninos]=0; dows[NG.adolescentes]=6; dows[NG.jovenes]=6;
  var com={}; comunidades(0).forEach(function(c){ com[c.id]=c; });
  Object.keys(dows).forEach(function(cid){
    cid=Number(cid); var c=com[cid], ult=ultDia(hoy,dows[cid]);
    for(var s=0;s<8;s++){
      var f=mas(ult,-7*s), at={};
      M.filter(function(m){ return m.grupoId===cid||(m.grupoIds||[]).indexOf(cid)>=0; }).forEach(function(m){
        at[m.id]={name:m.nombre+' '+m.apellido, genero:m.genero, state:((m.id+s)%5)?'presente':'ausente', esLider:false};
      });
      c.liderIds.concat(c.colaboradorIds).forEach(function(id){ var m=M.find(function(x){return x.id===id;});
        at[id]={name:m.nombre+' '+m.apellido, genero:m.genero, state:'presente', esLider:c.liderIds.indexOf(id)>=0, esColab:c.colaboradorIds.indexOf(id)>=0}; });
      out.push({id:tsDe(f,21)+cid, comunidadId:cid, fecha:iso(f), encuentroNum:8-s, asistencia:at, visitsNew:[], sinEncuentro:false, ts:isoTs(f,21), _ts:tsDe(f,21)+cid});
    }
  });
  return out;
}

// ── Propósitos y Áreas de servicio ──
function propositos(T){
  return [
    {id:MIN.pastoral, nombre:'Pastoral', estado:'Activo', liderIds:[1001,1002], _ts:T},
    {id:MIN.adoracion, nombre:'Adoración', estado:'Activo', liderIds:[1003,1004], _ts:T+1}
  ];
}
function areas(T){
  function eq(ids,rol){ return ids.map(function(id){ return {personaId:id, rol:rol}; }); }
  return [
    {id:AREA.musicos, nombre:'Músicos', propositoId:MIN.adoracion, estado:'Activo', equipo:eq([1009,1013,1014,1011],'Integrante'), _ts:T},
    {id:AREA.voces, nombre:'Voces', propositoId:MIN.adoracion, estado:'Activo', equipo:eq([1004],'Coordinador/a').concat(eq([1012,1010],'Integrante')), _ts:T+1},
    {id:AREA.sonido, nombre:'Sonido', propositoId:MIN.adoracion, estado:'Activo', equipo:eq([1015],'Integrante'), _ts:T+2},
    {id:AREA.multimedia, nombre:'Multimedia', propositoId:MIN.adoracion, estado:'Activo', equipo:eq([1016],'Integrante'), _ts:T+3},
    {id:AREA.conexion, nombre:'Conexión', propositoId:MIN.pastoral, estado:'Activo', equipo:eq([1005,1006],'Coordinador/a').concat(eq([1017,1018],'Colaborador/a')), _ts:T+4},
    {id:AREA.oracion, nombre:'Oración', propositoId:MIN.pastoral, estado:'Activo', equipo:eq([1019],'Integrante'), _ts:T+5}
  ];
}

// ── Agenda ──
function evento(id,titulo,o){
  return Object.assign({id:id, titulo:titulo, descripcion:'', ministerioId:null, fecha:'', hora:'', lugar:'',
    tipoActividad:'habitual', tipoFecha:'unica', fechaDesde:'', fechaHasta:'', responsablesIds:[], mensajeAsignados:[],
    personasAsignadas:[], recordatorio:{activo:false,diasAntes:3}, recurrencia:{tipo:'semanal',hasta:''},
    estado:'Activo', creadoPor:'Administrador Demo', ts:0, _ts:0, excepciones:[], reemplazos:[], overrides:{}}, o);
}
function agenda(hoy,T){
  var inicio=mas(ultDia(hoy,0),-70);
  var ev=[
    evento(EV.celebracion,'Celebración del domingo',{fecha:iso(inicio), hora:'10:00', lugar:'Salón principal', ministerioId:MIN.pastoral, descripcion:'Celebración de toda la iglesia.'}),
    evento(EV.oracion,'Reunión de oración',{fecha:iso(mas(inicio,3)), hora:'20:00', lugar:'Salón principal', ministerioId:MIN.pastoral, responsablesIds:[1019]}),
    evento(EV.retiro,'Retiro de Matrimonios',{tipoActividad:'especial', recurrencia:{tipo:'ninguna'}, fecha:iso(mas(proxDia(hoy,6),21)), hora:'09:00', lugar:'Quinta Los Álamos', ministerioId:MIN.pastoral, responsablesIds:[1009,1010], descripcion:'Un día para los matrimonios de la iglesia.'}),
    evento(EV.cena,'Cena de fin de año',{tipoActividad:'especial', recurrencia:{tipo:'ninguna'}, fecha:iso(mas(proxDia(hoy,6),7)), hora:'20:30', lugar:'Salón principal', ministerioId:MIN.pastoral})
  ];
  var gr=grupos(), horas={Martes:2,'Miércoles':3,Viernes:5,'Sábado':6};
  gr.forEach(function(g,i){
    ev.push(evento([EV.gHombres,EV.gMujeres,EV.gMatrimonios,EV.gJovenes][i], g.name, {fecha:iso(mas(inicio,horas[g.dia])), hora:g.horario,
      responsablesIds:[g.facId].concat(g.facId2?[g.facId2]:[]), origenTipo:'gdv', origenId:g.id, creadoPor:'Sincronización automática'}));
  });
  var cs=comunidades(0), dn={Domingo:0,'Sábado':6};
  cs.forEach(function(c,i){
    ev.push(evento([EV.ngNinos,EV.ngAdol,EV.ngJov][i], c.name, {fecha:iso(mas(inicio,dn[c.dia])), hora:c.horario,
      responsablesIds:c.liderIds.slice(), origenTipo:'ng', origenId:c.id, creadoPor:'Sincronización automática'}));
  });
  // La reunión de oración está en pausa por las fiestas (muestra "⏸ Pausados")
  var o=ev[1], desde=iso(proxDia(hoy,3)), hasta=iso(mas(proxDia(hoy,3),21));
  o.pausas=[{desde:desde, hasta:hasta, por:'Ricardo Molina', ts:tsDe(mas(hoy,-2)), motivo:'Receso por las fiestas de fin de año.', hastaPrevio:''}];
  ev.forEach(function(e,i){ e.ts=T+i; e._ts=T+i; });
  return ev;
}

// ── Cronograma de Celebraciones (Adoración, Pastoral y Conexión) ──
var PUESTOS=[
  ['cp_dirige','Dirige','proposito',MIN.adoracion,'una',true,['celebracion','ensayo']],
  ['cp_voces','Voces','area',AREA.voces,'varias',true,['celebracion','ensayo']],
  ['cp_guitarra','Guitarra','area',AREA.musicos,'una',false,['celebracion','ensayo']],
  ['cp_bajo','Bajo','area',AREA.musicos,'una',false,['celebracion','ensayo']],
  ['cp_teclado','Teclado','area',AREA.musicos,'una',false,['celebracion','ensayo']],
  ['cp_bateria','Batería','area',AREA.musicos,'una',false,['celebracion','ensayo']],
  ['cp_percusion','Percusión','area',AREA.musicos,'una',false,['celebracion','ensayo']],
  ['cp_sonido','Sonido','area',AREA.sonido,'una',true,['celebracion','ensayo']],
  ['cp_multimedia','Multimedia','area',AREA.multimedia,'una',true,['celebracion','ensayo']],
  ['cp_mensaje','Mensaje','proposito',MIN.pastoral,'una',true,['celebracion']],
  ['cp_bienvenida','Bienvenida','proposito',MIN.pastoral,'varias',false,['celebracion']],
  ['cp_anuncios','Anuncios','proposito',MIN.pastoral,'una',true,['celebracion']],
  ['cp_especiales','Especiales','proposito',MIN.pastoral,'varias',false,['celebracion']],
  ['cp_anfitriones','Anfitriones','area',AREA.conexion,'varias',true,['celebracion']],
  ['cp_mesa','Mesa de Conexión','area',AREA.conexion,'varias',true,['celebracion']],
  ['cp_recepcion','Recepción','area',AREA.conexion,'varias',true,['celebracion']]
];
var CANCIONES=[
  ['cs01','Tu fidelidad me sostiene','G','mayor'],['cs02','Abrimos el corazón','D','mayor'],['cs03','Aquí estás','A','mayor'],
  ['cs04','Gracia que alcanza','E','mayor'],['cs05','Nuevo es tu amor','C','mayor'],['cs06','Mi refugio','Bb','mayor'],
  ['cs07','Canto de esperanza','F','mayor'],['cs08','Solo en vos','D','menor']
];
function cronograma(hoy,T){
  var t=T, nt=function(){ return ++t; };
  var puestos=PUESTOS.map(function(p,i){ return {id:p[0], nombre:p[1], respTipo:p[2], respId:p[3], cantidad:p[4], obligatorio:p[5],
    plantillas:p[6], llevaTitulo:p[0]==='cp_especiales', orden:i+1, activo:true, _ts:nt()}; });
  // zzzzzzz8: Bienvenida (después de Apertura) y Anuncios (antes de Ofrendas) son momentos propios de Pastoral
  puestos.forEach(function(p){
    if(p.id==='cp_bienvenida'){ p.grupo='pastoral'; p.aceptacion='no'; p.maxPersonas=2; p.enOrden={modo:'propio', pos:'despues', momento:'Apertura'}; }
    if(p.id==='cp_anuncios'){ p.grupo='pastoral'; p.aceptacion='no'; p.enOrden={modo:'propio', pos:'antes', momento:'Ofrendas'}; }
  });
  var repertorio=CANCIONES.map(function(c){ return {id:c[0], titulo:c[1], youtube:'', tonoHabitual:{nota:c[2],modo:c[3]}, activa:true, _ts:nt()}; });
  var dom1=proxDia(mas(hoy,1),0), dom2=mas(dom1,7);   // los dos próximos domingos (nunca hoy, así no "cierra" a las 00:00)
  var A1='cel_'+iso(dom1)+'_1000', A2='cel_'+iso(dom2)+'_1000';
  function act(id,f){ return {id:id, tipo:'celebracion', fecha:iso(f), horario:'10:00', nombre:'Celebración del domingo', eventoId:EV.celebracion, fechaOcurrencia:iso(f), plantilla:'celebracion', _ts:nt()}; }
  var acts=[act(A1,dom1), act(A2,dom2)];
  var asig=[], acept=[], seq=0;
  function a(actId,puestoId,personaId,o){
    var x=Object.assign({id:'dm_as'+(++seq), actId:actId, puestoId:puestoId, especialId:null, personaId:personaId,
      nombre:personaId?nom(personaId):'', nombreLibre:'', origen:'equipo', vigente:true, _ts:nt()}, o||{});
    asig.push(x); return x;
  }
  function ok(x,por){ acept.push({id:'dm_ac'+seq+'_'+acept.length, actId:x.actId, asigId:x.id, por:por||'persona', _ts:nt()}); }
  // Domingo 1: completo (Adoración con algunos pendientes y un pedido de cambio; Pastoral; Conexión)
  ok(a(A1,'cp_dirige',1003)); ok(a(A1,'cp_voces',1004)); ok(a(A1,'cp_voces',1012)); var pv=a(A1,'cp_voces',1010);
  ok(a(A1,'cp_guitarra',1009)); var bajo=a(A1,'cp_bajo',1013); ok(a(A1,'cp_teclado',1014),'lider'); ok(a(A1,'cp_bateria',1011));
  ok(a(A1,'cp_sonido',1015)); a(A1,'cp_multimedia',1016);
  a(A1,'cp_mensaje',1001,{origen:'rebanos'}); a(A1,'cp_anuncios',1002,{origen:'rebanos'});
  a(A1,'cp_bienvenida',1006,{origen:'rebanos'}); a(A1,'cp_bienvenida',1005,{origen:'rebanos'});
  a(A1,'cp_especiales',1008,{origen:'rebanos', especialId:'dm_es1'});
  a(A1,'cp_anfitriones',1017); a(A1,'cp_anfitriones',1006); a(A1,'cp_mesa',1018); a(A1,'cp_mesa',1005);
  a(A1,'cp_recepcion',null,{grupoId:G.hombres, grupoTipo:'gdv', nombre:'Grupo Hombres Centro', origen:'grupo'});
  var pedidos=[{id:'dm_pd1', actId:A1, puestoId:'cp_bajo', asigId:bajo.id, tipo:'no_puedo', motivo:'Ese domingo viajo a ver a mi familia.', estado:'pendiente',
    creadoPor:{userId:null, nombre:'Federico Luna'}, ts:tsDe(mas(hoy,-1),21), _ts:nt()}];
  // Domingo 2: a medio armar (para mostrar "Faltan")
  ok(a(A2,'cp_dirige',1004)); ok(a(A2,'cp_voces',1012)); a(A2,'cp_guitarra',1009); a(A2,'cp_sonido',1015);
  a(A2,'cp_mensaje',1002,{origen:'rebanos'}); a(A2,'cp_bienvenida',1001,{origen:'rebanos'});
  a(A2,'cp_recepcion',null,{grupoId:G.matrimonios, grupoTipo:'gdv', nombre:'Grupo Matrimonios', origen:'grupo'});
  var mensaje=[{id:'cmsj_'+A1, actId:A1, titulo:'Un lugar en la mesa', _ts:nt()}, {id:'cmsj_'+A2, actId:A2, titulo:'Esperanza que no defrauda', _ts:nt()}];
  var especiales=[{id:'dm_es1', actId:A1, titulo:'Presentación de los niños', antesDe:'Mensaje#1', indicacion:'Antes del Mensaje, unos 5 minutos.', orden:1, _ts:nt()}];
  // Orden del domingo 1 (con el Momento especial ubicado antes del Mensaje)
  // zzzzzzz8: Modelos de Orden (con nombre y hora de referencia). El domingo 1 se armó con el predeterminado;
  // el domingo 2 no tiene Orden, así se ve "Usar este modelo" con la vista previa.
  var MOD_DOM={id:'dm_mod_dom', nombre:'Celebración del domingo', predeterminado:true, momentos:[
    {nombre:'Apertura', esMusica:false, esMensaje:false, esAnuncios:false, hora:'10:00'},
    {nombre:'Canciones', esMusica:true, esMensaje:false, esAnuncios:false, hora:'10:05'},
    {nombre:'Ofrendas', esMusica:false, esMensaje:false, esAnuncios:false, hora:'10:25'},
    {nombre:'Canciones', esMusica:true, esMensaje:false, esAnuncios:false, hora:'10:35'},
    {nombre:'Mensaje', esMusica:false, esMensaje:true, esAnuncios:false, hora:'10:55'},
    {nombre:'Canción final', esMusica:true, esMensaje:false, esAnuncios:false, hora:'11:40'}]};
  var MOD_CENA={id:'dm_mod_cena', nombre:'Celebración con Santa Cena', predeterminado:false, momentos:[
    {nombre:'Apertura', esMusica:false, esMensaje:false, esAnuncios:false, hora:'10:00'},
    {nombre:'Canciones', esMusica:true, esMensaje:false, esAnuncios:false, hora:'10:05'},
    {nombre:'Ofrendas', esMusica:false, esMensaje:false, esAnuncios:false, hora:'10:25'},
    {nombre:'Mensaje', esMusica:false, esMensaje:true, esAnuncios:false, hora:'10:30'},
    {nombre:'Santa Cena', esMusica:true, esMensaje:false, esAnuncios:false, hora:'11:10'},
    {nombre:'Canción final', esMusica:true, esMensaje:false, esAnuncios:false, hora:'11:35'}]};
  var MOD_ORA={id:'dm_mod_oracion', nombre:'Reunión de oración', predeterminado:false, momentos:[
    {nombre:'Apertura', esMusica:false, esMensaje:false, esAnuncios:false, hora:'20:00'},
    {nombre:'Alabanza', esMusica:true, esMensaje:false, esAnuncios:false, hora:'20:05'},
    {nombre:'Palabra breve', esMusica:false, esMensaje:true, esAnuncios:false, hora:'20:20'},
    {nombre:'Oración en grupos', esMusica:false, esMensaje:false, esAnuncios:false, hora:'20:35'},
    {nombre:'Cierre', esMusica:true, esMensaje:false, esAnuncios:false, hora:'21:15'}]};
  var O=[['Apertura',false,false,'10:00','plantilla'],['Bienvenida',false,false,'','pastoral','cp_bienvenida'],['Canciones',true,false,'10:05','plantilla'],
    ['Anuncios',false,false,'','pastoral','cp_anuncios'],['Ofrendas',false,false,'10:25','plantilla'],['Canciones',true,false,'10:35','plantilla'],
    ['Presentación de los niños',false,false,'10:50','especial'],['Mensaje',false,true,'10:55','plantilla'],['Canción final',true,false,'11:40','plantilla']];
  var momentos=O.map(function(o,i){ var m={id:'dm_m'+(i+1), actId:A1, nombre:o[0], esMusica:o[1], esMensaje:o[2], hora:o[3], nota:'', origen:o[4], orden:i+1, _ts:nt()};
    if(o[4]==='especial') m.especialId='dm_es1';
    if(o[4]==='pastoral') m.puestoId=o[5];
    if(o[4]==='plantilla') m.modeloId=MOD_DOM.id;
    return m; });
  var items=[], it=0;
  function cancion(momId,cId,voz){ var c=CANCIONES.find(function(x){return x[0]===cId;});
    items.push({id:'dm_it'+(++it), actId:A1, momentoId:momId, cancionId:cId, orden:it, tono:{nota:c[2],modo:c[3]}, vozPersonaId:voz, vozNombre:nom(voz), _ts:nt()}); }
  cancion('dm_m3','cs01',1004); cancion('dm_m3','cs02',1012); cancion('dm_m3','cs03',1004);
  cancion('dm_m6','cs04',1010); cancion('dm_m6','cs05',1004); cancion('dm_m9','cs07',1012);
  var indic=[{id:'dm_ix1', actId:A1, momentoId:'dm_m7', puestoId:'cp_voces', texto:'Voces se ubican a un costado para dejar el escenario a los chicos.', orden:1, _ts:nt()},
    {id:'dm_ix2', actId:A1, momentoId:'dm_m8', puestoId:'cp_multimedia', texto:'Proyectar los versículos que pase el pastor.', orden:2, _ts:nt()}];
  var config={eventosCelebracion:[EV.celebracion], eventosActividad:[], propositoAdoracionId:MIN.adoracion, ordenHabitual:[MOD_DOM, MOD_CENA, MOD_ORA]};
  return {puestos:puestos, acts:acts, mensaje:mensaje, especiales:especiales, asig:asig, acept:acept, pedidos:pedidos,
    momentos:momentos, items:items, indic:indic, repertorio:repertorio, config:config};
}

// ── Funciones, usuarios, módulos y configuración ──
function funciones(T){
  var r=[
    ['super_admin','Super Admin','#1F4E79','Acceso total'],['pastor','Pastor / Pastora','#7C3AED','Liderazgo pastoral'],
    ['lider','Líder','#0369A1','Liderazgo de área'],['facilitador','Facilitador','#059669','Lidera un Grupo de Vida'],
    ['admin_gdv','Admin GdV','#D97706','Administración GdV'],['admin_disc','Admin Discipulado','#DC2626','Discipulado'],
    ['disc_n1','Discipulado N1','#0891B2','Nivel 1'],['disc_n2','Discipulado N2','#4F46E5','Nivel 2'],['disc_n3','Discipulado N3','#9333EA','Nivel 3'],
    ['contactar','Contactar','#D97706','Agrega nuevos contactos y se autoasigna seguimiento'],['admin_of','Admin Orient.Fam.','#BE185D','Orientación Familiar'],
    ['colaborador1783645248659','Colaborador NG','#0D9488','Colabora en una Comunidad de Nuevas Generaciones (automática)'],
    ['coord_area','Coordinador/a de Área','#B45309','Coordina un Área de servicio o Proyecto (automática)'],
    ['conexion_coord','Coordinador/a Conexión','#15803D','Coordinador/a del Área de servicio Conexión (automática)'],
    ['conexion_colab','Colaborador/a Conexión','#4D7C0F','Colaborador/a del Área de servicio Conexión (automática)'],
    ['tesoreria_coord','Coordinador/a Tesorería','#A16207','Coordinador/a del Área de servicio Tesorería — Responsable de Finanzas (automática)'],
    ['tesoreria_colab','Colaborador/a Tesorería','#CA8A04','Colaborador/a del Área de servicio Tesorería — carga sin ver (automática)'],
    ['base','Base','#6B7280','Función por defecto de quien no tiene otra']
  ].map(function(x,i){ return {id:x[0], name:x[1], color:x[2], desc:x[3], _ts:T+i}; });
  r.push({id:'lider_proposito', name:'Líder Propósito', color:'#9333EA', desc:'Lidera un Propósito (automática)', autoTipo:'lider_proposito', _ts:T+50});
  return r;
}
var USUARIOS=[
  [9001,'Administrador Demo','admin.demo','super_admin',null,null,'pbkdf2$150000$FEzW08SDCX2BJGHFIPPD6Q==$CQnjFsIOKB1zuFgEPP6isalOMoNtAx7x6dyXQ6mEpZU='],
  [9002,'Ricardo Molina','pastor.demo','pastor',null,1001,'pbkdf2$150000$FsxlcfhErwaFAptyAqGr2w==$6DzoyUHz47MW0WtQCnzfK8e7t0TzmgidYZevZZyDZ5Y='],
  [9003,'Andrés Quiroga','adoracion.demo','lider_proposito',null,1003,'pbkdf2$150000$6fXTi8BBvFiqOdUwGYOlVg==$+aSSsRktfKkt8pt0tX3fM7oPPYN5jfeRjpilq0X0uPE='],
  [9004,'Natalia Herrera','conexion.demo','conexion_coord',null,1005,'pbkdf2$150000$urLnYCeNbeXxr7UITe+mGw==$knxShzsgEdqsYViEWcFWHy490P17HwVLC1fR271gyxQ='],
  [9005,'Martín Sosa','facilitador.demo','facilitador',G.hombres,1007,'pbkdf2$150000$AZuMNPtlBtJ9+Xd6vgX5iw==$aUp2uL0SSnWELhcM8u4tV3HcEGLKQDCIkuVWub8gT2w=']
];
function usuarios(){ return USUARIOS.map(function(u){ return {id:u[0], name:u[1], user:u[2], role:u[3], groupId:u[4], memberId:u[5], passHash:u[6]}; }); }
function modulos(){ // mismos nombres y textos que la App (si faltan, la App los deja en blanco)
  return [{"key": "miembros", "name": "Rebaños", "desc": "Base centralizada de todos los miembros de la iglesia con sus roles, grupos y datos de contacto.", "activo": true}, {"key": "nuevos", "name": "Nuevos Contactos", "desc": "Seguimiento de personas nuevas en la iglesia. Primer contacto, integración y acompañamiento.", "activo": true}, {"key": "celeb", "name": "Asistencia Celebraciones", "desc": "Asistencia de las celebraciones del domingo: carga nominal o numérica, histórico y alerta de ausencias.", "activo": false}, {"key": "gdv", "name": "Grupos de Vida", "desc": "Control de asistencia semanal, facilitadores y dashboards de los grupos.", "activo": true}, {"key": "ng", "name": "Nuevas Generaciones", "desc": "Gestión de comunidades juveniles, adolescentes, niños y preadolescentes.", "activo": true}, {"key": "disc", "name": "Discipulado", "desc": "Seguimiento de niveles de discipulado. Pasos N1, N2 y N3 con asistencia y capítulos.", "activo": true}, {"key": "adoracion", "name": "Adoración", "desc": "Cronograma de Celebraciones: involucrados de cada actividad, orden de la celebración y ensayos.", "activo": true}, {"key": "of", "name": "Orientación Familiar", "desc": "Gestión de alumnos, asistencia, pagos y participación del curso.", "activo": false}, {"key": "agenda", "name": "Agenda Ministerial", "desc": "Calendario de eventos y actividades por Propósito, con recurrencia semanal o mensual.", "activo": true}, {"key": "equipo", "name": "Trabajo en Equipo", "desc": "Checklists colaborativos para organizar actividades: coordinadores, colaboradores y tareas asignadas.", "activo": false}, {"key": "fin", "name": "Finanzas", "desc": "Tesorería: ingresos, egresos y cierre mensual por cuenta. Todo cifrado: solo lo ve quien tiene la llave.", "activo": false}, {"key": "oracion", "name": "Motivos de Oración", "desc": "Motivos de oración de los Líderes de Propósito con los Pastores: conversación por motivo hasta cerrarlo.", "activo": false}, {"key": "formularios", "name": "Formularios de Trabajo", "desc": "Formularios semanales para Grupos de Vida, Nuevas Generaciones y Discipulado, con seguimiento por unidad y análisis.", "activo": false}, {"key": "config", "name": "Configuración", "desc": "Gestión de grupos, usuarios del sistema y roles. Solo accesible para Super Admin.", "activo": true}];
}
// ── Matriz de Permisos (la de la App por defecto + los casilleros del Cronograma como en la iglesia) ──
var PERMISOS={"pastor":{"comentarios_rebanos":"ejecuta","servicio_admin":"ejecuta","categoria_editar":"ejecuta","oracion_crear":"ejecuta","gdv_dashboard":"ejecuta","gdv_cargar":"ejecuta","gdv_registros":"ejecuta","miembros_ver":"ejecuta","miembros_editar":"ejecuta","nuevos":"ejecuta","of":"ejecuta","config":"ninguno","disc_dashboard":"ejecuta","disc_cargar":"ejecuta","disc_registros":"ejecuta","disc_pasos":"ninguno","disc_inscripciones":"ninguno","disc_scope_cursada":"ninguno","gdv_scope_grupo":"ninguno","ng_dashboard":"ejecuta","ng_cargar":"ejecuta","ng_registros":"ejecuta","ng_scope_grupo":"ninguno","agenda_ver":"ninguno","agenda_crear":"ninguno","equipo_ver":"ninguno","equipo_crear":"ninguno","formularios_ver":"ninguno","formularios_crear":"ninguno","nuevos_mensaje_wa":"ejecuta","agenda_mensaje_externo":"ejecuta","equipo_admin":"ejecuta","oracion_ver":"ejecuta","oracion_todos":"ejecuta","oracion_cerrar":"ejecuta","formularios_todos":"ejecuta","nuevos_contactar":"ejecuta","nuevos_gestionar":"ejecuta","nuevos_eliminar":"ninguno","nuevos_editar":"ejecuta","celeb_historico":"ejecuta","celeb_ausencias":"ejecuta","celeb_dashboard":"ejecuta","fin_ver":"ejecuta","fin_editar":"ejecuta","personas_hitos":"ejecuta","crono_home_involucrados":"ejecuta","crono_home_orden":"ejecuta","crono_asignar_pastoral":"ejecuta","crono_orden_editar":"ejecuta","gdv_fecha_libre":"ninguno","gdv_datos":"ejecuta","ng_ver_todas":"ninguno","ng_fecha_libre":"ninguno","ng_datos":"ejecuta","nuevos_exportar":"ejecuta","nuevos_ver_privados":"ejecuta","celeb_cargar":"ninguno","celeb_cerrar":"ninguno","celeb_editar":"ninguno","fin_cargar":"ninguno","fin_revisar":"ninguno","fin_config":"ninguno","fin_llave":"ninguno","fin_exportar":"ninguno","disc_encuentros_editar":"ejecuta","disc_revertir":"ninguno","disc_cursos":"ninguno","crono_asignar_adoracion":"ninguno","crono_asignar_conexion":"ninguno","crono_asignar_compa":"ninguno","crono_canciones":"ninguno","crono_config":"ninguno","crono_editar_cerrada":"ninguno","propositos_editar":"ninguno"},"lider":{"oracion_ver":"consulta","oracion_crear":"ejecuta","gdv_dashboard":"consulta","gdv_cargar":"ejecuta","gdv_registros":"consulta","miembros_ver":"consulta","miembros_editar":"ninguno","nuevos":"consulta","of":"ninguno","config":"ninguno","disc_dashboard":"consulta","disc_cargar":"ejecuta","disc_registros":"consulta","disc_pasos":"ninguno","disc_inscripciones":"ninguno","disc_scope_cursada":"ejecuta","gdv_scope_grupo":"ninguno","ng_dashboard":"consulta","ng_cargar":"ejecuta","ng_registros":"consulta","ng_scope_grupo":"ejecuta","agenda_ver":"ninguno","agenda_crear":"ninguno","equipo_ver":"ninguno","equipo_crear":"ninguno","formularios_ver":"ninguno","formularios_crear":"ninguno","gdv_fecha_libre":"ninguno","gdv_datos":"ejecuta","ng_ver_todas":"ninguno","ng_fecha_libre":"ninguno","ng_datos":"ejecuta","personas_hitos":"ninguno","nuevos_editar":"ejecuta","nuevos_contactar":"ninguno","nuevos_gestionar":"ninguno","nuevos_eliminar":"ninguno","nuevos_mensaje_wa":"ninguno","nuevos_exportar":"ninguno","nuevos_ver_privados":"ninguno","celeb_cargar":"ninguno","celeb_cerrar":"ninguno","celeb_historico":"ninguno","celeb_editar":"ninguno","celeb_ausencias":"ninguno","celeb_dashboard":"ninguno","fin_ver":"ninguno","fin_cargar":"ninguno","fin_revisar":"ninguno","fin_editar":"ninguno","fin_config":"ninguno","fin_llave":"ninguno","fin_exportar":"ninguno","disc_encuentros_editar":"ninguno","disc_revertir":"ninguno","disc_cursos":"ninguno","crono_home_involucrados":"ninguno","crono_home_orden":"ninguno","crono_asignar_adoracion":"ninguno","crono_asignar_conexion":"ninguno","crono_asignar_pastoral":"ninguno","crono_asignar_compa":"ninguno","crono_orden_editar":"ninguno","crono_canciones":"ninguno","crono_config":"ninguno","crono_editar_cerrada":"ninguno","agenda_mensaje_externo":"ninguno","equipo_admin":"ninguno","categoria_editar":"ninguno","comentarios_rebanos":"ninguno","propositos_editar":"ninguno","servicio_admin":"ninguno","oracion_todos":"ninguno","oracion_cerrar":"ninguno","formularios_todos":"ninguno"},"facilitador":{"oracion_ver":"consulta","oracion_crear":"ejecuta","gdv_dashboard":"consulta","gdv_cargar":"ejecuta","gdv_registros":"consulta","miembros_ver":"ninguno","miembros_editar":"ninguno","nuevos":"ninguno","of":"ninguno","config":"ninguno","disc_dashboard":"consulta","disc_cargar":"ejecuta","disc_registros":"consulta","disc_pasos":"ninguno","disc_inscripciones":"ninguno","disc_scope_cursada":"ejecuta","gdv_scope_grupo":"ejecuta","ng_dashboard":"ninguno","ng_cargar":"ejecuta","ng_registros":"ninguno","ng_scope_grupo":"ejecuta","agenda_ver":"ninguno","agenda_crear":"ninguno","equipo_ver":"ninguno","equipo_crear":"ninguno","formularios_ver":"ninguno","formularios_crear":"ninguno","gdv_fecha_libre":"ninguno","gdv_datos":"ejecuta","ng_ver_todas":"ninguno","ng_fecha_libre":"ninguno","ng_datos":"ejecuta","personas_hitos":"ninguno","nuevos_editar":"ninguno","nuevos_contactar":"ninguno","nuevos_gestionar":"ninguno","nuevos_eliminar":"ninguno","nuevos_mensaje_wa":"ninguno","nuevos_exportar":"ninguno","nuevos_ver_privados":"ninguno","celeb_cargar":"ninguno","celeb_cerrar":"ninguno","celeb_historico":"ninguno","celeb_editar":"ninguno","celeb_ausencias":"ninguno","celeb_dashboard":"ninguno","fin_ver":"ninguno","fin_cargar":"ninguno","fin_revisar":"ninguno","fin_editar":"ninguno","fin_config":"ninguno","fin_llave":"ninguno","fin_exportar":"ninguno","disc_encuentros_editar":"ninguno","disc_revertir":"ninguno","disc_cursos":"ninguno","crono_home_involucrados":"ninguno","crono_home_orden":"ninguno","crono_asignar_adoracion":"ninguno","crono_asignar_conexion":"ninguno","crono_asignar_pastoral":"ninguno","crono_asignar_compa":"ninguno","crono_orden_editar":"ninguno","crono_canciones":"ninguno","crono_config":"ninguno","crono_editar_cerrada":"ninguno","agenda_mensaje_externo":"ninguno","equipo_admin":"ninguno","categoria_editar":"ninguno","comentarios_rebanos":"ninguno","propositos_editar":"ninguno","servicio_admin":"ninguno","oracion_todos":"ninguno","oracion_cerrar":"ninguno","formularios_todos":"ninguno"},"admin_gdv":{"gdv_dashboard":"ejecuta","gdv_cargar":"ejecuta","gdv_registros":"ejecuta","miembros_ver":"ejecuta","miembros_editar":"ejecuta","nuevos":"ejecuta","of":"ninguno","config":"ninguno","disc_dashboard":"ninguno","disc_cargar":"ninguno","disc_registros":"ninguno","disc_pasos":"ninguno","disc_inscripciones":"ninguno","disc_scope_cursada":"ninguno","gdv_scope_grupo":"ninguno","ng_dashboard":"ejecuta","ng_cargar":"ejecuta","ng_registros":"ejecuta","ng_scope_grupo":"ninguno","agenda_ver":"ninguno","agenda_crear":"ninguno","equipo_ver":"ninguno","equipo_crear":"ninguno","formularios_ver":"ninguno","formularios_crear":"ninguno","gdv_fecha_libre":"ninguno","gdv_datos":"ejecuta","ng_ver_todas":"ninguno","ng_fecha_libre":"ninguno","ng_datos":"ejecuta","personas_hitos":"ninguno","nuevos_editar":"ejecuta","nuevos_contactar":"ejecuta","nuevos_gestionar":"ejecuta","nuevos_eliminar":"ninguno","nuevos_mensaje_wa":"ninguno","nuevos_exportar":"ejecuta","nuevos_ver_privados":"ejecuta","celeb_cargar":"ninguno","celeb_cerrar":"ninguno","celeb_historico":"ninguno","celeb_editar":"ninguno","celeb_ausencias":"ninguno","celeb_dashboard":"ninguno","fin_ver":"ninguno","fin_cargar":"ninguno","fin_revisar":"ninguno","fin_editar":"ninguno","fin_config":"ninguno","fin_llave":"ninguno","fin_exportar":"ninguno","disc_encuentros_editar":"ninguno","disc_revertir":"ninguno","disc_cursos":"ninguno","crono_home_involucrados":"ninguno","crono_home_orden":"ninguno","crono_asignar_adoracion":"ninguno","crono_asignar_conexion":"ninguno","crono_asignar_pastoral":"ninguno","crono_asignar_compa":"ninguno","crono_orden_editar":"ninguno","crono_canciones":"ninguno","crono_config":"ninguno","crono_editar_cerrada":"ninguno","agenda_mensaje_externo":"ninguno","equipo_admin":"ninguno","categoria_editar":"ninguno","comentarios_rebanos":"ninguno","propositos_editar":"ninguno","servicio_admin":"ninguno","oracion_ver":"ninguno","oracion_crear":"ninguno","oracion_todos":"ninguno","oracion_cerrar":"ninguno","formularios_todos":"ninguno"},"admin_disc":{"gdv_dashboard":"ninguno","gdv_cargar":"ninguno","gdv_registros":"ninguno","miembros_ver":"ejecuta","miembros_editar":"ninguno","nuevos":"ninguno","of":"ninguno","config":"ninguno","disc_dashboard":"ejecuta","disc_cargar":"ejecuta","disc_registros":"ejecuta","disc_pasos":"ejecuta","disc_inscripciones":"ejecuta","disc_scope_cursada":"ninguno","gdv_scope_grupo":"ninguno","ng_dashboard":"ninguno","ng_cargar":"ninguno","ng_registros":"ninguno","ng_scope_grupo":"ninguno","agenda_ver":"ninguno","agenda_crear":"ninguno","equipo_ver":"ninguno","equipo_crear":"ninguno","formularios_ver":"ninguno","formularios_crear":"ninguno","gdv_fecha_libre":"ninguno","gdv_datos":"ninguno","ng_ver_todas":"ninguno","ng_fecha_libre":"ninguno","ng_datos":"ninguno","personas_hitos":"ninguno","nuevos_editar":"ninguno","nuevos_contactar":"ninguno","nuevos_gestionar":"ninguno","nuevos_eliminar":"ninguno","nuevos_mensaje_wa":"ninguno","nuevos_exportar":"ninguno","nuevos_ver_privados":"ninguno","celeb_cargar":"ninguno","celeb_cerrar":"ninguno","celeb_historico":"ninguno","celeb_editar":"ninguno","celeb_ausencias":"ninguno","celeb_dashboard":"ninguno","fin_ver":"ninguno","fin_cargar":"ninguno","fin_revisar":"ninguno","fin_editar":"ninguno","fin_config":"ninguno","fin_llave":"ninguno","fin_exportar":"ninguno","disc_encuentros_editar":"ejecuta","disc_revertir":"ninguno","disc_cursos":"ninguno","crono_home_involucrados":"ninguno","crono_home_orden":"ninguno","crono_asignar_adoracion":"ninguno","crono_asignar_conexion":"ninguno","crono_asignar_pastoral":"ninguno","crono_asignar_compa":"ninguno","crono_orden_editar":"ninguno","crono_canciones":"ninguno","crono_config":"ninguno","crono_editar_cerrada":"ninguno","agenda_mensaje_externo":"ninguno","equipo_admin":"ninguno","categoria_editar":"ninguno","comentarios_rebanos":"ninguno","propositos_editar":"ninguno","servicio_admin":"ninguno","oracion_ver":"ninguno","oracion_crear":"ninguno","oracion_todos":"ninguno","oracion_cerrar":"ninguno","formularios_todos":"ninguno"},"admin_of":{"gdv_dashboard":"ninguno","gdv_cargar":"ninguno","gdv_registros":"ninguno","miembros_ver":"ninguno","miembros_editar":"ninguno","nuevos":"ninguno","of":"ejecuta","config":"ninguno","disc_dashboard":"ninguno","disc_cargar":"ninguno","disc_registros":"ninguno","disc_pasos":"ninguno","disc_inscripciones":"ninguno","disc_scope_cursada":"ninguno","gdv_scope_grupo":"ninguno","ng_dashboard":"ninguno","ng_cargar":"ninguno","ng_registros":"ninguno","ng_scope_grupo":"ninguno","agenda_ver":"ninguno","agenda_crear":"ninguno","equipo_ver":"ninguno","equipo_crear":"ninguno","formularios_ver":"ninguno","formularios_crear":"ninguno","gdv_fecha_libre":"ninguno","gdv_datos":"ninguno","ng_ver_todas":"ninguno","ng_fecha_libre":"ninguno","ng_datos":"ninguno","personas_hitos":"ninguno","nuevos_editar":"ninguno","nuevos_contactar":"ninguno","nuevos_gestionar":"ninguno","nuevos_eliminar":"ninguno","nuevos_mensaje_wa":"ninguno","nuevos_exportar":"ninguno","nuevos_ver_privados":"ninguno","celeb_cargar":"ninguno","celeb_cerrar":"ninguno","celeb_historico":"ninguno","celeb_editar":"ninguno","celeb_ausencias":"ninguno","celeb_dashboard":"ninguno","fin_ver":"ninguno","fin_cargar":"ninguno","fin_revisar":"ninguno","fin_editar":"ninguno","fin_config":"ninguno","fin_llave":"ninguno","fin_exportar":"ninguno","disc_encuentros_editar":"ninguno","disc_revertir":"ninguno","disc_cursos":"ninguno","crono_home_involucrados":"ninguno","crono_home_orden":"ninguno","crono_asignar_adoracion":"ninguno","crono_asignar_conexion":"ninguno","crono_asignar_pastoral":"ninguno","crono_asignar_compa":"ninguno","crono_orden_editar":"ninguno","crono_canciones":"ninguno","crono_config":"ninguno","crono_editar_cerrada":"ninguno","agenda_mensaje_externo":"ninguno","equipo_admin":"ninguno","categoria_editar":"ninguno","comentarios_rebanos":"ninguno","propositos_editar":"ninguno","servicio_admin":"ninguno","oracion_ver":"ninguno","oracion_crear":"ninguno","oracion_todos":"ninguno","oracion_cerrar":"ninguno","formularios_todos":"ninguno"},"disc_n1":{"gdv_dashboard":"ninguno","gdv_cargar":"ninguno","gdv_registros":"ninguno","miembros_ver":"ninguno","miembros_editar":"ninguno","nuevos":"ninguno","of":"ninguno","config":"ninguno","disc_dashboard":"consulta","disc_cargar":"ejecuta","disc_registros":"consulta","disc_pasos":"ninguno","disc_inscripciones":"ninguno","disc_scope_cursada":"ejecuta","gdv_scope_grupo":"ninguno","ng_dashboard":"ninguno","ng_cargar":"ninguno","ng_registros":"ninguno","ng_scope_grupo":"ninguno","agenda_ver":"ninguno","agenda_crear":"ninguno","equipo_ver":"ninguno","equipo_crear":"ninguno","formularios_ver":"ninguno","formularios_crear":"ninguno","gdv_fecha_libre":"ninguno","gdv_datos":"ninguno","ng_ver_todas":"ninguno","ng_fecha_libre":"ninguno","ng_datos":"ninguno","personas_hitos":"ninguno","nuevos_editar":"ninguno","nuevos_contactar":"ninguno","nuevos_gestionar":"ninguno","nuevos_eliminar":"ninguno","nuevos_mensaje_wa":"ninguno","nuevos_exportar":"ninguno","nuevos_ver_privados":"ninguno","celeb_cargar":"ninguno","celeb_cerrar":"ninguno","celeb_historico":"ninguno","celeb_editar":"ninguno","celeb_ausencias":"ninguno","celeb_dashboard":"ninguno","fin_ver":"ninguno","fin_cargar":"ninguno","fin_revisar":"ninguno","fin_editar":"ninguno","fin_config":"ninguno","fin_llave":"ninguno","fin_exportar":"ninguno","disc_encuentros_editar":"ninguno","disc_revertir":"ninguno","disc_cursos":"ninguno","crono_home_involucrados":"ninguno","crono_home_orden":"ninguno","crono_asignar_adoracion":"ninguno","crono_asignar_conexion":"ninguno","crono_asignar_pastoral":"ninguno","crono_asignar_compa":"ninguno","crono_orden_editar":"ninguno","crono_canciones":"ninguno","crono_config":"ninguno","crono_editar_cerrada":"ninguno","agenda_mensaje_externo":"ninguno","equipo_admin":"ninguno","categoria_editar":"ninguno","comentarios_rebanos":"ninguno","propositos_editar":"ninguno","servicio_admin":"ninguno","oracion_ver":"ninguno","oracion_crear":"ninguno","oracion_todos":"ninguno","oracion_cerrar":"ninguno","formularios_todos":"ninguno"},"disc_n2":{"gdv_dashboard":"ninguno","gdv_cargar":"ninguno","gdv_registros":"ninguno","miembros_ver":"ninguno","miembros_editar":"ninguno","nuevos":"ninguno","of":"ninguno","config":"ninguno","disc_dashboard":"consulta","disc_cargar":"ejecuta","disc_registros":"consulta","disc_pasos":"ninguno","disc_inscripciones":"ninguno","disc_scope_cursada":"ejecuta","gdv_scope_grupo":"ninguno","ng_dashboard":"ninguno","ng_cargar":"ninguno","ng_registros":"ninguno","ng_scope_grupo":"ninguno","agenda_ver":"ninguno","agenda_crear":"ninguno","equipo_ver":"ninguno","equipo_crear":"ninguno","formularios_ver":"ninguno","formularios_crear":"ninguno","gdv_fecha_libre":"ninguno","gdv_datos":"ninguno","ng_ver_todas":"ninguno","ng_fecha_libre":"ninguno","ng_datos":"ninguno","personas_hitos":"ninguno","nuevos_editar":"ninguno","nuevos_contactar":"ninguno","nuevos_gestionar":"ninguno","nuevos_eliminar":"ninguno","nuevos_mensaje_wa":"ninguno","nuevos_exportar":"ninguno","nuevos_ver_privados":"ninguno","celeb_cargar":"ninguno","celeb_cerrar":"ninguno","celeb_historico":"ninguno","celeb_editar":"ninguno","celeb_ausencias":"ninguno","celeb_dashboard":"ninguno","fin_ver":"ninguno","fin_cargar":"ninguno","fin_revisar":"ninguno","fin_editar":"ninguno","fin_config":"ninguno","fin_llave":"ninguno","fin_exportar":"ninguno","disc_encuentros_editar":"ninguno","disc_revertir":"ninguno","disc_cursos":"ninguno","crono_home_involucrados":"ninguno","crono_home_orden":"ninguno","crono_asignar_adoracion":"ninguno","crono_asignar_conexion":"ninguno","crono_asignar_pastoral":"ninguno","crono_asignar_compa":"ninguno","crono_orden_editar":"ninguno","crono_canciones":"ninguno","crono_config":"ninguno","crono_editar_cerrada":"ninguno","agenda_mensaje_externo":"ninguno","equipo_admin":"ninguno","categoria_editar":"ninguno","comentarios_rebanos":"ninguno","propositos_editar":"ninguno","servicio_admin":"ninguno","oracion_ver":"ninguno","oracion_crear":"ninguno","oracion_todos":"ninguno","oracion_cerrar":"ninguno","formularios_todos":"ninguno"},"disc_n3":{"gdv_dashboard":"ninguno","gdv_cargar":"ninguno","gdv_registros":"ninguno","miembros_ver":"ninguno","miembros_editar":"ninguno","nuevos":"ninguno","of":"ninguno","config":"ninguno","disc_dashboard":"consulta","disc_cargar":"ejecuta","disc_registros":"consulta","disc_pasos":"ninguno","disc_inscripciones":"ninguno","disc_scope_cursada":"ejecuta","gdv_scope_grupo":"ninguno","ng_dashboard":"ninguno","ng_cargar":"ninguno","ng_registros":"ninguno","ng_scope_grupo":"ninguno","agenda_ver":"ninguno","agenda_crear":"ninguno","equipo_ver":"ninguno","equipo_crear":"ninguno","formularios_ver":"ninguno","formularios_crear":"ninguno","gdv_fecha_libre":"ninguno","gdv_datos":"ninguno","ng_ver_todas":"ninguno","ng_fecha_libre":"ninguno","ng_datos":"ninguno","personas_hitos":"ninguno","nuevos_editar":"ninguno","nuevos_contactar":"ninguno","nuevos_gestionar":"ninguno","nuevos_eliminar":"ninguno","nuevos_mensaje_wa":"ninguno","nuevos_exportar":"ninguno","nuevos_ver_privados":"ninguno","celeb_cargar":"ninguno","celeb_cerrar":"ninguno","celeb_historico":"ninguno","celeb_editar":"ninguno","celeb_ausencias":"ninguno","celeb_dashboard":"ninguno","fin_ver":"ninguno","fin_cargar":"ninguno","fin_revisar":"ninguno","fin_editar":"ninguno","fin_config":"ninguno","fin_llave":"ninguno","fin_exportar":"ninguno","disc_encuentros_editar":"ninguno","disc_revertir":"ninguno","disc_cursos":"ninguno","crono_home_involucrados":"ninguno","crono_home_orden":"ninguno","crono_asignar_adoracion":"ninguno","crono_asignar_conexion":"ninguno","crono_asignar_pastoral":"ninguno","crono_asignar_compa":"ninguno","crono_orden_editar":"ninguno","crono_canciones":"ninguno","crono_config":"ninguno","crono_editar_cerrada":"ninguno","agenda_mensaje_externo":"ninguno","equipo_admin":"ninguno","categoria_editar":"ninguno","comentarios_rebanos":"ninguno","propositos_editar":"ninguno","servicio_admin":"ninguno","oracion_ver":"ninguno","oracion_crear":"ninguno","oracion_todos":"ninguno","oracion_cerrar":"ninguno","formularios_todos":"ninguno"},"conexion_coord":{"nuevos":"ejecuta","nuevos_editar":"ejecuta","nuevos_contactar":"ejecuta","nuevos_gestionar":"ejecuta","nuevos_eliminar":"ninguno","nuevos_mensaje_wa":"ejecuta","nuevos_exportar":"ejecuta","nuevos_ver_privados":"ejecuta","celeb_cargar":"ejecuta","celeb_cerrar":"ejecuta","celeb_historico":"ejecuta","celeb_editar":"ejecuta","celeb_ausencias":"ejecuta","celeb_dashboard":"ejecuta","personas_hitos":"ejecuta","crono_home_involucrados":"ejecuta","crono_home_orden":"ejecuta","crono_asignar_conexion":"ejecuta","gdv_dashboard":"ninguno","gdv_cargar":"ninguno","gdv_registros":"ninguno","gdv_scope_grupo":"ninguno","gdv_fecha_libre":"ninguno","gdv_datos":"ninguno","ng_dashboard":"ninguno","ng_cargar":"ninguno","ng_registros":"ninguno","ng_ver_todas":"ninguno","ng_fecha_libre":"ninguno","ng_datos":"ninguno","miembros_ver":"ninguno","miembros_editar":"ninguno","fin_ver":"ninguno","fin_cargar":"ninguno","fin_revisar":"ninguno","fin_editar":"ninguno","fin_config":"ninguno","fin_llave":"ninguno","fin_exportar":"ninguno","of":"ninguno","disc_dashboard":"ninguno","disc_cargar":"ninguno","disc_registros":"ninguno","disc_pasos":"ninguno","disc_inscripciones":"ninguno","disc_encuentros_editar":"ninguno","disc_revertir":"ninguno","disc_cursos":"ninguno","disc_scope_cursada":"ninguno","crono_asignar_adoracion":"ninguno","crono_asignar_pastoral":"ninguno","crono_asignar_compa":"ninguno","crono_orden_editar":"ninguno","crono_canciones":"ninguno","crono_config":"ninguno","crono_editar_cerrada":"ninguno","config":"ninguno","agenda_ver":"ninguno","agenda_crear":"ninguno","agenda_mensaje_externo":"ninguno","equipo_ver":"ninguno","equipo_crear":"ninguno","equipo_admin":"ninguno","categoria_editar":"ninguno","comentarios_rebanos":"ninguno","propositos_editar":"ninguno","servicio_admin":"ninguno","oracion_ver":"ninguno","oracion_crear":"ninguno","oracion_todos":"ninguno","oracion_cerrar":"ninguno","formularios_ver":"ninguno","formularios_crear":"ninguno","formularios_todos":"ninguno"},"conexion_colab":{"nuevos":"ejecuta","nuevos_editar":"ejecuta","nuevos_contactar":"ejecuta","nuevos_gestionar":"ninguno","nuevos_eliminar":"ninguno","nuevos_mensaje_wa":"ninguno","nuevos_exportar":"ninguno","nuevos_ver_privados":"ejecuta","celeb_cargar":"ejecuta","celeb_historico":"ejecuta","celeb_dashboard":"ejecuta","gdv_dashboard":"ninguno","gdv_cargar":"ninguno","gdv_registros":"ninguno","gdv_scope_grupo":"ninguno","gdv_fecha_libre":"ninguno","gdv_datos":"ninguno","ng_dashboard":"ninguno","ng_cargar":"ninguno","ng_registros":"ninguno","ng_ver_todas":"ninguno","ng_fecha_libre":"ninguno","ng_datos":"ninguno","miembros_ver":"ninguno","miembros_editar":"ninguno","personas_hitos":"ninguno","celeb_cerrar":"ninguno","celeb_editar":"ninguno","celeb_ausencias":"ninguno","fin_ver":"ninguno","fin_cargar":"ninguno","fin_revisar":"ninguno","fin_editar":"ninguno","fin_config":"ninguno","fin_llave":"ninguno","fin_exportar":"ninguno","of":"ninguno","disc_dashboard":"ninguno","disc_cargar":"ninguno","disc_registros":"ninguno","disc_pasos":"ninguno","disc_inscripciones":"ninguno","disc_encuentros_editar":"ninguno","disc_revertir":"ninguno","disc_cursos":"ninguno","disc_scope_cursada":"ninguno","crono_home_involucrados":"ninguno","crono_home_orden":"ninguno","crono_asignar_adoracion":"ninguno","crono_asignar_conexion":"ninguno","crono_asignar_pastoral":"ninguno","crono_asignar_compa":"ninguno","crono_orden_editar":"ninguno","crono_canciones":"ninguno","crono_config":"ninguno","crono_editar_cerrada":"ninguno","config":"ninguno","agenda_ver":"ninguno","agenda_crear":"ninguno","agenda_mensaje_externo":"ninguno","equipo_ver":"ninguno","equipo_crear":"ninguno","equipo_admin":"ninguno","categoria_editar":"ninguno","comentarios_rebanos":"ninguno","propositos_editar":"ninguno","servicio_admin":"ninguno","oracion_ver":"ninguno","oracion_crear":"ninguno","oracion_todos":"ninguno","oracion_cerrar":"ninguno","formularios_ver":"ninguno","formularios_crear":"ninguno","formularios_todos":"ninguno"},"tesoreria_coord":{"fin_ver":"ejecuta","fin_cargar":"ejecuta","fin_revisar":"ejecuta","fin_editar":"ejecuta","fin_config":"ejecuta","fin_llave":"ejecuta","fin_exportar":"ninguno","gdv_dashboard":"ninguno","gdv_cargar":"ninguno","gdv_registros":"ninguno","gdv_scope_grupo":"ninguno","gdv_fecha_libre":"ninguno","gdv_datos":"ninguno","ng_dashboard":"ninguno","ng_cargar":"ninguno","ng_registros":"ninguno","ng_ver_todas":"ninguno","ng_fecha_libre":"ninguno","ng_datos":"ninguno","miembros_ver":"ninguno","miembros_editar":"ninguno","personas_hitos":"ninguno","nuevos":"ninguno","nuevos_editar":"ninguno","nuevos_contactar":"ninguno","nuevos_gestionar":"ninguno","nuevos_eliminar":"ninguno","nuevos_mensaje_wa":"ninguno","nuevos_exportar":"ninguno","nuevos_ver_privados":"ninguno","celeb_cargar":"ninguno","celeb_cerrar":"ninguno","celeb_historico":"ninguno","celeb_editar":"ninguno","celeb_ausencias":"ninguno","celeb_dashboard":"ninguno","of":"ninguno","disc_dashboard":"ninguno","disc_cargar":"ninguno","disc_registros":"ninguno","disc_pasos":"ninguno","disc_inscripciones":"ninguno","disc_encuentros_editar":"ninguno","disc_revertir":"ninguno","disc_cursos":"ninguno","disc_scope_cursada":"ninguno","crono_home_involucrados":"ninguno","crono_home_orden":"ninguno","crono_asignar_adoracion":"ninguno","crono_asignar_conexion":"ninguno","crono_asignar_pastoral":"ninguno","crono_asignar_compa":"ninguno","crono_orden_editar":"ninguno","crono_canciones":"ninguno","crono_config":"ninguno","crono_editar_cerrada":"ninguno","config":"ninguno","agenda_ver":"ninguno","agenda_crear":"ninguno","agenda_mensaje_externo":"ninguno","equipo_ver":"ninguno","equipo_crear":"ninguno","equipo_admin":"ninguno","categoria_editar":"ninguno","comentarios_rebanos":"ninguno","propositos_editar":"ninguno","servicio_admin":"ninguno","oracion_ver":"ninguno","oracion_crear":"ninguno","oracion_todos":"ninguno","oracion_cerrar":"ninguno","formularios_ver":"ninguno","formularios_crear":"ninguno","formularios_todos":"ninguno"},"tesoreria_colab":{"fin_cargar":"ejecuta","gdv_dashboard":"ninguno","gdv_cargar":"ninguno","gdv_registros":"ninguno","gdv_scope_grupo":"ninguno","gdv_fecha_libre":"ninguno","gdv_datos":"ninguno","ng_dashboard":"ninguno","ng_cargar":"ninguno","ng_registros":"ninguno","ng_ver_todas":"ninguno","ng_fecha_libre":"ninguno","ng_datos":"ninguno","miembros_ver":"ninguno","miembros_editar":"ninguno","personas_hitos":"ninguno","nuevos":"ninguno","nuevos_editar":"ninguno","nuevos_contactar":"ninguno","nuevos_gestionar":"ninguno","nuevos_eliminar":"ninguno","nuevos_mensaje_wa":"ninguno","nuevos_exportar":"ninguno","nuevos_ver_privados":"ninguno","celeb_cargar":"ninguno","celeb_cerrar":"ninguno","celeb_historico":"ninguno","celeb_editar":"ninguno","celeb_ausencias":"ninguno","celeb_dashboard":"ninguno","fin_ver":"ninguno","fin_revisar":"ninguno","fin_editar":"ninguno","fin_config":"ninguno","fin_llave":"ninguno","fin_exportar":"ninguno","of":"ninguno","disc_dashboard":"ninguno","disc_cargar":"ninguno","disc_registros":"ninguno","disc_pasos":"ninguno","disc_inscripciones":"ninguno","disc_encuentros_editar":"ninguno","disc_revertir":"ninguno","disc_cursos":"ninguno","disc_scope_cursada":"ninguno","crono_home_involucrados":"ninguno","crono_home_orden":"ninguno","crono_asignar_adoracion":"ninguno","crono_asignar_conexion":"ninguno","crono_asignar_pastoral":"ninguno","crono_asignar_compa":"ninguno","crono_orden_editar":"ninguno","crono_canciones":"ninguno","crono_config":"ninguno","crono_editar_cerrada":"ninguno","config":"ninguno","agenda_ver":"ninguno","agenda_crear":"ninguno","agenda_mensaje_externo":"ninguno","equipo_ver":"ninguno","equipo_crear":"ninguno","equipo_admin":"ninguno","categoria_editar":"ninguno","comentarios_rebanos":"ninguno","propositos_editar":"ninguno","servicio_admin":"ninguno","oracion_ver":"ninguno","oracion_crear":"ninguno","oracion_todos":"ninguno","oracion_cerrar":"ninguno","formularios_ver":"ninguno","formularios_crear":"ninguno","formularios_todos":"ninguno"},"contactar":{"gdv_dashboard":"ninguno","gdv_cargar":"ninguno","gdv_registros":"ninguno","miembros_ver":"ninguno","miembros_editar":"ninguno","nuevos":"ejecuta","of":"ninguno","config":"ninguno","disc_dashboard":"ninguno","disc_cargar":"ninguno","disc_registros":"ninguno","disc_pasos":"ninguno","disc_inscripciones":"ninguno","disc_scope_cursada":"ninguno","gdv_scope_grupo":"ninguno","ng_dashboard":"ninguno","ng_cargar":"ninguno","ng_registros":"ninguno","ng_scope_grupo":"ninguno","agenda_ver":"ninguno","agenda_crear":"ninguno","equipo_ver":"ninguno","equipo_crear":"ninguno","formularios_ver":"ninguno","formularios_crear":"ninguno","nuevos_contactar":"ejecuta","nuevos_gestionar":"ninguno","nuevos_eliminar":"ninguno","gdv_fecha_libre":"ninguno","gdv_datos":"ninguno","ng_ver_todas":"ninguno","ng_fecha_libre":"ninguno","ng_datos":"ninguno","personas_hitos":"ninguno","nuevos_editar":"ejecuta","nuevos_mensaje_wa":"ninguno","nuevos_exportar":"ninguno","nuevos_ver_privados":"ejecuta","celeb_cargar":"ninguno","celeb_cerrar":"ninguno","celeb_historico":"ninguno","celeb_editar":"ninguno","celeb_ausencias":"ninguno","celeb_dashboard":"ninguno","fin_ver":"ninguno","fin_cargar":"ninguno","fin_revisar":"ninguno","fin_editar":"ninguno","fin_config":"ninguno","fin_llave":"ninguno","fin_exportar":"ninguno","disc_encuentros_editar":"ninguno","disc_revertir":"ninguno","disc_cursos":"ninguno","crono_home_involucrados":"ninguno","crono_home_orden":"ninguno","crono_asignar_adoracion":"ninguno","crono_asignar_conexion":"ninguno","crono_asignar_pastoral":"ninguno","crono_asignar_compa":"ninguno","crono_orden_editar":"ninguno","crono_canciones":"ninguno","crono_config":"ninguno","crono_editar_cerrada":"ninguno","agenda_mensaje_externo":"ninguno","equipo_admin":"ninguno","categoria_editar":"ninguno","comentarios_rebanos":"ninguno","propositos_editar":"ninguno","servicio_admin":"ninguno","oracion_ver":"ninguno","oracion_crear":"ninguno","oracion_todos":"ninguno","oracion_cerrar":"ninguno","formularios_todos":"ninguno"},"super_admin":{"gdv_dashboard":"ninguno","gdv_cargar":"ninguno","gdv_registros":"ninguno","gdv_scope_grupo":"ninguno","gdv_fecha_libre":"ninguno","gdv_datos":"ninguno","ng_dashboard":"ninguno","ng_cargar":"ninguno","ng_registros":"ninguno","ng_ver_todas":"ninguno","ng_fecha_libre":"ninguno","ng_datos":"ninguno","miembros_ver":"ninguno","miembros_editar":"ninguno","personas_hitos":"ninguno","nuevos":"ninguno","nuevos_editar":"ninguno","nuevos_contactar":"ninguno","nuevos_gestionar":"ninguno","nuevos_eliminar":"ninguno","nuevos_mensaje_wa":"ninguno","nuevos_exportar":"ninguno","nuevos_ver_privados":"ninguno","celeb_cargar":"ninguno","celeb_cerrar":"ninguno","celeb_historico":"ninguno","celeb_editar":"ninguno","celeb_ausencias":"ninguno","celeb_dashboard":"ninguno","fin_ver":"ninguno","fin_cargar":"ninguno","fin_revisar":"ninguno","fin_editar":"ninguno","fin_config":"ninguno","fin_llave":"ninguno","fin_exportar":"ninguno","of":"ninguno","disc_dashboard":"ninguno","disc_cargar":"ninguno","disc_registros":"ninguno","disc_pasos":"ninguno","disc_inscripciones":"ninguno","disc_encuentros_editar":"ninguno","disc_revertir":"ninguno","disc_cursos":"ninguno","disc_scope_cursada":"ninguno","crono_home_involucrados":"ninguno","crono_home_orden":"ninguno","crono_asignar_adoracion":"ninguno","crono_asignar_conexion":"ninguno","crono_asignar_pastoral":"ninguno","crono_asignar_compa":"ninguno","crono_orden_editar":"ninguno","crono_canciones":"ninguno","crono_config":"ninguno","crono_editar_cerrada":"ninguno","config":"ninguno","agenda_ver":"ninguno","agenda_crear":"ninguno","agenda_mensaje_externo":"ninguno","equipo_ver":"ninguno","equipo_crear":"ninguno","equipo_admin":"ninguno","categoria_editar":"ninguno","comentarios_rebanos":"ninguno","propositos_editar":"ninguno","servicio_admin":"ninguno","oracion_ver":"ninguno","oracion_crear":"ninguno","oracion_todos":"ninguno","oracion_cerrar":"ninguno","formularios_ver":"ninguno","formularios_crear":"ninguno","formularios_todos":"ninguno"},"colaborador1783645248659":{"gdv_dashboard":"ninguno","gdv_cargar":"ninguno","gdv_registros":"ninguno","gdv_scope_grupo":"ninguno","gdv_fecha_libre":"ninguno","gdv_datos":"ninguno","ng_dashboard":"ninguno","ng_cargar":"ninguno","ng_registros":"ninguno","ng_ver_todas":"ninguno","ng_fecha_libre":"ninguno","ng_datos":"ninguno","miembros_ver":"ninguno","miembros_editar":"ninguno","personas_hitos":"ninguno","nuevos":"ninguno","nuevos_editar":"ninguno","nuevos_contactar":"ninguno","nuevos_gestionar":"ninguno","nuevos_eliminar":"ninguno","nuevos_mensaje_wa":"ninguno","nuevos_exportar":"ninguno","nuevos_ver_privados":"ninguno","celeb_cargar":"ninguno","celeb_cerrar":"ninguno","celeb_historico":"ninguno","celeb_editar":"ninguno","celeb_ausencias":"ninguno","celeb_dashboard":"ninguno","fin_ver":"ninguno","fin_cargar":"ninguno","fin_revisar":"ninguno","fin_editar":"ninguno","fin_config":"ninguno","fin_llave":"ninguno","fin_exportar":"ninguno","of":"ninguno","disc_dashboard":"ninguno","disc_cargar":"ninguno","disc_registros":"ninguno","disc_pasos":"ninguno","disc_inscripciones":"ninguno","disc_encuentros_editar":"ninguno","disc_revertir":"ninguno","disc_cursos":"ninguno","disc_scope_cursada":"ninguno","crono_home_involucrados":"ninguno","crono_home_orden":"ninguno","crono_asignar_adoracion":"ninguno","crono_asignar_conexion":"ninguno","crono_asignar_pastoral":"ninguno","crono_asignar_compa":"ninguno","crono_orden_editar":"ninguno","crono_canciones":"ninguno","crono_config":"ninguno","crono_editar_cerrada":"ninguno","config":"ninguno","agenda_ver":"ninguno","agenda_crear":"ninguno","agenda_mensaje_externo":"ninguno","equipo_ver":"ninguno","equipo_crear":"ninguno","equipo_admin":"ninguno","categoria_editar":"ninguno","comentarios_rebanos":"ninguno","propositos_editar":"ninguno","servicio_admin":"ninguno","oracion_ver":"ninguno","oracion_crear":"ninguno","oracion_todos":"ninguno","oracion_cerrar":"ninguno","formularios_ver":"ninguno","formularios_crear":"ninguno","formularios_todos":"ninguno"},"coord_area":{"gdv_dashboard":"ninguno","gdv_cargar":"ninguno","gdv_registros":"ninguno","gdv_scope_grupo":"ninguno","gdv_fecha_libre":"ninguno","gdv_datos":"ninguno","ng_dashboard":"ninguno","ng_cargar":"ninguno","ng_registros":"ninguno","ng_ver_todas":"ninguno","ng_fecha_libre":"ninguno","ng_datos":"ninguno","miembros_ver":"ninguno","miembros_editar":"ninguno","personas_hitos":"ninguno","nuevos":"ninguno","nuevos_editar":"ninguno","nuevos_contactar":"ninguno","nuevos_gestionar":"ninguno","nuevos_eliminar":"ninguno","nuevos_mensaje_wa":"ninguno","nuevos_exportar":"ninguno","nuevos_ver_privados":"ninguno","celeb_cargar":"ninguno","celeb_cerrar":"ninguno","celeb_historico":"ninguno","celeb_editar":"ninguno","celeb_ausencias":"ninguno","celeb_dashboard":"ninguno","fin_ver":"ninguno","fin_cargar":"ninguno","fin_revisar":"ninguno","fin_editar":"ninguno","fin_config":"ninguno","fin_llave":"ninguno","fin_exportar":"ninguno","of":"ninguno","disc_dashboard":"ninguno","disc_cargar":"ninguno","disc_registros":"ninguno","disc_pasos":"ninguno","disc_inscripciones":"ninguno","disc_encuentros_editar":"ninguno","disc_revertir":"ninguno","disc_cursos":"ninguno","disc_scope_cursada":"ninguno","crono_home_involucrados":"ninguno","crono_home_orden":"ninguno","crono_asignar_adoracion":"ninguno","crono_asignar_conexion":"ninguno","crono_asignar_pastoral":"ninguno","crono_asignar_compa":"ninguno","crono_orden_editar":"ninguno","crono_canciones":"ninguno","crono_config":"ninguno","crono_editar_cerrada":"ninguno","config":"ninguno","agenda_ver":"ninguno","agenda_crear":"ninguno","agenda_mensaje_externo":"ninguno","equipo_ver":"ninguno","equipo_crear":"ninguno","equipo_admin":"ninguno","categoria_editar":"ninguno","comentarios_rebanos":"ninguno","propositos_editar":"ninguno","servicio_admin":"ninguno","oracion_ver":"ninguno","oracion_crear":"ninguno","oracion_todos":"ninguno","oracion_cerrar":"ninguno","formularios_ver":"ninguno","formularios_crear":"ninguno","formularios_todos":"ninguno"},"base":{"gdv_dashboard":"ninguno","gdv_cargar":"ninguno","gdv_registros":"ninguno","gdv_scope_grupo":"ninguno","gdv_fecha_libre":"ninguno","gdv_datos":"ninguno","ng_dashboard":"ninguno","ng_cargar":"ninguno","ng_registros":"ninguno","ng_ver_todas":"ninguno","ng_fecha_libre":"ninguno","ng_datos":"ninguno","miembros_ver":"ninguno","miembros_editar":"ninguno","personas_hitos":"ninguno","nuevos":"ninguno","nuevos_editar":"ninguno","nuevos_contactar":"ninguno","nuevos_gestionar":"ninguno","nuevos_eliminar":"ninguno","nuevos_mensaje_wa":"ninguno","nuevos_exportar":"ninguno","nuevos_ver_privados":"ninguno","celeb_cargar":"ninguno","celeb_cerrar":"ninguno","celeb_historico":"ninguno","celeb_editar":"ninguno","celeb_ausencias":"ninguno","celeb_dashboard":"ninguno","fin_ver":"ninguno","fin_cargar":"ninguno","fin_revisar":"ninguno","fin_editar":"ninguno","fin_config":"ninguno","fin_llave":"ninguno","fin_exportar":"ninguno","of":"ninguno","disc_dashboard":"ninguno","disc_cargar":"ninguno","disc_registros":"ninguno","disc_pasos":"ninguno","disc_inscripciones":"ninguno","disc_encuentros_editar":"ninguno","disc_revertir":"ninguno","disc_cursos":"ninguno","disc_scope_cursada":"ninguno","crono_home_involucrados":"ninguno","crono_home_orden":"ninguno","crono_asignar_adoracion":"ninguno","crono_asignar_conexion":"ninguno","crono_asignar_pastoral":"ninguno","crono_asignar_compa":"ninguno","crono_orden_editar":"ninguno","crono_canciones":"ninguno","crono_config":"ninguno","crono_editar_cerrada":"ninguno","config":"ninguno","agenda_ver":"ninguno","agenda_crear":"ninguno","agenda_mensaje_externo":"ninguno","equipo_ver":"ninguno","equipo_crear":"ninguno","equipo_admin":"ninguno","categoria_editar":"ninguno","comentarios_rebanos":"ninguno","propositos_editar":"ninguno","servicio_admin":"ninguno","oracion_ver":"ninguno","oracion_crear":"ninguno","oracion_todos":"ninguno","oracion_cerrar":"ninguno","formularios_ver":"ninguno","formularios_crear":"ninguno","formularios_todos":"ninguno"},"lider_proposito":{"gdv_dashboard":"ninguno","gdv_cargar":"ninguno","gdv_registros":"ninguno","gdv_scope_grupo":"ninguno","gdv_fecha_libre":"ninguno","gdv_datos":"ninguno","ng_dashboard":"ninguno","ng_cargar":"ninguno","ng_registros":"ninguno","ng_ver_todas":"ninguno","ng_fecha_libre":"ninguno","ng_datos":"ninguno","miembros_ver":"ninguno","miembros_editar":"ninguno","personas_hitos":"ninguno","nuevos":"ninguno","nuevos_editar":"ninguno","nuevos_contactar":"ninguno","nuevos_gestionar":"ninguno","nuevos_eliminar":"ninguno","nuevos_mensaje_wa":"ninguno","nuevos_exportar":"ninguno","nuevos_ver_privados":"ninguno","celeb_cargar":"ninguno","celeb_cerrar":"ninguno","celeb_historico":"ninguno","celeb_editar":"ninguno","celeb_ausencias":"ninguno","celeb_dashboard":"ninguno","fin_ver":"ninguno","fin_cargar":"ninguno","fin_revisar":"ninguno","fin_editar":"ninguno","fin_config":"ninguno","fin_llave":"ninguno","fin_exportar":"ninguno","of":"ninguno","disc_dashboard":"ninguno","disc_cargar":"ninguno","disc_registros":"ninguno","disc_pasos":"ninguno","disc_inscripciones":"ninguno","disc_encuentros_editar":"ninguno","disc_revertir":"ninguno","disc_cursos":"ninguno","disc_scope_cursada":"ninguno","crono_home_involucrados":"ejecuta","crono_home_orden":"ejecuta","crono_asignar_adoracion":"ejecuta","crono_asignar_conexion":"ninguno","crono_asignar_pastoral":"ninguno","crono_asignar_compa":"ninguno","crono_orden_editar":"ejecuta","crono_canciones":"ejecuta","crono_config":"ninguno","crono_editar_cerrada":"ninguno","config":"ninguno","agenda_ver":"ninguno","agenda_crear":"ninguno","agenda_mensaje_externo":"ninguno","equipo_ver":"ninguno","equipo_crear":"ninguno","equipo_admin":"ninguno","categoria_editar":"ninguno","comentarios_rebanos":"ninguno","propositos_editar":"ninguno","servicio_admin":"ninguno","oracion_ver":"ninguno","oracion_crear":"ninguno","oracion_todos":"ninguno","oracion_cerrar":"ninguno","formularios_ver":"ninguno","formularios_crear":"ninguno","formularios_todos":"ninguno"}};

// ── El respaldo completo ──
function J(v){ return JSON.stringify(v); }
window.VNG_DEMO_DOCS=function(hoyIn){
  var hoy=d0(hoyIn||new Date()), T=tsDe(mas(hoy,-90));
  var M=armarPersonas(hoy);
  // Funciones manuales y automáticas que ya le corresponden a cada persona (el reconciliador de la App las confirma)
  var add=function(id,r){ var m=M.find(function(x){return x.id===id;}); if(m.roles.indexOf(r)<0) m.roles.push(r); };
  [1007,1008,1009,1010,1011].forEach(function(id){ add(id,'facilitador'); });
  [1010,1008,1011].forEach(function(id){ add(id,'lider'); });
  add(1012,'colaborador1783645248659');
  [1005,1006].forEach(function(id){ add(id,'conexion_coord'); }); [1017,1018].forEach(function(id){ add(id,'conexion_colab'); });
  add(1004,'coord_area');
  [1001,1002,1003,1004].forEach(function(id){ add(id,'lider_proposito'); });
  M.forEach(function(m){ if(!m.roles.length) m.roles=['base']; });
  var cr=cronograma(hoy,T+500);
  var vals={
    gdv_u5:usuarios(), gdv_g5:grupos(), gdv_roles5:funciones(T), gdv_m5:M,
    gdv_r5:registrosGdv(hoy,M), gdv_ng5:comunidades(T+200), gdv_ng_records:registrosNg(hoy,M),
    gdv_modules5:modulos(),
    gdv_home_config:{nvSemanasPeriodo:6, nvDiasContactoResp:7, nvMensajeBienvenida:'¡Hola {nombre}! Qué alegría que nos hayas visitado. Te esperamos el domingo a las 10. Cualquier cosa, escribinos por acá.', nvAsistParticipando:3, reconectarSemanas:3,
      nvRespAuto:{activo:true, mujerId:1005, hombreId:1006}, _ts:T},
    gdv_ministerios:propositos(T+300), gdv_areas_servicio:areas(T+310), gdv_eventos:agenda(hoy,T+400),
    gdv_crono_puestos:cr.puestos, gdv_crono_acts:cr.acts, gdv_crono_mensaje:cr.mensaje, gdv_crono_especiales:cr.especiales,
    gdv_crono_asig:cr.asig, gdv_crono_acept:cr.acept, gdv_crono_pedidos:cr.pedidos, gdv_crono_momentos:cr.momentos,
    gdv_crono_items:cr.items, gdv_crono_indic:cr.indic, gdv_repertorio:cr.repertorio, gdv_crono_config:cr.config,
    gdv_permisos:PERMISOS
  };
  var KG=window.VNG_KEY_GROUPS||{}, docs={}, sinDoc=[];
  Object.keys(vals).forEach(function(k){
    var d=k==='gdv_permisos'?'config':  // la matriz de Permisos vive en el documento config (fbSavePermisos)
      Object.keys(KG).find(function(n){ return (KG[n]||[]).indexOf(k)>=0; });
    if(!d){ sinDoc.push(k); return; }
    (docs[d]=docs[d]||{})[k]=J(vals[k]);
  });
  if(sinDoc.length) throw new Error('Demo: claves sin documento: '+sinDoc.join(', '));
  return docs;
};
window.VNG_DEMO_VERSION=VERSION_DATOS;

// ── Botón "↺ Restablecer Demo" (solo Super Admin, solo en la Demo) ──
async function restablecer(){
  if(!confirm('¿Restablecer la Demo?\n\nSe borra TODO lo que se cargó en la Demo y vuelve a los datos de ejemplo, con fechas de hoy.')) return;
  var b=document.getElementById('demo-restablecer'); if(b){ b.disabled=true; b.textContent='Restableciendo…'; }
  try{
    var docs=window.VNG_DEMO_DOCS(new Date());
    Object.keys(window.VNG_KEY_GROUPS||{}).forEach(function(d){ if(!docs[d]) docs[d]={}; });
    window._vngRestaurando=true;
    var epoca=await window.fbRestaurarRespaldo(docs);
    if(typeof window.vngLimpiarLocalPorRestauracion==='function') window.vngLimpiarLocalPorRestauracion(epoca);
    alert('✅ Demo restablecida. La App se va a recargar.');
    location.reload();
  }catch(e){
    window._vngRestaurando=false;
    console.error('Demo: no se pudo restablecer', e);
    alert('No se pudo restablecer la Demo ('+(e&&e.message||e)+'). Verificá la conexión e intentá de nuevo.');
    if(b){ b.disabled=false; b.textContent='↺ Restablecer Demo'; }
  }
}
function esSuperAdmin(){ try{ return typeof isSuperAdmin==='function'&&!!currentUser&&isSuperAdmin(); }catch(e){ return false; } }
function pintarBoton(){
  if(window.location.hostname!==DEMO_HOST) return;
  var b=document.getElementById('demo-restablecer');
  if(!esSuperAdmin()){ if(b) b.style.display='none'; return; }
  if(!b){
    b=document.createElement('button'); b.id='demo-restablecer'; b.type='button'; b.textContent='↺ Restablecer Demo';
    b.title='Vuelve la Demo a los datos de ejemplo';
    b.style.cssText='position:fixed;right:14px;bottom:14px;z-index:9000;background:#1F2937;color:#fff;border:none;border-radius:999px;padding:9px 16px;font-size:13px;font-weight:600;box-shadow:0 2px 8px rgba(0,0,0,.25);cursor:pointer';
    b.onclick=restablecer; document.body.appendChild(b);
  }
  b.style.display='';
}
if(window.location.hostname===DEMO_HOST&&typeof document!=='undefined'){ setInterval(pintarBoton,1500); }
window.VNG_DEMO_RESTABLECER=restablecer;
})();
