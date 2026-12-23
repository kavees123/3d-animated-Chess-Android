const fs=require('node:fs');
const read=p=>fs.readFileSync(p,'utf8'),base=p=>fs.readFileSync(p).toString('base64');
const fontCSS=[['heading','Rune'],['sans','Body'],['bold','BodyB']].map(([f,a])=>'@font-face{font-family:'+a+';src:url(data:font/ttf;base64,'+base('art/'+f+'.ttf')+') format("truetype");font-weight:400}').join('\n');
const sf={js:base('engine/stockfish.js'),wasm:base('engine/stockfish.wasm'),license:read('engine/Copying.txt'),authors:read('engine/AUTHORS')};
const files=['models','chess','variation','engines','combat','depth','rig','extrarig','bastion','steed','vanguard','royals','awakening','boardfx','boardfight','history','training','ui','play','animation','runtime'];
const js=files.map(i=>read('app/'+i+'.js')).join('\n;\n');
new Function(js);
if(/<\/script/i.test(js))throw Error('Script closing token');
for(const android of [false,true]){
 const dir=android?'android/assets':'offline/dist';fs.mkdirSync(dir,{recursive:true});
 const assets={};
 for(const f of fs.readdirSync('art').sort()){
  const [key,ext]=f.split('.');
  if(!['m4a','webp'].includes(ext)||key.startsWith('knight'))continue;
  if(android){fs.copyFileSync('art/'+f,dir+'/'+f);assets[key]=f}
  else assets[key]='data:'+(ext==='m4a'?'audio/mp4':'image/webp')+';base64,'+base('art/'+f)
 }
 let html=read('app/screen.html').replace('/*FONTS*/',()=>fontCSS).replace('__FISH__',()=>JSON.stringify(sf).replaceAll('<','\\u003c')).replace('__ASSETS__',()=>JSON.stringify(assets)).replace('/*GAME*/',()=>js);
 for(let f of ['heading','sans'])html+='\n<!--\n'+read('art/'+f+'-lic.txt').replaceAll('--','- -')+'\n-->';
 fs.writeFileSync(dir+'/index.html',html);console.log(dir,Buffer.byteLength(html),Object.keys(assets).length)
}
