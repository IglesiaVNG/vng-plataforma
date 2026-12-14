// zzzzz9 — Cronograma 1.3: Ensayos. Código REAL (región del Cronograma + módulo de Firebase) contra la nube simulada
// de tests_zzzzz7/crono_harness.js, con varios dispositivos y reloj fijo. Ver claude/Diseno_Cronograma_13.md.
// Correr con: TZ=America/Argentina/Buenos_Aires node test_ensayos_13.js   (VNG_INDEX opcional)
const H=require('../tests_zzzzz7/crono_harness');
const {html,dispositivo,reloj,nubeLista,lsLista,err,ba,vm,estado}=H;
let ok=0, fail=0;
function t(n,c,x){ if(c) ok++; else { fail++; console.log('❌ '+n+(x!==undefined?' → '+JSON.stringify(x).slice(0,400):'')); } }
const R=(d,code)=>vm.runInContext(code,d);
const CEL='cel_2026-12-20_1000', ENS='ens_'+CEL, CEL27='cel_2026-12-27_1000', ENS27='ens_'+CEL27;
const LPP={roles:['lp1'],rolesPerm:{lp1:{crono_asignar_adoracion:'ejecuta',crono_orden_editar:'ejecuta',crono_canciones:'ejecuta'}}};
const REGLAS={'501':{modo:'dia_anterior',dia:5,hora:'21:00',lugar:'Auditorio',enAgenda:true},'601':{modo:'mismo_dia',minutosAntes:90,enAgenda:false}};
(async()=>{
  // ── Estructura ──
  t('versión zzzzz9 o posterior',(html.match(/APP_VERSION = '([^']+)'/)||[])[1]>='2026-08-24-zzzzz9');
  const kg=html.slice(html.indexOf('const KEY_GROUPS = {'),html.indexOf('};',html.indexOf('const KEY_GROUPS = {')));
  t('sin documentos nuevos de Firestore',(kg.match(/'([a-z_0-9]+)': \[/g)||[]).map(x=>x.slice(1,x.indexOf("'",1))).join()==='members,records,modules,celebraciones,oracion,finanzas,cronograma,cronograma_log,formularios');
  t('sin claves nuevas en MERGE_KEYS (gdv_crono_acts ya existía)',/const MERGE_KEYS=\[[^\]]*'gdv_crono_acts'/.test(html)&&!/gdv_crono_ensayos/.test(html));
  t('sin casillero nuevo en la matriz (usa crono_asignar_adoracion)',!/key:'crono_ensayos'/.test(html)&&/function cronoPuedeArmarEnsayos\(\)\{ return cronoPermAdoracion\('crono_asignar_adoracion'\); \}/.test(html));
  t('pestaña 3. Ensayos entre Orden y Canciones',/\['orden','2\. Orden de Celebraciones'\],\['ensayos','3\. Ensayos'\],\['canciones','🎵 Canciones'\]/.test(html)&&!/llega en la próxima etapa/.test(html));
  t('ensayosHabituales en la config por defecto',/var CRONO_CONFIG_DEF=\{[^}]*ensayosHabituales:\{\}/.test(html));
  t('Agenda: Mes, Semana y Día suman los ensayos (solo para ver)',(html.match(/agendaSumarEnsayos\(/g)||[]).length===4&&/Se edita en Adoración → 3\. Ensayos/.test(html));

  reloj.fijo=ba('2026-12-13','12:00');
  const LP=dispositivo('LP',{id:2,name:'César',memberId:56},LPP);
  const LP2=dispositivo('LP2',{id:3,name:'Jazmín',memberId:55},LPP);
  const LPotro=dispositivo('LPotro',{id:4,name:'Pastora',memberId:70},LPP);
  const EQ=dispositivo('EQ',{id:6,name:'P1 Ap',memberId:1},{moduloActivo:true});
  const EQ2=dispositivo('EQ2',{id:7,name:'P2 Ap',memberId:2},{moduloActivo:true});
  // ── Cálculo del ensayo habitual ──
  t('un día anterior: viernes 21:00 antes del domingo 20/12 → vie 18/12',JSON.stringify(R(LP,"cronoEnsBase({fecha:'2026-12-20',horario:'10:00',lugar:'Aud'},{modo:'dia_anterior',dia:5,hora:'21:00',lugar:''})"))==='{"fecha":"2026-12-18","horario":"21:00","lugar":"Aud"}');
  t('un día anterior, mismo día de la semana → la semana anterior',R(LP,"cronoEnsBase({fecha:'2026-12-20',horario:'10:00'},{modo:'dia_anterior',dia:0,hora:'19:00'}).fecha")==='2026-12-13');
  t('el mismo día, 1 h 30 antes: 20:00 → 18:30, mismo lugar',JSON.stringify(R(LP,"cronoEnsBase({fecha:'2027-01-07',horario:'20:00',lugar:'Templo'},{modo:'mismo_dia',minutosAntes:90})"))==='{"fecha":"2027-01-07","horario":"18:30","lugar":"Templo"}');
  t('el mismo día antes, cruzando la medianoche → día anterior',JSON.stringify(R(LP,"cronoEnsBase({fecha:'2027-01-07',horario:'00:30'},{modo:'mismo_dia',minutosAntes:60})"))==='{"fecha":"2027-01-06","horario":"23:30","lugar":""}');
  t('sin regla: no hay ensayos',R(LP,'cronoProximosEnsayos(4).length')===0);
  t('regla sin hora (un día anterior) no cuenta',R(LP,"cronoEnsRegla.call(null,'x')")===null);
  t('"Lo armo cada vez" (manual): no hay ensayo habitual',R(LP,"(function(){ var c=cronoConfig(), g=c.ensayosHabituales; c.ensayosHabituales={'501':{modo:'manual'}}; var r=cronoEnsRegla(501); c.ensayosHabituales=g; return r; })()")===null);

  // ── Permisos ──
  t('Líder de Adoración arma ensayos',R(LP,'cronoPuedeArmarEnsayos()'));
  t('Líder de otro Propósito y equipo: no',!R(LPotro,'cronoPuedeArmarEnsayos()')&&!R(EQ,'cronoPuedeArmarEnsayos()'));

  // ── Config: se guarda en la nube y llega a los otros dispositivos ──
  const e0=await err(LP.cronoGuardarConfig({ensayosHabituales:REGLAS},{accion:'config_eventos'}));
  t('config del ensayo habitual: guardada',!e0,e0&&e0.message);
  for(const d of [LP2,EQ,EQ2,LPotro]){ await d.fbCronoSync(); R(d,'cronoCargarLS()'); }
  t('config: llega a otro dispositivo',R(LP2,"cronoEnsRegla(501).hora")==='21:00'&&R(EQ,"cronoEnsRegla(601).minutosAntes")===90);
  const prox=R(LP,'cronoProximosEnsayos(4)');
  t('próximos ensayos: el primero es vie 18/12 21:00 de la celebración del 20/12',prox[0]&&prox[0].actId===ENS&&prox[0].fecha==='2026-12-18'&&prox[0].horario==='21:00'&&prox[0].lugar==='Auditorio',prox[0]);
  t('próximos 4: celebraciones y eventos con ensayo, ordenados por fecha',prox.length===4&&prox.map(e=>e.fecha).join()==='2026-12-18,2026-12-25,2026-12-30,2027-01-01',prox.map(e=>e.fecha));
  t('evento con ensayo el mismo día: Cena 30/12 20:30 → 19:00',(()=>{ const l=R(LP,"cronoFechasEnsayos('2026-12-30','2026-12-30')"); return l.length===1&&l[0].horario==='19:00'&&l[0].preparaActId==='ev_601_2026-12-30'&&l[0].enAgenda===false; })());
  t('el ensayo de hoy pasado (13/12) no aparece en próximos',!prox.some(e=>e.preparaActId==='cel_2026-12-13_1000'));

  // ── Convocados en vivo ──
  const cel=R(LP,"cronoActDe('"+CEL+"')"), pDir=R(LP,"cronoTarea('cp_dirige')"), pVoc=R(LP,"cronoTarea('cp_voces')");
  await LP.cronoAsignar(cel,pVoc,{personaId:1},'equipo',null,{motivo:''});
  await LP.cronoAsignar(cel,pDir,{personaId:55},'equipo',null,{motivo:''});
  for(const d of [LP,LP2,EQ,EQ2]){ await d.fbCronoSync(); R(d,'cronoCargarLS()'); }
  let ens=R(LP,"cronoActActual('"+ENS+"')");
  t('convocados: los asignados de Adoración de la celebración (en vivo)',R(LP,"cronoEnsConvocados(cronoActActual('"+ENS+"')).convocados.length")===2);
  const a1=R(LP,"cronoAsigsTarea('"+CEL+"','cp_voces')[0]"), a55=R(LP,"cronoAsigsTarea('"+CEL+"','cp_dirige')[0]");
  t('convocados: arrancan pendientes de aceptar',R(LP,"cronoEnsEstado(cronoActActual('"+ENS+"'),cronoEnsBuscarConvocado(cronoActActual('"+ENS+"'),'"+a1.id+"'))")==='pendiente');
  // ── Aceptación aparte ──
  const eqCel=R(EQ,"cronoActDe('"+CEL+"')");
  await EQ.cronoAceptar(eqCel,R(EQ,"cronoAsig('"+a1.id+"')"),'persona',{motivo:''});
  R(EQ,'cronoCargarLS()');
  t('aceptar el domingo NO acepta el ensayo',R(EQ,"cronoEstadoAsig(cronoAsig('"+a1.id+"'))")==='acepto'&&R(EQ,"cronoEnsEstado(cronoActActual('"+ENS+"'),cronoEnsBuscarConvocado(cronoActActual('"+ENS+"'),'"+a1.id+"'))")==='pendiente');
  await EQ.cronoAceptar(R(EQ,"cronoActActual('"+ENS+"')"),R(EQ,"cronoAsig('"+a1.id+"')"),'persona',{motivo:''});
  R(EQ,'cronoCargarLS()');
  t('aceptar el ensayo: estado propio del ensayo',R(EQ,"cronoEnsEstado(cronoActActual('"+ENS+"'),cronoEnsBuscarConvocado(cronoActActual('"+ENS+"'),'"+a1.id+"'))")==='acepto');
  t('aceptación del ensayo guardada con el id del ensayo',nubeLista('gdv_crono_acept').filter(x=>x.asigId===a1.id).map(x=>x.actId).sort().join()===[CEL,ENS].sort().join());
  await LP.fbCronoSync(); R(LP,'cronoCargarLS()');
  await LP.cronoAceptar(R(LP,"cronoActActual('"+ENS+"')"),R(LP,"cronoAsig('"+a55.id+"')"),'lider',{motivo:''});
  R(LP,'cronoCargarLS()');
  t('"me lo confirmó" en el ensayo no acepta el domingo',R(LP,"cronoEstadoAsig(cronoAsig('"+a55.id+"'))")==='pendiente'&&R(LP,"cronoEnsEstado(cronoActActual('"+ENS+"'),cronoEnsBuscarConvocado(cronoActActual('"+ENS+"'),'"+a55.id+"'))")==='lider');
  t('registro del ensayo creado solo (tipo ensayo, habitual, prepara)',(()=>{ const r=nubeLista('gdv_crono_acts').find(x=>x.id===ENS); return r&&r.tipo==='ensayo'&&r.habitual===true&&r.preparaActId===CEL&&!r.fecha; })());

  // ── No va (motivo opcional) ──
  ens=R(LP,"cronoActActual('"+ENS+"')");
  const e1=await err(LP.cronoEnsMarcarNoVa(ens,R(LP,"cronoAsig('"+a55.id+"')"),'',false,{motivo:''}));
  R(LP,'cronoCargarLS()');
  t('no va: sin motivo se guarda',!e1&&R(LP,"cronoEnsEstado(cronoActActual('"+ENS+"'),cronoEnsBuscarConvocado(cronoActActual('"+ENS+"'),'"+a55.id+"'))")==='nova',e1&&e1.message);
  t('no va: sigue asignado en la celebración',R(LP,"cronoAsigsTarea('"+CEL+"','cp_dirige').length")===1&&R(LP,"cronoAsigsAct('"+CEL+"').length")===2);
  t('no va: un evento de historial',nubeLista('gdv_crono_log').filter(l=>l.accion==='ens_nova'&&l.actId===ENS).length===1);
  const e2=await err(LP2.cronoEnsMarcarNoVa(R(LP2,"cronoActActual('"+ENS+"')"),R(LP2,"cronoAsig('"+a55.id+"')"),'otra vez',false,{motivo:''}));
  t('no va dos veces a la vez (otro dispositivo): avisa y no duplica',e2&&e2.cod==='CRONO_NOVA_YA'&&nubeLista('gdv_crono_asig').filter(x=>x.noVa&&x.refAsigId===a55.id).length===1,e2&&(e2.cod||e2.message));
  t('resumen del ensayo: 1 convocado, 1 aceptó, 1 no va',JSON.stringify(R(LP,"cronoEnsResumen(cronoActActual('"+ENS+"'))"))==='{"convocados":1,"aceptaron":1,"sinAceptar":0,"noVan":1,"pedidos":0}');
  const nv=R(LP,"cronoEnsNoVaDe('"+ENS+"','"+a55.id+"')");
  await LP.cronoEnsVuelve(R(LP,"cronoActActual('"+ENS+"')"),nv,{motivo:''}); R(LP,'cronoCargarLS()');
  t('vuelve: recupera su estado anterior (aceptado por líder)',R(LP,"cronoEnsEstado(cronoActActual('"+ENS+"'),cronoEnsBuscarConvocado(cronoActActual('"+ENS+"'),'"+a55.id+"'))")==='lider');
  // La persona avisa "No puedo ir"
  await EQ.fbCronoSync(); R(EQ,'cronoCargarLS()');
  await EQ.cronoEnsMarcarNoVa(R(EQ,"cronoActActual('"+ENS+"')"),R(EQ,"cronoAsig('"+a1.id+"')"),'Tengo un turno médico',true,{motivo:''});
  t('no puedo ir (la persona): queda marcado por la persona y con motivo',(()=>{ const x=nubeLista('gdv_crono_asig').find(r=>r.noVa&&r.refAsigId===a1.id); return x&&x.porPersona===true&&x.motivo==='Tengo un turno médico'&&x.personaId===null; })());

  // ── Sumar solo al ensayo ──
  await LP.fbCronoSync(); R(LP,'cronoCargarLS()');
  await LP.cronoAsignar(R(LP,"cronoActActual('"+ENS+"')"),pVoc,{personaId:2},'equipo',null,{motivo:''}); R(LP,'cronoCargarLS()');
  t('sumar solo al ensayo: aparece en "Solo para este ensayo"',R(LP,"cronoEnsConvocados(cronoActActual('"+ENS+"')).propias.length")===1);
  t('sumar solo al ensayo: no aparece en la celebración',R(LP,"cronoAsigsAct('"+CEL+"').length")===2);
  await EQ2.fbCronoSync(); R(EQ2,'cronoCargarLS()');
  const mt2=R(EQ2,'cronoMisTareasDatos()');
  t('Mis tareas: el sumado ve el ensayo como tarea propia',mt2.some(i=>i.tipo==='asig'&&i.act.actId===ENS));

  // ── Mis tareas del convocado ──
  R(EQ,'cronoCargarLS()');
  const mt=R(EQ,'cronoMisTareasDatos()');
  t('Mis tareas: el convocado ve el ensayo aparte de la celebración',mt.some(i=>i.tipo==='ensayo'&&i.act.actId===ENS)&&mt.some(i=>i.tipo==='asig'&&i.act.actId===CEL));
  t('Mis tareas: ordenado por fecha (ensayo 18/12 antes que el domingo)',mt.findIndex(i=>i.act.actId===ENS)<mt.findIndex(i=>i.act.actId===CEL));

  // ── Mover este ensayo (solo ese) ──
  const e3=await err(LP.cronoEnsMover(R(LP,"cronoActActual('"+ENS+"')"),{fecha:'2026-12-19',horario:'19:00',lugar:'Salón 2'},{motivo:''}));
  R(LP,'cronoCargarLS()');
  ens=R(LP,"cronoActActual('"+ENS+"')");
  t('mover: nuevo día, hora y lugar',!e3&&ens.fecha==='2026-12-19'&&ens.horario==='19:00'&&ens.lugar==='Salón 2'&&ens.movido===true&&/18\/12\/26/.test(ens.movidoDesde),e3?e3.message:ens);
  t('mover: los demás ensayos siguen el habitual',R(LP,"cronoActActual('"+ENS27+"').fecha")==='2026-12-25');
  t('mover: lo asignado y aceptado se conserva (mismo id)',R(LP,"cronoEnsResumen(cronoActActual('"+ENS+"')).aceptaron")===1);
  const nMov=nubeLista('gdv_crono_log').find(l=>l.accion==='ens_mover');
  t('mover: historial con antes → después',nMov&&/18\/12\/26 21:00 → 19\/12\/26 19:00 · Salón 2/.test(R(LP,'cronoTextoLog('+JSON.stringify(nMov)+')')),nMov&&R(LP,'cronoTextoLog('+JSON.stringify(nMov)+')'));
  estado.fallarNube=1;
  const e4=await err(LP.cronoEnsMover(R(LP,"cronoActActual('"+ENS+"')"),{fecha:'2026-12-17',horario:'20:00',lugar:''},{motivo:''}));
  t('si la nube falla, no queda a medias',e4&&R(LP,"cronoActActual('"+ENS+"').fecha")==='2026-12-19');
  // La actividad se mueve en la Agenda ("Solo este encuentro")
  R(LP,"S.eventos[0].overrides['2026-12-27']={fecha:'2027-01-02',hora:'18:00'}");
  t('actividad movida en la Agenda: el ensayo habitual se recalcula solo (vie 01/01)',R(LP,"cronoActActual('"+ENS27+"').fecha")==='2027-01-01');
  R(LP,"S.eventos[0].overrides['2026-12-20']={fecha:'2026-12-26'}");
  ens=R(LP,"cronoActActual('"+ENS+"')");
  t('actividad movida con el ensayo movido a mano: no se recalcula y avisa',ens.fecha==='2026-12-19'&&/revisalo/.test(ens.aviso));
  R(LP,"delete S.eventos[0].overrides['2026-12-20']; delete S.eventos[0].overrides['2026-12-27']");
  await LP.cronoEnsVolverHabitual(R(LP,"cronoActActual('"+ENS+"')"),{motivo:''}); R(LP,'cronoCargarLS()');
  t('volver al habitual: vie 18/12 21:00 otra vez',R(LP,"cronoActActual('"+ENS+"').fecha")==='2026-12-18'&&!R(LP,"cronoActActual('"+ENS+"').movido"));

  // ── Cancelar / reactivar ──
  const e5=await err(LP.cronoEnsCancelar(R(LP,"cronoActActual('"+ENS+"')"),'corto',{motivo:''}));
  t('cancelar: motivo de menos de 12 caracteres no se acepta',e5&&e5.cod==='CRONO_MOTIVO_CORTO');
  await LP.cronoEnsCancelar(R(LP,"cronoActActual('"+ENS+"')"),'No hay sala disponible ese día',{motivo:''}); R(LP,'cronoCargarLS()');
  t('cancelar: el ensayo queda cancelado con su motivo',R(LP,"cronoActActual('"+ENS+"').cancelado.motivo")==='No hay sala disponible ese día');
  const e6=await err(LP.cronoEnsMarcarNoVa(R(LP,"cronoActActual('"+ENS+"')"),R(LP,"cronoAsig('"+a55.id+"')"),'',false,{motivo:''}));
  t('ensayo cancelado: no se le cargan cambios',e6&&e6.cod==='CRONO_CANCELADA');
  t('ensayo cancelado: la celebración no se cancela',!R(LP,"cronoActActual('"+CEL+"').cancelado"));
  await LP.cronoEnsReactivar(R(LP,"cronoActActual('"+ENS+"')"),{motivo:''}); R(LP,'cronoCargarLS()');
  t('reactivar',!R(LP,"cronoActActual('"+ENS+"').cancelado"));
  R(LP,"S.eventos[0].overrides['2027-01-03']={cancelado:{motivo:'Retiro de la iglesia',por:'x',ts:1}}");
  const ensCanc=R(LP,"cronoActActual('ens_cel_2027-01-03_1000')");
  t('actividad cancelada en la Agenda: su ensayo se ve cancelado',ensCanc.cancelado&&ensCanc.cancelado.deActividad===true&&/Retiro/.test(ensCanc.cancelado.motivo));
  R(LP,"delete S.eventos[0].overrides['2027-01-03']");

  // ── Ensayo extra (siempre vinculado a una actividad) ──
  const e7=await err(LP.cronoEnsCrearExtra({fecha:'2026-12-16',horario:'20:00',lugar:'Salón 2',nombre:'Voces',preparaActId:''}));
  t('extra sin actividad: no se crea (no hay ensayos sueltos)',e7&&e7.cod==='CRONO_ENS_ACT');
  const e7b=await err(LP.cronoEnsCrearExtra({fecha:'2026-12-16',horario:'20:00',preparaActId:ENS}));
  t('extra no puede preparar otro ensayo',e7b&&e7b.cod==='CRONO_ENS_ACT');
  const ex=await LP.cronoEnsCrearExtra({fecha:'2026-12-16',horario:'20:00',lugar:'Salón 2',nombre:'Ensayo de voces',preparaActId:CEL,enAgenda:false,nota:'Traer afinadores'});
  R(LP,'cronoCargarLS()');
  t('extra: id ensx_ y vinculado a la celebración',/^ensx_/.test(ex.id)&&R(LP,"cronoActActual('"+ex.id+"').preparaActId")===CEL);
  t('extra: aparece en la lista junto con los habituales',R(LP,"cronoFechasEnsayos('2026-12-14','2026-12-19').map(function(e){return e.actId;}).join()")===ex.id+','+ENS);
  t('extra: mismos convocados en vivo que la celebración',R(LP,"cronoEnsConvocados(cronoActActual('"+ex.id+"')).convocados.length")===2);
  t('extra: aceptación propia (nadie aceptó todavía)',R(LP,"cronoEnsResumen(cronoActActual('"+ex.id+"')).aceptaron")===0);
  const exEv=await LP.cronoEnsCrearExtra({fecha:'2026-12-29',horario:'20:00',preparaActId:'ev_601_2026-12-30',nombre:'Para la cena'});
  R(LP,'cronoCargarLS()');
  t('extra para un evento sin asignaciones: arranca sin convocados',R(LP,"cronoEnsConvocados(cronoActActual('"+exEv.id+"')).convocados.length")===0);
  await LP.cronoEnsEditarExtra(R(LP,"cronoActActual('"+exEv.id+"')"),{fecha:'2026-12-28',horario:'19:30',lugar:'Salón 1',nombre:'Para la cena',enAgenda:true},{motivo:''});
  R(LP,'cronoCargarLS()');
  t('editar extra',R(LP,"cronoActActual('"+exEv.id+"').fecha")==='2026-12-28'&&R(LP,"cronoActActual('"+exEv.id+"').lugar")==='Salón 1');
  await LP.cronoEnsEliminarExtra(R(LP,"cronoActActual('"+exEv.id+"')"),{motivo:''}); R(LP,'cronoCargarLS()');
  t('eliminar extra: ya no aparece',!R(LP,"cronoFechasEnsayos('2026-12-28','2026-12-28').length"));
  await LP2.fbCronoSync(); R(LP2,'cronoCargarLS()');
  t('eliminar extra: no revive en otro dispositivo',!R(LP2,"cronoFechasEnsayos('2026-12-28','2026-12-28').length")&&nubeLista('gdv_crono_acts').every(x=>x.id!==exEv.id));

  // ── Agenda (solo para ver) ──
  await EQ.fbCronoSync(); R(EQ,'cronoCargarLS()');
  const ag=R(EQ,"cronoEnsayosAgenda('2026-12-14','2026-12-31')");
  t('Agenda: muestra los ensayos con "Mostrar en la Agenda"',ag.some(o=>o.ensId===ENS&&o.fechaOcurrencia==='2026-12-18'&&o.hora==='21:00'));
  t('Agenda: no muestra los que dicen No (extra y la Cena)',!ag.some(o=>o.ensId===ex.id)&&!ag.some(o=>/^ens_ev_601/.test(o.ensId)));
  t('Agenda: con el módulo inactivo no muestra ensayos',R(LP,"cronoEnsayosAgenda('2026-12-14','2026-12-31').length")===0);
  t('Agenda: los ensayos no se guardan en gdv_eventos',lsLista(LP,'gdv_eventos').length===0&&R(LP,'S.eventos.length')===3);

  // ── Cierre (00:00 de Buenos Aires del día siguiente) ──
  reloj.fijo=ba('2026-12-19','00:00')+1000;
  const e8=await err(LP.cronoEnsMarcarNoVa(R(LP,"cronoActActual('"+ENS+"')"),R(LP,"cronoAsig('"+a55.id+"')"),'',false,{motivo:''}));
  t('cierre: después del día del ensayo no se cambia',e8&&e8.cod==='CRONO_CERRADA');
  const SA=dispositivo('SA',{id:9,name:'Super',memberId:null},{superAdmin:true});
  await SA.fbCronoSync(); R(SA,'cronoCargarLS()');
  const e9=await err(SA.cronoEnsMarcarNoVa(R(SA,"cronoActActual('"+ENS+"')"),R(SA,"cronoAsig('"+a55.id+"')"),'',false,{motivo:'Corrección posterior'}));
  t('cierre: el Super Admin puede, con motivo (cerrada_editar)',!e9&&nubeLista('gdv_crono_log').some(l=>l.accion==='cerrada_editar'&&l.sub==='ens_nova'),e9&&e9.message);

  // ── Historial del ensayo ──
  const acc=nubeLista('gdv_crono_log').filter(l=>l.actId===ENS).map(l=>l.accion);
  t('historial del ensayo: cada acción con su evento',['acept_persona','acept_lider','ens_nova','ens_vuelve','asig_crear','ens_mover','ens_habitual','ens_cancelar','ens_reactivar'].every(a=>acc.indexOf(a)>=0),acc);
  t('historial: el ensayo extra tiene su alta',nubeLista('gdv_crono_log').some(l=>l.accion==='ens_crear'&&l.actId===ex.id));

  console.log((fail?'❌':'✅')+' test_ensayos_13: '+ok+' OK · '+fail+' fallas');
  process.exit(fail?1:0);
})().catch(e=>{ console.log('❌ test_ensayos_13: error '+(e&&e.stack)); process.exit(1); });
