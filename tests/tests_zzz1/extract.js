// Extrae funciones/declaraciones reales del archivo por nombre (conteo de llaves, respetando strings simples)
const fs=require('fs');
function extraer(src, nombre){
  const pats=['async function '+nombre+'(','function '+nombre+'(','var '+nombre+'=','const '+nombre+'=','let '+nombre+'='];
  let i=-1; for(const p of pats){ const k=src.indexOf(p); if(k>=0&&(i<0||k<i)) i=k; }
  if(i<0) throw new Error('No encontré '+nombre);
  let j=src.indexOf('{',i), d=0, k=j, q=null;
  const semi=src.indexOf(';',i);
  if(semi>=0&&semi<j&&!src.slice(i,j).includes('function')) return src.slice(i,semi+1);
  for(;k<src.length;k++){
    const c=src[k], pc=src[k-1];
    if(q){ if(c===q&&pc!=='\\') q=null; continue; }
    if(c==='"'||c==="'"||c==='`'){ q=c; continue; }
    if(c==='/'&&src[k+1]==='/'){ k=src.indexOf('\n',k); continue; }
    if(c==='{') d++; else if(c==='}'){ d--; if(d===0) break; }
  }
  return src.slice(i,k+1);
}
// Ubicación del index.html: variable VNG_INDEX, o ../index.html junto a esta carpeta, o /home/claude/vng/index.html
const path=require('path');
const cand=[process.env.VNG_INDEX, path.join(__dirname,'..','index.html'), '/home/claude/vng/index.html'].filter(Boolean);
const htmlPath=cand.find(p=>fs.existsSync(p));
if(!htmlPath) throw new Error('No encuentro index.html: poné VNG_INDEX=/ruta/al/index.html');
const html=fs.readFileSync(htmlPath,'utf8');
// Bloques <script>: el módulo de Firebase (type="module") y el principal (el script común más grande)
const bloques=[...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)].map(x=>({mod:/module/.test(x[1]),src:x[2]})).filter(b=>b.src.length>1000);
const fb=(bloques.find(b=>b.mod)||{}).src||'';
const main=bloques.filter(b=>!b.mod).sort((a,b)=>b.src.length-a.src.length)[0].src;
module.exports={extraer, main, fb, html, htmlPath};
