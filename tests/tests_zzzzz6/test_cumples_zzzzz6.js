// Cumpleaños del Inicio: una fecha de nacimiento imposible no aparece (antes: "En -9 días").
// Correr con: TZ=America/Argentina/Buenos_Aires node test_cumples_zzzzz6.js
const {JSDOM}=require('../tests_zzz1/node_modules/jsdom');
const {extraer}=require('../tests_zzzzz5/extract_fn');
let ok=0, fail=0;
function t(n,c,x){ if(c) ok++; else { fail++; console.log('❌ '+n+(x!==undefined?' → '+String(x).slice(0,300):'')); } }
function correr(hoyISO, miembros){
  const dom=new JSDOM('<div id="home-cumple-wrap"></div>',{runScripts:'outside-only',url:'https://vng.test/'});
  const w=dom.window;
  w.eval('var _H=new Date("'+hoyISO+'T12:00:00"); var _D=Date; Date=function(){ return arguments.length?new (Function.prototype.bind.apply(_D,[null].concat([].slice.call(arguments))))():new _D(_H.getTime()); }; Date.now=function(){return _H.getTime();};'
    +extraer(['renderHomeCumples'])+'\nfunction homeConfigDias(k,d){return 15;}\nvar S={groups:[],members:'+JSON.stringify(miembros)+'};');
  w.eval('renderHomeCumples()');
  return w.document.getElementById('home-cumple-wrap').textContent;
}
const M=(n,f)=>({nombre:n,apellido:'X',fnac:f,estado:'Activo'});
const txt=correr('2026-12-09',[M('Alicia','00/00/38'),M('Homero','15/22/08'),M('Diana','09/12/14'),M('Marcela','12/12/01'),M('Bisiesto','29/02/00'),M('Iso','1990-12-20')]);
t('fecha 00/00 no aparece',!/Alicia/.test(txt),txt);
t('mes 22 no aparece',!/Homero/.test(txt),txt);
t('sin días negativos',!/-\d+ d/.test(txt),txt);
t('hoy sigue apareciendo',/Diana/.test(txt)&&/HOY/.test(txt),txt);
t('en 3 días sigue apareciendo',/Marcela/.test(txt)&&/3 d/.test(txt),txt);
t('formato AAAA-MM-DD sigue andando',/Iso/.test(txt),txt);
const feb=correr('2028-02-20',[M('Bisiesto','29/02/00')]);
t('29/02 no se descarta',/Bisiesto/.test(feb),feb);
console.log((fail?'❌':'✅')+' test_cumples_zzzzz6: '+ok+' OK · '+fail+' fallas');
process.exit(fail?1:0);
