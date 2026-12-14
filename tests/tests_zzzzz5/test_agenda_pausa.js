// Tests de Agenda — Pausar / Reactivar eventos recurrentes (zzzzz4)
// Correr con: TZ=America/Argentina/Buenos_Aires node test_agenda_pausa.js
process.env.TZ=process.env.TZ||'America/Argentina/Buenos_Aires';
const {extraer,html}=require('./extract_fn');

let ok=0, fail=0;
function t(nombre,cond,extra){ if(cond){ ok++; } else { fail++; console.log('❌ '+nombre+(extra!==undefined?' → '+JSON.stringify(extra):'')); } }

// ── Entorno simulado ──
global.S={eventos:[]};
global.HOY='2026-11-12';
global.today=()=>HOY;
global.PUEDE_CREAR=true;
global.canCrearEventos=()=>PUEDE_CREAR;
global.currentUser={name:'Mario Campos'};
global.COMENT_MIN=12;
global.DIAS_SEMANA=['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
global.SK={eventos:'gdv_eventos'};
global.saveK=async()=>{};
global.window={};
global.alerts=[]; global.alert=m=>alerts.push(m);
global.toasts=[]; global.showToast=m=>toasts.push(m);
global.confirmRespuesta=true; global.confirm=()=>confirmRespuesta;
global.escHtmlAgenda=s=>String(s==null?'':s);
global.agendaMinisterioLabel=()=>'';
global.agendaBadgeTipoHtml=()=>'<b>badge</b>';

const src=extraer(['dateToStr','parseLocalDate','fmtAA','agendaNesimoDiaSemanaDelMes','agendaDescribirPosicionMensual',
  'agendaSumarDias','agendaFechaEnPausa','agendaPausaAbierta','agendaEstaPausado','agendaEventoPorId','agendaEsRecurrente',
  'agendaSerieVigente','agendaPuedePausar','agendaPuedeReactivar','agendaUltimaOcurrenciaHasta','agendaAplicarPausa',
  'agendaQuitarPausa','agendaRestaurarExacto','agendaPausarEvento','agendaReactivarEvento','agendaDescribirRecurrencia',
  'agendaEventosPausados','agendaActualizarContadorPausados','agendaRenderPausados','agendaGetOcurrencias',
  'agendaProximaFechaParaDia','agendaConvertirHorario','agendaSincronizarActividadOrigen']);
(0,eval)(src);
// mocks de UI (se definen después del eval para pisar cualquier versión real)
global.motivoRespuesta='Se suspende por vacaciones de verano';
global.agendaPedirMotivoPausa=async()=>motivoRespuesta;
global.agendaRefrescarTrasPausa=()=>{};
global.document={_els:{},getElementById(id){return this._els[id]||null;}};

// ── helpers ──
function fechas(desde,hasta){ return agendaGetOcurrencias(parseLocalDate(desde),new Date(hasta+'T23:59:59')).map(o=>o.fechaOcurrencia); }
function semanal(id,fecha,extra){ return Object.assign({id,titulo:'Evento '+id,fecha,hora:'20:00',tipoActividad:'habitual',tipoFecha:'unica',
  recurrencia:{tipo:'semanal',hasta:''},estado:'Activo',excepciones:[],reemplazos:[],overrides:{},_ts:1},extra||{}); }

// ════ 1. Pausar un jueves (hoy hay fecha): hoy se mantiene ════
HOY='2026-11-12'; // jueves
let e1=semanal(1,'2026-10-01'); S.eventos=[e1];
t('1 puede pausar',agendaPuedePausar(e1)===true);
t('1 última ocurrencia hasta hoy = hoy',agendaUltimaOcurrenciaHasta(e1,HOY)==='2026-11-12');
const recOriginal=e1.recurrencia, pausasOriginal=e1.pausas;
agendaAplicarPausa(e1,{por:'Mario',motivo:'Vacaciones de verano',ts:5});
t('1 pausa abierta desde mañana',agendaPausaAbierta(e1)&&agendaPausaAbierta(e1).desde==='2026-11-13');
t('1 estado Inactivo',e1.estado==='Inactivo');
t('1 Repetir hasta = última fecha (hoy)',e1.recurrencia.hasta==='2026-11-12',e1.recurrencia);
t('1 hastaPrevio vacío',agendaPausaAbierta(e1).hastaPrevio==='');
t('1 _ts actualizado',e1._ts===5);
t('1 copy-on-write recurrencia',recOriginal!==e1.recurrencia&&recOriginal.hasta==='');
t('1 copy-on-write pausas',pausasOriginal===undefined&&Array.isArray(e1.pausas));
t('1 motivo y autor',agendaPausaAbierta(e1).motivo==='Vacaciones de verano'&&agendaPausaAbierta(e1).por==='Mario');
let f1=fechas('2026-10-01','2027-01-31');
t('1 hoy sigue',f1.includes('2026-11-12'));
t('1 mañana en adelante no',!f1.some(f=>f>'2026-11-12'),f1.slice(-3));
t('1 pasado completo (7 jueves)',f1.length===7,f1);
t('1 ya no se puede pausar',agendaPuedePausar(e1)===false);
t('1 se puede reactivar',agendaPuedeReactivar(e1)===true);
t('1 está en la lista de Pausados',agendaEventosPausados().length===1);

// ════ 2. Reactivar semanas después: sin fechas fantasma ════
HOY='2026-12-10'; // jueves
agendaQuitarPausa(e1,{por:'Mario',ts:9});
t('2 sin pausa abierta',!agendaEstaPausado(e1));
t('2 estado Activo',e1.estado==='Activo');
t('2 Repetir hasta restaurado (vacío)',e1.recurrencia.hasta==='');
t('2 pausa cerrada hasta ayer',e1.pausas.length===1&&e1.pausas[0].hasta==='2026-12-09',e1.pausas);
t('2 registra quién reactivó',e1.pausas[0].reactivadoPor==='Mario');
let f2=fechas('2026-10-01','2026-12-31');
t('2 fechas en pausa NO aparecen',!['2026-11-19','2026-11-26','2026-12-03'].some(f=>f2.includes(f)),f2);
t('2 hoy (reactivación) aparece',f2.includes('2026-12-10'));
t('2 siguen las futuras',f2.includes('2026-12-17')&&f2.includes('2026-12-31'));
t('2 pasado previo intacto',f2.includes('2026-10-01')&&f2.includes('2026-11-12'));
t('2 total correcto (7+4)',f2.length===11,f2);
t('2 vuelve a poder pausarse',agendaPuedePausar(e1)===true);
t('2 Pausados vacío',agendaEventosPausados().length===0);

// ════ 3. Pausar y reactivar el mismo día: la pausa se descarta ════
HOY='2026-11-12';
let e3=semanal(3,'2026-10-01'); S.eventos=[e3];
const antes3=fechas('2026-10-01','2027-02-28');
agendaAplicarPausa(e3,{});
agendaQuitarPausa(e3,{});
t('3 pausa descartada',e3.pausas.length===0,e3.pausas);
t('3 mismas fechas que sin pausar',JSON.stringify(fechas('2026-10-01','2027-02-28'))===JSON.stringify(antes3));
t('3 Activo y sin hasta',e3.estado==='Activo'&&e3.recurrencia.hasta==='');

// ════ 4. "Repetir hasta" manual previo se restaura ════
HOY='2026-11-12';
let e4=semanal(4,'2026-10-01',{recurrencia:{tipo:'semanal',hasta:'2027-03-01'}}); S.eventos=[e4];
agendaAplicarPausa(e4,{});
t('4 hastaPrevio guardado',agendaPausaAbierta(e4).hastaPrevio==='2027-03-01');
t('4 hasta = hoy mientras pausa',e4.recurrencia.hasta==='2026-11-12');
HOY='2026-12-10';
agendaQuitarPausa(e4,{});
t('4 hasta vuelve al manual',e4.recurrencia.hasta==='2027-03-01');
let f4=fechas('2026-10-01','2027-06-30');
t('4 respeta el hasta manual',!f4.some(f=>f>'2027-03-01')&&f4.includes('2027-02-25'));

// ════ 5. Pausar un día sin fecha: Repetir hasta = última real ════
HOY='2026-11-16'; // lunes
let e5=semanal(5,'2026-10-01'); S.eventos=[e5];
agendaAplicarPausa(e5,{});
t('5 hasta = último jueves',e5.recurrencia.hasta==='2026-11-12',e5.recurrencia);
t('5 pausa desde mañana',agendaPausaAbierta(e5).desde==='2026-11-17');

// ════ 6. Excepciones: la última fecha real saltea la excepción ════
HOY='2026-11-12';
let e6=semanal(6,'2026-10-01',{excepciones:['2026-11-12']}); S.eventos=[e6];
t('6 última ocurrencia saltea excepción',agendaUltimaOcurrenciaHasta(e6,HOY)==='2026-11-05');
agendaAplicarPausa(e6,{});
t('6 hasta = 05/11',e6.recurrencia.hasta==='2026-11-05');

// ════ 7. Quién se puede pausar ════
HOY='2026-11-12';
t('7 De Grupos no',agendaPuedePausar(semanal(7,'2026-10-01',{origenTipo:'gdv',origenId:1}))===false);
t('7 Especial no',agendaPuedePausar({id:71,fecha:'2026-12-01',tipoActividad:'especial',recurrencia:{tipo:'ninguna'}})===false);
t('7 Período no',agendaPuedePausar(semanal(72,'2026-10-01',{tipoFecha:'periodo',fechaDesde:'2026-12-01',fechaHasta:'2026-12-05'}))===false);
t('7 Serie ya terminada no',agendaPuedePausar(semanal(73,'2026-10-01',{recurrencia:{tipo:'semanal',hasta:'2026-11-12'}}))===false);
t('7 Serie que termina después sí',agendaPuedePausar(semanal(74,'2026-10-01',{recurrencia:{tipo:'semanal',hasta:'2026-11-13'}}))===true);
t('7 Cancelado no',agendaPuedePausar(semanal(75,'2026-10-01',{estado:'Cancelado'}))===false);
PUEDE_CREAR=false;
t('7 Sin permiso no pausa',agendaPuedePausar(semanal(76,'2026-10-01'))===false);
let e77=semanal(77,'2026-10-01'); agendaAplicarPausa(e77,{});
t('7 Sin permiso no reactiva',agendaPuedeReactivar(e77)===false);
PUEDE_CREAR=true;
t('7 Con permiso reactiva',agendaPuedeReactivar(e77)===true);
t('7 Evento futuro (aún no empezó) se puede pausar',agendaPuedePausar(semanal(78,'2027-01-07'))===true);
let e78=semanal(78,'2027-01-07'); S.eventos=[e78]; agendaAplicarPausa(e78,{});
t('7 futuro pausado no genera fechas',fechas('2026-11-01','2027-06-30').length===0);
HOY='2027-02-04'; agendaQuitarPausa(e78,{});
let f78=fechas('2026-11-01','2027-03-31');
t('7 futuro reactivado: arranca el día de reactivación',f78[0]==='2027-02-04',f78.slice(0,2));

// ════ 8. Mensual "mismo día de la semana" ════
HOY='2026-11-12';
let e8=semanal(8,'2026-09-03',{recurrencia:{tipo:'mensual',mensualModo:'dia_semana',hasta:''}}); S.eventos=[e8]; // 1er jueves
agendaAplicarPausa(e8,{});
t('8 hasta = 1er jueves de noviembre',e8.recurrencia.hasta==='2026-11-05');
HOY='2027-01-15'; agendaQuitarPausa(e8,{});
let f8=fechas('2026-09-01','2027-04-30');
t('8 sin diciembre ni enero (en pausa)',!f8.includes('2026-12-03')&&!f8.includes('2027-01-07'),f8);
t('8 vuelve en febrero',f8.includes('2027-02-04')&&f8.includes('2027-03-04'));
t('8 descripción mensual',agendaDescribirRecurrencia(e8).indexOf('1er jueves')!==-1,agendaDescribirRecurrencia(e8));

// ════ 9. Dos pausas en la vida del evento ════
HOY='2026-11-12';
let e9=semanal(9,'2026-10-01'); S.eventos=[e9];
agendaAplicarPausa(e9,{}); HOY='2026-11-26'; agendaQuitarPausa(e9,{});
HOY='2026-12-10'; agendaAplicarPausa(e9,{}); HOY='2027-01-07'; agendaQuitarPausa(e9,{});
let f9=fechas('2026-10-01','2027-01-31');
t('9 dos pausas registradas',e9.pausas.length===2);
t('9 hueco 1 vacío',!f9.includes('2026-11-19'));
t('9 entre pausas aparece',f9.includes('2026-11-26')&&f9.includes('2026-12-03')&&f9.includes('2026-12-10'));
t('9 hueco 2 vacío',!f9.includes('2026-12-17')&&!f9.includes('2026-12-31'));
t('9 después aparece',f9.includes('2027-01-07')&&f9.includes('2027-01-28'));

// ════ 10. Guardado bloqueante: falla la nube → reversión exacta ════
(async()=>{
  HOY='2026-11-12';
  let e10=semanal(10,'2026-10-01'); S.eventos=[e10];
  const snap10=JSON.stringify(e10);
  window.fbUpload=async()=>{ throw new Error('offline'); };
  alerts=[];
  await agendaPausarEvento(10);
  t('10 falla: evento idéntico al original',JSON.stringify(e10)===snap10,e10);
  t('10 falla: no quedó el campo pausas',!('pausas' in e10));
  t('10 falla: avisa',alerts.length===1&&/NO se pausó/.test(alerts[0]));
  // OK
  window.fbUpload=async()=>{};
  toasts=[];
  await agendaPausarEvento(10);
  t('10 ok: pausado',agendaEstaPausado(e10)&&e10.estado==='Inactivo');
  t('10 ok: motivo del modal',agendaPausaAbierta(e10).motivo===motivoRespuesta);
  t('10 ok: autor = usuario',agendaPausaAbierta(e10).por==='Mario Campos');
  t('10 ok: toast',toasts.length===1);
  // Cancelar el modal no toca nada
  let e10b=semanal(101,'2026-10-01'); S.eventos.push(e10b); const s10b=JSON.stringify(e10b);
  motivoRespuesta=null;
  await agendaPausarEvento(101);
  t('10 cancelar modal: sin cambios',JSON.stringify(e10b)===s10b);
  motivoRespuesta='Se suspende por vacaciones de verano';
  // Reactivar con falla
  HOY='2026-12-10';
  const snapP=JSON.stringify(e10);
  window.fbUpload=async()=>{ throw new Error('offline'); };
  alerts=[];
  await agendaReactivarEvento(10);
  t('10 reactivar falla: sigue pausado igual',JSON.stringify(e10)===snapP);
  t('10 reactivar falla: avisa',alerts.length===1&&/sigue pausado/.test(alerts[0]));
  window.fbUpload=async()=>{};
  confirmRespuesta=false;
  await agendaReactivarEvento(10);
  t('10 reactivar cancelado por confirm',agendaEstaPausado(e10));
  confirmRespuesta=true;
  await agendaReactivarEvento(10);
  t('10 reactivar ok',!agendaEstaPausado(e10)&&e10.estado==='Activo');
  // agendaRestaurarExacto
  let o={a:1,b:{c:2}}; const so=JSON.parse(JSON.stringify(o)); o.nuevo=3; o.a=9;
  agendaRestaurarExacto(o,so);
  t('10 restaurarExacto borra campos nuevos',!('nuevo' in o)&&o.a===1);

  // ════ 11. Sincronización De Grupos ════
  HOY='2026-11-12';
  S.eventos=[];
  const datosAct={nombre:'GdV Lanús',dia:'Jueves',horario:'20:00 hs',responsablesIds:[5],activo:true};
  agendaSincronizarActividadOrigen('gdv',50,datosAct);
  let g=S.eventos[0];
  g.fecha='2026-10-01'; // simulamos que existe desde octubre
  t('11 creada habitual',g&&g.origenTipo==='gdv'&&g.recurrencia.tipo==='semanal');
  let r=agendaSincronizarActividadOrigen('gdv',50,{activo:false});
  t('11 inactivar → pausa',r===true&&agendaEstaPausado(g)&&g.estado==='Inactivo');
  t('11 pausa automática',agendaPausaAbierta(g).auto===true&&agendaPausaAbierta(g).desde==='2026-11-13');
  t('11 hasta = hoy (hoy se mantiene)',g.recurrencia.hasta==='2026-11-12');
  HOY='2026-11-20';
  r=agendaSincronizarActividadOrigen('gdv',50,{activo:false});
  t('11 idempotente (no corre el corte cada día)',r===false&&g.recurrencia.hasta==='2026-11-12');
  t('11 aparece en Pausados',agendaEventosPausados().length===1);
  HOY='2026-12-10';
  r=agendaSincronizarActividadOrigen('gdv',50,datosAct);
  t('11 activar → reactiva',r===true&&!agendaEstaPausado(g)&&g.estado==='Activo'&&g.recurrencia.hasta==='');
  let fg=fechas('2026-10-01','2026-12-31');
  t('11 sin fechas fantasma del tiempo inactivo',!['2026-11-19','2026-11-26','2026-12-03'].some(f=>fg.includes(f)),fg);
  t('11 vuelve desde la reactivación',fg.includes('2026-12-10')&&fg.includes('2026-12-17'));
  r=agendaSincronizarActividadOrigen('gdv',50,datosAct);
  t('11 activo sin cambios → no toca',r===false);

  // ════ 12. Legado: cortada con la lógica vieja ════
  HOY='2026-12-10';
  let leg=semanal(60,'2026-10-01',{origenTipo:'gdv',origenId:60,titulo:'GdV Viejo',recurrencia:{tipo:'semanal',hasta:'2026-10-20'}});
  S.eventos=[leg];
  r=agendaSincronizarActividadOrigen('gdv',60,{nombre:'GdV Viejo',dia:'Jueves',horario:'20:00',responsablesIds:[],activo:true});
  t('12 reabre',r===true&&leg.recurrencia.hasta==='');
  t('12 registra el hueco como pausa cerrada',leg.pausas.length===1&&leg.pausas[0].desde==='2026-10-21'&&leg.pausas[0].hasta==='2026-12-09',leg.pausas);
  let fl=fechas('2026-10-01','2026-12-31');
  t('12 sin fantasmas en el hueco',!fl.includes('2026-10-22')&&!fl.includes('2026-11-26'));
  t('12 antes del corte intacto',fl.includes('2026-10-15'));
  t('12 desde hoy aparece',fl.includes('2026-12-10'));
  // Legado todavía inactivo: la pausa arranca después del corte viejo
  let leg2=semanal(61,'2026-10-01',{origenTipo:'ng',origenId:61,recurrencia:{tipo:'semanal',hasta:'2026-10-20'}});
  S.eventos=[leg2];
  r=agendaSincronizarActividadOrigen('ng',61,{activo:false});
  t('12b pausa desde el día siguiente al corte viejo',r===true&&agendaPausaAbierta(leg2).desde==='2026-10-21');
  t('12b no inventa fechas entre corte y hoy',leg2.recurrencia.hasta==='2026-10-15'&&!fechas('2026-10-01','2026-12-31').some(f=>f>'2026-10-20'));
  t('12b hastaPrevio vacío (al activar no queda cortada)',agendaPausaAbierta(leg2).hastaPrevio==='');
  HOY='2027-01-07';
  agendaSincronizarActividadOrigen('ng',61,{nombre:'NG',dia:'Jueves',horario:'19:00',responsablesIds:[],activo:true});
  let fl2=fechas('2026-10-01','2027-01-31');
  t('12b reactivada sin fantasmas',!fl2.some(f=>f>'2026-10-20'&&f<'2027-01-07')&&fl2.includes('2027-01-07'),fl2);

  // ════ 13. Lista y render de Pausados ════
  HOY='2026-11-12';
  let a=semanal(80,'2026-10-01',{titulo:'Zeta'}), b=semanal(81,'2026-10-01',{titulo:'Alfa'}), c=semanal(82,'2026-10-01',{titulo:'Activo'});
  let d=semanal(83,'2026-10-01',{titulo:'Grupo',origenTipo:'ng',origenId:9});
  S.eventos=[a,b,c,d];
  agendaAplicarPausa(a,{por:'Mario',motivo:'Motivo de prueba largo'}); agendaAplicarPausa(b,{}); agendaAplicarPausa(d,{auto:true});
  t('13 lista ordenada y sin activos',agendaEventosPausados().map(e=>e.titulo).join(',')==='Alfa,Grupo,Zeta');
  const wrap={innerHTML:''}, btn={textContent:''};
  document._els={'agenda-pausados-list':wrap,'agenda-tab-btn-pausados':btn};
  agendaRenderPausados();
  t('13 contador en la pestaña',btn.textContent==='⏸ Pausados (3)');
  t('13 render muestra Reactivar para las de Agenda',(wrap.innerHTML.match(/agendaReactivarEvento\(/g)||[]).length===2);
  t('13 De Grupos sin botón, con aviso',/Se reactiva sola al activar/.test(wrap.innerHTML));
  t('13 muestra motivo y fecha',/Motivo de prueba largo/.test(wrap.innerHTML)&&/13\/11\/26/.test(wrap.innerHTML));
  S.eventos=[c]; agendaRenderPausados();
  t('13 vacío',/No hay eventos pausados/.test(wrap.innerHTML)&&btn.textContent==='⏸ Pausados');

  // ════ 14. Controles estáticos en el HTML ════
  t('14 versión zzzzz4',((html.match(/APP_VERSION = '([^']+)'/)||[])[1]>='2026-08-24-zzzzz4'));
  t('14 generador usa pausas',/&&!agendaFechaEnPausa\(e,fechaOc\)/.test(html));
  t('14 pestaña Pausados',/id="agenda-tab-pausados"/.test(html)&&/agendaTab\('pausados',this\)/.test(html));
  t('14 botón ⏸ en tarjeta',/agendaPausarEvento\('\+o\.id\+'\)/.test(html));
  t('14 form bloquea Repetir hasta si está pausado',/recurHasta\.disabled=evPausado/.test(html));
  t('14 guardar pausado no toca recurrencia',/if\(ev&&agendaEstaPausado\(ev\)\) data\.recurrencia=/.test(html));
  t('14 App Check antes de getFirestore',html.indexOf('ReCaptchaEnterpriseProvider')<html.indexOf('getFirestore(fbApp)')&&html.indexOf('initializeApp(firebaseConfig)')<html.indexOf('ReCaptchaEnterpriseProvider'));

  console.log((fail?'❌':'✅')+' test_agenda_pausa: '+ok+' OK · '+fail+' fallas');
  process.exit(fail?1:0);
})();
