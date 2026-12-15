// zzzzzz5 — pedidos de Marito del 15/12 al probar la 3.1 en DEV:
//  1) lo pastoral (Mensaje, Anuncios, Especiales) es solo una asignación: estado "Asignado", sin Acepto ni Pedir un cambio,
//     y no cuenta como "sin aceptar";
//  2) el Mensaje (título y quién lo da) se ve en la lista de 2. Orden de Celebraciones;
//  3) pasada la fecha, solo el Super Admin cambia algo: Cronograma (cronoPuedeEditarCerrada) y Agenda (editar, cancelar,
//     reactivar o eliminar un encuentro pasado).
// Código REAL con crono_harness. Correr con: TZ=America/Argentina/Buenos_Aires node test_cambios_15_12.js
const H=require('../tests_zzzzz7/crono_harness');
const {html,dispositivo,reloj,ba,vm,nubeLista,err}=H;
let ok=0, fail=0;
function t(n,c,x){ if(c) ok++; else { fail++; console.log('❌ '+n+(x!==undefined?' → '+JSON.stringify(x).slice(0,300):'')); } }
const R=(d,c)=>vm.runInContext(c,d);
const PAST=[['cp_mensaje','Mensaje','una'],['cp_anuncios','Anuncios','una'],['cp_especiales','Especiales','varias']].map((x,i)=>({_ts:1,id:x[0],nombre:x[1],
  respTipo:'proposito',respId:4,cantidad:x[2],obligatorio:x[0]!=='cp_especiales',orden:20+i,activo:true,plantillas:['celebracion']}));
function conPast(d){ const l=JSON.parse(d.localStorage.getItem('gdv_crono_puestos')).concat(PAST); d.localStorage.setItem('gdv_crono_puestos',JSON.stringify(l)); R(d,'cronoCargarLS()'); }
const ACT='cel_2026-12-20_1000';
(async()=>{
  reloj.fijo=ba('2026-12-15','10:00');
  const SA=dispositivo('SA',{id:1,name:'Marito',memberId:55},{superAdmin:true,moduloActivo:true}); conPast(SA);
  await R(SA,`agendaPasGuardar(cronoActActual('${ACT}'),{titulo:'Hijo Vuelve a Casa',mensaje:[{tipo:'miembro',id:70}],anuncios:[{tipo:'miembro',id:56}],
    especiales:[{id:null,titulo:'Bautismos',personas:[{tipo:'miembro',id:1}]}]},{motivo:''})`);
  R(SA,'cronoCargarLS()');
  const asigs=nubeLista('gdv_crono_asig').filter(a=>a.actId===ACT);
  // 1) Sin aceptación
  t('3 asignaciones pastorales, ninguna aceptación',asigs.length===3&&!nubeLista('gdv_crono_acept').length,[asigs.length,nubeLista('gdv_crono_acept').length]);
  t('estado "asignado" (badge Asignado)',asigs.every(a=>R(SA,'cronoEstadoAsig('+JSON.stringify(a)+')')==='asignado')&&/Asignado/.test(R(SA,"cronoBadge('asignado')")));
  t('no cuentan como "sin aceptar"',R(SA,"cronoResumenAct(cronoActActual('"+ACT+"'),[cronoTarea('cp_mensaje'),cronoTarea('cp_anuncios'),cronoTarea('cp_especiales')]).sinAceptar")===0);
  const P=dispositivo('P',{id:7,name:'Charly',memberId:70},{perms:{crono_asignar_pastoral:'ejecuta'},moduloActivo:true}); conPast(P);
  await P.fbCronoSync(); R(P,'cronoCargarLS()');
  const mt=R(P,'cronoMisTareasDatos()').filter(x=>x.tipo==='asig');
  t('Mis tareas: el Mensaje de Charly aparece',mt.length===1&&mt[0].a.puestoId==='cp_mensaje');
  t('Mis tareas: Acepto solo para pendientes y sin "Pedir un cambio" en pastorales',
    /if\(!cerr&&est==='pendiente'\) h\+=cronoBtn\('✅ Acepto'/.test(html)&&/!(cronoTareaEsPastoral|cronoTareaSinAceptacion)\(p\)\) h\+=cronoBtn\('🔁 Pedir un cambio'/.test(html));
  t('Adoración no cambia: una tarea de Voces sigue pendiente',R(SA,"cronoEstadoAsig({id:'x1',actId:'"+ACT+"',puestoId:'cp_voces',personaId:1,vigente:true})")==='pendiente');
  // 2) Orden: el Mensaje en la lista
  const act=R(SA,"cronoFechasCelebraciones('2026-12-20','2026-12-20')[0]");
  t('el Orden lee el Mensaje del recuadro (misma actividad)',act.actId===ACT&&R(SA,'cronoMensajeTxt('+JSON.stringify(act)+')')==='“Hijo Vuelve a Casa” · P70 Ap');
  t('la lista de 2. Orden muestra lo pastoral en su momento',/var mt=cronoMomentoPastoralTxt\(act, m\);\n      return '<div style="font-size:12\.5px;padding:2px 0"><b>'[^\n]*\n\s*\+\(mt\?' <span style="color:#6B7280">— '\+cronoEsc\(mt\)/.test(html));
  // Anuncios en el Orden (pedido del 15/12, 11:17)
  t('momento "Anuncios y Ofrendas": muestra quién da los Anuncios',R(SA,"cronoMomentoPastoralTxt("+JSON.stringify(act)+",{nombre:'Anuncios y Ofrendas'})")==='P56 Ap'&&R(SA,"cronoMomentoIcono({nombre:'Anuncios y Ofrendas'})")==='📢');
  t('momento marcado "Son los Anuncios" con otro nombre',R(SA,"cronoMomentoPastoralTxt("+JSON.stringify(act)+",{nombre:'Avisos',esAnuncios:true})")==='P56 Ap');
  t('el Mensaje sigue igual',R(SA,"cronoMomentoPastoralTxt("+JSON.stringify(act)+",{nombre:'Mensaje'})")==='“Hijo Vuelve a Casa” · P70 Ap'&&R(SA,"cronoMomentoIcono({nombre:'Mensaje'})")==='💬');
  t('otro momento: nada',R(SA,"cronoMomentoPastoralTxt("+JSON.stringify(act)+",{nombre:'Bienvenida'})")==='');
  t('editor, Vista músicos y WhatsApp usan lo mismo',(html.match(/cronoMomentoPastoralTxt\(act, m\)/g)||[]).length>=4);
  t('formulario del momento: casilla "Son los Anuncios" y se guarda',/id="crono-m-anuncios"/.test(html)&&/esAnuncios:!!datos\.esAnuncios/.test(html));
  // 3) Cerrado: solo Super Admin
  const C=dispositivo('C',{id:9,name:'Coordinador',memberId:80},{perms:{crono_editar_cerrada:'ejecuta',crono_asignar_pastoral:'ejecuta'}}); conPast(C);
  t('cronoPuedeEditarCerrada: Super Admin sí; el casillero ya no alcanza',R(SA,'cronoPuedeEditarCerrada()')===true&&R(C,'cronoPuedeEditarCerrada()')===false);
  reloj.fijo=ba('2026-12-21','09:00');
  await C.fbCronoSync(); R(C,'cronoCargarLS()');
  const st=R(C,"agendaPasLeer(cronoActActual('"+ACT+"'),[])"); st.titulo='Cambio tarde';
  vm.runInContext('var _s='+JSON.stringify(st),C);
  const e=await err(R(C,`agendaPasGuardar(cronoActActual('${ACT}'),_s,{motivo:'algo'})`));
  t('Cronograma cerrado: con el casillero tampoco se guarda',e&&e.cod==='CRONO_CERRADA',e&&e.cod);
  // Agenda
  R(SA,"S.eventos[0].overrides={'2026-12-27':{fecha:'2026-12-19'}}");
  t('encuentro pasado (por su día real)',R(SA,"agendaEncuentroPasado(S.eventos[0],'2026-12-20')")===true&&R(SA,"agendaEncuentroPasado(S.eventos[0],'2026-12-27')")===true);
  t('encuentro de hoy o futuro: no',R(SA,"agendaEncuentroPasado(S.eventos[0],'2026-12-21')")===false&&R(SA,"agendaEncuentroPasado(S.eventos[0],'2027-01-03')")===false);
  t('la serie sin fecha (habitual): no se bloquea',R(SA,"agendaEncuentroPasado(S.eventos[0],null)")===false);
  t('especial ya hecho, sin fecha: pasado',R(SA,"agendaEncuentroPasado({tipoActividad:'especial',fecha:'2026-12-10'},null)")===true);
  t('Super Admin: no se bloquea',R(SA,"agendaBloqueoPasado(S.eventos[0],'2026-12-20')")===false&&!SA._alertas.length);
  const D=dispositivo('D',{id:10,name:'Pastor',memberId:72},{perms:{agenda_crear:'ejecuta',crono_asignar_pastoral:'ejecuta'}});
  R(D,"S.eventos[0].overrides={}");
  t('otro usuario en un encuentro pasado: bloquea y avisa "Evento Finalizado. Comunicarse con el Administrador"',R(D,"agendaBloqueoPasado(S.eventos[0],'2026-12-20')")===true&&D._alertas[0]==='Evento Finalizado. Comunicarse con el Administrador');
  t('otro usuario en un encuentro futuro: no bloquea',R(D,"agendaBloqueoPasado(S.eventos[0],'2026-12-27')")===false);
  t('agendaAbrirForm: el encuentro finalizado se abre en solo consulta',/agendaSoloConsulta=!!\(evPre&&!isSuperAdmin\(\)&&agendaEncuentroPasado\(evPre, fechaOcurrencia\)\)/.test(html));
  ['agendaCancelarEncuentro','agendaReactivarEncuentro','agendaEliminarEvento'].forEach(function(f){
    const i=html.indexOf('async function '+f+'(');
    t(f+' controla el encuentro pasado',i>0&&/agendaBloqueoPasado\(/.test(html.slice(i,i+900)));
  });
  console.log((fail?'❌':'✅')+' test_cambios_15_12: '+ok+' OK · '+fail+' fallas');
  process.exit(fail?1:0);
})().catch(e=>{ console.log('❌ test_cambios_15_12 se cortó: '+(e&&e.stack||e)); process.exit(1); });
