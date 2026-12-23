// zzzzzzz4 — Modelos de Orden (decidido con Marito 22/12/26): cada iglesia arma modelos con nombre (uno predeterminado);
// al armar un Orden se elige el modelo (viene el último usado en ese evento, o el predeterminado); lo único se arma a mano.
// Se guardan en gdv_crono_config.ordenHabitual. Cambiar un modelo no toca los Órdenes ya armados.
// Código REAL con crono_harness. Correr con: TZ=America/Argentina/Buenos_Aires node test_modelos_orden.js
const H=require('../tests_zzzzz7/crono_harness');
const {html,dispositivo,reloj,ba,vm,nubeLista,estado,J,nube}=H;
let ok=0, fail=0;
function t(n,c,x){ if(c) ok++; else { fail++; console.log('❌ '+n+(x!==undefined?' → '+JSON.stringify(x).slice(0,400):'')); } }
const R=(d,c)=>vm.runInContext(c,d);
const A1='cel_2026-12-20_1000', A2='cel_2026-12-27_1000', E1='ev_601_2026-12-30';
const nombres=act=>nubeLista('gdv_crono_momentos').filter(m=>m.actId===act).sort((a,b)=>a.orden-b.orden).map(m=>m.nombre);
const cfgNube=()=>J((nube()['vng/cronograma']||{}).gdv_crono_config)||{};
const HAB=['Bienvenida','Canciones','Anuncios y Ofrendas','Canciones','Mensaje','Canción final'];
const ORACION={id:'mod_or',nombre:'Reunión de Oración',predeterminado:false,momentos:[
  {nombre:'Bienvenida'},{nombre:'Canciones',esMusica:true},{nombre:'Oración por motivos'},{nombre:'Palabra',esMensaje:true},{nombre:'Avisos',esAnuncios:true},{nombre:'Oración final'}]};
(async()=>{
  reloj.fijo=ba('2026-12-15','10:00');
  t('el modelo de siempre sigue en el código (sin cambios)',/var CRONO_ORDEN_HABITUAL=\[[\s\S]*?\];/.exec(html)[0].split("nombre:'").length===7);
  t('se guarda en el campo reservado ordenHabitual (sin claves nuevas)',/var CRONO_CONFIG_DEF=\{[^\n]*ordenHabitual:\[\]/.test(html)&&!/gdv_crono_modelos/.test(html));
  const SA=dispositivo('SA',{id:1,name:'Marito',memberId:55},{superAdmin:true,moduloActivo:true});

  // ── Sin modelos guardados: un solo modelo, el de siempre, predeterminado ──
  let l=R(SA,'cronoModelosOrden()');
  t('sin modelos guardados: uno solo, "Celebración", predeterminado',l.length===1&&l[0].nombre==='Celebración'&&l[0].predeterminado===true);
  t('sin modelos guardados: con los momentos de siempre',JSON.stringify(l[0].momentos.map(m=>m.nombre))===JSON.stringify(HAB)&&l[0].momentos[4].esMensaje&&l[0].momentos[1].esMusica);
  t('sugerido sin historial = el predeterminado',R(SA,"cronoModeloSugerido('"+A1+"').id")==='mod_base');
  t('"Va antes de" sin Orden: momentos del modelo (como antes)',R(SA,"cronoOpcionesAntesDe('"+A1+"').length")===6);

  // ── Validación ──
  const val=x=>R(SA,'cronoModelosValidar('+JSON.stringify(x)+')');
  const base=R(SA,'cronoModelosOrden()');
  t('valida: sin nombre',/sin nombre/.test(val([Object.assign({},base[0],{nombre:'  '})]).error||''));
  t('valida: nombres repetidos (sin importar mayúsculas/tildes)',/dos modelos/.test(val([base[0],Object.assign({},ORACION,{nombre:'celebracion',predeterminado:false})]).error||''));
  t('valida: modelo sin momentos',/no tiene momentos/.test(val([Object.assign({},base[0],{momentos:[]})]).error||''));
  t('valida: momento sin nombre',/momento sin nombre/.test(val([Object.assign({},base[0],{momentos:[{nombre:'A'},{nombre:''}]})]).error||''));
  t('valida: un solo predeterminado',/un solo modelo predeterminado/.test(val([base[0],Object.assign({},ORACION,{predeterminado:true})]).error||'')
    &&/un solo modelo predeterminado/.test(val([Object.assign({},base[0],{predeterminado:false})]).error||''));
  const v=val([base[0],ORACION]);
  t('valida: lista correcta, limpia las marcas (Mensaje y Anuncios no juntos)',!v.error&&v.lista.length===2&&v.lista[1].momentos[3].esMensaje===true&&v.lista[1].momentos[4].esAnuncios===true&&v.lista[1].momentos[0].esMusica===false);
  t('valida: Mensaje y Anuncios a la vez → queda Mensaje',R(SA,"cronoMomModeloLimpio({nombre:'X',esMensaje:true,esAnuncios:true}).esAnuncios")===false);

  // ── Editor: borrador + Guardar ──
  R(SA,'cronoAbrirModelos()');
  t('editor: abre con el predeterminado elegido',R(SA,'cronoUI.pantalla')==='modelos'&&R(SA,'cronoUI.modelos.sel')==='mod_base'&&R(SA,'cronoUI.modelos.dirty')===false);
  R(SA,'cronoModNuevo()');
  t('nuevo modelo: queda elegido y marca cambios sin guardar',R(SA,'cronoUI.modelos.lista.length')===2&&R(SA,'cronoUI.modelos.dirty')===true);
  R(SA,"cronoModNombre('Reunión de Oración')");
  R(SA,"cronoMomNombre(0,'Bienvenida')");
  ['Canciones','Oración por motivos','Palabra','Avisos','Oración final'].forEach((nm,i)=>{ R(SA,'cronoMomAgregar()'); R(SA,'cronoMomNombre('+(i+1)+','+JSON.stringify(nm)+')'); });
  R(SA,"cronoMomTipo(1,'musica')"); R(SA,"cronoMomTipo(3,'anuncios')"); R(SA,"cronoMomTipo(3,'mensaje')"); R(SA,"cronoMomTipo(4,'anuncios')");
  let sel=R(SA,'cronoModSelObj()');
  t('marcas: Mensaje apaga Anuncios en el mismo momento',sel.momentos[3].esMensaje===true&&sel.momentos[3].esAnuncios===false&&sel.momentos[4].esAnuncios===true&&sel.momentos[1].esMusica===true);
  R(SA,'cronoMomMover(5,-1)');
  t('mover un momento',R(SA,'cronoModSelObj().momentos.map(function(m){return m.nombre;}).join("|")')==='Bienvenida|Canciones|Oración por motivos|Palabra|Oración final|Avisos');
  R(SA,'cronoMomMover(4,1)');
  R(SA,'cronoMomAgregar()'); R(SA,'cronoMomQuitar(6)');
  t('agregar y quitar un momento',R(SA,'cronoModSelObj().momentos.length')===6);
  SA._alertas.length=0;
  R(SA,'cronoModEliminar()'); // no es el predeterminado: pregunta (confirm=true) y lo saca del borrador
  t('eliminar un modelo que no es el predeterminado (del borrador)',R(SA,'cronoUI.modelos.lista.length')===1);
  R(SA,'cronoModNuevo()'); R(SA,"cronoModNombre('Reunión de Oración')"); R(SA,"cronoMomNombre(0,'Bienvenida')");
  ['Canciones','Oración por motivos','Palabra','Avisos','Oración final'].forEach((nm,i)=>{ R(SA,'cronoMomAgregar()'); R(SA,'cronoMomNombre('+(i+1)+','+JSON.stringify(nm)+')'); });
  R(SA,"cronoMomTipo(1,'musica')"); R(SA,"cronoMomTipo(3,'mensaje')"); R(SA,"cronoMomTipo(4,'anuncios')");
  R(SA,"cronoModElegir('mod_base')"); R(SA,'cronoModEliminar()');
  t('no se puede eliminar el predeterminado',R(SA,'cronoUI.modelos.lista.length')===2&&/predeterminado/.test(SA._alertas.join(' ')));
  R(SA,'cronoModPredet(false)');
  t('no se puede desmarcar el predeterminado (tiene que haber uno)',R(SA,'cronoModSelObj().predeterminado')===true);
  // con un error, no guarda nada
  R(SA,"cronoMomNombre(2,'')"); SA._alertas.length=0;
  await R(SA,'cronoModGuardar()');
  t('con un momento sin nombre: avisa y no guarda',/sin nombre/.test(SA._alertas.join(' '))&&!cfgNube().ordenHabitual);
  R(SA,"cronoMomNombre(2,'Anuncios y Ofrendas')");
  // falla de la nube: no cambia nada, el borrador sigue en pantalla
  estado.fallarNube=5; SA._alertas.length=0;
  await R(SA,'cronoModGuardar()');
  estado.fallarNube=0;
  t('falla la nube: avisa, no guarda y el borrador sigue',/No se pudo guardar/.test(SA._alertas.join(' '))&&!cfgNube().ordenHabitual&&!(J(SA.localStorage.getItem('gdv_crono_config')).ordenHabitual)&&R(SA,'cronoUI.modelos.dirty')===true);
  SA._alertas.length=0;
  await R(SA,'cronoModGuardar()');
  let nubeMods=cfgNube().ordenHabitual||[];
  t('Guardar: los modelos quedan en la nube (gdv_crono_config.ordenHabitual)',nubeMods.length===2&&nubeMods.map(m=>m.nombre).join('|')==='Celebración|Reunión de Oración'&&!SA._alertas.length);
  t('Guardar: el borrador queda sin cambios pendientes',R(SA,'cronoUI.modelos.dirty')===false);
  t('Guardar: no pisa otros campos de la configuración',JSON.stringify(cfgNube().eventosCelebracion)==='[501]');
  t('Guardar: queda en el historial',nubeLista('gdv_crono_log').some(x=>x.accion==='config_modelos_orden'));
  const idOr=nubeMods.find(m=>m.nombre==='Reunión de Oración').id;

  // ── Armar un Orden con un modelo ──
  R(SA,"cronoUI.pantalla='orden'"); R(SA,'cronoUI.modelos=null');
  await R(SA,`cronoOrdenDesdeHabitual(cronoActActual('${A1}'),{motivo:''},'${idOr}')`); R(SA,'cronoCargarLS()');
  t('Orden con el modelo "Reunión de Oración"',JSON.stringify(nombres(A1))===JSON.stringify(['Bienvenida','Canciones','Oración por motivos','Palabra','Avisos','Oración final']),nombres(A1));
  const mA1=nubeLista('gdv_crono_momentos').filter(m=>m.actId===A1);
  t('los momentos traen las marcas del modelo (🎵, Mensaje, Anuncios)',mA1.find(m=>m.nombre==='Canciones').esMusica&&mA1.find(m=>m.nombre==='Palabra').esMensaje&&mA1.find(m=>m.nombre==='Avisos').esAnuncios);
  t('el historial guarda qué modelo se usó',nubeLista('gdv_crono_log').some(x=>x.accion==='orden_desde_plantilla'&&x.actId===A1&&x.despues.modeloId===idOr&&x.despues.modelo==='Reunión de Oración'));
  // Sugerido: mismo evento → el último usado; otro evento → el predeterminado
  t('el siguiente encuentro del mismo evento viene con "Reunión de Oración"',R(SA,"cronoModeloSugerido('"+A2+"').id")===idOr);
  t('otro evento viene con el predeterminado',R(SA,"cronoModeloSugerido('"+E1+"').predeterminado")===true);
  t('"Va antes de" del siguiente encuentro usa los momentos del modelo sugerido',R(SA,"cronoOpcionesAntesDe('"+A2+"').map(function(o){return o.clave;}).join()").indexOf('palabra#1')>=0);
  // Lo elegido en la lista manda sobre lo sugerido
  R(SA,"cronoUI.modeloSel={}; cronoUI.modeloSel['"+A2+"']='mod_base'");
  t('lo elegido en la lista manda',R(SA,"cronoModeloElegidoPara('"+A2+"').id")==='mod_base');
  await R(SA,`cronoOrdenDesdeHabitual(cronoActActual('${A2}'),{motivo:''},cronoModeloElegidoPara('${A2}').id)`); R(SA,'cronoCargarLS()');
  t('Orden con el predeterminado (el de siempre)',JSON.stringify(nombres(A2))===JSON.stringify(HAB),nombres(A2));
  // Modelo que ya no existe
  const e=await H.err(R(SA,`cronoOrdenDesdeHabitual(cronoActActual('${E1}'),{motivo:''},'mod_no_existe')`));
  t('modelo que ya no existe: CRONO_MODELO_NO y no crea nada',e&&e.cod==='CRONO_MODELO_NO'&&nombres(E1).length===0);
  t('si ya hay Orden, no lo pisa (CRONO_ORDEN_YA)',(await H.err(R(SA,`cronoOrdenDesdeHabitual(cronoActActual('${A1}'),{motivo:''},'${idOr}')`))).cod==='CRONO_ORDEN_YA');

  // ── Cambiar un modelo no toca los Órdenes ya armados ──
  R(SA,'cronoAbrirModelos()'); R(SA,"cronoModElegir('"+idOr+"')"); R(SA,"cronoModNombre('Oración del jueves')"); R(SA,'cronoMomQuitar(0)');
  R(SA,'cronoModPredet(true)');
  await R(SA,'cronoModGuardar()');
  nubeMods=cfgNube().ordenHabitual;
  t('se renombra, se cambia y pasa a ser el predeterminado',nubeMods.find(m=>m.id===idOr).nombre==='Oración del jueves'&&nubeMods.find(m=>m.id===idOr).predeterminado&&nubeMods.filter(m=>m.predeterminado).length===1);
  t('el Orden ya armado NO cambia',JSON.stringify(nombres(A1))===JSON.stringify(['Bienvenida','Canciones','Oración por motivos','Palabra','Avisos','Oración final']));
  // Otro dispositivo, al bajar de la nube, ve los modelos
  const D2=dispositivo('D2',{id:9,name:'Otro',memberId:56},{superAdmin:true,moduloActivo:true});
  await R(D2,'fbDownload()'); R(D2,'cronoCargarLS()');
  t('otro dispositivo ve los modelos al bajar de la nube',R(D2,'cronoModelosOrden().map(function(m){return m.nombre;}).join("|")')==='Celebración|Oración del jueves');

  // ── Permisos: quienes editan el Orden (Pastor/a, Líder de Adoración) y el Super Admin ──
  const PAS=dispositivo('PAS',{id:3,name:'Pastor',memberId:70},{moduloActivo:true,roles:['pastor'],rolesPerm:{pastor:{crono_orden_editar:'ejecuta'}}});
  t('Pastor/a con crono_orden_editar: puede editar los modelos',R(PAS,'cronoPuedeEditarOrden()')===true);
  const LP=dispositivo('LP',{id:4,name:'Líder',memberId:56},{moduloActivo:true,roles:['lp1'],lpId:'lp1',rolesPerm:{lp1:{crono_orden_editar:'ejecuta'}}});
  t('Líder de Adoración: puede editar los modelos',R(LP,'cronoPuedeEditarOrden()')===true);
  const FAC=dispositivo('FAC',{id:5,name:'Facilitador',memberId:10},{moduloActivo:true,roles:['facilitador'],rolesPerm:{facilitador:{}}});
  FAC._alertas.length=0; R(FAC,'cronoAbrirModelos()');
  t('sin el casillero: no abre el editor',/No tenés permiso/.test(FAC._alertas.join(' '))&&R(FAC,'cronoUI.pantalla')!=='modelos');
  R(FAC,"cronoUI.modelos={lista:cronoModelosOrden(),sel:'mod_base',dirty:true}"); FAC._alertas.length=0;
  const antes=JSON.stringify(cfgNube().ordenHabitual);
  await R(FAC,'cronoModGuardar()');
  t('sin el casillero: no guarda',/No tenés permiso/.test(FAC._alertas.join(' '))&&JSON.stringify(cfgNube().ordenHabitual)===antes);

  console.log((fail?'❌':'✅')+' test_modelos_orden: '+ok+' OK · '+fail+' fallas');
  process.exit(fail?1:0);
})().catch(e=>{ console.error(e); process.exit(1); });
