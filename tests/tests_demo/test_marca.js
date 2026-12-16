// MARCA parche 3 (16/12/26): marca por dirección.
// - Iglesia (PROD/DEV): se ve EXACTAMENTE lo de siempre (Vida Nueva, Gerli, Lacarra, VNG) + firma sutil "con tecnología de KMIntegra" en el login.
// - Demo (app-ministerial-demo.vercel.app): todo KMIntegra, logos de /marca/, sin Vida Nueva/Gerli/Lacarra/VNG a la vista.
// Abre la App REAL (sin el módulo de Firebase) en jsdom. Uso: VNG_INDEX=/ruta/index.html node test_marca.js
const fs=require('fs'), path=require('path');
const {JSDOM,VirtualConsole}=require('../tests_zzz1/node_modules/jsdom');
const IDX=process.env.VNG_INDEX||path.join(__dirname,'..','index.html');
const html=fs.readFileSync(IDX,'utf8').replace(/<script type="module">[\s\S]*?<\/script>/,'');
let ok=0, fail=0; const t=(n,c,x)=>{ if(c) ok++; else { fail++; console.log('❌ '+n+(x!==undefined?' → '+String(x).slice(0,240):'')); } };
const fuente=fs.readFileSync(IDX,'utf8');
t('bloque MARCA presente',fuente.indexOf('// ── MARCA (parche 3')>0&&fuente.indexOf('// ── fin MARCA (parche 3) ──')>0);

async function abrir(host){
  const errs=[]; const vc=new VirtualConsole(); vc.on('jsdomError',e=>errs.push(String(e.message||e)));
  const dom=new JSDOM(html,{runScripts:'dangerously',virtualConsole:vc,url:'https://'+host+'/',pretendToBeVisual:true,
    beforeParse(w){ w.alert=()=>{}; w.confirm=()=>true; w.scrollTo=()=>{}; w.Chart=function(){ return {destroy(){},update(){}}; };
      const u=JSON.stringify({id:1,name:'Admin',role:'super_admin',groupId:null,memberId:null}); w.localStorage.setItem('vng_cu',u);
      w.localStorage.setItem('gdv_disc_cursadas',JSON.stringify([{id:1,label:'Discipulado N1 — Martes',estado:'Activo',qrAbierto:true,discipuladorIds:[]}])); w.sessionStorage.setItem('vng_cu',u); }});
  await new Promise(r=>setTimeout(r,1200));
  const w=dom.window, d=w.document, r={errs};
  const ev=ex=>{ try{ return String(w.eval(ex)); }catch(e){ return 'ERROR '+e.message; } };
  r.forms=['buildPublicNuevoForm()','buildPublicDiscInscripcionForm()','buildPublicActualizarForm()'].map(ev);
  r.agenda=ev('buildAgendaHTML()');
  r.validador=ev('vngValidarRespaldo({})');
  try{ w.eval('S.homeConfig=S.homeConfig||{}; nvBienvenidaAbrir()'); r.bienv=(d.getElementById('nv-bienv-txt')||{}).placeholder||''; }catch(e){ r.bienv='ERROR '+e.message; }
  r.title=d.title;
  r.logos=['marca-login-logo','marca-home-logo','marca-topbar-logo'].map(id=>(d.getElementById(id)||{}).src||'');
  r.firma=(d.getElementById('marca-firma')||{style:{}}).style.display;
  r.firmaTxt=(d.getElementById('marca-firma')||{}).textContent||'';
  r.iconos=[...d.querySelectorAll('link[rel~=icon],link[rel=apple-touch-icon]')].map(l=>l.getAttribute('href'));
  r.marca=JSON.parse(ev('JSON.stringify(MARCA)'));
  w.close(); return r;
}
(async()=>{
  for(const host of ['vng-plataforma.vercel.app','vng-plataforma-git-development.vercel.app']){
    const p=await abrir(host);
    t(host+': sin errores',p.errs.length===0,p.errs.join(' | '));
    t(host+': formularios se arman',p.forms.every(f=>f.length>500&&!/^ERROR/.test(f)),p.forms.map(f=>f.slice(0,60)));
    t(host+': form Nuevos con Iglesia Vida Nueva y lema',/>Iglesia Vida Nueva</.test(p.forms[0])&&/Un lugar para crecer en familia · Gerli/.test(p.forms[0]));
    t(host+': form Nuevos con dirección y contacto',/📍 Lacarra 1965, Gerli · Domingos 10:00 y 11:30 hs/.test(p.forms[0])&&/📱 Iglesia Vida Nueva — Lacarra 1965, Gerli/.test(p.forms[0]));
    t(host+': Discipulado y Actualizar con "Iglesia Vida Nueva · Gerli"',/Iglesia Vida Nueva · Gerli/.test(p.forms[1])&&/Iglesia Vida Nueva · Gerli/.test(p.forms[2]));
    t(host+': imágenes de la iglesia en formularios',/data:image\/png;base64/.test(p.forms[0])&&/data:image\/png;base64/.test(p.forms[1])&&!/\/marca\//.test(p.forms.join('')));
    t(host+': Agenda con Auditorio Vida Nueva',/Ej: Auditorio Vida Nueva/.test(p.agenda));
    t(host+': validador dice VNG',p.validador==='El archivo no es un respaldo de VNG.',p.validador);
    t(host+': bienvenida con Vida Nueva',/nos visitaste en Vida Nueva…/.test(p.bienv),p.bienv);
    t(host+': título VNG',p.title==='VNG — Plataforma Ministerial',p.title);
    t(host+': logos de la iglesia (base64)',p.logos.every(s=>/^data:image\//.test(s)),p.logos.map(s=>s.slice(0,30)));
    t(host+': firma KMIntegra visible y sutil',p.firma==='block'&&/con tecnología de KMIntegra/.test(p.firmaTxt.replace(/\s+/g,' ')),p.firma+' '+p.firmaTxt);
    t(host+': sin favicon agregado',p.iconos.length===0,p.iconos);
    t(host+': exportados con prefijo VNG',p.marca.prefijo==='VNG'&&p.marca.demo===false);
  }
  const d=await abrir('app-ministerial-demo.vercel.app');
  t('Demo: sin errores',d.errs.length===0,d.errs.join(' | '));
  t('Demo: formularios se arman',d.forms.every(f=>f.length>500&&!/^ERROR/.test(f)));
  const vis=[...d.forms,d.agenda,d.validador,d.bienv,d.title].join(' ').replace(/data:image\/[a-z]+;base64,[A-Za-z0-9+\/=]+/g,'[IMG]');
  ['Vida Nueva','Gerli','Lacarra','VNG'].forEach(x=>t('Demo: no aparece "'+x+'"',vis.indexOf(x)<0,(vis.match(new RegExp('.{50}'+x+'.{30}'))||[''])[0]));
  t('Demo: ninguna imagen de la iglesia en formularios',vis.indexOf('[IMG]')<0);
  t('Demo: formularios con KMIntegra y su lema',/>KMIntegra</.test(d.forms[0])&&/Conectar · Integrar · Transformar/.test(d.forms[0]));
  t('Demo: símbolo de KMIntegra en formularios',/\/marca\/kmintegra-simbolo-(color|blanco)\.svg/.test(d.forms.join('')));
  t('Demo: título KMIntegra',d.title==='KMIntegra — Plataforma Ministerial',d.title);
  t('Demo: logos de /marca/',/\/marca\/kmintegra-logo-blanco\.svg$/.test(d.logos[0])&&/\/marca\/kmintegra-logo-blanco\.svg$/.test(d.logos[1])&&/\/marca\/kmintegra-simbolo-blanco\.svg$/.test(d.logos[2]),d.logos);
  t('Demo: favicon e ícono',d.iconos.indexOf('/marca/favicon.ico')>=0&&d.iconos.indexOf('/marca/kmintegra-favicon-32.png')>=0&&d.iconos.indexOf('/marca/kmintegra-favicon-180.png')>=0,d.iconos);
  t('Demo: sin firma (ya es todo KMIntegra)',d.firma==='none',d.firma);
  t('Demo: Agenda con Salón principal',/Ej: Salón principal/.test(d.agenda));
  t('Demo: bienvenida neutra',/nos visitaste en nuestra iglesia…/.test(d.bienv),d.bienv);
  t('Demo: validador dice KMIntegra',d.validador==='El archivo no es un respaldo de KMIntegra.',d.validador);
  t('Demo: exportados con prefijo KMI',d.marca.prefijo==='KMI'&&d.marca.demo===true);
  console.log((fail?'❌':'✅')+' test_marca: '+ok+' OK · '+fail+' fallas'); process.exit(fail?1:0);
})();
