// zzzzz7 — "Solo este encuentro": un encuentro de una Habitual se mueve de día, hora o lugar (overrides[fechaSerie])
// y NO aparece en su fecha original. El Cronograma conserva su id (lo asignado no se pierde) y lo muestra en el día real.
// Código REAL (agendaGetOcurrencias, agendaLeerMovimiento, agendaUltimaOcurrenciaHasta, región del Cronograma).
// Correr con: TZ=America/Argentina/Buenos_Aires node test_agenda_mover.js   (VNG_INDEX opcional)
const H=require('./crono_harness');
const {html,dispositivo,reloj,ba,vm,extraer}=H;
let ok=0, fail=0;
function t(n,c,x){ if(c) ok++; else { fail++; console.log('❌ '+n+(x!==undefined?' → '+JSON.stringify(x).slice(0,400):'')); } }
const R=(d,code)=>vm.runInContext(code,d);
(async()=>{
  // ── Estructura ──
  t('formulario: recuadro "Solo este encuentro" con Día, Hora y Lugar',/id="agenda-f-override-fecha"/.test(html)&&/agendaHoraSelectHtml\('agenda-f-override-hora'\)/.test(html)&&/id="agenda-f-override-lugar"/.test(html));
  t('formulario: el recuadro va arriba, antes del Título de la serie',html.indexOf('id="agenda-f-override-wrap"')<html.indexOf('id="agenda-f-titulo"')&&/🔁 Toda la serie/.test(html));
  t('Editar / Eliminar de un encuentro usan la fecha de la serie',(html.match(/agendaAbrirForm\('\+o\.id\+',null,\\''\+\(o\.fechaSerie\|\|o\.fechaOcurrencia\)/g)||[]).length===2&&(html.match(/agendaEliminarEvento\('\+o\.id\+',\\'' ?\+ ?\(o\.fechaSerie\|\|o\.fechaOcurrencia\)/g)||[]).length===2);
  t('marca "Solo este encuentro" en los dos listados',(html.match(/✏️ Solo este encuentro'\+\(o\.movidoDesde/g)||[]).length===2);
  t('se valida antes de cambiar nada',html.indexOf('var ovMov=esOverrideDeFecha?agendaLeerMovimiento(')<html.indexOf('var data={titulo,'));

  reloj.fijo=ba('2026-12-09','21:00');
  const d=dispositivo('A',{id:1,name:'Marito',memberId:55},{superAdmin:true});
  vm.runInContext(extraer(['agendaLeerMovimiento','agendaGetHoraCombinada','agendaUltimaOcurrenciaHasta']),d);
  const campos={};
  d.document={getElementById:id=>{
    if(id==='agenda-f-override-hora-h') return {value:campos.h||''};
    if(id==='agenda-f-override-hora-m') return {value:campos.m||'00'};
    if(id in campos) return {value:campos[id]}; return null; },querySelectorAll:()=>[],querySelector:()=>null};
  const ocs=(a,b)=>R(d,"agendaGetOcurrencias(new Date('"+a+"T00:00:00'),new Date('"+(b||a)+"T23:59:59')).filter(function(o){return o.id===501;})");

  // ── Sin personalizar: igual que antes ──
  let o=ocs('2026-12-13');
  t('sin personalizar: el 13/12 a las 10:00, fechaSerie = fechaOcurrencia',o.length===1&&o[0].hora==='10:00'&&o[0].fechaSerie==='2026-12-13'&&!o[0].movidoDesde);

  // ── Mover el 13/12 al sábado 12/12 19:00 en la plaza ──
  R(d,"S.eventos[0].lugar='Auditorio Vida Nueva'; S.eventos[0].overrides={'2026-12-13':{titulo:'Fiesta de Navidad',descripcion:'',mensajeAsignados:[],fecha:'2026-12-12',hora:'19:00',lugar:'Plaza Ricardo Rojas'}}");
  o=ocs('2026-12-13');
  t('el día original ya no lo muestra',o.length===0,o);
  o=ocs('2026-12-12');
  t('aparece el sábado con hora, lugar y título nuevos',o.length===1&&o[0].hora==='19:00'&&o[0].lugar==='Plaza Ricardo Rojas'&&o[0].titulo==='Fiesta de Navidad',o);
  t('marcado: solo este encuentro, movido del 13/12, clave de la serie 13/12',o[0].personalizadoEsteDia&&o[0].movidoDesde==='2026-12-13'&&o[0].fechaSerie==='2026-12-13'&&o[0].horaSerie==='10:00');
  o=ocs('2026-12-01','2026-12-31');
  t('en el mes: 4 encuentros (6, 12, 20, 27), sin duplicar',o.map(x=>x.fechaOcurrencia).sort().join()==='2026-12-06,2026-12-12,2026-12-20,2026-12-27',o.map(x=>x.fechaOcurrencia));
  t('los demás domingos no cambian',ocs('2026-12-20')[0].hora==='10:00'&&ocs('2026-12-20')[0].lugar==='Auditorio Vida Nueva'&&!ocs('2026-12-20')[0].personalizadoEsteDia);
  // Movido a otro mes: aparece aunque la fecha de la serie quede fuera del rango
  R(d,"S.eventos[0].overrides={'2026-12-27':{titulo:'',descripcion:'',mensajeAsignados:[],fecha:'2027-01-02',hora:'',lugar:''}}");
  t('movido a otro mes: aparece en enero',ocs('2027-01-01','2027-01-31').some(x=>x.fechaOcurrencia==='2027-01-02'&&x.fechaSerie==='2026-12-27'));
  t('movido a otro mes: no aparece en diciembre',!ocs('2026-12-01','2026-12-31').some(x=>x.fechaSerie==='2026-12-27'));
  t('solo cambia el lugar o la hora: mismo día',(R(d,"S.eventos[0].overrides={'2026-12-20':{titulo:'',descripcion:'',mensajeAsignados:[],hora:'11:30'}}"),ocs('2026-12-20')[0].hora==='11:30'));
  // Eliminar "solo esta fecha" (excepción en la fecha de la serie) también quita el movido
  R(d,"S.eventos[0].overrides={'2026-12-13':{fecha:'2026-12-12',hora:'19:00'}}; S.eventos[0].excepciones=['2026-12-13']");
  t('Eliminar solo esta fecha quita el encuentro movido',ocs('2026-12-12').length===0&&ocs('2026-12-13').length===0);
  R(d,"S.eventos[0].excepciones=[]");
  // Última fecha real (Pausar) usa la fecha de la serie
  t('Pausar: última fecha real por la fecha de la serie',R(d,"agendaUltimaOcurrenciaHasta(S.eventos[0],'2026-12-13')")==='2026-12-13');

  // ── Validación del formulario ──
  const mov=(f,h,l)=>{ campos['agenda-f-override-fecha']=f; campos.h=h?h.split(':')[0]:''; campos.m=h?h.split(':')[1]:'00'; campos['agenda-f-override-lugar']=l||''; return R(d,"agendaLeerMovimiento(S.eventos[0],'2026-12-13')"); };
  R(d,"S.eventos[0].overrides={}");
  t('igual que la serie: no guarda nada de más',JSON.stringify(mov('2026-12-13','10:00','Auditorio Vida Nueva'))==='{"fecha":"","hora":"","lugar":""}');
  t('día, hora y lugar distintos',JSON.stringify(mov('2026-12-12','19:00','Plaza'))==='{"fecha":"2026-12-12","hora":"19:00","lugar":"Plaza"}');
  t('más de 31 días: error',!!mov('2027-02-20','10:00').error);
  t('a un día con otro encuentro de la serie: error',/ya hay otro encuentro/.test(mov('2026-12-20','10:00').error||''));

  // ── Cronograma: conserva el id, se ve en el día real, cierra por el día real ──
  R(d,"S.eventos[0].overrides={'2026-12-13':{titulo:'Fiesta de Navidad',fecha:'2026-12-12',hora:'19:00',lugar:'Plaza Ricardo Rojas'}}");
  const cel=R(d,"cronoFechasCelebraciones('2026-12-12','2026-12-12')");
  t('Cronograma: mismo id de la serie (lo asignado se mantiene)',cel.length===1&&cel[0].actId==='cel_2026-12-13_1000',cel);
  t('Cronograma: se ve el sábado 19:00 en la plaza, marcado',cel[0].fecha==='2026-12-12'&&cel[0].horario==='19:00'&&cel[0].lugar==='Plaza Ricardo Rojas'&&cel[0].movidoDesde==='2026-12-13');
  t('Cronograma: el domingo 13 no aparece',R(d,"cronoFechasCelebraciones('2026-12-13','2026-12-13').length")===0);
  const ids4=R(d,"cronoProximasActividades(4).map(function(a){return a.actId;})");
  t('Cronograma: próximos 4 sin duplicar',new Set(ids4).size===4&&ids4.filter(x=>x==='cel_2026-12-13_1000').length===1,ids4);
  const px=R(d,"cronoProximasActividades(4).map(function(a){return a.fecha+'|'+a.actId;})");
  t('Cronograma: orden por día real',px[0]==='2026-12-12|cel_2026-12-13_1000'&&px[1]==='2026-12-20|cel_2026-12-20_1000',px);
  const a=await d.cronoAsignar(R(d,"cronoActDe('cel_2026-12-13_1000')"),R(d,"cronoTarea('cp_voces')"),{personaId:1},'equipo',null,{motivo:''});
  t('asignar en el encuentro movido guarda el día real',H.nubeLista('gdv_crono_acts').some(x=>x.id==='cel_2026-12-13_1000'&&x.fecha==='2026-12-12'&&x.horario==='19:00'));
  reloj.fijo=ba('2026-12-13','00:01');
  t('cierre por el día real: el domingo 00:00 ya está cerrado',R(d,"cronoActCerrada(cronoActDe('cel_2026-12-13_1000').fecha)"));
  reloj.fijo=ba('2026-12-10','12:00');
  const p1=dispositivo('P1',{id:11,name:'P1 Ap',memberId:1},{moduloActivo:true});
  R(p1,"S.eventos[0].overrides={'2026-12-13':{titulo:'Fiesta de Navidad',fecha:'2026-12-12',hora:'19:00',lugar:'Plaza Ricardo Rojas'}}");
  await p1.fbCronoSync(); R(p1,'cronoCargarLS()');
  const mt=R(p1,'cronoMisTareasDatos()');
  t('Mis tareas: el día y la hora reales',mt.length===1&&mt[0].act.fecha==='2026-12-12'&&mt[0].act.horario==='19:00'&&mt[0].a.id===a.id,mt.map(x=>x.act));

  // ════ ❌ Cancelar un encuentro puntual ════
  t('estructura: opción "Cancelar el encuentro" en el 🗑 y botón en "Solo este encuentro"',/id="agenda-elim-cancelar-enc"/.test(html)&&/id="agenda-f-override-cancel"/.test(html)&&/eleccion==='cancelarEncuentro'/.test(html));
  t('estructura: Reactivar ↩️ en los dos listados y tachado',(html.match(/agendaReactivarEncuentro\('\+o\.id/g)||[]).length===2&&(html.match(/text-decoration:line-through':'#1F2937'/g)||[]).length===3);
  t('estructura: Calendario (Mes y Semana) muestra ❌ y tachado',/if\(o\.cancelado\) return '<div style="font-size:8\.5px[^']*text-decoration:line-through/.test(html)&&/if\(o\.cancelado\) return '<div style="font-size:12px;color:#9CA3AF/.test(html));
  t('estructura: el recordatorio no sale para un cancelado',/o\.recordatorio&&o\.recordatorio\.activo&&!o\.cancelado/.test(html));
  reloj.fijo=ba('2026-12-10','12:00');
  const c=dispositivo('C',{id:1,name:'Marito',memberId:55},{superAdmin:true});
  vm.runInContext(extraer(['agendaGuardarOverride','agendaCancelarEncuentro','agendaReactivarEncuentro','agendaCanceladoHtml','agendaRefrescarTodo','svcEsc','agendaHabitualesEnFecha']),c);
  let subirFalla=false, subidas=0;
  c.fbUpload=async()=>{ subidas++; if(subirFalla) throw new Error('sin red'); };
  R(c,"var SK={eventos:'gdv_eventos'}; function canCrearEventos(){return true;} function today(){return '2026-12-10';} var toasts=[]; showToast=function(m){toasts.push(m);};");
  c._op.motivo='Fiesta en la plaza, sin celebración en el auditorio';
  const a2=await c.cronoAsignar(R(c,"cronoActDe('cel_2026-12-20_1000')"),R(c,"cronoTarea('cp_voces')"),{personaId:1},'equipo',null,{motivo:''});
  await R(c,"agendaCancelarEncuentro(501,'2026-12-20')");
  const ov=R(c,"S.eventos[0].overrides['2026-12-20']");
  t('cancelar: guarda motivo, quién y cuándo y sube a la nube',ov&&ov.cancelado&&ov.cancelado.motivo==='Fiesta en la plaza, sin celebración en el auditorio'&&ov.cancelado.por==='Marito'&&subidas===1,ov);
  const oc=R(c,"agendaGetOcurrencias(new Date('2026-12-20T00:00:00'),new Date('2026-12-20T23:59:59')).filter(function(o){return o.id===501;})");
  t('el encuentro sigue a la vista, marcado cancelado',oc.length===1&&oc[0].cancelado&&oc[0].cancelado.motivo.length>=12);
  t('solo cancelado no se marca como "personalizado"',!oc[0].personalizadoEsteDia);
  t('se ve el motivo (escapado)',/❌ Cancelado: Fiesta en la plaza/.test(R(c,"agendaCanceladoHtml(agendaGetOcurrencias(new Date('2026-12-20T00:00:00'),new Date('2026-12-20T23:59:59'))[0])")));
  t('un cancelado no choca con un Especial ese día',R(c,"agendaHabitualesEnFecha('2026-12-20').length")===0&&R(c,"agendaHabitualesEnFecha('2026-12-27').length")===1);
  const act20=R(c,"cronoFechasCelebraciones('2026-12-20','2026-12-20')[0]");
  t('Cronograma: actividad cancelada con el motivo',act20&&act20.cancelado&&act20.actId==='cel_2026-12-20_1000');
  t('Cronograma: no cuenta Faltan ni sin aceptar',JSON.stringify(R(c,"cronoResumenAct(cronoActActual('cel_2026-12-20_1000'),cronoTareasAdoracion('cel_2026-12-20_1000'))"))==='{"faltan":0,"sinAceptar":0,"pedidos":0}');
  t('Cronograma: tarjeta gris con el motivo y lo asignado',/❌ Cancelado: Fiesta en la plaza/.test(R(c,"cronoCardAct(cronoActActual('cel_2026-12-20_1000'))"))&&/Estaban asignados: Voces: P1 Ap/.test(R(c,"cronoCardAct(cronoActActual('cel_2026-12-20_1000'))")));
  t('Cronograma: WhatsApp dice Cancelado',/❌ Cancelado: Fiesta en la plaza/.test(R(c,"cronoTextoWA(cronoActActual('cel_2026-12-20_1000'))")));
  const e1=await H.err(c.cronoAsignar(R(c,"cronoActActual('cel_2026-12-20_1000')"),R(c,"cronoTarea('cp_dirige')"),{personaId:56},'equipo',null,{motivo:''}));
  t('Cronograma: no se puede asignar en un cancelado (control al guardar)',e1&&e1.cod==='CRONO_CANCELADA'&&!H.nubeLista('gdv_crono_asig').some(x=>x.personaId===56&&x.actId==='cel_2026-12-20_1000'));
  t('Cronograma: lo asignado se conserva',H.nubeLista('gdv_crono_asig').some(x=>x.id===a2.id));
  c.currentUser={id:11,name:'P1 Ap',memberId:1}; c._op.moduloActivo=true;
  const w={innerHTML:''}; c.document={getElementById:id=>id==='home-crono-wrap'?w:null};
  R(c,'renderHomeCronoMisTareas()');
  t('Mis tareas: avisa el cancelado y no ofrece Acepto',/❌ Cancelado: Fiesta en la plaza/.test(w.innerHTML)&&!/Acepto/.test(w.innerHTML.split('20/12')[1]||''),w.innerHTML.slice(0,300));
  c.currentUser={id:1,name:'Marito',memberId:55}; c.document={getElementById:()=>null,querySelectorAll:()=>[],querySelector:()=>null};
  // Guardar la personalización no borra la marca de cancelado (se conserva en el formulario: ovPrevio)
  t('estructura: al guardar la personalización se conserva el cancelado',/if\(ovPrevio&&ovPrevio\.cancelado\) ovNuevo\.cancelado=ovPrevio\.cancelado;/.test(html));
  // Reactivar
  c._confirmar=true;
  await R(c,"agendaReactivarEncuentro(501,'2026-12-20')");
  t('reactivar: vuelve como estaba (sin overrides vacíos)',!R(c,"S.eventos[0].overrides['2026-12-20']")&&!R(c,"cronoFechasCelebraciones('2026-12-20','2026-12-20')[0].cancelado"));
  // Falla la nube: no queda a medias
  subirFalla=true; const antes=R(c,"JSON.stringify(S.eventos[0])");
  await R(c,"agendaCancelarEncuentro(501,'2026-12-27')");
  t('falla la nube: no se cancela y avisa',R(c,"JSON.stringify(S.eventos[0])")===antes&&c._alertas.some(m=>/No se pudo cancelar/.test(m)));
  subirFalla=false;
  // Motivo vacío (cerró la ventana): no hace nada
  c._op.motivo=null; const sub0=subidas;
  await R(c,"agendaCancelarEncuentro(501,'2026-12-27')");
  t('sin motivo no cancela',subidas===sub0&&!R(c,"S.eventos[0].overrides['2026-12-27']"));
  // Cancelar un encuentro movido: se cancela en su día real
  c._op.motivo='Se suspende por lluvia fuerte';
  R(c,"S.eventos[0].overrides={'2026-12-27':{fecha:'2026-12-26',hora:'19:00'}}");
  await R(c,"agendaCancelarEncuentro(501,'2026-12-27')");
  const mv=R(c,"agendaGetOcurrencias(new Date('2026-12-26T00:00:00'),new Date('2026-12-26T23:59:59')).filter(function(o){return o.id===501;})");
  t('cancelar un movido: se ve cancelado en su día real y conserva el movimiento',mv.length===1&&mv[0].cancelado&&mv[0].hora==='19:00'&&mv[0].personalizadoEsteDia);

  console.log((fail?'❌':'✅')+' test_agenda_mover: '+ok+' OK · '+fail+' fallas');
  process.exit(fail?1:0);
})().catch(e=>{ console.log('❌ test_agenda_mover se cortó: '+(e&&e.stack||e)); process.exit(1); });
