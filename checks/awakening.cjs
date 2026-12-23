// Verify all moving models, including non-rigid joint motion, both sides,
// all 15 armies and the second rendering path in the separate arena.
const fs=require('fs'),can=require('@napi-rs/canvas'),assert=require('node:assert/strict');
const parts=['models','depth','rig','extrarig','bastion','steed','vanguard','royals','awakening','combat'];
const {battleMesh,arenaActor,drawDuel}=new Function('img',parts.map(n=>fs.readFileSync('app/'+n+'.js','utf8')).join('\n;\n')+'\nreturn {battleMesh,arenaActor,drawDuel}')({canvas:can.createCanvas});
const {hypot,abs,min,max}=Math,marks=[0,4.3,9,13.7,18,22.1,27,31.31,36,41,45,48.5,54];
function run(){
 let frames=0,shapes=0,count=0,rigid=[];
 for(let army=0;army<15;army++)for(let role=0;role<6;role++)for(let white of [false,true]){
  let ref,delta=0,amount=0;
  for(let t of marks){
   const m=battleMesh(army,role,white,t),{pos,norm,ind,materials,hdr,ao}=m;
   assert.equal(pos.length,3*materials.length);assert.equal(norm.length,pos.length);assert.equal(ao.length,materials.length);
   if(!t){
    ref=pos.slice();shapes++;
    assert(ind.length%3===0&&ind.every(k=>k<materials.length));
    assert(materials.every(x=>x<105)&&hdr.length===6&&hdr.every(Number.isFinite))
   }
   const len=pos.length;
   for(let i=0;i<len;i+=3){
    const l=norm[i]**2+norm[i+1]**2+norm[i+2]**2;
    if(!Number.isFinite(pos[i]+pos[i+1]+pos[i+2]+l)||abs(l-1)>.019)throw Error('Invalid normals or coordinates '+[army,role,white,t,i,l]);
    if(army<6&&pos[i+2]<-.003)throw Error('Below ground '+[army,role,white,t,pos[i+2]]);
    if(i%111===0){
     const j=(i+3*Math.floor(len/7))%len;
     const d=p=>hypot(p[i]-p[j],p[i+1]-p[j+1],p[i+2]-p[j+2]);
     delta=max(delta,abs(d(ref)-d(pos)));
     amount=max(amount,abs(ref[i]-pos[i]),abs(ref[i+2]-pos[i+2]))
    }
    count++
   }
   frames++
  }
  if(delta<.004)rigid.push([army,role,white,delta]);
  assert(amount>.06,'Insufficient movement '+[army,role])
 }
 console.log(shapes,'colored models,',frames,'poses and',count,'vertices tested. Rigid:',JSON.stringify(rigid));
 assert(!rigid.length)
}
async function arena(){
 const sheet=can.createCanvas(1188,792),g=sheet.getContext('2d'),target=can.createCanvas(640,640),ctx=target.getContext('2d');
 for(let id=0;id<6;id++){
  const images={};images['hall'+id]=await can.loadImage('art/hall'+id+'.webp');
  for(let type=0;type<6;type++){
   let e={as:id,ds:id,ap:type+1,dp:-(type+3)%5-1,fx:id,variant:3,quality:2,camera:1,soft:true};
   for(let t of [0,9,18,27,36,45,54]){
    let frame=arenaActor(e,true,id,e.ap,t,2),buf=frame.canvas.data();
    assert(buf.some((v,j)=>j%4===3&&v!==0));
    let touch=0,w=frame.canvas.width,h=frame.canvas.height;
    for(let y=0;y<h;y++)touch+=buf[y*w*4+3]+buf[4*(y*w+w-1)+3];
    for(let x=0;x<w;x++)touch+=buf[4*x+3]+buf[4*((h-1)*w+x)+3];
    if(touch)console.log('Canvas crop',id,type,t,touch)
   }
   drawDuel(ctx,images,e,1.81);
   if(type===id)g.drawImage(target,(id%3)*396,Math.floor(id/3)*396,396,396)
  }
 }
 fs.writeFileSync('checks/arena22.jpg',sheet.toBuffer('image/jpeg',94));
 console.log('Verified alternate arena for all 36 new combat forms.')
}
(async()=>{run();await arena()})().catch(e=>{console.error(e.stack.slice(0,570));process.exit(1)})
