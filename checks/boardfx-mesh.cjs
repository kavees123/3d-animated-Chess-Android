const {createCanvas}=require('@napi-rs/canvas'),{join}=require('node:path'),fs=require('node:fs');
const js=['models','rig','extrarig','bastion','steed','vanguard','royals','awakening','depth','boardfx','boardfight','ui'].map(x=>fs.readFileSync(join(__dirname,'../app/'+x+'.js'),'utf-8')).join('\n;\n');
const render=new Function('img',js+`
return function(g,fx,t,variant){
 const board=boardStart.slice();for(const j of [11,12,51,52,61,1])board[j]=0;
 const as=fx,ds=[1,3,2,4,5,0,6,8,7,14,9,10,13,12,11][fx];
 const ap=[2,2,4,5,3,2,2,4,5,3,4,2,6,4,2][fx],dp=-[3,4,2,2,2,3,4,1,3,2,2,1,4,2,2][fx];
 const style={fx,variant,as,ds,ap,dp,soft:true,quality:2,camera:1};
 const state={board,from:43,to:28,victim:28,record:{army:[as,ds],b:0}};
 const pic=tableView({position:board,angle:0,flip:false,theme:0,armies:[as,ds],stage:true,quality:2,makeCanvas:img.canvas},g=>{
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){g.fillStyle=(r+c)%2?'#264456':'#efe1c0';g.fillRect(8+c*128,8+r*128,128,128)}
 });
 drawTableBattle(g,{event:style,context:state,pic,duration:4},t/4);
}
`)({canvas:createCanvas});
const image=createCanvas(420,884),g=image.getContext('2d'),sheet=createCanvas(1500,900),ctx=sheet.getContext('2d');
for(let f=0;f<15;f++){
 const t=[1.83,1.823,2.148,1.89,2.11,1.88,2.16,1.84,1.854,2.14,2.162,1.84,1.915,2.164,1.903][f];
 const v=[0,3,7,6,5,2,3,4,8,9,5,1,0,7,6][f];
 g.clearRect(0,0,420,884);render(g,f,t,v);
 ctx.drawImage(image,13,127,394,394,f%5*300,Math.floor(f/5)*300,300,300)
}
fs.writeFileSync(join(__dirname,'boardfx-mesh.jpg'),sheet.toBuffer('image/jpeg',94));
