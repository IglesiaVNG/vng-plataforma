// Extrae funciones reales del index.html por nombre (respeta strings, comentarios y template literals simples).
// Uso: const {extraer}=require('./extract_fn'); const src=extraer(['agendaGetOcurrencias',...]);
// El index se busca en VNG_INDEX o ../index.html
const fs=require('fs'), path=require('path');
const IDX=process.env.VNG_INDEX||path.join(__dirname,'..','index.html');
const html=fs.readFileSync(IDX,'utf8');

function extraerUna(nombre){
  const re=new RegExp('(^|\\n)((?:async\\s+)?function\\s+'+nombre+'\\s*\\()');
  const m=re.exec(html);
  if(!m) throw new Error('No se encontró la función '+nombre);
  let i=m.index+m[1].length;
  const inicio=i;
  i=html.indexOf('{',html.indexOf(')',i));
  let prof=0, str=null;
  for(;i<html.length;i++){
    const c=html[i], n=html[i+1];
    if(str){
      if(c==='\\'){ i++; continue; }
      if(c===str) str=null;
      continue;
    }
    if(c==='/'&&n==='/'){ i=html.indexOf('\n',i); continue; }
    if(c==='/'&&n==='*'){ i=html.indexOf('*/',i)+1; continue; }
    if(c==='"'||c==="'"||c==='`'){ str=c; continue; }
    if(c==='{') prof++;
    else if(c==='}'){ prof--; if(prof===0) return html.slice(inicio,i+1); }
  }
  throw new Error('Llaves desbalanceadas en '+nombre);
}
function extraer(nombres){ return nombres.map(extraerUna).join('\n\n'); }
module.exports={extraer,html};
