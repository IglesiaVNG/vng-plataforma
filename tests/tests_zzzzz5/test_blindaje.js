// Tests del BLINDAJE de sincronización (zzzzz4): Grupos, Usuarios, Módulos, Config general, QR, Orientación Familiar
// Correr con: node test_blindaje.js   (VNG_INDEX=ruta/al/index.html opcional)
const {extraer,html}=require('./extract_fn');
let ok=0, fail=0;
function t(n,c,x){ if(c) ok++; else { fail++; console.log('❌ '+n+(x!==undefined?' → '+JSON.stringify(x):'')); } }

// ── Dispositivos simulados: cada uno con su localStorage ──
function nuevoLS(){ const m={}; return {getItem:k=>(k in m?m[k]:null), setItem:(k,v)=>{m[k]=String(v);}, removeItem:k=>{delete m[k];}, _m:m}; }
global.window=global;
global.console.warn=()=>{};
// Variables META_* reales del index
const mk=html.match(/var META_KEYS=\[[\s\S]*?\];/)[0], mo=html.match(/var META_OPTS=\{[^\n]*\};/)[0];
(0,eval)(mk+'\n'+mo+'\n'+html.slice(html.indexOf('var META_APLANAR='),html.indexOf('function metaPrep(k,str){')));
(0,eval)(extraer(['metaPrep','metaKey','metaParse','metaPartes','metaJSON','metaSellarStr','metaSellar','metaFusionar','saveK','ss','mergeUsersCif','horarioLlenarSelect']));
(0,eval)(html.match(/const HORARIOS_REUNION = [^\n]*/)[0].replace('const ','var '));

const nube={};                          // documento en la nube: clave → string
function usar(d){ global.localStorage=d; }
// Subida como fbUpload (transacción): fusiona SOLO lo que va a la nube; el dispositivo no se toca
function subir(d,keys){
  usar(d);
  keys.forEach(k=>{
    const lv=d.getItem(k), lm=d.getItem('_meta_'+k);
    if(nube[k]===undefined){ if(lv) nube[k]=lv; nube['_meta_'+k]=lm||'{"c":{},"b":{}}'; return; }
    const r=metaFusionar(k,lv,lm,nube[k],nube['_meta_'+k]);
    nube[k]= k==='gdv_u5'?mergeUsersCif(r.val,nube[k]):r.val;
    nube['_meta_'+k]=r.meta;
  });
}
// Subida de un dispositivo con versión VIEJA (zzzzz3): pisa el valor entero y no toca la ficha
function subirViejo(d,keys){ keys.forEach(k=>{ const v=d.getItem(k); if(v) nube[k]=v; }); }
// Bajada como fbDownload
function bajar(d,keys){
  usar(d);
  keys.forEach(k=>{
    if(!nube[k]) return;
    const lv=d.getItem(k);
    const r=metaFusionar(k,lv,d.getItem('_meta_'+k),nube[k],nube['_meta_'+k]);
    let v=r.val; if(k==='gdv_u5'){ v=mergeUsersCif(v,nube[k]); if(lv) v=mergeUsersCif(v,lv); }
    d.setItem(k,v); d.setItem('_meta_'+k,r.meta);
  });
}
const G='gdv_g5';
const leer=(d,k)=>JSON.parse(d.getItem(k)||'null');
const nombres=arr=>(arr||[]).map(g=>g.name).sort().join(',');
let reloj=1000; const _now=Date.now; Date.now=()=>(reloj+=10);

// ════ 1. Lo que pasó: grupo nuevo perdido por un dispositivo con copia vieja ════
for(const k in nube) delete nube[k];
const A=nuevoLS(), B=nuevoLS();
const base=[{id:1,name:'Grupo 1'},{id:2,name:'Grupo 2'}];
usar(A); A.setItem(G,JSON.stringify(base)); usar(B); B.setItem(G,JSON.stringify(base));
nube[G]=JSON.stringify(base);
// A crea el Grupo 6 (domingo) y sube
usar(A); let gA=leer(A,G); gA.push({id:6,name:'Grupo 6 Hombres'}); saveK(G,gA); subir(A,[G]);
t('1 nube tiene el Grupo 6',nombres(leer({getItem:k=>nube[k]},G)).includes('Grupo 6'));
// B (copia vieja, sin el Grupo 6) edita el Grupo 2 y sube
usar(B); let gB=leer(B,G); gB[1].name='Grupo 2 Mixto'; saveK(G,gB); subir(B,[G]);
let gN=JSON.parse(nube[G]);
t('1 el Grupo 6 SIGUE en la nube',gN.some(g=>g.id===6),gN);
t('1 la edición de B también llegó',gN.find(g=>g.id===2).name==='Grupo 2 Mixto');
t('1 B no tocó su dispositivo al subir',!leer(B,G).some(g=>g.id===6));
bajar(B,[G]);
t('1 B recibe el Grupo 6 al bajar',leer(B,G).some(g=>g.id===6));

// ════ 2. Borrado de grupo: un dispositivo viejo no lo resucita ════
usar(A); bajar(A,[G]); gA=leer(A,G).filter(g=>g.id!==1); saveK(G,gA); subir(A,[G]);
t('2 Grupo 1 borrado en la nube',!JSON.parse(nube[G]).some(g=>g.id===1));
const C=nuevoLS(); usar(C); C.setItem(G,JSON.stringify(base)); // C nunca bajó nada
let gC=leer(C,G); gC[1].type='Mujeres'; saveK(G,gC); subir(C,[G]);
t('2 C (con Grupo 1 viejo) no lo resucita',!JSON.parse(nube[G]).some(g=>g.id===1),JSON.parse(nube[G]));
t('2 pero su cambio sí entra',JSON.parse(nube[G]).find(g=>g.id===2).type==='Mujeres');
t('2 la ficha registra el borrado',JSON.parse(nube['_meta_'+G]).b['i:1']>0);

// ════ 3. Mismo grupo editado en dos dispositivos: gana el último ════
bajar(A,[G]); bajar(B,[G]);
usar(A); gA=leer(A,G); gA.find(g=>g.id===6).horario='07:00 hs'; saveK(G,gA);
usar(B); gB=leer(B,G); gB.find(g=>g.id===6).horario='09:00 hs'; saveK(G,gB);
subir(B,[G]); subir(A,[G]);
t('3 gana el último GUARDADO (B), aunque A subió después',JSON.parse(nube[G]).find(g=>g.id===6).horario==='09:00 hs');
// orden inverso de subida, mismo resultado
const nube3=JSON.parse(nube[G]);
t('3 el resto intacto',nube3.find(g=>g.id===2).type==='Mujeres');

// ════ 4. Transición: dispositivo con versión VIEJA pisa la lista entera ════
const V=nuevoLS(); usar(V); V.setItem(G,JSON.stringify(base)); // tiene la lista vieja
subirViejo(V,[G]);                                              // borra en la nube todo lo nuevo
t('4 (la versión vieja pisó la nube)',!JSON.parse(nube[G]).some(g=>g.id===6));
bajar(A,[G]);
t('4 A conserva el Grupo 6 (tiene sello)',leer(A,G).some(g=>g.id===6));
t('4 A no resucita el Grupo 1 borrado',!leer(A,G).some(g=>g.id===1),leer(A,G));
subir(A,[G]);
t('4 la próxima subida de A lo repone en la nube',JSON.parse(nube[G]).some(g=>g.id===6));
// Versión vieja EDITA un grupo (sin sello): la edición se respeta
usar(V); let gV=JSON.parse(nube[G]); gV.find(g=>g.id===2).name='Grupo 2 editado viejo'; V.setItem(G,JSON.stringify(gV)); subirViejo(V,[G]);
bajar(A,[G]);
t('4 edición de la versión vieja respetada (empate → nube)',leer(A,G).find(g=>g.id===2).name==='Grupo 2 editado viejo');

// ════ 5. Reversión por falla (copia completa) no inventa borrados ════
bajar(B,[G]); usar(B);
const antes5=B.getItem(G);
// llega un grupo nuevo a la nube desde A, B NO bajó
usar(A); gA=leer(A,G); gA.push({id:7,name:'Grupo 7'}); saveK(G,gA); subir(A,[G]);
// B intenta guardar, falla y revierte con su copia (que no tiene el 7)
usar(B); gB=leer(B,G); const snap=JSON.stringify(gB); gB.push({id:8,name:'Grupo 8'}); saveK(G,gB);
gB=JSON.parse(snap); saveK(G,gB); // reversión
subir(B,[G]);
t('5 el Grupo 7 (que B nunca vio) sigue en la nube',JSON.parse(nube[G]).some(g=>g.id===7));
t('5 el Grupo 8 revertido no queda',!JSON.parse(nube[G]).some(g=>g.id===8));

// ════ 6. Usuarios ════
const U='gdv_u5';
for(const k in nube) delete nube[k];
const ua=[{id:1,name:'Mario',role:'super_admin'},{id:2,name:'Karina',role:'pastor'},{id:3,name:'Viejo',role:'base'}];
const UA=nuevoLS(), UB=nuevoLS();
[UA,UB].forEach(d=>{usar(d); d.setItem(U,JSON.stringify(ua));}); nube[U]=JSON.stringify(ua);
// A borra al usuario 3
usar(UA); let uA=leer(UA,U).filter(u=>u.id!==3); saveK(U,uA); subir(UA,[U]);
// B (viejo) cambia la Función de Karina y sube
usar(UB); let uB=leer(UB,U); uB[1].role='conexion_coord'; saveK(U,uB); subir(UB,[U]);
let uN=JSON.parse(nube[U]);
t('6 usuario borrado no resucita',!uN.some(u=>u.id===3),uN);
t('6 cambio de Función entra',uN.find(u=>u.id===2).role==='conexion_coord');
// Usuario creado en A y otro en B en paralelo
usar(UA); bajar(UA,[U]); uA=leer(UA,U); uA.push({id:10,name:'Nuevo A'}); saveK(U,uA);
usar(UB); bajar(UB,[U]); uB=leer(UB,U); uB.push({id:11,name:'Nuevo B'}); saveK(U,uB);
subir(UA,[U]); subir(UB,[U]);
uN=JSON.parse(nube[U]);
t('6 dos altas en paralelo quedan las dos',uN.some(u=>u.id===10)&&uN.some(u=>u.id===11));
// Usuario solo local y SIN sello (copia vieja de cuenta borrada antes) → no se resucita
const UC=nuevoLS(); usar(UC); UC.setItem(U,JSON.stringify(ua.concat([{id:99,name:'Fantasma'}])));
bajar(UC,[U]);
t('6 usuario local sin sello se descarta (seguridad)',!leer(UC,U).some(u=>u.id===99));
// Llaves de cifrado: se conserva la más nueva
usar(UA); bajar(UA,[U]); uA=leer(UA,U); uA.find(u=>u.id===1).cifGen=5; uA.find(u=>u.id===1).cifPub='NUEVA'; saveK(U,uA); subir(UA,[U]);
usar(UB); bajar(UB,[U]);
t('6 llave nueva llega a B',leer(UB,U).find(u=>u.id===1).cifPub==='NUEVA');

// ════ 7. Configuración general: ajuste por ajuste ════
const H='gdv_home_config';
for(const k in nube) delete nube[k];
const hc={etiquetas:{a:'A'},nvRespAuto:{activo:true},reconectarSemanas:3};
const HA=nuevoLS(), HB=nuevoLS();
[HA,HB].forEach(d=>{usar(d); d.setItem(H,JSON.stringify(hc));}); nube[H]=JSON.stringify(hc);
usar(HA); let hA=leer(HA,H); hA.etiquetas={a:'Visita'}; saveK(H,hA);
usar(HB); let hB=leer(HB,H); hB.reconectarSemanas=4; hB.nvMensajeBienvenida='Hola'; saveK(H,hB);
subir(HA,[H]); subir(HB,[H]);
let hN=JSON.parse(nube[H]);
t('7 etiqueta de A queda',hN.etiquetas.a==='Visita',hN);
t('7 ajuste de B queda',hN.reconectarSemanas===4&&hN.nvMensajeBienvenida==='Hola');
t('7 ajuste sin tocar intacto',hN.nvRespAuto.activo===true);
usar(HB); hB=leer(HB,H); delete hB.nvMensajeBienvenida; saveK(H,hB); subir(HB,[H]);
t('7 ajuste borrado se borra',!('nvMensajeBienvenida' in JSON.parse(nube[H])));

// ════ 8. Módulos: activar/desactivar y orden ════
const M='gdv_modules5';
for(const k in nube) delete nube[k];
const mods=[{key:'miembros',activo:true},{key:'celeb',activo:false},{key:'fin',activo:false}];
const MA=nuevoLS(), MB=nuevoLS();
[MA,MB].forEach(d=>{usar(d); d.setItem(M,JSON.stringify(mods));}); nube[M]=JSON.stringify(mods);
usar(MA); let mA=leer(MA,M); mA[1].activo=true; saveK(M,mA); subir(MA,[M]);
usar(MB); let mB=leer(MB,M); mB[2].activo=true; saveK(M,mB); subir(MB,[M]);
let mN=JSON.parse(nube[M]);
t('8 Celebraciones activado por A queda',mN.find(m=>m.key==='celeb').activo===true,mN);
t('8 Finanzas activado por B queda',mN.find(m=>m.key==='fin').activo===true);
usar(MA); bajar(MA,[M]); mA=leer(MA,M); mA=[mA[2],mA[0],mA[1]]; saveK(M,mA); subir(MA,[M]);
t('8 cambio de orden se respeta',JSON.parse(nube[M]).map(m=>m.key).join()==='fin,miembros,celeb');
usar(MB); mB=leer(MB,M); mB.find(m=>m.key==='miembros').activo=false; saveK(M,mB); subir(MB,[M]);
mN=JSON.parse(nube[M]);
t('8 orden se mantiene tras otra edición',mN.map(m=>m.key).join()==='fin,miembros,celeb',mN.map(m=>m.key));
t('8 y la edición entra',mN.find(m=>m.key==='miembros').activo===false);

// ════ 9. Orientación Familiar: mapas (ss) y listas ════
const AS='of5_asist', AL='of5_alumnos';
for(const k in nube) delete nube[k];
const OA=nuevoLS(), OB=nuevoLS();
[OA,OB].forEach(d=>{usar(d); d.setItem(AS,'{"1_1":"P"}'); d.setItem(AL,'[{"id":1,"nombre":"Ana"}]');}); nube[AS]='{"1_1":"P"}'; nube[AL]='[{"id":1,"nombre":"Ana"}]';
usar(OA); ss(AS,{'1_1':'P','1_2':'P'}); ss(AL,[{id:1,nombre:'Ana'},{id:2,nombre:'Beto'}]);
usar(OB); ss(AS,{'1_1':'A','2_1':'P'});
subir(OA,[AS,AL]); subir(OB,[AS,AL]);
const asN=JSON.parse(nube[AS]);
t('9 asistencia de A y de B quedan',asN['1_2']==='P'&&asN['2_1']==='P',asN);
t('9 misma celda: gana la última (B)',asN['1_1']==='A');
t('9 alumno nuevo de A queda aunque B no lo tenía',JSON.parse(nube[AL]).some(a=>a.id===2));
usar(OB); bajar(OB,[AS,AL]); let asB=leer(OB,AS); delete asB['1_2']; ss(AS,asB); subir(OB,[AS]);
t('9 borrar una celda se propaga',!('1_2' in JSON.parse(nube[AS])));

// ════ 10. Casos borde ════
// lista sin id → se trata entera (gana el último sello)
const X='of5_materias';
for(const k in nube) delete nube[k];
const XA=nuevoLS(), XB=nuevoLS();
[XA,XB].forEach(d=>{usar(d); d.setItem(X,'["a","b"]');}); nube[X]='["a","b"]';
usar(XA); ss(X,['a','b','c']); usar(XB); ss(X,['z']);
subir(XA,[X]); subir(XB,[X]);
t('10 lista sin id: gana el último entero',nube[X]==='["z"]',nube[X]);
// ids repetidos → entero
t('10 ids repetidos → entero',metaPartes([{id:1},{id:1}]).tipo==='prim');
// primitivo (QR)
const Q='gdv_qr_actualizar'; nube[Q]='true';
const QA=nuevoLS(); usar(QA); QA.setItem(Q,'true'); saveK(Q,false); subir(QA,[Q]);
t('10 QR (valor simple) se sube',nube[Q]==='false');
// clave no sellada: saveK no crea ficha
const NA=nuevoLS(); usar(NA); saveK('gdv_m5',[{id:1}]);
t('10 claves no selladas sin ficha',NA.getItem('_meta_gdv_m5')===null);
// metaSellar no rompe si META_KEYS todavía no existe; ss guarda igual
const guard=META_KEYS; META_KEYS=undefined; const ZA=nuevoLS(); usar(ZA);
ss('of5_pagos',{a:1});
t('10 ss guarda aunque el sello no esté listo',ZA.getItem('of5_pagos')==='{"a":1}');
META_KEYS=guard;
// nube vacía / local vacío
t('10 sin nube → local',metaFusionar(G,'[{"id":1}]',null,undefined,null).val==='[{"id":1}]');
t('10 sin local → nube',metaFusionar(G,null,null,'[{"id":2}]',null).val==='[{"id":2}]');
t('10 JSON roto en local → nube',metaFusionar(G,'{roto',null,'[{"id":2}]',null).val==='[{"id":2}]');
// Sin ficha en ningún lado (primera subida tras publicar): local-only se conserva (grupos), cloud-only se conserva
const r10=JSON.parse(metaFusionar(G,'[{"id":1},{"id":5}]',null,'[{"id":1},{"id":9}]',null).val).map(g=>g.id).sort();
t('10 primera fusión sin fichas: no se pierde nada',r10.join()==='1,5,9',r10);

// ════ 11. Horarios ════
t('11 lista 06:00 a 23:30',HORARIOS_REUNION[0]==='06:00'&&HORARIOS_REUNION[HORARIOS_REUNION.length-1]==='23:30'&&HORARIOS_REUNION.length===36);
t('11 incluye 07:00',HORARIOS_REUNION.includes('07:00'));
const sel={innerHTML:'',value:''};
horarioLlenarSelect(sel,'07:00 hs',' hs'); t('11 select con 07:00 hs elegido',sel.value==='07:00 hs'&&sel.innerHTML.includes('value="07:00 hs"'));
horarioLlenarSelect(sel,'05:45 hs',' hs'); t('11 horario fuera de lista se conserva',sel.innerHTML.includes('value="05:45 hs"')&&sel.value==='05:45 hs');
horarioLlenarSelect(sel,'',' hs'); t('11 vacío = Sin definir',sel.value===''&&sel.innerHTML.startsWith('<option value="">Sin definir'));

// ════ 12. Controles estáticos del index ════
t('12 saveK sella',/metaSellar\(key, localStorage\.getItem\(key\), str\)/.test(html));
t('12 ss sella',/function ss\(k,v\)\{[^\n]*metaSellar\(k, localStorage\.getItem\(k\), str\)/.test(html));
t('12 fbUpload fusiona claves selladas',/const r=window\.metaFusionar\(k, lv, lm, cloudData\[k\], cloudData\['_meta_'\+k\]\)/.test(html));
t('12 fbUpload sube la ficha',/data\['_meta_'\+k\] = subir\['_meta_'\+k\]/.test(html));
t('12 fbUpload NO escribe el dispositivo para claves selladas',!/subir\[k\][^\n]*localStorage\.setItem\(k/.test(html));
t('12 fbDownload fusiona claves selladas',/const r=window\.metaFusionar\(k, lv, localStorage\.getItem\('_meta_'\+k\), data\[k\], data\['_meta_'\+k\]\)/.test(html));
t('12 fbPatchUsuario sella y no reemplaza la lista',/cm\.c\['i:'\+u\.id\] = ts/.test(html)&&!/localStorage\.setItem\('gdv_u5', json\)/.test(html));
// Cobertura: toda clave de KEY_GROUPS está protegida (merge, sellada, tombstone o permisos)
const kg=html.slice(html.indexOf('const KEY_GROUPS = {'),html.indexOf('};',html.indexOf('const KEY_GROUPS = {')));
const claves=[...kg.matchAll(/'([a-z_0-9]+)'/g)].map(m=>m[1]).filter(k=>/^(gdv_|of5_|_tomb)/.test(k));
const mkeys=[...html.match(/const MERGE_KEYS=\[([^\]]*)\]/)[1].matchAll(/'([^']+)'/g)].map(m=>m[1]);
const sinProteccion=claves.filter(k=>!k.startsWith('_tomb')&&!mkeys.includes(k)&&!META_KEYS.includes(k));
t('12 TODAS las claves de la nube protegidas',!sinProteccion.length,sinProteccion);
t('12 versión zzzzz4',((html.match(/APP_VERSION = '([^']+)'/)||[])[1]>='2026-08-24-zzzzz4'));
t('12 App Check antes de getFirestore',html.indexOf('initializeApp(firebaseConfig)')<html.indexOf('ReCaptchaEnterpriseProvider')&&html.indexOf('ReCaptchaEnterpriseProvider')<html.indexOf('getFirestore(fbApp)'));

Date.now=_now;
console.log((fail?'❌':'✅')+' test_blindaje: '+ok+' OK · '+fail+' fallas');
process.exit(fail?1:0);
