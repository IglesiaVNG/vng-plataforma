const {extraer:_ex,main}=require('./extract.js'); const _hg=require(require('fs').existsSync(__dirname+'/extract_hg.js')?'./extract_hg.js':'/home/claude/t2/extract_hg.js'); const extraer=(src,n)=>{ try{ return _hg.fn(n); }catch(e){ return _ex(src,n); } };
global.window=global; global.localStorage={getItem:()=>null,setItem:()=>{}};
const names=['nvPuedeRespondio','nvPuedeSinRespuesta','nvSinRespBoton','nvEtapaDesde','nvCeldaEtapaDesde','nvRespNombre','nvUltimoContacto','nvHaceDias','nvFmtFechaMs','nvFechaRegDate','nvDiasDesdeIngreso','nvDiasAlerta','nvDiasContactoResp','nvDiasDesdeMs','nvAtraso','nvEsAtrasado','nvSubEstadoBadge',
 'nvCeldaPersona','nvCeldaEdad','nvCeldaIngreso','nvCeldaEtapa','nvCeldaResp','nvCeldaUltimo','nvCeldaGrupo','nvCeldaAcciones','nvGrillaHTML','nvTableroHTML','nvEsResponsableYo','nvBandaComentario','nvBandaHTML',
 'nvEsNuevoActivo','nvRespAutoConfig','nvPuedeSeleccionar','nvTarjetasHTML','nvHistorialNuevo','cfgRenderConexion','cfgNvRespAutoHTML','nvMigBienvInforme','nvMigBienvCalcular','nvComentariosContacto','nvNombresDeResponsable','nvRespTieneUsuario','nvIsoDeTs','nvRespAutoAplicar','cfgNvVerMigBienv'];
const code=['var NV_DIAS_RESP_DEF=7;','function nvEsc(t){ return String(t==null?"":t).replace(/&/g,"&amp;").replace(/</g,"&lt;"); }',"var NV_ETAPAS=['Ingresado','Bienvenida','Contactado','Participando'];",'var nvSel={}, nvColSet="seguimiento";','var cfgMigBienvExcluir={};',extraer(main,'ETQ_DEF')+';',(main.match(/function etq\(k\)\{[^\n]*/)||[''])[0],extraer(main,'etqEtapa')].concat(names.map(n=>extraer(main,n))).join('\n');
Object.assign(global,{isSuperAdmin:()=>true,canContactarNuevos:()=>true,canVerPrivadosNuevos:()=>true,canGestionarNuevos:()=>true,initials:s=>s.slice(0,2),fullName:m=>m.nombre,listName:m=>m.nombre,
 nvGruposDe:()=>[],nvAsistencias:()=>1,nvAsistParticipando:()=>3,nvEdad:m=>m.e??null,getLinkedMember:()=>({id:51}),normName:s=>String(s||'').toLowerCase(),svcEsc:s=>String(s),etqCat:s=>s,
 nvSemanasPeriodo:()=>3,reconSemanas:()=>4,celebEquipoCuentasHTML:()=>'',celebAusenciasN:()=>3,celebCuadAntes:()=>1,celebCuadHabiles:()=>3,celebHorarioDef:()=>'10:00',etqCond:s=>s,comentarioBotonBorrar:()=>'',nvComentariosVisibles:m=>m.comentarios||[]});
const el={innerHTML:''}; global.document={getElementById:()=>el};
require('vm').runInThisContext(code+'\nglobal.__f={nvGrillaHTML,nvTableroHTML,nvTarjetasHTML,cfgRenderConexion,cfgNvVerMigBienv};');
global.S={homeConfig:{},users:[],members:[]};
const iso=d=>new Date(Date.now()-d*864e5).toISOString();
const L=[{id:1,nombre:'A',e:30,subEstado:'Ingresado',fechaRegistro:'01/11/26'},{id:2,nombre:'B',subEstado:'Bienvenida',bienvenidaPor:'Romina Espinoza',bienvenidaFecha:iso(9),seguimientoId:51,seguimientoNombre:'Mario Campos'},
 {id:3,nombre:'C',subEstado:'Contactado',contactadoPor:'Mario Campos',contactadoFecha:iso(1)},{id:4,nombre:'D',subEstado:'Participando'}];
L.forEach(m=>{m.condicion='Nuevo';m.estado='Activo';}); S.members=L;
const F=global.__f; let ok=0,fail=0; const t=(n,c)=>{ if(c) ok++; else { fail++; console.log('❌',n); } };
let g=F.nvGrillaHTML(L,false);
t('grilla: edad',/30 años/.test(g)); t('grilla: columna Edad',/Edad/.test(g)); t('grilla: espera al Responsable',/espera al Responsable/.test(g));
t('grilla: atrasado con días',/Atrasado · 9 días/.test(g)); t('grilla: contactó',/contactó Mario/.test(g)); t('grilla: chip Bienvenida',/📨 Bienvenida/.test(g));
let tb=F.nvTableroHTML(L); t('tablero: ayuda Bienvenida',/Le toca al Responsable/.test(tb)); t('tablero: botón bienvenida',/Registrar bienvenida/.test(tb));
t('tablero: botón contacto del Responsable',/Registrar contacto → Contactado/.test(tb)); t('tablero: 4 columnas',(tb.match(/nv-tab-col"/g)||[]).length===4);
F.nvTarjetasHTML(L,false); F.cfgRenderConexion(el); t('config: días Responsable',/Días para el contacto del Responsable/.test(el.innerHTML)); t('config: corrección hacia atrás',/Corrección hacia atrás/.test(el.innerHTML));
F.cfgNvVerMigBienv(); t('config: informe corrección',/persona/.test(el.innerHTML));
console.log(`smoke_bienv: ${ok} ok, ${fail} fallas`); process.exit(fail?1:0);
