// Tests de zzzzz7 — Cronograma: Alta de Eventos + Tareas + 1.1 Involucrados Actividades.
// Código REAL (región del Cronograma + módulo de Firebase) contra una nube simulada, con varios dispositivos y reloj fijo.
// Correr con: TZ=America/Argentina/Buenos_Aires node test_crono_11.js   (VNG_INDEX opcional)
const H=require('./crono_harness');
const {html,dispositivo,estado,reloj,nubeLista,lsLista,err,J,ba,vm}=H;
let ok=0, fail=0;
function t(n,c,x){ if(c) ok++; else { fail++; console.log('❌ '+n+(x!==undefined?' → '+JSON.stringify(x).slice(0,400):'')); } }
const R=(d,code)=>vm.runInContext(code,d);
const ACT='cel_2026-12-27_1000';

(async()=>{
  // ════ 0. Estructura ════
  t('0 versión zzzzz7 o posterior',(html.match(/APP_VERSION = '([^']+)'/)||[])[1]>='2026-08-24-zzzzz7');
  const kg=html.slice(html.indexOf('const KEY_GROUPS = {'),html.indexOf('};',html.indexOf('const KEY_GROUPS = {')));
  const docs=(kg.match(/'([a-z_0-9]+)': \[/g)||[]).map(x=>x.slice(1,x.indexOf("'",1))).join();
  t('0 sin documentos nuevos de Firestore (mismos que zzzzz6)',docs==='members,records,modules,celebraciones,oracion,finanzas,cronograma,cronograma_log,formularios',docs);
  const grp=kg.slice(kg.indexOf("'cronograma': ["),kg.indexOf("],",kg.indexOf("'cronograma': ["))).replace(/\s+/g,'');
  const L=['puestos','acts','mensaje','especiales','asig','acept','pedidos','momentos','items','indic'];
  t('0 sin claves nuevas en el documento cronograma',grp==="'cronograma':["+L.map(k=>"'_tomb_gdv_crono_"+k+"'").join(',')+",'_tomb_gdv_repertorio',"+L.map(k=>"'gdv_crono_"+k+"'").join(',')+",'gdv_repertorio','gdv_crono_config'",grp);
  t('0 fbCronoSync acepta validar',/window\.fbCronoSync = async function\(validar\)/.test(html)&&/validar\(nubeDocs\)/.test(html));
  t('0 escucha en vivo fbCronoEscuchar',/window\.fbCronoEscuchar = function\(onCambio\)/.test(html));
  const iAC=html.indexOf('ReCaptchaEnterpriseProvider('), iGF=html.indexOf('const db = getFirestore(fbApp);'), iIA=html.indexOf('const fbApp = initializeApp(firebaseConfig);');
  t('0 App Check intacto',iIA>0&&iIA<iAC&&iAC<iGF);
  t('0 Mis tareas en el Inicio',/<div id="home-crono-wrap"><\/div>/.test(html)&&/renderHomeCronoMisTareas\(\); \}, 50\)/.test(html));
  t('0 el Cronograma no escribe en la Agenda ni en Asistencia',!/saveK\(SK\.eventos|gdv_celebraciones|gdv_celeb_marcas|SK\.celeb/.test(H.REGION));
  t('0 en pantalla se dice "Tarea" y no "Puesto"',!/>[^<]*\bPuestos?\b[^<]*</.test(H.REGION.replace(/\/\/[^\n]*/g,'')));

  // ════ 1. Actividades: celebraciones + eventos (Alta de Eventos) y próximos 4 ════
  reloj.fijo=ba('2026-12-23','15:00');
  const SA=dispositivo('SA',{id:1,name:'Marito',memberId:55},{superAdmin:true});
  let acts=R(SA,'cronoProximasActividades(4)');
  t('1 próximos 4 cruzan el mes',acts.map(a=>a.fecha).join(',')==='2026-12-27,2026-12-30,2027-01-03,2027-01-10',acts.map(a=>a.actId));
  t('1 celebración con id de Asistencia y evento con id ev_',acts[0].actId===ACT&&acts[0].tipo==='celebracion'&&acts[1].actId==='ev_601_2026-12-30'&&acts[1].tipo==='evento');
  reloj.fijo=ba('2026-12-27','09:00');
  t('1 el mismo día la actividad sigue en los próximos 4',R(SA,'cronoProximasActividades(4)')[0].actId===ACT);
  reloj.fijo=ba('2026-12-28','00:01');
  t('1 al día siguiente sale sola',R(SA,'cronoProximasActividades(4)')[0].actId==='ev_601_2026-12-30');
  reloj.fijo=ba('2026-12-23','15:00');
  const sem=R(SA,"cronoRangoVista('semana',0)"), mes=R(SA,"cronoRangoVista('mes',1)");
  t('1 semana de lunes a domingo',sem.desde==='2026-12-21'&&sem.hasta==='2026-12-27',sem);
  t('1 mes siguiente',mes.desde==='2027-01-01'&&mes.hasta==='2027-01-31',mes);
  const eleg=R(SA,'cronoEventosElegibles()').map(e=>e.id);
  t('1 Alta de Eventos: habituales y especiales, sin reuniones de Grupos',eleg.includes(501)&&eleg.includes(601)&&!eleg.includes(701),eleg);
  t('1 un evento marcado como celebración y como evento cuenta una vez',(R(SA,"S.crono.config.eventosActividad=[601,501]; cronoFechasActividades('2026-12-27','2026-12-27').length")===1));
  R(SA,"S.crono.config.eventosActividad=[601]");
  await SA.cronoGuardarConfig({eventosCelebracion:[501],eventosActividad:[601]},{accion:'config_eventos'});
  t('1 Alta de Eventos se guarda en la configuración (log config_eventos)',nubeLista('gdv_crono_log').some(l=>l.accion==='config_eventos'));

  // ════ 2. Permisos: cada grupo asigna en su área; Líder Propósito solo en el Propósito que lidera ════
  const LP=dispositivo('LP',{id:2,name:'César',memberId:56},{roles:['lp1'],rolesPerm:{lp1:{crono_asignar_adoracion:'ejecuta'}}});
  const LPotro=dispositivo('LPotro',{id:3,name:'Pastora',memberId:70},{roles:['lp1'],rolesPerm:{lp1:{crono_asignar_adoracion:'ejecuta'}}});
  const OTRA=dispositivo('OTRA',{id:4,name:'Pastor',memberId:4},{roles:['pastor','lp1'],rolesPerm:{pastor:{crono_asignar_adoracion:'ejecuta'},lp1:{crono_asignar_adoracion:'ejecuta'}}});
  const SIN=dispositivo('SIN',{id:5,name:'Voz',memberId:1},{});
  const puede=(d,id)=>R(d,"cronoPuedeAsignarTarea(cronoTarea('"+id+"'))");
  t('2 Super Admin asigna',puede(SA,'cp_dirige')&&puede(SA,'cp_voces'));
  t('2 Líder Propósito de Adoración asigna Dirige y las Áreas de Adoración',puede(LP,'cp_dirige')&&puede(LP,'cp_voces')&&puede(LP,'cp_guitarra'));
  t('2 Líder Propósito de otro Propósito NO asigna Adoración',!puede(LPotro,'cp_dirige')&&!puede(LPotro,'cp_voces'));
  t('2 el permiso por otra Función vale para todo Adoración',puede(OTRA,'cp_voces'));
  t('2 sin permiso no asigna',!puede(SIN,'cp_voces'));
  t('2 Anfitriones (Conexión) no se asigna desde Adoración',!puede(LP,'cp_anfitriones')&&!puede(OTRA,'cp_anfitriones'));
  t('2 Adoración muestra solo sus tareas',R(SA,"cronoTareasAdoracion('x').map(function(p){return p.id;}).join()")==='cp_dirige,cp_voces,cp_guitarra');
  t('2 Alta de Eventos: Super Admin y Líder Propósito',R(SA,'canCronoAltaEventos()')&&R(LP,'canCronoAltaEventos()')&&!R(SIN,'canCronoAltaEventos()'));
  t('2 Tareas: solo configuración',R(SA,'canCronoConfig()')&&!R(LP,'canCronoConfig()'));
  t('2 el equipo de Adoración entra en solo lectura',R(SIN,'canAccessAdoracion()')&&!R(dispositivo('X',{id:9,name:'Nadie',memberId:4},{}),'canAccessAdoracion()'));

  // ════ 3. Asignar y aceptar (las dos formas) ════
  await LP.fbCronoSync(); R(LP,'cronoCargarLS()');
  const actObj=R(LP,"cronoActDe('"+ACT+"')");
  const a1=await LP.cronoAsignar(actObj,R(LP,"cronoTarea('cp_voces')"),{personaId:1},'equipo',null,{motivo:''});
  let asN=nubeLista('gdv_crono_asig');
  t('3 asignación en la nube, vigente, con nombre copiado',asN.some(x=>x.id===a1.id&&x.vigente===true&&x.nombre==='P1 Ap'&&x.personaId===1&&x.origen==='equipo'),asN);
  t('3 se guarda la actividad (para Mis tareas y huérfanas)',nubeLista('gdv_crono_acts').some(x=>x.id===ACT&&x.fecha==='2026-12-27'&&x.horario==='10:00'));
  t('3 nace pendiente',R(LP,"cronoEstadoAsig(cronoAsig('"+a1.id+"'))")==='pendiente');
  let lg=nubeLista('gdv_crono_log').filter(l=>l.actId===ACT);
  t('3 un evento asig_crear con tarea y persona',lg.length===1&&lg[0].accion==='asig_crear'&&lg[0].despues.tarea==='Voces'&&lg[0].despues.persona==='P1 Ap'&&lg[0].por.nombre==='César',lg);
  const a2=await LP.cronoAsignar(actObj,R(LP,"cronoTarea('cp_voces')"),{personaId:4},'rebanos',null,{motivo:''});
  const a3=await LP.cronoAsignar(actObj,R(LP,"cronoTarea('cp_guitarra')"),{nombreLibre:'Juan Invitado'},'invitado',null,{motivo:''});
  t('3 invitado externo sin persona',nubeLista('gdv_crono_asig').some(x=>x.id===a3.id&&x.personaId===null&&x.nombreLibre==='Juan Invitado')&&R(LP,"cronoNombreAsig(cronoAsig('"+a3.id+"'))")==='Juan Invitado (invitado)');
  // La persona acepta desde Mis tareas
  const P1=dispositivo('P1',{id:11,name:'P1 Ap',memberId:1},{moduloActivo:true});
  await P1.fbCronoSync(); R(P1,'cronoCargarLS()');
  let mt=R(P1,'cronoMisTareasDatos()');
  t('3 Mis tareas muestra su asignación pendiente',mt.length===1&&mt[0].tipo==='asig'&&mt[0].a.id===a1.id);
  await P1.cronoAceptar(R(P1,"cronoActDe('"+ACT+"')"),R(P1,"cronoAsig('"+a1.id+"')"),'persona',{motivo:''});
  t('3 Aceptó (persona)',R(P1,"cronoEstadoAsig(cronoAsig('"+a1.id+"'))")==='acepto'&&nubeLista('gdv_crono_acept').some(x=>x.asigId===a1.id&&x.por==='persona'&&x.porUsuario.nombre==='P1 Ap'));
  // El líder marca "me lo confirmó" (invitado)
  await LP.fbCronoSync(); R(LP,'cronoCargarLS()');
  await LP.cronoAceptar(actObj,R(LP,"cronoAsig('"+a3.id+"')"),'lider',{motivo:''});
  t('3 Aceptado por líder',R(LP,"cronoEstadoAsig(cronoAsig('"+a3.id+"'))")==='lider');
  t('3 eventos acept_persona y acept_lider',['acept_persona','acept_lider'].every(a=>nubeLista('gdv_crono_log').some(l=>l.accion===a&&l.actId===ACT)));
  // Resumen y avisos
  let res=R(LP,"cronoResumenAct(cronoActDe('"+ACT+"'),cronoTareasAdoracion('"+ACT+"'))");
  t('3 resumen: falta Dirige (obligatoria) y 1 sin aceptar',res.faltan===1&&res.sinAceptar===1&&res.pedidos===0,res);
  // Mismo puesto de 1 persona asignado por dos a la vez: quedan las dos y se avisa
  const LP2=dispositivo('LP2',{id:6,name:'Jazmín',memberId:55},{roles:['lp1'],rolesPerm:{lp1:{crono_asignar_adoracion:'ejecuta'}}});
  await LP2.fbCronoSync(); R(LP2,'cronoCargarLS()');
  const dirige=R(LP,"cronoTarea('cp_dirige')");
  await Promise.all([LP.cronoAsignar(actObj,dirige,{personaId:10},'equipo',null,{motivo:''}),LP2.cronoAsignar(R(LP2,"cronoActDe('"+ACT+"')"),R(LP2,"cronoTarea('cp_dirige')"),{personaId:11},'rebanos',null,{motivo:''})]);
  await LP.fbCronoSync(); R(LP,'cronoCargarLS()');
  t('3 Dirige con 2 personas: quedan las dos (la pantalla avisa)',R(LP,"cronoAsigsTarea('"+ACT+"','cp_dirige').length")===2);
  // Misma persona en dos tareas el mismo día
  const a5=await LP.cronoAsignar(actObj,R(LP,"cronoTarea('cp_guitarra')"),{personaId:1},'equipo',null,{motivo:''});
  t('3 aviso "también" para la misma persona en la misma actividad',R(LP,"cronoOtrasTareasDia(cronoAsig('"+a5.id+"'),'"+ACT+"').join()")==='Voces');
  t('3 en otra actividad (otra celebración) no avisa',R(LP,"cronoOtrasTareasDia(cronoAsig('"+a5.id+"'),'cel_2026-12-27_1900').length")===0);
  // Reemplazar (tarea de una persona): la nueva nace pendiente y la anterior sale
  const vieja=R(LP,"cronoAsigsTarea('"+ACT+"','cp_dirige')[0]");
  const nueva=await LP.cronoAsignar(actObj,dirige,{personaId:56},'equipo',vieja,{motivo:''});
  await LP.fbCronoSync(); R(LP,'cronoCargarLS()');
  t('3 reemplazar: sale la anterior, la nueva pendiente con reemplazaA',!R(LP,"cronoAsig('"+vieja.id+"')")&&nueva.reemplazaA===vieja.id&&R(LP,"cronoEstadoAsig(cronoAsig('"+nueva.id+"'))")==='pendiente');
  t('3 evento asig_cambiar con antes y después',nubeLista('gdv_crono_log').some(l=>l.accion==='asig_cambiar'&&l.antes.persona===vieja.nombre&&l.despues.persona==='P56 Ap'));
  // Quitar
  await LP.cronoQuitarAsig(actObj,R(LP,"cronoAsigsTarea('"+ACT+"','cp_dirige').find(function(a){return a.id!=='"+nueva.id+"';})"),{motivo:''});
  t('3 quitar deja tombstone y evento asig_quitar',R(LP,"cronoAsigsTarea('"+ACT+"','cp_dirige').length")===1&&nubeLista('gdv_crono_log').some(l=>l.accion==='asig_quitar'));

  // ════ 4. Pedidos de cambio ════
  await P1.fbCronoSync(); R(P1,'cronoCargarLS()');
  const actP1=R(P1,"cronoActDe('"+ACT+"')");
  let e=await err(P1.cronoCrearPedido(actP1,'cp_voces',R(P1,"cronoAsig('"+a1.id+"')"),{tipo:'no_puedo',motivo:'corto'},{motivo:''}));
  t('4 motivo corto: no se envía',e&&e.cod==='CRONO_MOTIVO_CORTO'&&!nubeLista('gdv_crono_pedidos').length);
  const ped=await P1.cronoCrearPedido(actP1,'cp_voces',R(P1,"cronoAsig('"+a1.id+"')"),{tipo:'no_puedo',motivo:'Viajo ese fin de semana'},{motivo:''});
  t('4 pedido pendiente en la nube',nubeLista('gdv_crono_pedidos').some(x=>x.id===ped.id&&x.estado==='pendiente'&&x.asigId===a1.id));
  t('4 la asignación se ve "Pidió cambio"',R(P1,"cronoEstadoAsig(cronoAsig('"+a1.id+"'))")==='pidio');
  t('4 evento pedido_crear con motivo',nubeLista('gdv_crono_log').some(l=>l.accion==='pedido_crear'&&l.motivo==='Viajo ese fin de semana'&&l.despues.tipo==='No puedo ese día'));
  e=await err(P1.cronoCrearPedido(actP1,'cp_voces',R(P1,"cronoAsig('"+a1.id+"')"),{tipo:'otro',motivo:'Otro pedido más para lo mismo'},{motivo:''}));
  t('4 no hay dos pedidos abiertos para la misma asignación (control en la nube)',e&&e.cod==='CRONO_PEDIDO_ABIERTO');
  t('4 quien pidió puede retirar; otro no',R(P1,"cronoPuedeRetirar(cronoPedido('"+ped.id+"'))")&&!R(LP,"S.crono=null; cronoCargarLS(); cronoPuedeRetirar(cronoPedido('"+ped.id+"'))"));
  // Resolver sin cambio: respuesta obligatoria
  await LP.fbCronoSync(); R(LP,'cronoCargarLS()');
  e=await err(LP.cronoResolverSinCambio(actObj,R(LP,"cronoPedido('"+ped.id+"')"),'no',{motivo:''}));
  t('4 sin cambio pide respuesta de 12',e&&e.cod==='CRONO_MOTIVO_CORTO'&&nubeLista('gdv_crono_pedidos').find(x=>x.id===ped.id).estado==='pendiente');
  // Dos resuelven a la vez: gana el primero
  await LP2.fbCronoSync(); R(LP2,'cronoCargarLS()');
  const r1=LP.cronoResolverSinCambio(actObj,R(LP,"cronoPedido('"+ped.id+"')"),'No hay reemplazo disponible ese día',{motivo:''});
  const r2=LP2.cronoResolverConCambio(R(LP2,"cronoActDe('"+ACT+"')"),R(LP2,"cronoPedido('"+ped.id+"')"),{personaId:2},'equipo',{motivo:''});
  const [e1,e2]=[await err(r1),await err(r2)];
  const pedN=nubeLista('gdv_crono_pedidos').find(x=>x.id===ped.id);
  t('4 dos resuelven a la vez: gana el primero, el segundo ve "ya fue resuelto"',!e1&&e2&&e2.cod==='CRONO_YA_RESUELTO'&&pedN.estado==='sin_cambio',[e1&&e1.message,e2&&e2.cod,pedN.estado]);
  t('4 el segundo no dejó nada (ni asignación nueva ni log)',!nubeLista('gdv_crono_asig').some(x=>x.personaId===2)&&!nubeLista('gdv_crono_log').some(l=>l.accion==='pedido_con_cambio')&&!lsLista(LP2,'gdv_crono_asig').some(x=>x.personaId===2));
  t('4 el segundo avisa quién resolvió',e2&&e2.por==='César');
  await P1.fbCronoSync(); R(P1,'cronoCargarLS()');
  t('4 la asignación sigue y queda "Pedido sin cambio"',R(P1,"cronoAsig('"+a1.id+"').vigente!==false&&cronoSinCambio(cronoAsig('"+a1.id+"'))"));
  t('4 quien pidió ve la respuesta en Mis tareas',R(P1,"cronoMisTareasDatos().length")>=1&&R(P1,"cronoPedidosDe('"+a1.id+"')[0].respuesta")==='No hay reemplazo disponible ese día');
  // Resolver con cambio
  const ped2=await P1.cronoCrearPedido(actP1,'cp_voces',R(P1,"cronoAsig('"+a1.id+"')"),{tipo:'cambiar_con',conPersonaId:2,motivo:'Cambio con P2 que puede ese día'},{motivo:''});
  t('4 cambiar con: guarda con quién',nubeLista('gdv_crono_pedidos').some(x=>x.id===ped2.id&&x.conPersonaId===2&&x.conNombre==='P2 Ap'));
  await LP.fbCronoSync(); R(LP,'cronoCargarLS()');
  const nueva2=await LP.cronoResolverConCambio(actObj,R(LP,"cronoPedido('"+ped2.id+"')"),{personaId:2},'equipo',{motivo:''});
  const viejaN=nubeLista('gdv_crono_asig').find(x=>x.id===a1.id), nuevaN=nubeLista('gdv_crono_asig').find(x=>x.id===nueva2.id);
  t('4 con cambio: la anterior queda reemplazada (no se borra)',viejaN&&viejaN.vigente===false);
  t('4 con cambio: la nueva nace pendiente y apunta a la anterior',nuevaN&&nuevaN.reemplazaA===a1.id&&R(LP,"cronoEstadoAsig(cronoAsig('"+nueva2.id+"'))")==='pendiente');
  t('4 pedido con_cambio con nuevaAsigId y resueltoPor',nubeLista('gdv_crono_pedidos').some(x=>x.id===ped2.id&&x.estado==='con_cambio'&&x.nuevaAsigId===nueva2.id&&x.resueltoPor.nombre==='César'));
  t('4 la aceptación de la anterior no cuenta para la nueva',R(LP,"cronoAceptDe('"+nueva2.id+"')")===null);
  await P1.fbCronoSync(); R(P1,'cronoCargarLS()');
  mt=R(P1,'cronoMisTareasDatos()');
  t('4 quien pidió ve "te reemplaza" en Mis tareas',mt.some(i=>i.tipo==='reemplazo'&&i.ped.id===ped2.id),mt.map(i=>i.tipo));
  // Pedido "Falta alguien" desde la vista del equipo (sin asignación), y retirarlo
  const P2=dispositivo('P2',{id:12,name:'P2 Ap',memberId:2},{moduloActivo:true});
  await P2.fbCronoSync(); R(P2,'cronoCargarLS()');
  t('4 integrante del equipo ve en solo lectura (no asigna)',!R(P2,"cronoPuedeAsignarTarea(cronoTarea('cp_guitarra'))")&&R(P2,"cronoSoyDelEquipoDeTarea(cronoTarea('cp_voces'))"));
  const ped3=await P2.cronoCrearPedido(R(P2,"cronoActDe('"+ACT+"')"),'cp_voces',null,{tipo:'falta_alguien',motivo:'Falta una voz femenina para el domingo'},{motivo:''});
  t('4 pedido de la tarea sin asignación',R(P2,"cronoPedidosTareaSinAsig('"+ACT+"','cp_voces').length")===1);
  t('4 quien pidió lo ve en Mis tareas',R(P2,'cronoMisTareasDatos()').some(i=>i.tipo==='pedido'&&i.ped.id===ped3.id));
  await P2.cronoRetirarPedido(R(P2,"cronoActDe('"+ACT+"')"),R(P2,"cronoPedido('"+ped3.id+"')"),{motivo:''});
  t('4 retirado',nubeLista('gdv_crono_pedidos').find(x=>x.id===ped3.id).estado==='retirado'&&nubeLista('gdv_crono_log').some(l=>l.accion==='pedido_retirar'));
  const pedidosLog=['pedido_crear','pedido_sin_cambio','pedido_con_cambio','pedido_retirar'].every(a=>nubeLista('gdv_crono_log').some(l=>l.accion===a&&l.actId===ACT));
  t('4 cada acción de pedidos dejó su evento',pedidosLog);

  // ════ 5. Cierre a las 00:00 de Buenos Aires ════
  reloj.fijo=ba('2026-12-27','23:59');
  await LP.fbCronoSync(); R(LP,'cronoCargarLS()');
  t('5 el domingo hasta las 23:59 se edita',!R(LP,"cronoActCerrada('2026-12-27')"));
  const abierta=R(LP,"cronoActDe('"+ACT+"')"); // pantalla abierta antes de las 00:00
  reloj.fijo=ba('2026-12-28','00:00');
  t('5 el lunes 00:00 queda cerrada',R(LP,"cronoActCerrada('2026-12-27')"));
  const nLog=nubeLista('gdv_crono_log').length;
  e=await err(LP.cronoAsignar(abierta,R(LP,"cronoTarea('cp_voces')"),{personaId:3},'equipo',null,{motivo:''}));
  t('5 no Super Admin no puede guardar ni con la pantalla abierta desde antes',e&&e.cod==='CRONO_CERRADA'&&nubeLista('gdv_crono_log').length===nLog&&!nubeLista('gdv_crono_asig').some(x=>x.personaId===3));
  t('5 el dispositivo quedó como estaba',!lsLista(LP,'gdv_crono_asig').some(x=>x.personaId===3));
  await SA.fbCronoSync(); R(SA,'cronoCargarLS()');
  e=await err(SA.cronoAsignar(R(SA,"cronoActDe('"+ACT+"')"),R(SA,"cronoTarea('cp_voces')"),{personaId:3},'equipo',null,{motivo:''}));
  t('5 Super Admin sin motivo tampoco',e&&e.cod==='CRONO_CERRADA_MOTIVO');
  await SA.cronoAsignar(R(SA,"cronoActDe('"+ACT+"')"),R(SA,"cronoTarea('cp_voces')"),{personaId:3},'equipo',null,{motivo:'Se sumó a último momento'});
  const lc=nubeLista('gdv_crono_log').filter(l=>l.accion==='cerrada_editar');
  t('5 Super Admin con motivo: evento cerrada_editar con la acción y el motivo',lc.length===1&&lc[0].sub==='asig_crear'&&lc[0].motivo==='Se sumó a último momento',lc);
  t('5 la persona no acepta una actividad cerrada (Mis tareas ya no la muestra)',!R(P1,'cronoMisTareasDatos()').some(i=>i.act.actId===ACT));
  // Hora y usuario del historial
  const ultimo=nubeLista('gdv_crono_log').slice(-1)[0];
  t('5 historial con hora de Buenos Aires y usuario',R(SA,'cronoFechaBA('+ultimo.en+').txt')==='28/12/26 00:00'&&ultimo.por.nombre==='Marito');
  t('5 texto del historial legible',/Asignó \(actividad cerrada\): Voces · P3 Ap · Motivo: Se sumó a último momento/.test(R(SA,'cronoTextoLog('+JSON.stringify(ultimo)+')')),R(SA,'cronoTextoLog('+JSON.stringify(ultimo)+')'));

  // ════ 6. La nube falla: se revierte exacto ════
  reloj.fijo=ba('2026-12-23','15:00');
  const fotoAntes=JSON.stringify(Object.assign({},LP._m));
  estado.fallarNube=1;
  e=await err(LP.cronoAsignar(R(LP,"cronoActDe('ev_601_2026-12-30')"),R(LP,"cronoTarea('cp_voces')"),{personaId:2},'equipo',null,{motivo:''}));
  t('6 falla la nube: error y dispositivo exacto',e&&JSON.stringify(Object.assign({},LP._m))===fotoAntes);
  t('6 nada en la nube',!nubeLista('gdv_crono_asig').some(x=>x.actId==='ev_601_2026-12-30'));
  t('6 no queda ocupado',!LP._cronoOcupado);
  const ev1=await LP.cronoAsignar(R(LP,"cronoActDe('ev_601_2026-12-30')"),R(LP,"cronoTarea('cp_voces')"),{personaId:2},'equipo',null,{motivo:''});
  t('6 al reintentar se guarda una sola vez',nubeLista('gdv_crono_asig').filter(x=>x.actId==='ev_601_2026-12-30').length===1&&ev1.actId==='ev_601_2026-12-30');
  // zzzzzz1 (Marito, 14/12/26): las tareas obligatorias cuentan en TODAS las actividades, no solo en celebraciones
  t('6 evento: las obligatorias también cuentan en "Faltan" de un evento',R(LP,"cronoResumenAct(cronoActDe('ev_601_2026-12-30'),cronoTareasAdoracion('ev_601_2026-12-30')).faltan")>0);

  // ════ 7. WhatsApp ════
  reloj.fijo=ba('2027-01-01','10:00');
  const wa=R(LP,"cronoTextoWA(cronoActDe('cel_2027-01-03_1000'))");
  t('7 WhatsApp: obligatorios vacíos "a confirmar", opcionales vacíos no se muestran',/• Dirige: a confirmar/.test(wa)&&/• Voces: a confirmar/.test(wa)&&!/Guitarra/.test(wa),wa);
  reloj.fijo=ba('2026-12-23','15:00');
  const wa2=R(LP,"cronoTextoWA(cronoActDe('"+ACT+"'))");
  t('7 WhatsApp con los nombres',/• Voces: P2 Ap, P4 Ap, P3 Ap|• Voces: .*P2 Ap/.test(wa2)&&/• Guitarra: Juan Invitado \(invitado\), P1 Ap/.test(wa2),wa2);

  // ════ 8. Tareas: agregar, reordenar, quitar (eliminar o inactivar) ════
  await SA.fbCronoSync(); R(SA,'cronoCargarLS()');
  t('8 tarea usada',R(SA,"cronoTareaUsada('cp_voces')")&&!R(SA,"cronoTareaUsada('cp_anfitriones')"));
  await SA.cronoGuardar('gdv_crono_puestos',{id:'cp_bajo',nombre:'Bajo',respTipo:'area',respId:9,cantidad:'una',obligatorio:false,llevaTitulo:false,plantillas:['celebracion'],activo:true,orden:4},{accion:'config_tarea_crear'});
  R(SA,'cronoCargarLS()');
  await R(SA,"cronoTareaMover('cp_bajo',-1)");
  t('8 reordenar renumera 1, 2, 3…',R(SA,"cronoTareasOrdenadas().map(function(p){return p.id+':'+p.orden;}).join()")==='cp_dirige:1,cp_voces:2,cp_bajo:3,cp_guitarra:4,cp_anfitriones:5');
  t('8 reordenar: un solo evento',nubeLista('gdv_crono_log').filter(l=>l.accion==='config_tarea_mover').length===1);
  await R(SA,"cronoTareaQuitar('cp_bajo')");
  t('8 quitar una que nunca se usó = eliminar (tombstone)',!nubeLista('gdv_crono_puestos').some(x=>x.id==='cp_bajo')&&J(H.nube()['vng/cronograma']._tomb_gdv_crono_puestos).some(x=>x.id==='cp_bajo'));
  await R(SA,"cronoTareaQuitar('cp_guitarra')");
  t('8 quitar una usada = inactivar',nubeLista('gdv_crono_puestos').find(x=>x.id==='cp_guitarra').activo===false);
  t('8 inactiva: no se propone en actividades nuevas, sí donde tiene gente',!R(SA,"cronoTareasAdoracion('cel_2027-01-10_1000').some(function(p){return p.id==='cp_guitarra';})")&&R(SA,"cronoTareasAdoracion('"+ACT+"').some(function(p){return p.id==='cp_guitarra';})"));
  await R(SA,"cronoTareaActivar('cp_guitarra')");
  t('8 activar de nuevo',nubeLista('gdv_crono_puestos').find(x=>x.id==='cp_guitarra').activo===true);
  const sinPerm=dispositivo('SP',{id:20,name:'Otro',memberId:4},{perms:{crono_asignar_adoracion:'ejecuta'}});
  await sinPerm.fbCronoSync(); R(sinPerm,'cronoCargarLS()');
  const n0=nubeLista('gdv_crono_log').length;
  await R(sinPerm,"cronoTareaQuitar('cp_voces')");
  t('8 sin permiso de configuración no toca las tareas',nubeLista('gdv_crono_log').length===n0);
  await SA.cronoGuardarConfig({propositoAdoracionId:4},{accion:'config_proposito'});
  R(SA,'cronoCargarLS()');
  t('8 Propósito del módulo elegible (cambia qué tareas se ven)',R(SA,"cronoTareasAdoracion('x').map(function(p){return p.id;}).join()")==='cp_anfitriones');
  await SA.cronoGuardarConfig({propositoAdoracionId:null},{accion:'config_proposito'});
  R(SA,'cronoCargarLS()');
  t('8 sin elegir: automático por nombre',R(SA,'cronoPropAdoracionId()')===3);

  // ════ 9. Mis tareas en el Inicio: módulo activo (o Super Admin) ════
  reloj.fijo=ba('2026-12-23','15:00');
  const P3=dispositivo('P3',{id:13,name:'P3 Ap',memberId:3},{moduloActivo:false});
  await P3.fbCronoSync(); R(P3,'cronoCargarLS()');
  const wrap={innerHTML:'x'}; P3.document={getElementById:id=>id==='home-crono-wrap'?wrap:null};
  R(P3,'renderHomeCronoMisTareas()');
  t('9 módulo inactivo: Mis tareas no aparece',wrap.innerHTML==='');
  P3._op.moduloActivo=true; R(P3,'renderHomeCronoMisTareas()');
  t('9 módulo activo y con algo asignado: aparece',/Mis tareas/.test(wrap.innerHTML)&&/Voces/.test(wrap.innerHTML),wrap.innerHTML.slice(0,200));
  const P9=dispositivo('P9',{id:14,name:'Nada',memberId:10},{moduloActivo:true}); const w9={innerHTML:'x'}; P9.document={getElementById:id=>id==='home-crono-wrap'?w9:null};
  await P9.fbCronoSync(); R(P9,'cronoCargarLS()'); R(P9,'renderHomeCronoMisTareas()');
  t('9 sin nada asignado: no aparece',w9.innerHTML==='');

  // ════ 10. validar de fbCronoSync (código real del módulo) ════
  let llamado=null;
  await SA.fbCronoSync(function(docs){ llamado=Object.keys(docs).sort().join(); });
  t('10 validar recibe los dos documentos de la nube',llamado==='cronograma,cronograma_log');
  e=await err(SA.fbCronoSync(function(){ throw new Error('NO'); }));
  t('10 si validar falla no se escribe',e&&e.message==='NO');

  console.log((fail?'❌':'✅')+' test_crono_11: '+ok+' OK · '+fail+' fallas');
  process.exit(fail?1:0);
})().catch(e=>{ console.log('❌ test_crono_11 se cortó: '+(e&&e.stack||e)); process.exit(1); });
