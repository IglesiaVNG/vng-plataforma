// zzzzzz7 — Momento especial ENTRE dos canciones (decidido con Marito 15/12): los Pastores piden el especial y "cuándo"
// (texto libre para Adoración); Adoración lo ubica en el Orden. "✂️ Dividir acá" parte un momento con canciones en dos;
// "🔗 Unir" los vuelve a juntar. Si Adoración movió el especial, la Agenda muestra su lugar real y no lo vuelve a mover.
// Código REAL con crono_harness. Correr con: TZ=America/Argentina/Buenos_Aires node test_dividir_unir.js
const H=require('../tests_zzzzz7/crono_harness');
const {html,dispositivo,reloj,ba,vm,nubeLista}=H;
let ok=0, fail=0;
function t(n,c,x){ if(c) ok++; else { fail++; console.log('❌ '+n+(x!==undefined?' → '+JSON.stringify(x).slice(0,400):'')); } }
const R=(d,c)=>vm.runInContext(c,d);
const PAST=[['cp_mensaje','Mensaje','una'],['cp_anuncios','Anuncios','una'],['cp_especiales','Especiales','varias']].map((x,i)=>({_ts:1,id:x[0],nombre:x[1],
  respTipo:'proposito',respId:4,cantidad:x[2],obligatorio:x[0]!=='cp_especiales',orden:20+i,activo:true,plantillas:['celebracion']}));
function conPast(d){ const l=JSON.parse(d.localStorage.getItem('gdv_crono_puestos')).concat(PAST); d.localStorage.setItem('gdv_crono_puestos',JSON.stringify(l)); R(d,'cronoCargarLS()'); }
const A='cel_2026-12-20_1000';
const moms=()=>nubeLista('gdv_crono_momentos').filter(m=>m.actId===A).sort((a,b)=>a.orden-b.orden);
const nombres=()=>moms().map(m=>m.nombre);
const canc=(momId)=>nubeLista('gdv_crono_items').filter(i=>i.momentoId===momId).sort((a,b)=>a.orden-b.orden).map(i=>i.cancionId);
const guardar=async(d,st)=>{ vm.runInContext('var _st='+JSON.stringify(st),d); return R(d,`agendaPasGuardar(cronoActActual('${A}'),_st,{motivo:''})`); };
(async()=>{
  reloj.fijo=ba('2026-12-15','10:00');
  const SA=dispositivo('SA',{id:1,name:'Marito',memberId:55},{superAdmin:true,moduloActivo:true}); conPast(SA);
  // Pastor: especial con pedido para Adoración, sin Orden todavía
  await guardar(SA,{titulo:'',mensaje:[],anuncios:[],especiales:[{id:null,titulo:'Cena del Señor',indicacion:'Entre las dos últimas canciones antes del Mensaje',antesDe:'mensaje#1',personas:[{tipo:'miembro',id:1}]}]});
  t('el pedido para Adoración se guarda con el especial',nubeLista('gdv_crono_especiales').some(e=>e.actId===A&&e.indicacion==='Entre las dos últimas canciones antes del Mensaje'));
  R(SA,'cronoCargarLS()');
  await R(SA,`cronoOrdenDesdeHabitual(cronoActActual('${A}'),{motivo:''})`);
  R(SA,'cronoCargarLS()');
  // canciones en el 2º momento Canciones: c1, c2, c3
  const can2=moms().filter(m=>m.nombre==='Canciones')[1];
  const ops=[['c1','Unción en el aire'],['c2','¿Qué ocurre en el cielo?'],['c3','Digno']].map(x=>({clave:'gdv_repertorio',registro:{id:x[0],titulo:x[1],activa:true}}))
    .concat(['c1','c2','c3'].map((c,i)=>({clave:'gdv_crono_items',registro:{id:'it_'+c,actId:A,momentoId:can2.id,cancionId:c,orden:i+1,tono:'G'}})));
  vm.runInContext('var _ops='+JSON.stringify(ops),SA); await R(SA,'cronoLote(_ops,[],{})'); R(SA,'cronoCargarLS()');
  const esp=moms().find(m=>m.origen==='especial');
  t('el Orden muestra el pedido de Pastoral en el especial',R(SA,'cronoPedidoEspecial('+JSON.stringify(esp)+')')==='Entre las dos últimas canciones antes del Mensaje');
  // Dividir en la 1ª canción: no se puede
  let e1=null; try{ await R(SA,`cronoDividirMomento(cronoActActual('${A}'),'it_c1',{motivo:''})`); }catch(e){ e1=e; }
  t('no se divide en la primera canción',e1&&e1.cod==='CRONO_DIVIDIR');
  // Dividir en c3
  await R(SA,`cronoDividirMomento(cronoActActual('${A}'),'it_c3',{motivo:''})`); R(SA,'cronoCargarLS()');
  t('dividir: queda otro "Canciones" justo debajo',JSON.stringify(nombres())===JSON.stringify(['Bienvenida','Canciones','Anuncios y Ofrendas','Canciones','Canciones','Cena del Señor','Mensaje','Canción final']),nombres());
  const parte1=moms()[3], parte2=moms()[4];
  t('dividir: la canción elegida y las siguientes pasan al nuevo',JSON.stringify(canc(parte1.id))==='["c1","c2"]'&&JSON.stringify(canc(parte2.id))==='["c3"]',[canc(parte1.id),canc(parte2.id)]);
  t('el nuevo momento lleva canciones, sin hora, y dice de dónde salió',parte2.esMusica===true&&parte2.hora===''&&parte2.origen==='division'&&parte2.divididoDe===parte1.id);
  t('órdenes 1..n sin huecos',JSON.stringify(moms().map(m=>m.orden))==='[1,2,3,4,5,6,7,8]');
  t('historial: momento_dividir',nubeLista('gdv_crono_log').some(l=>l.accion==='momento_dividir'));
  // "Va antes de" ahora ofrece las 3 Canciones
  const op=R(SA,"cronoOpcionesAntesDe('"+A+"')");
  t('"Va antes de" ofrece Canciones (3ª)',op.some(o=>o.clave==='canciones#3'&&o.etiqueta==='Canciones (3ª)'),op);
  // Adoración ubica el especial entre las dos partes (▲)
  await R(SA,`cronoMoverMomento(cronoActActual('${A}'),'${esp.id}',-1,{motivo:''})`); R(SA,'cronoCargarLS()');
  t('Adoración lo sube: queda entre las dos canciones',JSON.stringify(nombres().slice(3,6))==='["Canciones","Cena del Señor","Canciones"]',nombres());
  // La Agenda muestra el lugar real y al guardar NO lo vuelve a mover
  let st=R(SA,"agendaPasLeer(cronoActActual('"+A+"'),[])");
  t('la Agenda lee el lugar real (antes de Canciones 3ª)',st.especiales[0].antesDe==='canciones#3',st.especiales[0]);
  vm.runInContext('var _st='+JSON.stringify(st),SA);
  const r0=R(SA,"agendaPasOps(cronoActActual('"+A+"'),_st)");
  t('abrir y guardar sin tocar nada: no mueve momentos ni deja historial',!r0.ops.some(o=>o.clave==='gdv_crono_momentos')&&r0.eventos.length===0&&R(SA,"cronoEspecialesSinUbicar('"+A+"').length")===0);
  st.especiales[0].personas.push({tipo:'miembro',id:2});
  await guardar(SA,st); R(SA,'cronoCargarLS()');
  t('el Pastor guarda otra cosa y el especial queda donde lo puso Adoración',JSON.stringify(nombres().slice(3,6))==='["Canciones","Cena del Señor","Canciones"]',nombres());
  // Si el Pastor cambia "Va antes de", sí se mueve
  st=R(SA,"agendaPasLeer(cronoActActual('"+A+"'),[])"); st.especiales[0].antesDe='mensaje#1';
  await guardar(SA,st); R(SA,'cronoCargarLS()');
  t('si el Pastor cambia "Va antes de", se mueve',nombres()[6]==='Mensaje'&&nombres()[5]==='Cena del Señor',nombres());
  // Unir: el 2º Canciones se puede unir con el anterior aunque el especial esté en el medio
  await R(SA,`cronoMoverMomento(cronoActActual('${A}'),'${esp.id}',-1,{motivo:''})`); R(SA,'cronoCargarLS()');
  t('unible: el de abajo, no el de arriba',R(SA,"!!cronoMomentoUnible('"+A+"','"+parte2.id+"')")&&!R(SA,"cronoMomentoUnible('"+A+"','"+parte1.id+"')"));
  t('no se unen momentos de distinto nombre',!R(SA,"cronoMomentoUnible('"+A+"','"+moms()[1].id+"')"));
  await R(SA,`cronoUnirMomento(cronoActActual('${A}'),'${parte2.id}',{motivo:''})`); R(SA,'cronoCargarLS()');
  t('unir: vuelve a quedar un solo "Canciones" con las 3 canciones en orden',JSON.stringify(canc(parte1.id))==='["c1","c2","c3"]'&&!moms().some(m=>m.id===parte2.id),[canc(parte1.id),nombres()]);
  t('unir: órdenes 1..n sin huecos',JSON.stringify(moms().map(m=>m.orden))==='[1,2,3,4,5,6,7]');
  t('historial: momento_unir',nubeLista('gdv_crono_log').some(l=>l.accion==='momento_unir'));
  // Interfaz
  t('botón ✂️ en las canciones (desde la 2ª) y 🔗 Unir',/k>0\?cronoBtn\('✂️',"cronoAccionDividir\(/.test(html)&&/cronoBtn\('🔗 Unir',"cronoAccionUnir\(/.test(html));
  t('recuadro: campo "Cuándo / pedido para Adoración"',/id="ap-esp-i'\+i\+'"/.test(html)&&/Cuándo \/ pedido para Adoración/.test(html));
  t('Orden: línea "📝 Pedido de Pastoral"',/📝 Pedido de Pastoral: /.test(html));
  t('APP_VERSION zzzzzz7 o posterior',((html.match(/APP_VERSION = '([^']+)'/)||[])[1]||'')>='2026-08-24-zzzzzz7');
  console.log((fail?'❌':'✅')+' test_dividir_unir: '+ok+' OK · '+fail+' fallas'); process.exit(fail?1:0);
})().catch(e=>{ console.error(e); process.exit(1); });
