// Tests: Historial de Grupos + historial unificado + "En la etapa desde" + Movimientos (zzzz)
const vm = require('vm');
const { fn, line } = require('./extract_hg');
const { JSDOM } = require('jsdom');

let pass = 0, fail = 0;
function ok(c, msg) { if (c) pass++; else { fail++; console.log('  ✗ ' + msg); } }
function eq(a, b, msg) { ok(JSON.stringify(a) === JSON.stringify(b), msg + ' → ' + JSON.stringify(a) + ' vs ' + JSON.stringify(b)); }

const FUNCS = ['grupoRef', 'grupoIdStr', 'grupoSet', 'grupoMovDiff', 'grupoMovRequiereMotivo', 'grupoRegCambios', 'grupoMovNombre',
  'grupoMovTexto', 'fmtFechaHora', 'grupoMovimientos', 'gdvDesasignarIntegrantes', 'gdvRevertirIntegrantes', 'cambioReg',
  'cambioRestaurarA', 'histEventos', 'histLinea', 'histTsDe', 'dateToStr', 'fmtAA', 'svcEsc', 'nvEsc', 'nvEtapaDesde',
  'nvCeldaEtapaDesde', 'nvFmtFechaMs', 'nvHistorialNuevo', 'listName', 'fullName', 'nvRestaurarExacto', 'nvGetGrupoIdFromVal',
  'saSaveMember', 'nvConfirmarGestion', 'nvGuardarComentario', 'nvClosePromote', 'nvGestionRevertirGrupo', 'nvGestionGrupoGuardado',
  'nvGuardarEditar', 'movGruposVisibles', 'movRango', 'movRender', 'movRenderLista', 'movLeer'];

function nuevoCtx(extra) {
  const dom = new JSDOM('<!doctype html><body></body>');
  const ctx = {
    console, Date, JSON, Math, Object, Array, String, Number, isNaN, parseInt, Promise, setTimeout,
    document: dom.window.document, window: {},
    COMENT_MIN: 12,
    S: { members: [], groups: [], ngComunidades: [] },
    currentUser: { name: 'Mario Campos' },
    SK: { members: 'gdv_m5' },
    ETQ_DEF: {}, etq: (k) => k,
    etqCond: (c) => c || '—',
    saComentariosPuedeVer: () => true,
    nvComentariosVisibles: (m) => m.comentarios || [],
    nvFechaRegDate: (m) => { if (!m.fechaRegistro) return null; const p = m.fechaRegistro.split('/'); return new Date(2000 + +p[2], p[1] - 1, +p[0]); },
    saveK: async () => {}, saves: 0,
    showToast: () => {}, renderNuevos: () => {}, renderMiembrosStandalone: () => {}, saCloseMemberForm: () => {},
    alert: (m) => { ctx.alerts.push(m); }, alerts: [], confirm: () => true,
    isSuperAdmin: () => true, canEjecutar: () => false, canScreen: () => true,
    isGdVFacilitador: () => false, getFacilitadorGroupIds: () => [], ngGetMisComunidades: () => [],
    telNormalizar: (t) => t, validarFnac: () => true, markFieldError: () => {}, fechaHitoError: () => '', canHitosPersona: () => false, hitoTexto: () => '', etqEtapa: (e) => e || 'Ingresado',
    nvAsegurarDatosNuevo: () => {}, nvConfirmarAltaSiHayParecido: () => true, altaFirma: () => ({}),
    canGestionarNuevos: () => true, canEditarNuevos: () => true, nvCanComentario: () => true, nvAplicarEtapaRegla: () => false,
    nvCerrarEditar: () => {}, comentMsg: () => 'min',
    motivoRespuesta: 'Se mudó de barrio y cambia de grupo',
    motivoLlamadas: 0,
  };
  ctx.saPedirMotivo = async () => { ctx.motivoLlamadas++; return ctx.motivoRespuesta; };
  ctx.window.fbUpload = async () => { ctx.saves++; if (ctx.falla) throw new Error('nube'); };
  Object.assign(ctx, extra || {});
  vm.createContext(ctx);
  let code = FUNCS.map(fn).join('\n') + '\n' +
    line('var HIST_GRUPO=') + '\n' + line('var HIST_ICONO=') + '\n' + line('var HIST_NOMBRE=') + '\n' +
    'var nvGestionFotoGrupo=null, nvHuboCambioGrupo=false, nvSelectedId=null, nvDraftSeguimientoSet=false, nvDraftSeguimientoId=null, nvDraftSeguimientoNombre=null;\n' +
    'var saEditingMemberId=null, saSelectedGruposExtra=[], saSelectedRoles=[], movFiltro={gdv:null,ng:null};\n';
  vm.runInContext(code, ctx);
  return ctx;
}
function campo(doc, id, value, tag) { const e = doc.createElement(tag || 'input'); e.id = id; if (tag === 'select') { const o = doc.createElement('option'); o.value = value; o.textContent = value; e.appendChild(o); } e.value = value; doc.body.appendChild(e); return e; }

(async function () {
  // ── 1. Diff y motivo obligatorio ──
  let c = nuevoCtx();
  c.S.groups = [{ id: 1, name: 'Hombres Gerli' }, { id: 2, name: 'Mujeres Lanús' }];
  c.S.ngComunidades = [{ id: 900, name: 'Jóvenes' }];
  const R = (a, d) => vm.runInContext('grupoMovRequiereMotivo(' + JSON.stringify(a) + ',' + JSON.stringify(d) + ')', c);
  eq(R({ p: null, x: [] }, { p: 1, x: [] }), false, 'Sin Asignar → Grupo no pide motivo');
  eq(R({ p: 1, x: [] }, { p: 2, x: [] }), true, 'Cambio de Grupo pide motivo');
  eq(R({ p: 1, x: [] }, { p: null, x: [] }), true, 'Pasar a Sin Asignar pide motivo');
  eq(R({ p: 1, x: [] }, { p: 1, x: [900] }), false, 'Sumar grupo adicional no pide motivo');
  eq(R({ p: 1, x: [900] }, { p: 1, x: [] }), true, 'Dejar grupo adicional pide motivo');
  eq(R({ p: 1, x: [2] }, { p: 2, x: [1] }), false, 'Intercambiar principal/adicional: no sale de ninguno');
  eq(R({ p: '', x: [] }, { p: 0, x: [] }), false, 'Vacío y 0 son Sin Asignar');
  eq(R({ p: 1, x: [] }, { p: '1', x: [] }), false, 'Mismo id número/texto no es cambio');

  // ── 2. Registro ──
  let m = { id: 5, nombre: 'Juan', apellido: 'Pérez', grupoId: 1, cambios: [{ tipo: 'condicion', de: 'Nuevo', a: 'Miembro', ts: 1 }] };
  const cambiosViejos = m.cambios;
  c.m = m;
  let e = vm.runInContext('grupoRegCambios(m,{p:1,x:[]},{p:2,x:[]},"Se mudó de barrio")', c);
  ok(e && e.tipo === 'grupo', 'crea entrada tipo grupo');
  eq([e.de, e.a, e.entra, e.sale], ['1', '2', ['2'], ['1']], 'de/a/entra/sale');
  eq(e.nombres, { 1: 'Hombres Gerli', 2: 'Mujeres Lanús' }, 'guarda nombres al momento del cambio');
  eq(e.tipos, { 1: 'gdv', 2: 'gdv' }, 'guarda tipo de grupo');
  eq(e.autor, 'Mario Campos', 'autor = usuario');
  eq(e.motivo, 'Se mudó de barrio', 'motivo');
  ok(typeof e.ts === 'number' && Math.abs(e.ts - Date.now()) < 5000, 'ts con fecha y hora');
  ok(cambiosViejos.length === 1 && m.cambios.length === 2 && m.cambios !== cambiosViejos, 'copy-on-write (concat)');
  eq(vm.runInContext('grupoRegCambios(m,{p:2,x:[]},{p:2,x:[]},"x")', c), null, 'sin cambio no registra');
  eq(m.cambios.length, 2, 'sin entrada extra');
  eq(vm.runInContext('grupoMovTexto(m.cambios[1])', c), 'Grupo: Hombres Gerli → Mujeres Lanús', 'texto cambio');
  c.S.groups[0].name = 'Renombrado';
  eq(vm.runInContext('grupoMovTexto(m.cambios[1])', c), 'Grupo: Hombres Gerli → Mujeres Lanús', 'texto usa nombre guardado aunque se renombre');
  e = vm.runInContext('grupoRegCambios(m,{p:2,x:[]},{p:null,x:[]},"Dejó de venir")', c);
  eq(vm.runInContext('grupoMovTexto(m.cambios[2])', c), 'Grupo: Mujeres Lanús → Sin Asignar', 'texto a Sin Asignar');
  e = vm.runInContext('grupoRegCambios(m,{p:null,x:[]},{p:null,x:[900]},"")', c);
  eq(vm.runInContext('grupoMovTexto(m.cambios[3])', c), 'Grupo: Sin Asignar → Sin Asignar · Suma grupo adicional: Jóvenes'.replace('Grupo: Sin Asignar → Sin Asignar · ', ''), 'texto adicional');
  ok(!('motivo' in e), 'motivo vacío no se guarda');
  e = vm.runInContext('grupoRegCambios({},{p:null,x:[]},{p:2,x:[]},"Alta en Rebaños",{auto:true,alta:true})', c);
  eq(vm.runInContext('grupoMovTexto(' + JSON.stringify(e) + ')', c), 'Alta en Mujeres Lanús', 'texto alta');
  ok(e.auto && e.alta, 'alta marcada automática');

  // ── 3. Inactivar / eliminar grupo ──
  c = nuevoCtx();
  c.S.groups = [{ id: 1, name: 'G1' }, { id: 2, name: 'G2' }];
  c.S.members = [
    { id: 1, nombre: 'A', apellido: 'Uno', grupoId: 1, estado: 'Activo', _ts: 10 },
    { id: 2, nombre: 'B', apellido: 'Dos', grupoId: 2, grupoIds: [1], estado: 'Activo', cambios: [], _ts: 20 },
    { id: 3, nombre: 'C', apellido: 'Tres', grupoId: 1, estado: 'Baja', _ts: 30 },
    { id: 4, nombre: 'D', apellido: 'Cuatro', grupoId: 2, estado: 'Activo', _ts: 40 }];
  const antes = JSON.stringify(c.S.members);
  const fotos = vm.runInContext('gdvDesasignarIntegrantes(1,"El Grupo pasó a inactivo")', c);
  eq(fotos.length, 2, 'desafecta a 2 activos');
  eq(c.S.members[0].grupoId, null, 'principal a Sin Asignar');
  eq(c.S.members[0].cambios[0].motivo, 'El Grupo pasó a inactivo', 'motivo general');
  ok(c.S.members[0].cambios[0].auto === true, 'marcado automático');
  eq(c.S.members[1].cambios[0].sale, ['1'], 'adicional: sale de G1');
  eq(c.S.members[1].grupoId, 2, 'conserva principal');
  ok(!c.S.members[2].cambios && !c.S.members[3].cambios, 'Baja y otros grupos no se tocan');
  c.f = fotos; vm.runInContext('gdvRevertirIntegrantes(f)', c);
  eq(JSON.stringify(c.S.members), antes, 'revertir deja todo exacto (sin cambios ni campos nuevos)');
  c.S.members[0].grupoId = 1;
  vm.runInContext('gdvDesasignarIntegrantes(1)', c);
  eq(c.S.members[0].cambios[0].motivo, 'El Grupo pasó a inactivo', 'motivo por defecto');

  // ── 4. Movimientos por período ──
  c = nuevoCtx();
  c.S.groups = [{ id: 1, name: 'G1' }, { id: 2, name: 'G2' }];
  c.S.ngComunidades = [{ id: 900, name: 'NG Jóvenes' }];
  const ts = (d) => new Date(d).getTime();
  c.S.members = [
    { id: 1, nombre: 'Ana', apellido: 'Sosa', estado: 'Activo', cambios: [
      { tipo: 'grupo', de: '', a: '1', entra: ['1'], sale: [], nombres: { 1: 'G1' }, tipos: { 1: 'gdv' }, ts: ts('2026-11-03T10:15:00'), autor: 'X', auto: true, motivo: 'Agregado/a desde Cargar Asistencia del 03/11/26' },
      { tipo: 'grupo', de: '1', a: '2', entra: ['2'], sale: ['1'], nombres: { 1: 'G1', 2: 'G2' }, tipos: { 1: 'gdv', 2: 'gdv' }, ts: ts('2026-11-20T18:40:00'), autor: 'Mario', motivo: 'Cambio por horario' }] },
    { id: 2, nombre: 'Beto', apellido: 'Ríos', estado: 'Baja', condicion: 'Historico', cambios: [
      { tipo: 'grupo', de: '77', a: '', entra: [], sale: ['77'], nombres: { 77: 'Grupo Borrado' }, tipos: { 77: 'gdv' }, ts: ts('2026-10-02T09:00:00'), autor: 'Y', auto: true, motivo: 'El Grupo fue eliminado' },
      { tipo: 'grupo', de: '', a: '900', entra: ['900'], sale: [], nombres: { 900: 'NG Jóvenes' }, tipos: { 900: 'ng' }, ts: ts('2026-11-05T12:00:00'), autor: 'Z' },
      { tipo: 'condicion', de: 'Nuevo', a: 'Historico', ts: ts('2026-11-06T12:00:00') }] }];
  let L = vm.runInContext('grupoMovimientos({desde:"2026-11-01",hasta:"2026-11-30",tipo:"gdv"})', c);
  eq(L.map(x => x.mov + ':' + x.gid), ['entra:2', 'sale:1', 'entra:1'], 'GdV noviembre: entradas y salidas ordenadas');
  eq(L[0].otro, 'G1', 'entró desde G1');
  eq(L[1].otro, 'G2', 'salió hacia G2');
  eq(L[2].otro, 'Sin Asignar', 'entró desde Sin Asignar');
  L = vm.runInContext('grupoMovimientos({desde:"2026-11-20",hasta:"2026-11-20",tipo:"gdv"})', c);
  eq(L.length, 2, 'hasta incluye todo el día');
  L = vm.runInContext('grupoMovimientos({desde:"2026-01-01",hasta:"2026-12-31",tipo:"gdv"})', c);
  ok(L.some(x => x.grupo === 'Grupo Borrado'), 'incluye grupos eliminados (tipo guardado) para quien ve todos');
  L = vm.runInContext('grupoMovimientos({desde:"2026-01-01",hasta:"2026-12-31",ids:[1]})', c);
  eq(L.map(x => x.mov), ['sale', 'entra'], 'filtro por ids (Facilitador / un grupo)');
  L = vm.runInContext('grupoMovimientos({desde:"2026-01-01",hasta:"2026-12-31",tipo:"ng"})', c);
  eq(L.map(x => x.grupo), ['NG Jóvenes'], 'Comunidades separadas de GdV');

  // Pantalla de Movimientos (jsdom)
  const cont = c.document.createElement('div'); c.document.body.appendChild(cont); c.cont = cont;
  c.movFiltro = undefined;
  vm.runInContext('movFiltro={gdv:{g:"",desde:"2026-11-01",hasta:"2026-11-30"},ng:null}; movRender(cont,"gdv")', c);
  const filas = cont.querySelectorAll('#mov-gdv-body table');
  eq(filas.length, 2, 'Todos: resumen por grupo + detalle');
  eq(filas[1].querySelectorAll('tbody tr').length, 3, 'detalle con 3 movimientos');
  ok(cont.textContent.includes('Cambio por horario') && cont.textContent.includes('(automático)'), 'muestra motivo y automático');
  ok(cont.textContent.includes('20/11/26 18:40'), 'fecha y hora');
  const resumen = Array.from(filas[0].querySelectorAll('tbody tr')).map(r => r.textContent);
  eq(resumen, ['G1110', 'G210+1'], 'resumen por grupo (entradas, salidas, neto)');
  c.document.getElementById('mov-gdv-g').value = '1';
  vm.runInContext('movLeer("gdv")', c);
  eq(cont.querySelectorAll('#mov-gdv-body table').length, 1, 'un grupo: solo detalle');
  c.isGdVFacilitador = () => true; c.getFacilitadorGroupIds = () => [];
  vm.runInContext('movFiltro.gdv.g=""; movRenderLista("gdv")', c);
  ok(cont.textContent.includes('No tenés Grupos asignados'), 'Facilitador sin grupos: aviso');
  c.getFacilitadorGroupIds = () => [2];
  vm.runInContext('movRender(cont,"gdv")', c);
  eq(cont.querySelectorAll('#mov-gdv-g option').length, 2, 'Facilitador: Todos + su grupo');
  eq(cont.querySelectorAll('#mov-gdv-body table')[1].querySelectorAll('tbody tr').length, 1, 'Facilitador ve solo su grupo');
  const r = vm.runInContext('movRango("anio")', c);
  ok(/^\d{4}-01-01$/.test(r.desde), 'rango Este año');

  // ── 5. Historial unificado (Rebaños / ficha) ──
  c = nuevoCtx();
  m = { id: 9, nombre: 'Lu', apellido: 'Paz', comentarios: [{ texto: 'Hablamos por teléfono hoy', autor: 'Kari', ts: ts('2026-11-10T20:05:00') }],
    subEstadoHistorial: [{ de: 'Ingresado', a: 'Bienvenida', autor: 'Kari', fecha: '2026-11-08T13:30:00.000Z', comentario: 'Bienvenida enviada' }],
    cambios: [{ tipo: 'grupo', de: '', a: '1', entra: ['1'], sale: [], nombres: { 1: 'G1' }, ts: ts('2026-11-12T09:07:00'), autor: 'Mario', motivo: 'x' }] };
  c.m = m;
  const ev = vm.runInContext('histEventos(m)', c);
  eq(ev.map(x => x.tipo), ['grupo', 'comentario', 'etapa'], 'incluye grupo, comentario y etapas de Conexión');
  ok(ev.every(x => x.hora), 'con hora');
  eq(vm.runInContext('HIST_GRUPO.etapa+"/"+HIST_GRUPO.grupo', c), 'condicion/grupo', 'etapa va con Condición, grupo con su columna');
  const hl = vm.runInContext('histLinea(histEventos(m)[0],false)', c);
  ok(hl.includes('12/11/26 09:07'), 'histLinea muestra fecha y hora');
  ok(vm.runInContext('histLinea({texto:"x",f:"2026-11-01",ts:1,hora:false},false)', c).includes('01/11/26'), 'sin hora real: solo fecha');
  const hn = vm.runInContext('nvHistorialNuevo(m,true)', c);
  ok(hn.some(x => x.tipo === 'grupo' && x.txt.includes('G1')), 'ficha de Conexión muestra cambios de grupo');

  // ── 6. En la etapa desde ──
  c.m2 = { subEstado: 'Contactado', subEstadoHistorial: [{ a: 'Bienvenida', fecha: '2026-11-01T10:00:00Z' }, { a: 'Contactado', fecha: '2026-11-03T14:20:00' }] };
  let d = vm.runInContext('nvEtapaDesde(m2,false)', c);
  eq(d, { ts: ts('2026-11-03T14:20:00'), hora: true }, 'último cambio a la etapa actual');
  c.m3 = { fechaRegistro: '02/11/26' };
  d = vm.runInContext('nvEtapaDesde(m3,false)', c);
  ok(d && d.hora === false, 'Ingresado sin historial = fecha de ingreso sin hora');
  ok(vm.runInContext('nvCeldaEtapaDesde(m3,false)', c).includes('02/11/26'), 'celda Ingresado');
  c.m4 = { cambios: [{ tipo: 'condicion', a: 'Historico', ts: ts('2026-11-15T08:00:00') }] };
  ok(vm.runInContext('nvCeldaEtapaDesde(m4,true)', c).includes('15/11/26 08:00'), 'Histórico: desde el paso a Histórico');
  ok(vm.runInContext('nvCeldaEtapaDesde({},true)', c).includes('—'), 'sin dato: —');

  // ── 7. Rebaños: editar persona ──
  async function rebanos(cfg) {
    const c = nuevoCtx(cfg.ctx);
    c.S.groups = [{ id: 1, name: 'G1' }, { id: 2, name: 'G2' }];
    const p = Object.assign({ id: 50, nombre: 'Ana', apellido: 'Sosa', grupoId: 1, grupoIds: [], condicion: 'Miembro', estado: 'Activo', _ts: 1 }, cfg.persona || {});
    c.S.members = [p];
    const doc = c.document;
    campo(doc, 'sa-mf-nombre', 'Ana'); campo(doc, 'sa-mf-apellido', 'Sosa');
    campo(doc, 'sa-mf-grupo', cfg.grupo == null ? '' : String(cfg.grupo), 'select');
    campo(doc, 'sa-mf-genero', 'M', 'select'); campo(doc, 'sa-mf-condicion', 'Miembro', 'select');
    campo(doc, 'sa-mf-tel', ''); campo(doc, 'sa-mf-dir', ''); campo(doc, 'sa-mf-fnac', ''); campo(doc, 'sa-mf-dni', '');
    vm.runInContext('saEditingMemberId=' + (cfg.nuevo ? 'null' : '50') + '; saSelectedGruposExtra=' + JSON.stringify(cfg.extras || []), c);
    await vm.runInContext('saSaveMember()', c);
    return c;
  }
  c = await rebanos({ grupo: 2 });
  let p = c.S.members[0];
  eq(c.motivoLlamadas, 1, 'Rebaños: cambio de grupo pide motivo');
  eq([p.grupoId, p.cambios.length, p.cambios[0].motivo], [2, 1, 'Se mudó de barrio y cambia de grupo'], 'Rebaños: registra con motivo');
  c = await rebanos({ grupo: 2, ctx: { motivoRespuesta: null } });
  p = c.S.members[0];
  eq([p.grupoId, !!p.cambios, c.saves], [1, false, 0], 'Rebaños: cancelar motivo no guarda nada');
  c = await rebanos({ grupo: 2, ctx: { falla: true } });
  p = c.S.members[0];
  eq([p.grupoId, !!p.cambios], [1, false], 'Rebaños: falla la nube → revierte grupo e historial');
  c = await rebanos({ grupo: 1, persona: { grupoId: null }, ctx: {} });
  p = c.S.members[0];
  eq([c.motivoLlamadas, p.grupoId, p.cambios.length, p.cambios[0].motivo === undefined], [0, 1, 1, true], 'Rebaños: Sin Asignar → Grupo sin pedir motivo');
  c = await rebanos({ grupo: 1 });
  eq([c.motivoLlamadas, c.S.members[0].cambios], [0, undefined], 'Rebaños: sin cambio de grupo no registra');
  c = await rebanos({ grupo: 2, nuevo: true });
  p = c.S.members.find(x => x.id !== 50);
  eq([c.motivoLlamadas, p.cambios[0].alta, p.cambios[0].motivo], [0, true, 'Alta en Rebaños'], 'Rebaños: alta con grupo registra automático');

  // ── 8. Conexión: Gestionar ──
  async function gestionar(cfg) {
    const c = nuevoCtx(cfg.ctx);
    c.S.groups = [{ id: 1, name: 'G1' }, { id: 2, name: 'G2' }];
    const p = Object.assign({ id: 70, nombre: 'Nico', apellido: 'Ruiz', grupoId: 1, condicion: 'Nuevo', subEstado: 'Contactado', estado: 'Activo', _ts: 1 }, cfg.persona || {});
    c.S.members = [p];
    const doc = c.document;
    campo(doc, 'nv-promote-grupo', cfg.val, 'select');
    campo(doc, 'nv-comentario-txt', cfg.txt || '', 'textarea');
    const ov = doc.createElement('div'); ov.id = 'nv-promote-overlay'; doc.body.appendChild(ov);
    campo(doc, 'nv-promote-select', 'Nuevo', 'select'); campo(doc, 'nv-promote-subestado-select', 'Contactado', 'select');
    vm.runInContext('nvSelectedId=70', c);
    await vm.runInContext('nvConfirmarGestion()', c);
    return c;
  }
  c = await gestionar({ val: 'gdv_2' });
  p = c.S.members[0];
  eq([c.motivoLlamadas, p.grupoId, p.cambios[0].motivo, c.saves], [1, 2, 'Se mudó de barrio y cambia de grupo', 1], 'Gestionar: cambio de grupo con motivo');
  eq(vm.runInContext('nvGestionFotoGrupo', c), null, 'Gestionar: foto limpia al guardar');
  c = await gestionar({ val: 'gdv_2', txt: 'Comentario largo que sirve de motivo' });
  eq([c.motivoLlamadas, c.S.members[0].cambios[0].motivo], [0, 'Comentario largo que sirve de motivo'], 'Gestionar: el comentario escrito es el motivo');
  c = await gestionar({ val: '', ctx: { motivoRespuesta: null } });
  eq([c.S.members[0].grupoId, !!c.S.members[0].cambios, c.saves], [1, false, 0], 'Gestionar: cancelar motivo no cambia nada');
  c = await gestionar({ val: 'gdv_2', ctx: { falla: true } });
  eq([c.S.members[0].grupoId, 'cambios' in c.S.members[0]], [1, false], 'Gestionar: falla la nube → revierte grupo e historial');
  c = await gestionar({ val: 'gdv_2', persona: { grupoId: null } });
  eq([c.motivoLlamadas, c.S.members[0].grupoId, c.S.members[0].cambios.length], [0, 2, 1], 'Gestionar: Sin Asignar → Grupo sin motivo');
  c = await gestionar({ val: 'gdv_2', txt: 'corto' });
  // comentario corto: pide motivo por ventana, luego nvGuardarComentario rechaza el comentario corto → cerrar revierte
  eq(c.S.members[0].grupoId, 2, 'Gestionar: con comentario corto queda pendiente en memoria');
  vm.runInContext('nvClosePromote()', c);
  eq([c.S.members[0].grupoId, 'cambios' in c.S.members[0]], [1, false], 'Gestionar: cerrar sin guardar revierte el cambio pendiente');

  // ── 9. Conexión: Editar ──
  async function editar(cfg) {
    const c = nuevoCtx(cfg.ctx);
    c.S.groups = [{ id: 1, name: 'G1' }, { id: 2, name: 'G2' }];
    c.S.members = [{ id: 80, nombre: 'Eva', apellido: 'Gil', grupoId: 1, condicion: 'Nuevo', estado: 'Activo', fechaRegistro: '01/11/26', _ts: 1 }];
    const doc = c.document;
    [['nv-edit-nombre', 'Eva'], ['nv-edit-apellido', 'Gil'], ['nv-edit-tel', ''], ['nv-edit-fnac', ''], ['nv-edit-edad', ''], ['nv-edit-barrio', ''], ['nv-edit-motivo', ''], ['nv-edit-dni', ''], ['nv-edit-fecha', '']].forEach(([i, v]) => campo(doc, i, v));
    campo(doc, 'nv-edit-genero', 'M', 'select'); campo(doc, 'nv-edit-como', '', 'select'); campo(doc, 'nv-edit-grupo', cfg.val, 'select');
    vm.runInContext('nvSelectedId=80', c);
    await vm.runInContext('nvGuardarEditar()', c);
    return c;
  }
  c = await editar({ val: '' });
  p = c.S.members[0];
  eq([c.motivoLlamadas, p.grupoId, p.cambios[0].sale], [1, null, ['1']], 'Editar: pasar a Sin Asignar pide motivo y registra');
  c = await editar({ val: 'gdv_2', ctx: { falla: true } });
  p = c.S.members[0];
  eq([p.grupoId, 'cambios' in p], [1, false], 'Editar: falla la nube → revierte');
  c = await editar({ val: 'gdv_2', ctx: { motivoRespuesta: null } });
  eq([c.S.members[0].grupoId, c.saves], [1, 0], 'Editar: cancelar motivo no guarda');

  console.log('test_hist_grupos: ' + pass + ' ✅ · ' + fail + ' ❌');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
