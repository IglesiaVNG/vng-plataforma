// Smoke: carga la página completa en jsdom (sin el módulo Firebase) y renderiza grilla, Tablero, ficha, Etiquetas e Historial con una persona en Sin respuesta.
const fs=require('fs'),path=require('path'),{JSDOM,VirtualConsole}=require('jsdom');
const IDX=process.env.VNG_INDEX||path.join(__dirname,'..','index.html');
const html=fs.readFileSync(IDX,'utf8');
const errs=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>errs.push(e.message.slice(0,200)));
const dom=new JSDOM(html.replace(/<script type="module"[\s\S]*?<\/script>/,''),{runScripts:'dangerously',virtualConsole:vc,url:'https://x.vercel.app/'});
const w=dom.window; let pass=0,fail=0; const ok=(c,m)=>{if(c)pass++;else{fail++;console.log('  ✗ '+m);}};
setTimeout(()=>{ try{
 w.eval("currentUser={name:'T',role:'super_admin'}; S.members=[{id:11,nombre:'Ana',apellido:'Sosa',condicion:'Nuevo',estado:'Activo',subEstado:'SinRespuesta',fechaRegistro:'01/11/26',subEstadoHistorial:[{de:'Contactado',a:'SinRespuesta',fecha:new Date().toISOString(),autor:'K'}]},{id:12,nombre:'Bea',apellido:'Paz',condicion:'Nuevo',estado:'Activo',fechaRegistro:'02/11/26'}];");
 const g=w.eval("nvColSet='seguimiento'; nvGrillaHTML(S.members,false)");
 ok(g.includes('🔕 Sin respuesta')&&g.includes('🆕 Visita'),'grilla con etiquetas'); ok(g.includes('En la etapa desde'),'columna En la etapa desde');
 const t=w.eval("nvTableroHTML(S.members)"); ok(t.includes('Sin respuesta')&&t.includes('Respondió'),'Tablero');
 w.document.body.insertAdjacentHTML('beforeend','<div id="nv-ficha"></div><div id="nv-ficha-back"></div>');
 w.eval("nvFichaAbrir(11)"); ok(w.document.getElementById('nv-ficha').innerHTML.includes('Respondió'),'ficha con botón Respondió');
 const d=w.document.createElement('div'); w.document.body.appendChild(d); w.__d=d; w.eval('cfgRenderEtiquetas(__d)'); ok(d.innerHTML.includes('Visita'),'Etiquetas con etapas');
 ok(w.eval("histEventos(S.members[0]).some(e=>e.tipo==='etapa'&&e.hora)"),'historial con etapa y hora');
 const gd=w.eval('buildGdVHTML()'); ok(gd.includes('gdv-tab-movimientos'),'GdV con Movimientos'); ok(w.eval('buildNGHTML()').includes("ngTab('movimientos'"),'NG con Movimientos');
}catch(e){fail++;console.log('ERR',e.message)}
 if(errs.length){fail++;console.log('errores de carga',errs);}
 console.log('smoke_zzzzz2: '+pass+' ✅ · '+fail+' ❌'); w.close(); process.exit(fail?1:0);},1500);
