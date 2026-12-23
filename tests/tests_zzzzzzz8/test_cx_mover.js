// zzzzzzz8 — Conexión en el Orden (Marito 23/12/26): (1) sin configurar, las líneas no se pegan a un momento de Pastoral
// llamado Bienvenida (van al principio si Adoración no tiene "Bienvenida"); (2) ▲▼ para moverlas en UNA celebración.
// Código REAL con crono_harness. Correr con: TZ=America/Argentina/Buenos_Aires node test_cx_mover.js
const H=require('../tests_zzzzz7/crono_harness');
const {dispositivo,reloj,ba,vm,nubeLista}=H;
let ok=0, fail=0;
function t(n,c,x){ if(c) ok++; else { fail++; console.log('❌ '+n+(x!==undefined?' → '+JSON.stringify(x).slice(0,400):'')); } }
const R=(d,c)=>vm.runInContext(c,d);
const A1='cel_2026-12-20_1000', A2='cel_2026-12-27_1000';
const EXTRA=[['cp_anuncios','Anuncios','una',21,'proposito',4],['cp_bienvenida','Bienvenida','varias',19,'proposito',4],['cp_anfitriones','Anfitriones','varias',30,'area',12],['cp_mesa','Mesa de Conexión','varias',31,'area',12]]
  .map(x=>({_ts:1,id:x[0],nombre:x[1],respTipo:x[4],respId:x[5],cantidad:x[2],obligatorio:false,orden:x[3],activo:true,plantillas:['celebracion']}));
EXTRA[1].enOrden={modo:'propio',pos:'despues',momento:'Ofrendas'};
const MOD={id:'mod_ad',nombre:'Adoración domingo',predeterminado:true,momentos:[{nombre:'Apertura'},{nombre:'Canciones',esMusica:true},{nombre:'Ofrendas'},{nombre:'Canciones',esMusica:true},{nombre:'Mensaje',esMensaje:true},{nombre:'Canción final',esMusica:true}]};
(async()=>{
  reloj.fijo=ba('2026-12-15','10:00');
  const SA=dispositivo('SA',{id:1,name:'Marito',memberId:55},{superAdmin:true,moduloActivo:true});
  SA.localStorage.setItem('gdv_crono_puestos',JSON.stringify(JSON.parse(SA.localStorage.getItem('gdv_crono_puestos')).concat(EXTRA))); R(SA,'cronoCargarLS()');
  R(SA,"cronoUI.modelos={lista:["+JSON.stringify(MOD)+"],sel:'mod_ad',dirty:true}"); await R(SA,'cronoModGuardar()');
  for(const A of [A1,A2]){
    await R(SA,`cronoLote([{clave:CRONO_K.asig,registro:{id:'a1_${A}',actId:'${A}',puestoId:'cp_anfitriones',personaId:1,nombre:'P1 Ap',origen:'rebanos',vigente:true}},{clave:CRONO_K.asig,registro:{id:'a2_${A}',actId:'${A}',puestoId:'cp_mesa',personaId:2,nombre:'P2 Ap',origen:'rebanos',vigente:true}},{clave:CRONO_K.asig,registro:{id:'a3_${A}',actId:'${A}',puestoId:'cp_bienvenida',personaId:3,nombre:'P3 Ap',origen:'rebanos',vigente:true}}],[],{})`);
    R(SA,'cronoCargarLS()');
    await R(SA,`cronoOrdenDesdeHabitual(cronoActActual('${A}'),{motivo:''},'mod_ad')`); R(SA,'cronoCargarLS()');
  }
  const ord=A=>R(SA,`cronoOrdenConConexion(cronoActActual('${A}'),cronoMomentosAct('${A}')).map(function(e){return e.tipo==='cx'?'['+e.nombre+']':e.m.nombre;}).join('|')`);
  t('sin configurar: Anfitriones al principio aunque haya una Bienvenida de Pastoral más abajo; Mesa después de Canción final',
    ord(A1)==='[Anfitriones]|Apertura|Canciones|Ofrendas|Bienvenida|Canciones|Mensaje|Canción final|[Mesa de Conexión]',ord(A1));
  // Mover Anfitriones hacia abajo, dos veces, y una hacia arriba
  await R(SA,`cronoMoverCx(cronoActActual('${A1}'),{motivo:''},'cp_anfitriones',1)`); R(SA,'cronoCargarLS()');
  t('▼ una vez: después de Apertura',ord(A1).indexOf('Apertura|[Anfitriones]|Canciones')===0,ord(A1));
  await R(SA,`cronoMoverCx(cronoActActual('${A1}'),{motivo:''},'cp_anfitriones',1)`); R(SA,'cronoCargarLS()');
  t('▼ otra vez: después de Canciones',ord(A1).indexOf('Apertura|Canciones|[Anfitriones]|Ofrendas')===0,ord(A1));
  await R(SA,`cronoMoverCx(cronoActActual('${A1}'),{motivo:''},'cp_anfitriones',-1)`); R(SA,'cronoCargarLS()');
  t('▲: antes de Canciones',ord(A1).indexOf('Apertura|[Anfitriones]|Canciones|Ofrendas')===0,ord(A1));
  await R(SA,`cronoMoverCx(cronoActActual('${A1}'),{motivo:''},'cp_mesa',-1)`); R(SA,'cronoCargarLS()');
  t('▲ Mesa: antes de Canción final',/\|\[Mesa de Conexión\]\|Canción final$/.test(ord(A1)),ord(A1));
  const rec=nubeLista('gdv_crono_acts').find(a=>a.id===A1);
  t('se guarda en la actividad (cxUbic) en la nube',rec&&rec.cxUbic&&rec.cxUbic.cp_anfitriones&&rec.cxUbic.cp_anfitriones.antes&&rec.cxUbic.cp_mesa.antes&&rec.fecha==='2026-12-20');
  t('queda en el historial',nubeLista('gdv_crono_log').filter(l=>l.accion==='orden_mover_conexion'&&l.actId===A1).length===4);
  t('la otra celebración no cambia',ord(A2).indexOf('[Anfitriones]|Apertura')===0);
  t('la pantalla de la celebración ubica igual',R(SA,`(function(){var ms=cronoMomentosAct('${A1}'),r=cronoCxPorMomento(cronoActActual('${A1}'),ms);return (r.antes[ms[1].id]||[]).map(function(e){return e.nombre;}).join()+'/'+(r.antes[ms[ms.length-1].id]||[]).map(function(e){return e.nombre;}).join();})()`)==='Anfitriones/Mesa de Conexión');
  // Sin lugar adonde ir: no hace nada
  const antes=ord(A2);
  await R(SA,`cronoMoverCx(cronoActActual('${A2}'),{motivo:''},'cp_anfitriones',-1)`); R(SA,'cronoCargarLS()');
  t('▲ estando arriba de todo: no cambia nada',ord(A2)===antes&&!nubeLista('gdv_crono_log').some(l=>l.accion==='orden_mover_conexion'&&l.actId===A2));
  // Si se cambia el modelo (los momentos son otros), vuelve a la regla
  await R(SA,`cronoCambiarModelo(cronoActActual('${A1}'),{motivo:''},'mod_ad')`); R(SA,'cronoCargarLS()');
  t('cambiar modelo: el momento de referencia ya no existe → vuelve a la regla',ord(A1).indexOf('[Anfitriones]|Apertura')===0,ord(A1));
  // Botones: solo para quien edita el Orden, y solo hacia donde hay un momento
  const htm=R(SA,`(function(){var a=cronoActActual('${A2}'),ms=cronoMomentosAct('${A2}'),L=cronoOrdenConConexion(a,ms);return cronoCxLineaMovHtml(L[0],a,L,true)+'##'+cronoCxLineaMovHtml(L[0],a,L,false);})()`).split('##');
  t('editor: ▼ sí, ▲ no (está arriba de todo)',/aria-label="Bajar Anfitriones"/.test(htm[0])&&!/aria-label="Subir/.test(htm[0]));
  t('solo lectura: sin botones',!/<button/.test(htm[1])&&/Anfitriones/.test(htm[1]));
  const FAC=dispositivo('FAC',{id:5,name:'Facilitador',memberId:10},{moduloActivo:true,roles:['facilitador'],rolesPerm:{facilitador:{}}});
  FAC._alertas.length=0; await R(FAC,`cronoAccionMoverCx('${A2}','cp_anfitriones',1)`);
  t('sin permiso de editar el Orden: no mueve',/No tenés permiso/.test(FAC._alertas.join(' ')));
  console.log((fail?'❌':'✅')+' test_cx_mover: '+ok+' OK · '+fail+' fallas');
  process.exit(fail?1:0);
})().catch(e=>{ console.log('❌ test_cx_mover se cortó: '+(e&&e.stack||e)); process.exit(1); });
