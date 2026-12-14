// Control "texto sobre la foto" (zzzzzz1): recorre las pantallas del Cronograma con jsdom y marca todo texto que quede
// directamente sobre la foto de fondo (sin una tarjeta, botón o campo claro debajo) y que no esté en blanco.
// Regla (decidida 09/12 y reforzada 14/12/26): fuera de las tarjetas, blanco con sombra. Correr: node smoke_foto_textos.js
const {JSDOM}=require('../tests_zzz1/node_modules/jsdom');
const fs=require('fs');
const src=fs.readFileSync(__dirname+'/smoke_ensayos_13.js','utf8');
const armarSrc=src.slice(src.indexOf('const REGION='),src.indexOf("const q=(w,s)=>"));
const {extraer,html}=require('../tests_zzzzz5/extract_fn');
eval(armarSrc.replace('function armar(','global.armar=function(').replace(/\n  return w;\n\}/,'\n  return w;\n};'));
let ok=0, fail=0, hallados=[];
const CLARO=/background(-color)?:\s*(#fff\b|#ffffff|#f[0-9a-f]{2,5}\b|#e[0-9a-f]{5}|white|rgba\(255,\s*255,\s*255)/i;
function revisar(w, pantalla){
  const raiz=w.document.getElementById('crono-content'); if(!raiz) return;
  const walker=w.document.createTreeWalker(raiz, 4);
  let n;
  while((n=walker.nextNode())){
    const t=n.textContent.replace(/\s+/g,' ').trim(); if(!t) continue;
    let el=n.parentElement, sobreClaro=false, color='';
    for(let a=el; a&&a!==raiz.parentElement; a=a.parentElement){
      const st=a.getAttribute('style')||'';
      if(!color){ const m=st.match(/(?:^|;)\s*color:\s*([^;]+)/i); if(m) color=m[1].trim(); }
      if(CLARO.test(st)||/^(BUTTON|SELECT|OPTION|INPUT|TEXTAREA)$/.test(a.tagName)||(a.classList&&(a.classList.contains('btn')||a.classList.contains('card')))){ sobreClaro=true; break; }
      if(a===raiz) break;
    }
    if(sobreClaro) continue;
    if(/^#fff(fff)?$|^white$/i.test(color)) { ok++; continue; }
    fail++; hallados.push(pantalla+': "'+t.slice(0,70)+'" ('+(color||'sin color propio')+')');
  }
}
const LPP={usuario:{id:2,name:'César',memberId:56},roles:['lp1'],rolesPerm:{lp1:{crono_asignar_adoracion:'ejecuta',crono_orden_editar:'ejecuta',crono_canciones:'ejecuta',crono_config:'ejecuta'}},moduloActivo:true};
const w=armar(LPP); w.eval('openAdoracion()');
[['involucrados',"cronoIr('involucrados')"],['involucrados Mes',"cronoSetVista('mes')"],['orden',"cronoSetVista('prox4');cronoIr('orden')"],
 ['orden de una celebración',"cronoAbrirOrden&&cronoAbrirOrden('cel_2026-12-20_1000')"],['ensayos',"cronoIr('ensayos')"],
 ['un ensayo',"cronoAbrirEnsayo('ens_cel_2026-12-20_1000')"],['canciones',"cronoIr('canciones')"],['alta de eventos',"cronoAltaAbrir()"],['tareas',"cronoIr('tareas')"]]
 .forEach(([p,c])=>{ try{ w.eval(c); }catch(e){ hallados.push(p+': no se pudo abrir ('+e.message+')'); return; } revisar(w,p); });
hallados.forEach(h=>console.log('❌ '+h));
console.log((fail?'❌':'✅')+' smoke_foto_textos: '+ok+' OK · '+fail+' fallas');
process.exit(fail?1:0);
