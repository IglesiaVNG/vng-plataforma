// zzzzzz5 — Configuración → Usuarios: el ✏️ vuelve a abrir el formulario después de guardar o cancelar (antes quedaba
// invisible por la clase .hidden con !important), buscador por nombre/login/Función, nombre de la Función en la etiqueta
// y aviso "vinculado solo por nombre". jsdom con el código REAL.
// Correr con: TZ=America/Argentina/Buenos_Aires node smoke_usuarios.js   (VNG_INDEX opcional)
const {JSDOM}=require('../tests_zzz1/node_modules/jsdom');
const {extraer,html}=require('../tests_zzzzz5/extract_fn');
let ok=0, fail=0;
function t(n,c,x){ if(c) ok++; else { fail++; console.log('❌ '+n+(x!==undefined?' → '+String(x).slice(0,300):'')); } }
// El fragmento real de la sub-pantalla Usuarios (desde el encabezado hasta la lista)
const ini=html.indexOf("} else if(sub==='usuarios'){");
const tpl=html.slice(html.indexOf('wrap.innerHTML=`',ini)+'wrap.innerHTML=`'.length, html.indexOf('<div id="cfg-users-list"></div>`;',ini)+'<div id="cfg-users-list"></div>'.length);
function armar(){
  const dom=new JSDOM('<style>.hidden{display:none!important}</style><div id="wrap"></div>',{runScripts:'outside-only',url:'https://vng.test/'});
  const w=dom.window;
  w.eval(`var cfgEditingUserId=null;
    function svcEsc(t){ return String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').split(String.fromCharCode(34)).join('&quot;'); }
    function isSuperAdmin(){ return true; } function initials(n){ return String(n||'').split(' ').map(function(x){return x[0]||'';}).join('').slice(0,2).toUpperCase(); }
    var currentUser={id:1};
    var S={roles:[{id:'super_admin',name:'Super Admin'},{id:'base1791769199271',name:'Base'},{id:'pastor',name:'Pastor/a'},{id:'facilitador',name:'Facilitador'}],
      groups:[{id:7,name:'Grupo 7 Mujeres'}], ngComunidades:[],
      members:[{id:55,nombre:'Mario',apellido:'Campos',estado:'Activo'},{id:70,nombre:'Cesar',apellido:'Iscala',estado:'Activo'},
        {id:71,nombre:'Jazmin',apellido:'Oballos',estado:'Activo'},{id:72,nombre:'Veronica',apellido:'Pauer',estado:'Activo'},{id:80,nombre:'Ana',apellido:'Nueva',estado:'Activo'}],
      users:[{id:1,name:'Mario Campos',user:'marito73',role:'super_admin',memberId:55},
        {id:2,name:'Cesar Iscala',user:'ciscala',role:'base1791769199271'},
        {id:3,name:'Jazmin Oballos',user:'joballos',role:'base1791769199271'},
        {id:4,name:'Veronica Pauer',user:'vpauer',role:'pastor',memberId:72},
        {id:5,name:'Facilitador Demo',user:'facilitador',role:'facilitador',groupId:7}]};
    ${extraer(['normName','fullName','cfgRenderUsuarios','cfgPoblarMiembrosUsuario','cfgUsuariosBuscar','cfgRenderUsuariosLista','cfgEditUser','cfgOpenNewUser',
      'cfgCloseUserForm','cfgMostrarUserForm','cfgSistemaUI','funcionBaseId','cfgToggleGroupSel'])}
    var cfgUsuariosFiltro='';
    document.getElementById('wrap').innerHTML=\`${tpl}\`;
    cfgRenderUsuarios();`);
  w.HTMLElement.prototype.scrollIntoView=function(){};
  return w;
}
const w=armar(), g=id=>w.document.getElementById(id);
const visible=()=>{ const f=g('cfg-user-form'); return f.style.display!=='none'&&!f.classList.contains('hidden'); };
const filas=()=>[...w.document.querySelectorAll('#cfg-users-list .row')].map(r=>r.textContent.replace(/\s+/g,' '));

t('lista: 5 usuarios y el total arriba',filas().length===5&&/5 usuarios/.test(g('cfg-users-count').textContent));
t('etiqueta con el nombre de la Función (no el id)',filas()[1].indexOf('Base')>=0&&filas()[1].indexOf('base1791769199271')<0,filas()[1]);
t('vinculado por la ficha → ✓',/✓ vinculado a miembro/.test(filas()[3]));
t('vinculado solo por nombre → aviso',/vinculado solo por nombre/.test(filas()[1])&&!/✓/.test(filas()[1]));
t('título sobre la foto en blanco con sombra',/Usuarios del sistema/.test(tpl)&&/color:#fff;text-shadow:0 1px 3px rgba\(0,0,0,\.7\)">Usuarios del sistema/.test(tpl));

// El error: editar, cerrar y volver a editar
w.eval('cfgEditUser(2)');
t('✏️ abre el formulario',visible()&&g('cfg-uf-name').value==='Cesar Iscala');
w.eval('cfgCloseUserForm()');
t('Cancelar lo cierra',!visible());
w.eval('cfgEditUser(3)');
t('✏️ de OTRO usuario después de cerrar: se ve (antes quedaba invisible)',visible()&&g('cfg-uf-name').value==='Jazmin Oballos');
t('al editar, el miembro queda elegido (se vincula por la ficha al guardar)',g('cfg-uf-member').value==='71'&&g('cfg-uf-member').disabled);
w.eval('cfgCloseUserForm(); cfgRenderUsuarios()');
w.eval('cfgEditUser(4)');
t('después de "guardar" (cerrar + volver a listar) también se ve',visible()&&g('cfg-uf-user').value==='vpauer');
w.eval('cfgCloseUserForm()');
w.eval('cfgOpenNewUser()');
const opts=[...g('cfg-uf-member').options].map(o=>o.textContent);
t('Nuevo usuario después de editar: lista completa de miembros sin cuenta',visible()&&!g('cfg-uf-member').disabled&&opts.some(x=>/Ana Nueva/.test(x))&&opts.length===2,opts.join('|'));
t('Nuevo usuario: formulario vacío',g('cfg-uf-name').value===''&&g('cfg-uf-user').value==='');
t('el código ya no agrega la clase hidden al cerrar',!/getElementById\('cfg-user-form'\)\.classList\.add\('hidden'\)/.test(html));

// Buscador
w.eval("cfgUsuariosBuscar('pauer')");
t('buscar por apellido',filas().length===1&&/Veronica Pauer/.test(filas()[0])&&/1 de 5 usuarios/.test(g('cfg-users-count').textContent));
w.eval("cfgUsuariosBuscar('JOBALL')");
t('buscar por login, sin importar mayúsculas',filas().length===1&&/Jazmin/.test(filas()[0]));
w.eval("cfgUsuariosBuscar('base')");
t('buscar por Función',filas().length===2);
w.eval("cfgUsuariosBuscar('jazmín')");
t('buscar sin importar tildes',filas().length===1);
w.eval("cfgUsuariosBuscar('zzz')");
t('sin coincidencias: aviso',/Ningún usuario coincide/.test(g('cfg-users-list').textContent));
w.eval("cfgUsuariosBuscar('pauer'); cfgEditUser(4); cfgCloseUserForm(); cfgRenderUsuarios()");
t('después de editar, la búsqueda se mantiene',filas().length===1);
t('al volver a entrar a Usuarios, el buscador muestra lo buscado',/value="\$\{svcEsc\(cfgUsuariosFiltro\)\}"/.test(tpl));
w.eval("cfgUsuariosBuscar('')");
t('buscador vacío: todos',filas().length===5);

console.log((fail?'❌':'✅')+' smoke_usuarios: '+ok+' OK · '+fail+' fallas');
process.exit(fail?1:0);
