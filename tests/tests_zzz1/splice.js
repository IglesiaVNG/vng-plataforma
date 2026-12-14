// Reemplaza funciones del index.html por las de un archivo (por nombre), y agrega las nuevas al final del bloque Finanzas.
const fs=require('fs'); const {extraer}=require('./extract.js');
const [,, htmlPath, nuevoPath, anclaNuevas]=process.argv;
let html=fs.readFileSync(htmlPath,'utf8'); const nuevo=fs.readFileSync(nuevoPath,'utf8');
const nombres=[...nuevo.matchAll(/^(?:async )?function ([A-Za-z0-9_]+)\(/gm)].map(m=>m[1]);
let agregar=[];
for(const n of nombres){
  const nuevaDef=extraer(nuevo,n);
  let vieja=null; try{ vieja=extraer(html,n); }catch(e){}
  if(vieja){ if(html.split(vieja).length!==2) throw new Error('No única: '+n); html=html.replace(vieja,()=>nuevaDef); console.log('reemplazada',n); }
  else agregar.push(nuevaDef);
}
if(agregar.length){ if(html.split(anclaNuevas).length!==2) throw new Error('ancla'); html=html.replace(anclaNuevas,()=>agregar.join('\n')+'\n'+anclaNuevas); console.log('agregadas',agregar.length); }
fs.writeFileSync(htmlPath,html);
