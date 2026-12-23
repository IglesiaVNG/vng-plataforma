// zzzzzz6 — Momentos especiales en el Orden (decidido con Marito 15/12): el Pastor elige "Va antes de: [momento]" en el recuadro;
// con el Orden armado el especial es un momento más (se crea, renombra, mueve o quita con el especial); sin Orden, entra al
// tocar "Usar orden habitual" en el lugar elegido; la hora la pone quien arma el Orden; desde Adoración no se quita.
// Código REAL con crono_harness. Correr con: TZ=America/Argentina/Buenos_Aires node test_especiales_orden.js
const H=require('../tests_zzzzz7/crono_harness');
const {html,dispositivo,reloj,ba,vm,nubeLista,err}=H;
let ok=0, fail=0;
function t(n,c,x){ if(c) ok++; else { fail++; console.log('❌ '+n+(x!==undefined?' → '+JSON.stringify(x).slice(0,400):'')); } }
const R=(d,c)=>vm.runInContext(c,d);
const PAST=[['cp_mensaje','Mensaje','una'],['cp_anuncios','Anuncios','una'],['cp_especiales','Especiales','varias']].map((x,i)=>({_ts:1,id:x[0],nombre:x[1],
  respTipo:'proposito',respId:4,cantidad:x[2],obligatorio:x[0]!=='cp_especiales',orden:20+i,activo:true,plantillas:['celebracion']}));
function conPast(d){ const l=JSON.parse(d.localStorage.getItem('gdv_crono_puestos')).concat(PAST); d.localStorage.setItem('gdv_crono_puestos',JSON.stringify(l)); R(d,'cronoCargarLS()'); }
const A1='cel_2026-12-20_1000', A2='cel_2026-12-27_1000';
const nombres=(act)=>nubeLista('gdv_crono_momentos').filter(m=>m.actId===act).sort((a,b)=>a.orden-b.orden).map(m=>m.nombre);
const guardar=async(d,act,st)=>{ vm.runInContext('var _st='+JSON.stringify(st),d); return R(d,`agendaPasGuardar(cronoActActual('${act}'),_st,{motivo:''})`); };
(async()=>{
  reloj.fijo=ba('2026-12-15','10:00');
  const SA=dispositivo('SA',{id:1,name:'Marito',memberId:55},{superAdmin:true,moduloActivo:true}); conPast(SA);
  // Opciones sin Orden: las del orden habitual
  const op=R(SA,"cronoOpcionesAntesDe('"+A1+"')");
  t('sin Orden: opciones del orden habitual, con las dos Canciones numeradas',op.length===6&&op[1].etiqueta==='Canciones (1ª)'&&op[3].etiqueta==='Canciones (2ª)'&&op[3].clave==='canciones#2',op);
  t('por defecto: antes del Mensaje',R(SA,"cronoAntesDePorDefecto('"+A1+"')")==='mensaje#1');
  // Sin Orden: se guarda el especial y entra al usar el orden habitual
  await guardar(SA,A1,{titulo:'',mensaje:[],anuncios:[],especiales:[{id:null,titulo:'Cena del Señor',antesDe:'canciones#2',personas:[{tipo:'miembro',id:1}]}]});
  t('especial guardado con "Va antes de"',nubeLista('gdv_crono_especiales').some(e=>e.actId===A1&&e.antesDe==='canciones#2'));
  t('sin Orden: no se crea ningún momento todavía',nombres(A1).length===0);
  R(SA,'cronoCargarLS()');
  await R(SA,`cronoOrdenDesdeHabitual(cronoActActual('${A1}'),{motivo:''})`);
  t('Usar orden habitual: el especial entra antes de las 2ª Canciones',JSON.stringify(nombres(A1))===JSON.stringify(['Bienvenida','Canciones','Anuncios y Ofrendas','Cena del Señor','Canciones','Mensaje','Canción final']),nombres(A1));
  R(SA,'cronoCargarLS()');
  const mEsp=nubeLista('gdv_crono_momentos').find(m=>m.actId===A1&&m.origen==='especial');
  t('el momento queda vinculado al especial, sin hora',mEsp&&mEsp.especialId&&mEsp.hora==='');
  t('el Orden muestra ✨ quién está asignado',R(SA,"cronoMomentoPastoralTxt(cronoActActual('"+A1+"'),"+JSON.stringify(mEsp)+")")==='P1 Ap'&&R(SA,'cronoMomentoIcono('+JSON.stringify(mEsp)+')')==='✨');
  // Con Orden: las opciones son los momentos reales (sin el especial)
  const op2=R(SA,"cronoOpcionesAntesDe('"+A1+"')");
  t('con Orden: opciones = momentos del Orden, sin especiales',op2.length===6&&!op2.some(o=>/cena/.test(o.clave)));
  // Mover: cambia "Va antes de"
  let st=R(SA,"agendaPasLeer(cronoActActual('"+A1+"'),[])");
  t('leer: trae "Va antes de"',st.especiales[0].antesDe==='canciones#2');
  st.especiales[0].antesDe='mensaje#1';
  await guardar(SA,A1,st); R(SA,'cronoCargarLS()');
  t('cambiar "Va antes de": el momento se mueve antes del Mensaje',JSON.stringify(nombres(A1))===JSON.stringify(['Bienvenida','Canciones','Anuncios y Ofrendas','Canciones','Cena del Señor','Mensaje','Canción final']),nombres(A1));
  t('se mueve el mismo momento (no se duplica)',nubeLista('gdv_crono_momentos').filter(m=>m.actId===A1&&m.origen==='especial').length===1);
  // Hora puesta en el Orden: se conserva
  await R(SA,`cronoGuardarMomento(cronoActActual('${A1}'),{id:'${mEsp.id}',nombre:'Cena del Señor',hora:'10:55',esMusica:false,esMensaje:false,nota:''},{motivo:''})`);
  R(SA,'cronoCargarLS()');
  st=R(SA,"agendaPasLeer(cronoActActual('"+A1+"'),[])"); st.especiales[0].titulo='Santa Cena';
  await guardar(SA,A1,st); R(SA,'cronoCargarLS()');
  const mEsp2=nubeLista('gdv_crono_momentos').find(m=>m.id===mEsp.id);
  t('renombrar el especial renombra el momento y conserva la hora y el lugar',mEsp2.nombre==='Santa Cena'&&mEsp2.hora==='10:55'&&nombres(A1)[4]==='Santa Cena',[mEsp2,nombres(A1)]);
  // Agregar otro especial con Orden armado
  st=R(SA,"agendaPasLeer(cronoActActual('"+A1+"'),[])"); st.especiales.push({id:null,titulo:'Bautismos',antesDe:'bienvenida#1',personas:[]});
  await guardar(SA,A1,st); R(SA,'cronoCargarLS()');
  t('nuevo especial con Orden armado: entra donde se eligió',nombres(A1)[0]==='Bautismos'&&nombres(A1).length===8,nombres(A1));
  t('historial: momento_crear',nubeLista('gdv_crono_log').some(l=>l.accion==='momento_crear'&&l.despues&&l.despues.especial));
  t('órdenes 1..n sin huecos',JSON.stringify(nubeLista('gdv_crono_momentos').filter(m=>m.actId===A1).map(m=>m.orden).sort((a,b)=>a-b))==='[1,2,3,4,5,6,7,8]');
  // Al final
  st=R(SA,"agendaPasLeer(cronoActActual('"+A1+"'),[])"); st.especiales[1].antesDe='';
  await guardar(SA,A1,st); R(SA,'cronoCargarLS()');
  t('"Al final": queda último',nombres(A1)[7]==='Bautismos',nombres(A1));
  // Quitar el especial: se va su momento
  st=R(SA,"agendaPasLeer(cronoActActual('"+A1+"'),[])"); st.especiales=st.especiales.filter(e=>e.titulo!=='Santa Cena');
  await guardar(SA,A1,st); R(SA,'cronoCargarLS()');
  t('quitar el especial quita su momento',!nombres(A1).includes('Santa Cena')&&nombres(A1).length===7,nombres(A1));
  // Desde Adoración no se quita
  const mB=nubeLista('gdv_crono_momentos').find(m=>m.actId===A1&&m.nombre==='Bautismos');
  R(SA,"cronoAccionQuitarMomento('"+A1+"','"+mB.id+"')");
  t('desde el Orden no se quita un especial (avisa)',/Momento especial de Pastoral/.test(SA._alertas.join('|'))&&nombres(A1).includes('Bautismos'));
  // Dos especiales antes del mismo momento: en el orden en que se cargaron
  await guardar(SA,A2,{titulo:'',mensaje:[],anuncios:[],especiales:[{id:null,titulo:'Uno',antesDe:'mensaje#1',personas:[]},{id:null,titulo:'Dos',antesDe:'mensaje#1',personas:[]}]});
  R(SA,'cronoCargarLS()');
  await R(SA,`cronoOrdenDesdeHabitual(cronoActActual('${A2}'),{motivo:''})`);
  t('dos especiales antes del Mensaje, en su orden',JSON.stringify(nombres(A2).slice(4,7))==='["Uno","Dos","Mensaje"]',nombres(A2));
  // zzzzzz7: un especial cargado ANTES de zzzzzz6 (sin "Va antes de" ni momento) en un Orden ya armado
  const A3='cel_2027-01-03_1000';
  R(SA,'cronoCargarLS()');
  await R(SA,`cronoOrdenDesdeHabitual(cronoActActual('${A3}'),{motivo:''})`);
  await R(SA,`cronoLote([{clave:CRONO_K.especiales, registro:{id:'ces_viejo', actId:'${A3}', titulo:'Cena del Señor', orden:1}}],[],{})`);
  R(SA,'cronoCargarLS()');
  t('zzzzzz7: el especial viejo figura "sin ubicar"',R(SA,"cronoEspecialesSinUbicar('"+A3+"').map(function(e){return e.titulo;}).join()")==='Cena del Señor');
  t('zzzzzz7: el Orden avisa cuál falta ubicar',/Sin ubicar en el Orden: <b>Cena del Señor<\/b>/.test(R(SA,"cronoAvisoSinUbicarHtml('"+A3+"')")));
  st=R(SA,"agendaPasLeer(cronoActActual('"+A3+"'),[])");
  t('zzzzzz7: al abrirlo, "Va antes de" propone el Mensaje',st.especiales[0].antesDe==='mensaje#1');
  t('zzzzzz7: abrir y Guardar cuenta como cambio (agendaPasCambio)',/agendaPasNorm\(agendaPasState\)!==agendaPasState\.orig\|\|cronoEspecialesSinUbicar\(agendaPasState\.act\.actId\)\.length>0/.test(html));
  await guardar(SA,A3,st); R(SA,'cronoCargarLS()');
  t('zzzzzz7: al Guardar sin tocar nada, entra antes del Mensaje',JSON.stringify(nombres(A3).slice(4,6))==='["Cena del Señor","Mensaje"]'&&!R(SA,"cronoEspecialesSinUbicar('"+A3+"').length"),nombres(A3));
  // Interfaz
  t('recuadro: selector "Va antes de" con "Al final"',/Va antes de:/.test(html)&&/onchange="agendaPasEspAntes\('\+i\+',this\.value\)"/.test(html)&&/>Al final<\/option>/.test(html));
  t('editor del Orden: el especial muestra sus asignados',/cronoMomentoEsAnuncios\(m\)\|\|(cronoMomentoEsBienvenida\(m\)\|\|)?m\.origen==='especial'\)\{ var mt=cronoMomentoPastoralTxt\(act, m\)/.test(html));
  console.log((fail?'❌':'✅')+' test_especiales_orden: '+ok+' OK · '+fail+' fallas');
  process.exit(fail?1:0);
})().catch(e=>{ console.log('❌ test_especiales_orden se cortó: '+(e&&e.stack||e)); process.exit(1); });
