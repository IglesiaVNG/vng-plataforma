// zzzzz8 — Cronograma 1.2: Orden de Celebraciones + Canciones (Cancionero). Código REAL (región del Cronograma +
// módulo de Firebase) contra la nube simulada de tests_zzzzz7/crono_harness.js, con varios dispositivos y reloj fijo.
// Correr con: TZ=America/Argentina/Buenos_Aires node test_orden_12.js   (VNG_INDEX opcional)
const H=require('../tests_zzzzz7/crono_harness');
const {html,dispositivo,reloj,nubeLista,err,ba,vm}=H;
let ok=0, fail=0;
function t(n,c,x){ if(c) ok++; else { fail++; console.log('❌ '+n+(x!==undefined?' → '+JSON.stringify(x).slice(0,400):'')); } }
const R=(d,code)=>vm.runInContext(code,d);
const ACT='cel_2026-12-20_1000';
const LPP={roles:['lp1'],rolesPerm:{lp1:{crono_asignar_adoracion:'ejecuta',crono_orden_editar:'ejecuta',crono_canciones:'ejecuta'}}};
(async()=>{
  // ── Estructura ──
  t('versión zzzzz8 o posterior',(html.match(/APP_VERSION = '([^']+)'/)||[])[1]>='2026-08-24-zzzzz8');
  t('casillero nuevo crono_canciones en la matriz',/\{key:'crono_canciones',\s+label:'🎵 Canciones: agregar y editar el Cancionero/.test(html));
  t('crono_canciones por defecto para Líder Propósito (y no para Pastor/a)',/var DEFAULT_LP=\{[^}]*crono_canciones:'ejecuta'/.test(html)&&!/pastor\s*: \{[^\n]*crono_canciones/.test(html));
  const kg=html.slice(html.indexOf('const KEY_GROUPS = {'),html.indexOf('};',html.indexOf('const KEY_GROUPS = {')));
  t('sin documentos nuevos de Firestore',(kg.match(/'([a-z_0-9]+)': \[/g)||[]).map(x=>x.slice(1,x.indexOf("'",1))).join()==='members,records,modules,celebraciones,oracion,finanzas,cronograma,cronograma_log,formularios');
  // zzzzz9: 3. Ensayos ya es una pestaña (antes: "llega en la próxima etapa")
  t('pestañas: Involucrados, Orden, (Ensayos) y Canciones',/\['involucrados','1\. Involucrados Actividades'\],\['orden','2\. Orden de Celebraciones'\],(\['ensayos','3\. Ensayos'\],)?\['canciones','🎵 Canciones'\]/.test(html)&&(/3\. Ensayos llega en la próxima etapa/.test(html)||/\['ensayos','3\. Ensayos'\]/.test(html)));
  t('orden habitual con "Canciones" (no Alabanza ni Adoración)',/var CRONO_ORDEN_HABITUAL=\[[\s\S]*?\];/.exec(html)[0].split("nombre:'Canciones'").length===3&&!/nombre:'(Alabanza|Adoración)'/.test(/var CRONO_ORDEN_HABITUAL=\[[\s\S]*?\];/.exec(html)[0]));

  reloj.fijo=ba('2026-12-13','12:00');
  const LP=dispositivo('LP',{id:2,name:'César',memberId:56},LPP);
  const LP2=dispositivo('LP2',{id:3,name:'Jazmín',memberId:55},LPP);
  const LPotro=dispositivo('LPotro',{id:4,name:'Pastora',memberId:70},LPP);
  const PAS=dispositivo('PAS',{id:5,name:'Pastor',memberId:4},{roles:['pastor'],rolesPerm:{pastor:{crono_orden_editar:'ejecuta'}}});
  const EQ=dispositivo('EQ',{id:6,name:'P1 Ap',memberId:1},{moduloActivo:true});
  // ── Permisos ──
  t('Líder de Adoración: edita el orden y las canciones',R(LP,'cronoPuedeEditarOrden()&&cronoPuedeCanciones()'));
  t('Líder de otro Propósito: ni orden ni canciones',!R(LPotro,'cronoPuedeEditarOrden()')&&!R(LPotro,'cronoPuedeCanciones()'));
  t('Pastor/a (otra Función con el casillero): edita el orden, no las canciones',R(PAS,'cronoPuedeEditarOrden()')&&!R(PAS,'cronoPuedeCanciones()'));
  t('integrante del equipo: solo lectura',!R(EQ,'cronoPuedeEditarOrden()')&&!R(EQ,'cronoPuedeCanciones()')&&R(EQ,'canAccessAdoracion()'));

  // ── Orden habitual (dos a la vez: gana el primero) ──
  const act=R(LP,"cronoActDe('"+ACT+"')"), act2=R(LP2,"cronoActDe('"+ACT+"')");
  const [e1,e2]=[await err(LP.cronoOrdenDesdeHabitual(act,{motivo:''})), null];
  t('orden habitual: 6 momentos en la nube',!e1&&nubeLista('gdv_crono_momentos').filter(m=>m.actId===ACT).length===6,e1&&e1.message);
  const nombres=nubeLista('gdv_crono_momentos').filter(m=>m.actId===ACT).sort((a,b)=>a.orden-b.orden).map(m=>m.nombre+(m.esMusica?'♪':'')).join(',');
  t('orden habitual: Bienvenida, Canciones, Anuncios y Ofrendas, Canciones, Mensaje, Canción final',nombres==='Bienvenida,Canciones♪,Anuncios y Ofrendas,Canciones♪,Mensaje,Canción final♪',nombres);
  t('orden habitual: un solo evento de historial',nubeLista('gdv_crono_log').filter(l=>l.accion==='orden_desde_plantilla').length===1);
  const e3=await err(LP2.cronoOrdenDesdeHabitual(act2,{motivo:''}));
  t('otro dispositivo que también lo carga: "ya tiene orden" y no se duplica',e3&&e3.cod==='CRONO_ORDEN_YA'&&nubeLista('gdv_crono_momentos').filter(m=>m.actId===ACT).length===6);
  R(LP,'cronoCargarLS()');
  const moms=R(LP,"cronoMomentosAct('"+ACT+"')");
  const mCanc=moms[1], mMens=moms[4];

  // ── Momentos: hora estimada manual, editar, mover ──
  await LP.cronoGuardarMomento(act,{id:mMens.id,nombre:'Mensaje',hora:'11:05',esMusica:false,esMensaje:true,nota:''},{motivo:''});
  t('hora estimada manual del Mensaje',nubeLista('gdv_crono_momentos').find(m=>m.id===mMens.id).hora==='11:05');
  await LP.cronoGuardarMomento(act,{nombre:'Bautismos',hora:'',esMusica:false},{motivo:''});
  R(LP,'cronoCargarLS()');
  t('momento nuevo al final',R(LP,"cronoMomentosAct('"+ACT+"').slice(-1)[0].nombre")==='Bautismos');
  const bau=R(LP,"cronoMomentosAct('"+ACT+"').slice(-1)[0].id");
  await LP.cronoMoverMomento(act,bau,-1,{motivo:''}); R(LP,'cronoCargarLS()');
  t('mover renumera 1…7',R(LP,"cronoMomentosAct('"+ACT+"').map(function(m){return m.orden+':'+m.nombre;}).join()")==='1:Bienvenida,2:Canciones,3:Anuncios y Ofrendas,4:Canciones,5:Mensaje,6:Bautismos,7:Canción final');

  // ── Canciones en el orden + Cancionero ──
  await LP.cronoGuardarCancion({titulo:'Grande es el Señor',artista:'Marcos Witt',youtube:'https://youtu.be/x1',tonoHabitual:{nota:'D',modo:'mayor'}});
  R(LP,'cronoCargarLS()');
  const c1=R(LP,"cronoCancionesOrdenadas(true)[0]");
  t('Cancionero: canción con link y tono por defecto',c1.titulo==='Grande es el Señor'&&c1.youtube==='https://youtu.be/x1'&&R(LP,'cronoTonoTxt('+JSON.stringify(c1.tonoHabitual)+')')==='Re (D)');
  let e=await err(LP.cronoGuardarCancion({titulo:'grande es el SEÑOR'}));
  t('Cancionero: no deja títulos repetidos',e&&e.cod==='CRONO_CANCION_DUP');
  e=await err(LP.cronoGuardarCancion({titulo:'Otra',youtube:'youtube.com/x'}));
  t('Cancionero: el enlace tiene que ser http(s)',e&&e.cod==='CRONO_LINK');
  e=await err(PAS.cronoGuardarCancion({titulo:'Sin permiso'}));
  t('Cancionero: sin el casillero no se agregan canciones',e&&e.cod==='CRONO_SIN_PERMISO_CANCIONES'&&!nubeLista('gdv_repertorio').some(x=>x.titulo==='Sin permiso'));
  // Misma canción con el mismo tono: no toca el Cancionero
  const n0=nubeLista('gdv_crono_log').length;
  await LP.cronoGuardarItem(act,mCanc,{cancionId:c1.id,tono:{nota:'D',modo:'mayor'},vozPersonaId:1},{motivo:''});
  t('canción en el orden con tono y quién canta',nubeLista('gdv_crono_items').some(i=>i.cancionId===c1.id&&i.momentoId===mCanc.id&&i.vozNombre==='P1 Ap'&&i.tono.nota==='D'));
  t('mismo tono: no cambia el Cancionero (un solo evento)',nubeLista('gdv_crono_log').length===n0+1&&!nubeLista('gdv_crono_log').some(l=>l.accion==='repertorio_tono'));
  // Otro tono: se actualiza el tono por defecto
  R(LP,'cronoCargarLS()');
  const it1=R(LP,"cronoItemsMomento('"+mCanc.id+"')[0]");
  await LP.cronoGuardarItem(act,mCanc,{id:it1.id,cancionId:c1.id,tono:{nota:'E',modo:'mayor'},vozPersonaId:1},{motivo:''});
  t('tono distinto: el Cancionero se actualiza',nubeLista('gdv_repertorio').find(x=>x.id===c1.id).tonoHabitual.nota==='E');
  const lt=nubeLista('gdv_crono_log').find(l=>l.accion==='repertorio_tono');
  t('tono distinto: queda en el historial (Re → Mi)',lt&&R(LP,'cronoTextoLog('+JSON.stringify(lt)+')')==='Cambió el tono por defecto: Grande es el Señor (Re (D) → Mi (E))',lt&&R(LP,'cronoTextoLog('+JSON.stringify(lt)+')'));
  t('editar la canción no la duplica',nubeLista('gdv_crono_items').filter(i=>i.momentoId===mCanc.id).length===1);
  // Canción nueva desde el orden: se suma al Cancionero
  await LP.cronoGuardarItem(act,mCanc,{nueva:{titulo:'Cuán grande es Él',artista:'',youtube:'https://youtu.be/y2'},tono:{nota:'A',modo:'menor'}},{motivo:''});
  const c2=nubeLista('gdv_repertorio').find(x=>x.titulo==='Cuán grande es Él');
  t('canción nueva desde el orden: entra al Cancionero con su tono',c2&&c2.tonoHabitual.nota==='A'&&c2.tonoHabitual.modo==='menor'&&nubeLista('gdv_crono_items').some(i=>i.cancionId===c2.id));
  t('tono menor se muestra "La m (Am)"',R(LP,'cronoTonoTxt({nota:"A",modo:"menor"})')==='La m (Am)');
  // Nueva con título existente: usa la existente
  await LP.cronoGuardarItem(act,moms[3],{nueva:{titulo:'GRANDE es el señor'},tono:{nota:'E',modo:'mayor'}},{motivo:''});
  t('canción "nueva" con título existente: usa la del Cancionero',nubeLista('gdv_repertorio').filter(x=>normTit(x.titulo)==='grande es el senor').length===1);
  function normTit(s){ return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,''); }
  e=await err(PAS.cronoGuardarItem(R(PAS,"cronoActDe('"+ACT+"')"),mCanc,{nueva:{titulo:'Nueva del pastor'}},{motivo:''}));
  t('sin el casillero de Canciones no se crea una canción nueva desde el orden',e&&e.cod==='CRONO_SIN_PERMISO_CANCIONES'&&!nubeLista('gdv_repertorio').some(x=>x.titulo==='Nueva del pastor'));
  R(LP,'cronoCargarLS()');
  t('mover canciones dentro del momento',(await err(LP.cronoMoverItem(act,R(LP,"cronoItemsMomento('"+mCanc.id+"')[1].id"),-1,{motivo:''})))===null&&(R(LP,'cronoCargarLS()'),R(LP,"cronoCancion(cronoItemsMomento('"+mCanc.id+"')[0].cancionId).titulo"))==='Cuán grande es Él');

  // ── Indicaciones ──
  await LP.cronoGuardarIndic(act,mMens,'cp_dirige','Bajar las luces en la oración',{motivo:''});
  t('indicación para una tarea',nubeLista('gdv_crono_indic').some(i=>i.momentoId===mMens.id&&i.puestoId==='cp_dirige'&&i.texto==='Bajar las luces en la oración'));
  e=await err(LP.cronoGuardarIndic(act,mMens,null,'   ',{motivo:''}));
  t('indicación vacía: no se guarda',e&&e.cod==='CRONO_INDIC_VACIA');

  // ── Vista músicos, WhatsApp, Mensaje de la Agenda ──
  R(LP,"S.eventos[0].mensajeAsignados=[{tipo:'miembro',id:70},{tipo:'externo',nombre:'Pr. Invitado'}]; cronoCargarLS()");
  const actV=R(LP,"cronoActActual('"+ACT+"')");
  const vm1=R(LP,'cronoVistaMusicosHtml('+JSON.stringify(actV)+')');
  t('vista músicos: canciones con tono, quién canta y enlace',/Cuán grande es Él<\/b> — <b style="color:#5B21B6">La m \(Am\)<\/b>/.test(vm1)&&/🎤 P1 Ap/.test(vm1)&&/href="https:\/\/youtu\.be\/x1"/.test(vm1),vm1.slice(0,300));
  t('vista músicos: quién da el Mensaje (de la Agenda) y su hora',/11:05<\/span> · Mensaje/.test(vm1)&&/💬 P70 Ap, Pr\. Invitado/.test(vm1));
  t('vista músicos: indicaciones',/📌 <b>Dirige:<\/b> Bajar las luces/.test(vm1));
  const wa=R(LP,'cronoTextoWA('+JSON.stringify(actV)+')');
  t('WhatsApp: suma el orden con canciones, tono y enlace',/\*Orden\*/.test(wa)&&/1\. Cuán grande es Él \(La m \(Am\)\)/.test(wa)&&/https:\/\/youtu\.be\/x1/.test(wa)&&/11:05 Mensaje\n/.test(wa)&&!/P70 Ap/.test(wa),wa); // desde zzzzzz8 el WA (para Adoración) no dice quién da el Mensaje
  t('Cancionero: última vez que se usó',R(LP,"cronoCancionUltimaVez('"+c1.id+"')")==='2026-12-20');

  // ── Quitar momento (con sus canciones e indicaciones) ──
  R(LP,'cronoCargarLS()');
  const mQuit=R(LP,"cronoMomento('"+mCanc.id+"')");
  await LP.cronoQuitarMomento(act,mQuit,{motivo:''});
  t('quitar momento: se van sus canciones (tombstone) y siguen en el Cancionero',!nubeLista('gdv_crono_items').some(i=>i.momentoId===mCanc.id)&&!nubeLista('gdv_crono_momentos').some(m=>m.id===mCanc.id)&&nubeLista('gdv_repertorio').some(x=>x.id===c1.id));

  // ── Cancionero: quitar = eliminar si nunca se usó, inactivar si se usó ──
  await LP.cronoGuardarCancion({titulo:'Nunca usada',tonoHabitual:null});
  R(LP,'cronoCargarLS()');
  const cn=R(LP,"cronoCancionesOrdenadas(false).find(function(c){return c.titulo==='Nunca usada';}).id");
  await LP.cronoQuitarCancion(cn);
  t('quitar una canción que nunca se usó = eliminar',!nubeLista('gdv_repertorio').some(x=>x.id===cn));
  await LP.cronoQuitarCancion(c2.id);
  t('quitar una canción usada = inactivar',nubeLista('gdv_repertorio').find(x=>x.id===c2.id).activa===false);
  R(LP,'cronoCargarLS()');
  t('inactiva: no se propone para el orden',!R(LP,"cronoCancionesOrdenadas(true).some(function(c){return c.id==='"+c2.id+"';})"));
  await LP.cronoActivarCancion(c2.id);
  t('activar de nuevo',nubeLista('gdv_repertorio').find(x=>x.id===c2.id).activa===true);

  // ── Cierre y cancelación ──
  reloj.fijo=ba('2026-12-21','00:05');
  R(LP,'cronoCargarLS()');
  e=await err(LP.cronoGuardarMomento(R(LP,"cronoActActual('"+ACT+"')"),{nombre:'Tarde',hora:''},{motivo:''}));
  t('actividad cerrada: no se edita el orden',e&&e.cod==='CRONO_CERRADA');
  reloj.fijo=ba('2026-12-23','12:00');
  R(LP,"S.eventos[0].overrides={'2026-12-27':{cancelado:{motivo:'Lluvia fuerte en la zona',por:'X',ts:1}}}");
  e=await err(LP.cronoOrdenDesdeHabitual(R(LP,"cronoActActual('cel_2026-12-27_1000')"),{motivo:''}));
  t('encuentro cancelado: no se arma el orden',e&&e.cod==='CRONO_CANCELADA');

  // ── Falla la nube: no queda a medias ──
  R(LP,"S.eventos[0].overrides={}; cronoCargarLS()");
  const foto=JSON.stringify(Object.assign({},LP._m));
  H.estado.fallarNube=1;
  e=await err(LP.cronoOrdenDesdeHabitual(R(LP,"cronoActActual('cel_2027-01-03_1000')"),{motivo:''}));
  t('falla la nube: el dispositivo queda exacto',e&&JSON.stringify(Object.assign({},LP._m))===foto&&!nubeLista('gdv_crono_momentos').some(m=>m.actId==='cel_2027-01-03_1000'));

  console.log((fail?'❌':'✅')+' test_orden_12: '+ok+' OK · '+fail+' fallas');
  process.exit(fail?1:0);
})().catch(e=>{ console.log('❌ test_orden_12 se cortó: '+(e&&e.stack||e)); process.exit(1); });
