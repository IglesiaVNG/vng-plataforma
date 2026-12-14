// Finanzas (zzx): cifrado REAL (WebCrypto de Node), nube simulada con la fusión real del módulo Firebase.
const {extraer}=require('./extract.js');
const fs=require('fs');
const {main,fb}=require('./extract.js');
let ok=0,fail=0; const t=(n,c)=>{ if(c) ok++; else { fail++; console.log('❌',n); } };
const LS={}; global.localStorage={getItem:k=>k in LS?LS[k]:null,setItem:(k,v)=>{LS[k]=String(v);},removeItem:k=>delete LS[k]};
global.window=global; global.alert=(m)=>{ global._ultAlert=m; }; global.showToast=()=>{}; global.confirm=()=>true;
const FORM={}; global.document={getElementById:id=>FORM[id]||null,head:{appendChild(){}},createElement:()=>({})};
const cifFns=['_pwB64','_pwUnB64','_cifBytes','_cifClaveDesde','cifSellar','cifKvDe','cifAbrirSello','_cifSellarBytes','_cifAbrirBytes','cifEnvolverPriv','cifNuevoPar','cifPrivBytes','cifImportarPriv','cifImportarPub','cifHuella','cifSobrePara','cifPermisoDe','cifListo','cifDisponible'];
// bloque Finanzas completo, tal cual está en el archivo
const ini=main.indexOf('// FINANZAS (Tesorería) — zzx'), finBlk=main.slice(main.lastIndexOf('\n',ini-80), main.lastIndexOf('\n',main.indexOf('// DATOS DE INTEGRANTES desde la carga')-80));
const code=[extraer(fb,'mergeByTs'),extraer(fb,'mergeTombstones'),extraer(fb,'addTombstone'),
 'var CIF_ITER=1000; var _cifPriv=null,_cifUid=null;', ...cifFns.map(f=>extraer(main,f)),
 extraer(main,'tesoreriaAreas'),extraer(main,'tesoreriaRolDe'),extraer(main,'normName'),
 finBlk].join('\n');
require('vm').runInThisContext(code);
global.pwDisponible=()=>true;
global.MESES=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
global.SK={finMovs:'gdv_fin_movs',finMeses:'gdv_fin_meses',finLlave:'gdv_fin_llave',finConfig:'gdv_fin_config'};
global.saveK=(k,v)=>{ LS[k]=JSON.stringify(v); };
let HOY='2026-11-10'; global.today=()=>HOY;
global.fmtAA=d=>d; global.svcEsc=s=>String(s==null?'':s); global.listName=m=>m.apellido+' '+m.nombre; global.fullName=m=>m.nombre+' '+m.apellido;
global.svcAreaActiva=a=>a&&a.estado!=='Inactivo'; global.getLinkedMember=()=>null; global.pwUsuarioActual=()=>S.users.find(u=>u.id===currentUser.id);
global.cifPedirClave=()=>{ global._pidioClave=true; };
// Permisos: matriz por Función de cuenta
global.PERMISOS={pastor:{fin_ver:'ejecuta',fin_editar:'ejecuta'},tesoreria_coord:{fin_ver:'ejecuta',fin_cargar:'ejecuta',fin_revisar:'ejecuta',fin_editar:'ejecuta',fin_config:'ejecuta',fin_llave:'ejecuta',fin_exportar:'ninguno'},tesoreria_colab:{fin_cargar:'ejecuta'},base:{}};
global.currentUser=null;
global.isSuperAdmin=()=>currentUser&&currentUser.role==='super_admin';
const perm=k=>{ const p=PERMISOS[currentUser.role]||{}; return p[k]||'ninguno'; };
global.canScreen=k=>perm(k)!=='ninguno'; global.canEjecutar=k=>perm(k)==='ejecuta';
// Nube simulada (documento 'finanzas'): misma fusión que fbUpload
let CLOUD={}, falla=false;
const MK=['gdv_fin_movs','gdv_fin_meses','gdv_fin_llave','gdv_fin_config'];
global.fbUpload=async()=>{
  if(falla) throw new Error('sin red');
  if(CLOUD._tomb_gdv_fin_movs!==undefined) LS._tomb_gdv_fin_movs=mergeTombstones(LS._tomb_gdv_fin_movs,CLOUD._tomb_gdv_fin_movs);
  MK.forEach(k=>{ if(CLOUD[k]!==undefined) LS[k]=mergeByTs(LS[k],CLOUD[k],k==='gdv_fin_movs'?'_tomb_gdv_fin_movs':undefined); });
  ['_tomb_gdv_fin_movs',...MK].forEach(k=>{ if(LS[k]) CLOUD[k]=LS[k]; });
};
global.S={finMovs:[],finMeses:[],finLlave:[],finConfig:[],members:[],ministerios:[],areasServicio:[],celebraciones:[],users:[]};
global.fbLeerUsuarios=async()=>JSON.parse(JSON.stringify(S.users));
async function login(u,pass){ currentUser=u; finLimpiarSesion(); _cifPriv=null; if(pass){ _cifPriv=await cifImportarPriv(await cifPrivBytes(u,pass)); _cifUid=u.id; } }
const nube=()=>JSON.stringify(CLOUD)+JSON.stringify(LS);
function form(o){ for(const k in FORM) delete FORM[k]; for(const k in o) FORM[k]={value:o[k],checked:o[k]===true}; }
(async()=>{
  // Usuarios con llaves personales reales
  const mk=async(id,name,role,pass)=>Object.assign({id,name,role},pass?await cifNuevoPar(pass):{});
  const mario=await mk(1,'Mario','super_admin','m1'), erli=await mk(2,'Erlinda','tesoreria_coord','e1'), pastor=await mk(3,'Pastor','pastor','p1'),
        colab=await mk(4,'Colab','tesoreria_colab',null), otro=await mk(5,'Otro','base','o1'), pastor2=await mk(6,'Pastora sin llaves','pastor',null);
  S.users=[mario,erli,pastor,colab,otro,pastor2];

  // 1. Sin llave: nadie puede cargar; Super Admin la crea
  await login(mario,'m1');
  t('finNum 1.234,50', finNum('1.234,50')===1234.5); t('finNum 1.234.567', finNum('1.234.567')===1234567); t('finNum $ 500', finNum('$ 500')===500); t('finNum basura → NaN', isNaN(finNum('abc')));
  t('html sin llave ofrece crear', finHtml().includes('Crear la llave'));
  await finCrearLlave();
  const L=finLlave();
  t('llave creada kv1', L&&L.kv===1);
  t('sobres: Mario, Erlinda, Pastor', !!L.sobres[1]&&!!L.sobres[2]&&!!L.sobres[3]);
  t('sin sobre: colab (solo cargar), otro (sin permiso), pastora sin llaves', !L.sobres[4]&&!L.sobres[5]&&!L.sobres[6]);
  t('sesión abierta tras crear', finAbierta());
  t('config con mes de inicio', finConfig().mesInicio==='2026-11');

  // 2. Inicio con saldos (cifrado)
  form({'fin-ini-mes':'2026-10','fin-ini-efectivo':'1.000','fin-ini-banco':'50000','fin-ini-mp':'0'});
  await finGuardarInicio();
  t('mes de inicio 2026-10', finConfig().mesInicio==='2026-10');
  await finDescifrarTodo();
  t('apertura descifrada', finApertura().efectivo===1000&&finApertura().banco===50000);
  t('apertura no está en claro en la nube', !nube().includes('50000'));

  // 3. Movimiento detallado (titular): cifrado
  finVista.form={tipo:'ingreso'};
  form({'fin-f-fecha':'2026-10-05','fin-f-monto':'12.345,67','fin-f-medio':'efectivo','fin-f-cuenta':'efectivo','fin-f-cat':'diezmos','fin-f-area':'gen','fin-f-comp':'','fin-f-obs':'SECRETO-OBS','fin-f-celeb':'','fin-f-contado':'Juan Perez'});
  await finGuardarMov();
  t('mov guardado ok', S.finMovs.length===1&&S.finMovs[0].estado==='ok');
  t('ni monto ni obs ni contado en claro', !nube().includes('12345')&&!nube().includes('SECRETO-OBS')&&!nube().includes('Juan Perez'));
  t('la categoría usada no está en el movimiento en claro', !JSON.stringify(S.finMovs).includes('diezmos'));
  finVista.form={tipo:'egreso'};
  form({'fin-f-fecha':'2026-10-20','fin-f-monto':'2000','fin-f-medio':'transf','fin-f-cuenta':'banco','fin-f-cat':'alquiler','fin-f-area':'gen','fin-f-comp':'F-1','fin-f-obs':'','fin-f-celeb':'','fin-f-contado':''});
  await finGuardarMov();
  await finDescifrarTodo();
  const tot=finTotalesMes('2026-10');
  t('totales oct', tot.ingreso===12345.67&&tot.egreso===2000);
  const calc=finSaldoCalc('2026-10');
  t('calculado efectivo', calc.efectivo===13345.67); t('calculado banco', calc.banco===48000);
  // validaciones
  finVista.form={tipo:'egreso'};
  form({'fin-f-fecha':'2026-09-01','fin-f-monto':'10','fin-f-medio':'efectivo','fin-f-cuenta':'efectivo','fin-f-cat':'alquiler','fin-f-area':'gen','fin-f-comp':'','fin-f-obs':'','fin-f-celeb':'','fin-f-contado':''});
  await finGuardarMov(); t('no carga antes del inicio', S.finMovs.length===2&&/anterior al mes de inicio/.test(_ultAlert));
  form({'fin-f-fecha':'2026-10-01','fin-f-monto':'10','fin-f-medio':'transf','fin-f-cuenta':'efectivo','fin-f-cat':'alquiler','fin-f-area':'gen','fin-f-comp':'','fin-f-obs':'','fin-f-celeb':'','fin-f-contado':''});
  await finGuardarMov(); t('cuenta debe corresponder al medio', S.finMovs.length===2);

  // 4. Carga sin ver (colab): sin llave personal ni sobre
  await login(colab,null);
  t('colab no necesita llave', !finNecesitoLlave()); t('colab ve pestaña Cargar', finTabs().some(x=>x[0]==='carga'));
  finVista.form={tipo:'ingreso'};
  form({'fin-f-fecha':'2026-10-12','fin-f-monto':'777','fin-f-medio':'efectivo','fin-f-cuenta':'efectivo','fin-f-cat':'ofrendas','fin-f-area':'gen','fin-f-comp':'','fin-f-obs':'OFRENDA-DOM','fin-f-celeb':'','fin-f-contado':'X'});
  await finGuardarMov();
  const pend=S.finMovs.find(m=>m.estado==='pendiente');
  t('queda pendiente con encPub', !!pend&&!!pend.encPub&&!pend.enc);
  t('pendiente no está en claro', !nube().includes('OFRENDA-DOM')&&!nube().includes('"777"')&&!nube().includes(':777'));
  t('colab no puede descifrar nada', !finAbierta()&&finK()===null);
  t('html del colab sin montos', !finHtml().includes('12.345')&&!finHtml().includes('777'));

  // 5. No se puede cerrar con pendientes; incorporar
  await login(erli,'e1'); await finRender?.call?0:0;
  await finAbrirLlave(); await finDescifrarTodo();
  t('Erlinda abre la llave', finAbierta());
  t('Erlinda ve el pendiente descifrado', finDecV('p',pend).monto===777);
  t('html de pendientes', finHtmlPendientes().includes('Incorporar'));
  finCuentas().forEach(c=>FORM['fin-real-'+c.id]={value:'0'});
  await finCerrarMes('2026-10'); t('no cierra con pendientes', !finMesCerrado('2026-10')&&/pendiente/.test(_ultAlert));
  await finIncorporar(pend.id); await finDescifrarTodo();
  const inc=S.finMovs.find(m=>m.id===pend.id);
  t('incorporado ok y sin encPub', inc.estado==='ok'&&!inc.encPub&&!!inc.enc&&inc.revisadoPor==='Erlinda');
  t('totales con lo incorporado', finTotalesMes('2026-10').ingreso===13122.67);

  // 6. Rechazar con motivo
  await login(colab,null); finVista.form={tipo:'egreso'};
  form({'fin-f-fecha':'2026-10-13','fin-f-monto':'55','fin-f-medio':'mp','fin-f-cuenta':'mp','fin-f-cat':'materiales','fin-f-area':'gen','fin-f-comp':'','fin-f-obs':'','fin-f-celeb':'','fin-f-contado':''});
  await finGuardarMov();
  const p2=S.finMovs.find(m=>m.estado==='pendiente');
  await login(erli,'e1'); await finAbrirLlave(); await finDescifrarTodo();
  FORM['fin-rech-'+p2.id]={value:'no corresponde'};
  await finRechazar(p2.id); await finDescifrarTodo();
  const re=S.finMovs.find(m=>m.id===p2.id);
  t('rechazado con motivo cifrado', re.estado==='rechazado'&&!nube().includes('no corresponde')&&finDecV('m',re)._motivoRechazo==='no corresponde');
  t('rechazado no suma', finTotalesMes('2026-10').egreso===2000);

  // 7. Cierre con diferencia: exige observación; siguiente mes arranca del real
  const c2=finSaldoCalc('2026-10');
  form({'fin-real-efectivo':String(c2.efectivo).replace('.',','),'fin-real-banco':'48000','fin-real-mp':'-100','fin-cierre-obs':''});
  await finCerrarMes('2026-10'); t('con diferencia y sin obs no cierra', !finMesCerrado('2026-10'));
  FORM['fin-cierre-obs']={value:'Comisión MP'};
  await finCerrarMes('2026-10'); await finDescifrarTodo();
  t('octubre cerrado', finMesCerrado('2026-10'));
  t('saldo inicial de noviembre = real', finSaldoIni('2026-11').mp===-100&&finSaldoIni('2026-11').banco===48000);
  t('cierre no está en claro', !nube().includes('Comisión MP'));
  finVista.form={tipo:'ingreso'};
  form({'fin-f-fecha':'2026-10-30','fin-f-monto':'1','fin-f-medio':'efectivo','fin-f-cuenta':'efectivo','fin-f-cat':'ofrendas','fin-f-area':'gen','fin-f-comp':'','fin-f-obs':'','fin-f-celeb':'','fin-f-contado':''});
  const n0=S.finMovs.length; await finGuardarMov(); t('mes cerrado no acepta movimientos', S.finMovs.length===n0&&/cerrado/.test(_ultAlert));
  await finReabrirMes('2026-10'); t('reabrir', !finMesCerrado('2026-10')&&finMesRec('2026-10').log.length===2);
  t('reabierto: saldo vuelve a calculado', finSaldoIni('2026-11').mp===0);
  await finCerrarMes('2026-10'); await finDescifrarTodo();

  // 8. Editar deja historial; eliminar con tombstone
  const m1=S.finMovs.find(m=>m.estado==='ok'&&m.mes==='2026-10');
  await finReabrirMes('2026-10');
  finVista.form={tipo:'ingreso',id:m1.id};
  form({'fin-f-fecha':'2026-10-05','fin-f-monto':'12000','fin-f-medio':'efectivo','fin-f-cuenta':'efectivo','fin-f-cat':'diezmos','fin-f-area':'gen','fin-f-comp':'','fin-f-obs':'corregido','fin-f-celeb':'','fin-f-contado':''});
  await finGuardarMov(); await finDescifrarTodo();
  const e1=finDecV('m',S.finMovs.find(m=>m.id===m1.id));
  t('edición con historial', e1.monto===12000&&e1.hist.length===1&&e1.hist[0].antes.monto===12345.67&&e1.hist[0].por==='Erlinda'&&e1.responsable==='Mario');
  const nAntes=S.finMovs.length; await finEliminarMov(m1.id);
  t('eliminado con tombstone', S.finMovs.length===nAntes-1&&JSON.parse(LS._tomb_gdv_fin_movs).some(x=>x.id===m1.id));
  // un dispositivo viejo con el movimiento no lo revive
  LS.gdv_fin_movs=JSON.stringify(JSON.parse(LS.gdv_fin_movs).concat([Object.assign({},m1,{_ts:1})])); await fbUpload();
  t('no revive', !JSON.parse(CLOUD.gdv_fin_movs).some(x=>x.id===m1.id));
  finRecargarLS();

  // 9. Falla de nube: se revierte exacto
  falla=true; const antM=S.finMovs; finVista.form={tipo:'egreso'};
  form({'fin-f-fecha':'2026-11-02','fin-f-monto':'99','fin-f-medio':'efectivo','fin-f-cuenta':'efectivo','fin-f-cat':'alquiler','fin-f-area':'gen','fin-f-comp':'','fin-f-obs':'','fin-f-celeb':'','fin-f-contado':''});
  await finGuardarMov(); t('falla: no queda el movimiento', S.finMovs===antM&&/No se pudo guardar/.test(_ultAlert));
  const otroId=S.finMovs.find(m=>m.estado==='ok').id;
  await finEliminarMov(otroId); t('falla al eliminar: vuelve y sin tombstone', S.finMovs.some(m=>m.id===otroId)&&!JSON.parse(LS._tomb_gdv_fin_movs).some(x=>x.id===otroId));
  falla=false;

  // 10. Mes resumen (historia): cambiar inicio a julio, cargar agosto y septiembre como resumen
  form({'fin-ini-mes':'2026-08','fin-ini-efectivo':'100','fin-ini-banco':'200','fin-ini-mp':'0'}); await finGuardarInicio();
  FORM['fin-res-mes']={value:'2026-08'}; FORM['fin-res-ingreso-diezmos']={value:'5000'}; FORM['fin-res-egreso-alquiler']={value:'3000'};
  FORM['fin-res-saldo-efectivo']={value:'300'}; FORM['fin-res-saldo-banco']={value:'2000'}; FORM['fin-res-saldo-mp']={value:'0'}; FORM['fin-res-obs']={value:''};
  await finGuardarResumen(); await finDescifrarTodo();
  t('agosto resumen cerrado', finMesModalidad('2026-08')==='resumen'&&finMesCerrado('2026-08'));
  t('totales resumen por categoría', finTotalesMes('2026-08').ingreso===5000&&finTotalesMes('2026-08').porCat.egreso.alquiler===3000);
  t('septiembre (sin datos) arranca con el final de agosto', finSaldoIni('2026-09').banco===2000);
  FORM['fin-res-mes']={value:'2026-10'}; await finGuardarResumen(); t('mes con movimientos no puede ser resumen', finMesModalidad('2026-10')==='detallado');
  t('meses listados desde el inicio', finMeses().slice(-1)[0]==='2026-08'&&finMeses()[0]==='2026-11');

  // 11. Pastor abre y ve; Base no ve nada; Pastora sin llaves no puede
  await login(pastor,'p1'); await finAbrirLlave(); await finDescifrarTodo();
  t('Pastor ve los totales', finTotalesMes('2026-08').ingreso===5000);
  await login(otro,'o1'); t('Base sin acceso', !canAccessFin()&&!finTengoSobre()&&!(await finAbrirLlave()));
  await login(pastor2,null); t('Pastora sin llaves: necesita llave, no tiene sobre', finNecesitoLlave()&&!finTengoSobre()&&finHtml().includes('todavía no tenés la llave'));

  // 12. Entregar la llave (Erlinda) a la Pastora cuando tiene llaves personales
  Object.assign(pastor2, await cifNuevoPar('p2'));
  await login(erli,'e1'); await finAbrirLlave();
  await finEntregarLlave(6); t('sobre entregado', !!finLlave().sobres[6]);
  await login(pastor2,'p2'); await finAbrirLlave(); await finDescifrarTodo();
  t('Pastora ya ve', finTotalesMes('2026-08').ingreso===5000);
  const K1raw=await finRawB64(finK());

  // 13. Quitar acceso = rotar: la Pastora deja de ser pastor
  pastor2.role='base';
  await login(colab,null); finVista.form={tipo:'ingreso'};
  form({'fin-f-fecha':'2026-11-08','fin-f-monto':'321','fin-f-medio':'efectivo','fin-f-cuenta':'efectivo','fin-f-cat':'ofrendas','fin-f-area':'gen','fin-f-comp':'','fin-f-obs':'','fin-f-celeb':'','fin-f-contado':''});
  await finGuardarMov(); // pendiente cifrado con la pública vieja
  await login(erli,'e1'); await finAbrirLlave(); await finDescifrarTodo();
  t('html de config muestra "sin permiso"', finHtmlLlaveCfg().includes('Todavía tiene la llave sin permiso'));
  await finRotarLlave(); await finDescifrarTodo();
  const L2=finLlave();
  t('kv 2', L2.kv===2); t('la Pastora ya no tiene sobre', !L2.sobres[6]); t('Erlinda, Mario y Pastor conservan', !!L2.sobres[1]&&!!L2.sobres[2]&&!!L2.sobres[3]);
  t('todo re-cifrado con kv2', S.finMovs.filter(m=>m.estado!=='pendiente').every(m=>m.kv===2&&cifKvDe(m.enc)===2)&&S.finMeses.every(r=>cifKvDe(r.enc)===2));
  t('Erlinda sigue leyendo', finTotalesMes('2026-08').ingreso===5000&&finDecV('p',S.finMovs.find(m=>m.estado==='pendiente')).monto===321);
  // con la llave vieja no se abre lo nuevo
  const Kold=await finImportAES(_pwUnB64(K1raw)); let abre=true; try{ await cifAbrirSello(Kold,S.finMeses[0].enc); }catch(e){ abre=false; }
  t('la llave vieja no abre lo re-cifrado', !abre);
  // un celular atrasado que selló con kv1 sigue siendo legible para los titulares (llaves viejas guardadas dentro de la nueva)
  const viejo=await cifSellar(Kold,{x:1},1);
  await login(mario,'m1'); await finAbrirLlave(); t('Mario abre sello viejo kv1', (await finAbrir(viejo)).x===1);
  t('pendiente re-envuelto con la pública nueva', (await finAbrirDeTesoreria(S.finMovs.find(m=>m.estado==='pendiente').encPub)).monto===321);
  // la pública cambió: el colab usa la nueva
  t('pública nueva', L2.pub!==L.pub);
  // falla al rotar → no cambia nada
  falla=true; await login(erli,'e1'); await finAbrirLlave(); const antL=S.finLlave;
  await finRotarLlave(); t('falla al rotar: llave igual', S.finLlave===antL&&finLlave().kv===2&&finAbierta());
  falla=false;

  // 14. Funciones automáticas Tesorería
  S.areasServicio=[{id:1,nombre:'Tesorería',estado:'Activo',equipo:[{personaId:10,rol:'Coordinador/a'},{personaId:11,rol:'Colaborador/a'},{personaId:12,rol:'Integrante'}]},{id:2,nombre:'Conexión',estado:'Activo',equipo:[{personaId:13,rol:'Coordinador/a'}]}];
  t('coord tesorería', tesoreriaRolDe(10)==='coord'); t('colab tesorería', tesoreriaRolDe(11)==='colab'); t('integrante no', tesoreriaRolDe(12)===null); t('otra área no', tesoreriaRolDe(13)===null);
  S.areasServicio[0].estado='Inactivo'; t('área inactiva no da', tesoreriaRolDe(10)===null);

  // 15. Sesión: al cerrar, nada descifrado en memoria
  finLimpiarSesion(); t('sin llave en memoria', !finAbierta()&&Object.keys(finDec).length===0);

  // 16. Pantallas renderizan sin error para el titular
  await login(erli,'e1'); await finAbrirLlave(); await finDescifrarTodo();
  let okH=true; try{ ['dashboard','movimientos','cierre','config'].forEach(tb=>{ finVista.tab=tb; finVista.mes='2026-10'; finHtml(); }); finVista.form={tipo:'egreso'}; finHtmlForm(); finVista.resumen=true; finHtmlCierre(); }catch(e){ okH=false; console.log(e); }
  t('pantallas sin error', okH);
  console.log(`test_fin: ${ok} ok, ${fail} fallas`); process.exit(fail?1:0);
})().catch(e=>{ console.error(e); process.exit(1); });
