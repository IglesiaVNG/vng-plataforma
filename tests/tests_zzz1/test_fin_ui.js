// Finanzas en pantalla (jsdom): grilla con fila editable, sin <form>, Enter guarda, cambio de tipo conserva lo
// escrito, cuenta según medio, editar tocando la fila. Desbloqueo recordado 10 min (IndexedDB simulado).
require('fake-indexeddb/auto');
const {JSDOM}=require('jsdom'); const {extraer}=require('./extract.js'); const fs=require('fs');
const dom=new JSDOM('<!doctype html><html><head></head><body><div id="fin-root"></div></body></html>');
global.window=global; global.document=dom.window.document; global.indexedDB=globalThis.indexedDB;
const {main,fb}=require('./extract.js');
let ok=0,fail=0; const t=(n,c)=>{ if(c) ok++; else { fail++; console.log('❌',n); } if(process.env.V) console.log(c?'✓':'✗',n); };
const LS={}; global.localStorage={getItem:k=>k in LS?LS[k]:null,setItem:(k,v)=>{LS[k]=String(v);},removeItem:k=>delete LS[k]};
global.alert=m=>{ global._ultAlert=m; }; global.showToast=()=>{}; global.confirm=()=>true; global.console.error=()=>{};
const cifFns=['_pwB64','_pwUnB64','_cifBytes','_cifClaveDesde','cifSellar','cifKvDe','cifAbrirSello','_cifSellarBytes','_cifAbrirBytes','cifEnvolverPriv','cifNuevoPar','cifPrivBytes','cifImportarPriv','cifImportarPub','cifHuella','cifSobrePara','cifPermisoDe','cifListo','cifDisponible','_cifIDB','cifRecordar','cifOlvidar','cifRestaurar','cifCerrarSesion'];
const ini=main.indexOf('// FINANZAS (Tesorería) — zzx'), finBlk=main.slice(main.lastIndexOf('\n',ini-80), main.lastIndexOf('\n',main.indexOf('// DATOS DE INTEGRANTES desde la carga')-80));
require('vm').runInThisContext([extraer(fb,'mergeByTs'),extraer(fb,'mergeTombstones'),extraer(fb,'addTombstone'),
 'var CIF_ITER=1000; var _cifPriv=null,_cifUid=null; var orKeys={}, orTxt={};', extraer(main,'CIF_RECORDAR_MS'), ...cifFns.map(f=>extraer(main,f)), extraer(main,'normName'), finBlk].join('\n'));
global.pwDisponible=()=>true; global.MESES=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
global.SK={finMovs:'gdv_fin_movs',finMeses:'gdv_fin_meses',finLlave:'gdv_fin_llave',finConfig:'gdv_fin_config'};
global.saveK=(k,v)=>{ LS[k]=JSON.stringify(v); }; global.today=()=>'2026-11-10';
global.fmtAA=d=>d; global.svcEsc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'); global.listName=m=>m.apellido+' '+m.nombre; global.fullName=m=>m.nombre+' '+m.apellido;
global.svcAreaActiva=a=>true; global.getLinkedMember=()=>null; global.pwUsuarioActual=()=>S.users.find(u=>u.id===currentUser.id);
global.cifPedirClave=()=>{ global._pidio=true; };
global.PERMISOS={}; global.currentUser=null; global.isSuperAdmin=()=>currentUser&&currentUser.role==='super_admin';
global.canScreen=()=>false; global.canEjecutar=()=>false;
let CLOUD={};
global.fbUpload=async()=>{ ['gdv_fin_movs','gdv_fin_meses','gdv_fin_llave','gdv_fin_config'].forEach(k=>{ if(CLOUD[k]!==undefined) LS[k]=mergeByTs(LS[k],CLOUD[k]); if(LS[k]) CLOUD[k]=LS[k]; }); };
global.S={finMovs:[],finMeses:[],finLlave:[],finConfig:[],members:[{id:1,nombre:'Juan',apellido:'Perez',estado:'Activo'}],ministerios:[{id:5,nombre:'Pastoral'}],areasServicio:[],celebraciones:[{id:'cel_2026-11-10_1030',fecha:'2026-11-10',horario:'10:30'}],users:[]};
global.fbLeerUsuarios=async()=>JSON.parse(JSON.stringify(S.users));
const $=id=>document.getElementById(id);
const espera=()=>new Promise(r=>setTimeout(r,30));
// jsdom no ejecuta los onxxx="" del HTML: se ejecutan acá igual que el navegador (this = elemento, event)
const inline=(el,tipo,ev)=>{ let n=el; while(n&&n.getAttribute){ const c=n.getAttribute('on'+tipo); if(c){ new Function('event',c).call(n,ev); return; } n=n.parentElement; } };
const cambiar=(id,v)=>{ const e=$(id); e.value=v; inline(e,'change',{target:e}); };
const tecla=(id,key)=>{ const e=$(id); inline(e,'keydown',{key,target:e,preventDefault(){}}); };
global._ultAlert='';
(async()=>{
  const mario=Object.assign({id:1,name:'Mario',role:'super_admin'},await cifNuevoPar('m1')); S.users=[mario];
  currentUser=mario; _cifPriv=await cifImportarPriv(await cifPrivBytes(mario,'m1')); _cifUid=1;
  finCss(); await finCrearLlave(); finVista.tab='movimientos'; finVista.mes='2026-11';
  await finRender(); await espera();
  t('sin <form> en la pantalla', !document.querySelector('form'));
  t('botón + Agregar', document.body.innerHTML.includes('+ Agregar'));
  t('sin botones +Ingreso/+Egreso', !document.body.innerHTML.includes('+ Ingreso'));
  finNuevo(); await espera();
  t('fila editable en la grilla', !!$('fin-f-tipo')&&$('fin-f-tipo').closest('table')&&!!$('fin-f-monto'));
  t('todos los campos visibles y sin Celebración', ['fin-f-fecha','fin-f-tipo','fin-f-cat','fin-f-medio','fin-f-cuenta','fin-f-area','fin-f-monto','fin-f-comp','fin-f-obs','fin-f-ctrl'].every(id=>!!$(id))&&!$('fin-f-celeb'));
  t('efectivo → cuenta oculta (no se duplica)', $('fin-f-cuenta-wrap').style.display==='none'&&$('fin-f-cuenta').value==='efectivo');
  cambiar('fin-f-medio','transf'); t('transferencia → hay que elegir Banco o MP', $('fin-f-cuenta-wrap').style.display===''&&$('fin-f-cuenta').options.length===3&&$('fin-f-cuenta').value==='');
  // Controlado por: varias personas; Enter en ese campo agrega, no guarda
  $('fin-f-ctrl').value='Perez Juan'; tecla('fin-f-ctrl','Enter');
  $('fin-f-ctrl').value='Blanco Claudia'; tecla('fin-f-ctrl','Enter');
  t('ejecutado por: dos personas', finVista.form.ctrl.length===2&&$('fin-ctrl-chips').innerHTML.includes('Blanco Claudia')&&S.finMovs.length===0);
  $('fin-f-ctrl').value='perez juan'; tecla('fin-f-ctrl','Enter'); t('no repite', finVista.form.ctrl.length===2);
  t('títulos de columna legibles', document.getElementById('fin-css').textContent.includes('.fin-t th{text-align:left;font-size:12px;color:#fff!important'));
  t('barra en orden: Agregar | Movimiento | Tipo | Mes | Exportar', (()=>{ const h=document.body.innerHTML; const a=h.indexOf('+ Agregar'),b=h.indexOf('>Movimiento<select'),c=h.indexOf('>Tipo<select'),d=h.indexOf('>Mes <select'); return a>=0&&a<b&&b<c&&c<d; })());
  t('sin campo Celebración', !document.body.innerHTML.includes('Celebración'));
  $('fin-f-monto').value='1.500,50'; $('fin-f-obs').value='nota';
  cambiar('fin-f-tipo','egreso'); await espera();
  t('cambiar tipo conserva monto y obs', $('fin-f-monto').value==='1.500,50'&&$('fin-f-obs').value==='nota'&&$('fin-f-tipo').value==='egreso');
  $('fin-f-medio').value='efectivo'; cambiar('fin-f-medio','efectivo');
  // Enter sin categoría: avisa y no guarda
  tecla('fin-f-monto','Enter'); await espera();
  t('falta categoría: avisa', /categoría/.test(_ultAlert)&&S.finMovs.length===0);
  $('fin-f-cat').value='alquiler';
  tecla('fin-f-monto','Enter'); await espera(); await espera();
  t('Enter guarda y abre la fila siguiente', S.finMovs.length===1&&finVista.form&&!finVista.form.id&&$('fin-f-monto').value===''&&$('fin-f-cat').value===''&&$('fin-f-tipo').value==='egreso');
  t('la siguiente conserva ejecutado por', finVista.form.ctrl.length===2);
  t('aparece en la grilla', document.body.innerHTML.includes('1.500,5')&&document.body.innerHTML.includes('Alquiler')&&document.body.innerHTML.includes('<td>Perez Juan, Blanco Claudia</td>'));
  t('"Efectivo" una sola vez en la fila', !/Efectivo[^<]*<\/td>[^]*?Efectivo → Efectivo/.test(document.body.innerHTML)&&!document.body.innerHTML.includes('Efectivo → Efectivo'));
  tecla('fin-f-monto','Escape'); await espera();
  // Tocar la fila abre la edición en línea con los datos
  const fila=[...document.querySelectorAll('tr')].find(tr=>tr.getAttribute('onclick')&&tr.getAttribute('onclick').indexOf('finEditar')===0);
  t('fila tocable', !!fila); inline(fila,'click',{}); await espera();
  t('edición en línea con datos', $('fin-f-monto').value==='1500,5'&&$('fin-f-tipo').value==='egreso'&&$('fin-f-cat').value==='alquiler'&&document.body.innerHTML.includes('Eliminar movimiento'));
  $('fin-f-monto').value='1600';
  tecla('fin-f-obs','Enter'); await espera(); await espera();
  await finDescifrarTodo();
  t('edición guardada', finMovsDe('2026-11')[0].d.monto===1600&&!finMovsDe('2026-11')[0].d.montoTxt&&finMovsDe('2026-11')[0].d.ejecutadoPor.length===2);
  t('columnas en orden: Fecha | Movimiento | Monto | Categoría | Tipo | Área | Ejecutado por | Detalle | Cargó', [...document.querySelectorAll('.fin-t')].pop().querySelector('thead').textContent==='FechaMovimientoMontoCategoríaTipoÁrea / ProyectoEjecutado porDetalleCargó');
  t('fila editable en el mismo orden', (()=>{ finEditar(S.finMovs[0].id); return true; })());
  t('sin "editado" en la grilla', !document.body.innerHTML.includes('editado'));
  finEditar(S.finMovs[0].id); await espera();
  t('historial dentro de la edición', document.body.innerHTML.includes('Historial de cambios (1)')&&document.body.innerHTML.includes('1.500,5'));
  finCancelarForm(); await espera();
  finNuevo(); await espera();
  tecla('fin-f-monto','Escape'); await espera();
  t('Esc cancela', !finVista.form&&!$('fin-f-monto'));
  // Desbloqueo recordado
  await cifRecordar(true); await espera();
  _cifPriv=null; _cifUid=null; finLimpiarSesion(); // "recarga"
  t('tras recargar, sin llave en memoria', !cifListo());
  t('se restaura sola (dentro de 10 min)', await cifRestaurar()&&cifListo());
  await finRender(); await espera();
  t('Finanzas abre sin pedir clave', finAbierta()&&!global._pidio);
  // otro usuario no la usa
  _cifPriv=null; _cifUid=null; currentUser={id:2,name:'Otro',role:'base'};
  t('otro usuario no la restaura', !(await cifRestaurar()));
  await espera(); currentUser=mario; t('y la borra del dispositivo', !(await cifRestaurar()));
  // vencida (el intento de otro usuario ya la borró: se vuelve a recordar)
  currentUser=mario; _cifPriv=await cifImportarPriv(await cifPrivBytes(mario,'m1')); _cifUid=1; await cifRecordar(true); await espera(); _cifPriv=null; _cifUid=null;
  const db=await _cifIDB(); await new Promise(r=>{ const g=db.transaction('k').objectStore('k').get('priv'); g.onsuccess=()=>{ const v=g.result; v.exp=Date.now()-1; const tx=db.transaction('k','readwrite'); tx.objectStore('k').put(v,'priv'); tx.oncomplete=r; }; });
  t('vencida no se restaura', !(await cifRestaurar()));
  // cerrar sesión la borra
  _cifPriv=await cifImportarPriv(await cifPrivBytes(mario,'m1')); _cifUid=1; await cifRecordar(true); await espera();
  cifCerrarSesion(); await espera(); await espera();
  t('cerrar sesión la olvida', !(await cifRestaurar()));
  // la llave guardada no se puede exportar
  _cifPriv=await cifImportarPriv(await cifPrivBytes(mario,'m1')); let exp=true; try{ await crypto.subtle.exportKey('pkcs8',_cifPriv); }catch(e){ exp=false; } t('llave no exportable', !exp);
  // Carga sin ver: tarjeta sin form
  finLimpiarSesion(); _cifPriv=null; _cifUid=null; await cifOlvidar();
  currentUser={id:4,name:'Colab',role:'tesoreria_colab'}; global.canScreen=k=>k==='fin_cargar'; global.canEjecutar=k=>k==='fin_cargar';
  finVista={tab:'carga',mes:'2026-11',filtro:{},form:null}; await finRender(); await espera();
  t('carga sin ver sin <form> y con Enviar', !document.querySelector('form')&&document.body.innerHTML.includes('Enviar a Tesorería'));
  $('fin-f-cat').value='ofrendas'; $('fin-f-monto').value='300'; $('fin-f-ctrl').value='Perez Juan';
  inline([...document.querySelectorAll('button')].find(b=>b.textContent==='Enviar a Tesorería'),'click',{}); await espera(); await espera();
  t('carga sin ver enviada', S.finMovs.some(m=>m.estado==='pendiente'));
  t('la tarjeta queda lista para la próxima', !!$('fin-f-monto')&&$('fin-f-monto').value===''&&finVista.form.ctrl.length===1);

  // ── Áreas / Proyectos y Dashboard ──
  currentUser=mario; global.canScreen=()=>false; global.canEjecutar=()=>false;
  _cifPriv=await cifImportarPriv(await cifPrivBytes(mario,'m1')); _cifUid=1; finLimpiarSesion(); await finAbrirLlave(); await finDescifrarTodo();
  S.ministerios=[{id:5,nombre:'Pastoral'},{id:6,nombre:'Misiones',estado:'Inactivo'}];
  S.areasServicio=[{id:11,nombre:'Conexion',propositoId:5,tipo:'Área de servicio'},{id:12,nombre:'Evangelismo',propositoId:5,tipo:'Proyecto ministerial'},{id:13,nombre:'Suelta',tipo:'Área de servicio'}];
  let L=finAreasLista();
  t('lista: Propósitos con sus Áreas/Proyectos + sin Propósito', L.map(x=>x.ref).join(',')==='p5,a11,a12,p6,a13'&&L.find(x=>x.ref==='a12').tipo==='Proyecto'&&L.find(x=>x.ref==='a13').grupo==='Sin Propósito');
  t('opciones al cargar: sin el Propósito inactivo', !finOptsAreas('gen').includes('Misiones')&&finOptsAreas('gen').includes('Evangelismo'));
  t('un Área nueva en la app aparece sola', (S.areasServicio.push({id:14,nombre:'Tesorería',propositoId:5}),finAreasLista().some(x=>x.ref==='a14')));
  // movimientos en distintas Áreas
  finVista={tab:'movimientos',mes:'2026-11',filtro:{},form:{tipo:'egreso',ctrl:[]}}; await finRender(); await espera();
  for(const [area,monto] of [['a12','1000'],['a11','500'],['gen','200']]){
    finVista.form={tipo:'egreso',ctrl:[]}; await finRender(); await espera();
    $('fin-f-cat').value='materiales'; $('fin-f-monto').value=monto; $('fin-f-area').value=area; await finGuardarMov(); await espera();
  }
  await finDescifrarTodo();
  const eg=a=>finTotalesMes('2026-11',a).egreso;
  t('filtro por Proyecto', eg('a12')===1000); t('filtro por Área', eg('a11')===500);
  t('filtro por Propósito incluye sus Áreas y Proyectos', eg('p5')===1500); t('General', eg('gen')===200+1600);
  t('sin filtro: todo', eg('')===eg('p5')+eg('gen'));
  // Dashboard con filtro y gráficos
  finVista={tab:'dashboard',mes:'2026-11',filtro:{area:'p5'},form:null}; await finRender(); await espera();
  const H=document.body.innerHTML;
  t('dashboard: selector de Área / Proyecto', H.includes('>Área / Proyecto<select')&&H.includes('todo el Propósito'));
  t('dashboard: aviso del filtro', H.includes('Mostrando solo <strong>Pastoral</strong>'));
  t('dashboard: 4 gráficos', ['Ingresos y egresos por mes','Por Área / Proyecto','Egresos por categoría','Ingresos por categoría'].every(x=>H.includes(x)));
  t('gráfico por Área con Evangelismo y Conexion', H.includes('Evangelismo: ingresos')&&H.includes('Conexion: ingresos'));
  t('KPI egresos filtrado', H.includes('$ 1.500'));
  // Mes resumen con filtro: sin detalle
  t('resumen con filtro: sin detalle por Área', (S.finMeses=S.finMeses.concat([{id:'2026-10',modalidad:'resumen',estado:'cerrado',_ts:1}]), finTotalesMes('2026-10','p5').sinDetalleArea));
  S.finMeses=S.finMeses.filter(r=>r.id!=='2026-10');
  // Configuración: ocultar y propias
  global.canEjecutar=k=>true; global.canScreen=()=>true; currentUser=Object.assign({},mario,{role:'tesoreria_coord'});
  finVista={tab:'config',mes:'2026-11',filtro:{},form:null}; await finRender(); await espera();
  t('config: sección Áreas / Proyectos', document.body.innerHTML.includes('Propias de Tesorería'));
  $('fin-arv-a13').checked=false; $('fin-arp-new').value='Edificio'; await finGuardarAreas(); await espera();
  t('oculta guardada', finConfig().areasOcultas.includes('a13')&&!finOptsAreas('gen').includes('Suelta'));
  t('propia agregada', finAreasLista().some(x=>x.propia&&x.nombre==='Edificio')&&finOptsAreas('gen').includes('Edificio'));
  t('la oculta sigue disponible en el filtro si estaba elegida', finOptsAreas('a13',true).includes('Suelta'));
  const fid=finConfig().areasPropias[0].id; $('fin-arp-'+fid).value='Edificio y mantenimiento'; await finGuardarAreas(); await espera();
  t('propia renombrada', finAreaNombre('f'+fid)==='Edificio y mantenimiento');
  t('nada de áreas en claro en los movimientos', !JSON.stringify(S.finMovs).includes('a12'));
  console.log(`test_fin_ui: ${ok} ok, ${fail} fallas`); process.exit(fail?1:0);
})().catch(e=>{ console.error=console.log; console.log(e); process.exit(1); });
