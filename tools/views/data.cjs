const fs=require('fs'),path=require('path'),f=fs.readFileSync('model/3/light.h','utf8'),src=fs.readFileSync('model/0/fantasy.h','utf8');
const vec=(s)=>[...s.matchAll(/V\(([^()]+)\)/g)].map(a=>a[1].split(',').map(Number));
const v=(n)=>vec(src.split('V '+n+'[6]=')[1].split(';')[0]);
let maps=[...f.matchAll(/const V (?:mc|paint)\[\]=\{([^;]+)\};/g)].map(m=>vec(m[1]));
let colors={p:v('primary'),s:v('secondary'),hot:v('hot'),acc:v('flareMat'),all:[...maps[2],...maps[1],...maps[0]]};
if(colors.all.length!==56)throw Error('missing materials');
const libPath=path.dirname(require.resolve('pako'));
let mods=[],names=new Map();
function make(p){
 if(names.has(p))return names.get(p);const idx=names.size;names.set(p,idx);
 const data=fs.readFileSync(p,'utf8').replace(/require\(['"](\.[^'"]+)['"]\)/g,(_,key)=>'lib('+make(require.resolve(path.resolve(path.dirname(p),key)))+')');
 mods[idx]='function(module,exports,lib){\n'+data+'\n}';return idx
}
make(require.resolve('pako/lib/inflate.js'));
const libcode='const inflateShape=(()=>{const defs=['+mods.join(',')+'],mem=[];function lib(i){if(!mem[i]){const m=mem[i]={exports:{}};defs[i](m,m.exports,lib)}return mem[i].exports}return lib(0).inflate})();\n';
const pack=fs.readFileSync('model/figures.json','utf8');
module.exports='/*\n'+fs.readFileSync(libPath+'/LICENSE','utf8')+'\n*/\n'+libcode+'const courtColors='+JSON.stringify(colors)+',figureSource='+pack+';\n';
