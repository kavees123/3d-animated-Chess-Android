// Run node release/checks/boardfx.cjs [--sheet] for projected effect regression.
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const {join}=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const draw=require('../app/boardfx.js');
const canvas=createCanvas(420,420),g=canvas.getContext('2d');
const all=createCanvas(300*5,300*3),sheet=all.getContext('2d');
const samples=[];
const get=(index)=>loadImage(fs.readFileSync(join(__dirname,'../art/set'+index+'.webp')));
const alpha=(t,h)=>Math.max(0,Math.min(1,1-(t-h-.24)/.46));
function frame(fx,variant,t,k=2,images){
 const H=fx===6?2.22:2.02,dt=t-H;
 const project=(x,y,z=0)=>{
  assert.ok(Number.isFinite(x+y+z));
  const w=95/(1+.055*y-.047*z);
  return [210+x*w,243-(y*.59+z*.81)*w,w]
 };
 const X=fx===6?.46:.635;
 const event={fx,variant,ap:3,dp:-2,as:fx,ds:(fx+1)%15,camera:1};
 const state={t,p:t/4,project,from:[-1.5,.5,0],to:[.5,.5,0],att:[-X,.15,0],def:[X,-.12,0],hits:variant===3?[.41,.66,1.25,H]:[.66,1.25,H],impact:H,quality:k,soft:variant%2===0,alpha:alpha(t,H)};
 g.clearRect(0,0,420,420);
 if(images){
  for(let y=-5;y<=5;y++)for(let x=-5;x<=5;x++){
   const p=(a,b)=>project(x+a,y+b);
   g.fillStyle=(x+y)%2?'#233b52':'#c1ae89';g.strokeStyle='#0e1b2a';g.lineWidth=1.6;
   g.beginPath();for(let a of [p(0,0),p(1,0),p(1,1),p(0,1)])g.lineTo(...a.slice(0,2));
   g.closePath();g.fill();g.stroke()
  }
 }
 const start=performance.now();
 for(let front of [false,true]){
  draw(g,event,state,front);
  if(!front&&images){
   for(const [actor,which,role] of [[state.att,0,2],[state.def,1,1]]){
    const [x,y,s]=project(...actor);
    g.globalAlpha=which?state.alpha:1;
    g.fillStyle='#00000080';g.beginPath();g.ellipse(x,y,s*.36,s*.137,0,0,Math.PI*2);g.fill();
    g.drawImage(images[which],role*300,which?0:372,300,372,x-s*.56,y-s*1.34,s*1.12,s*1.39);
   }
   g.globalAlpha=1
  }
 }
 assert.equal(g.globalAlpha,1);assert.equal(g.globalCompositeOperation,'source-over');
 assert.equal(g.getTransform().a,1);
 g.getImageData(0,0,1,1);
 samples.push(performance.now()-start);
}
(async()=>{
 for(let f=0;f<15;f++){
  for(let v=0;v<10;v++){
   for(let t of [0,.52,.698,.92,1.29,1.626,1.88,2.038,2.3,2.76,3.14,3.82,4])frame(f,v,t,v%4)
  }
  if(process.argv.includes('--sheet')){
   const images=await Promise.all([get(f),get((f+1)%15)]);
   frame(f,[0,3,7,6,5,2,3,4,8,9,5,1,0,7,6][f],
    [1.921,1.999,2.218,1.976,2.14,1.964,2.23,1.974,1.884,2.133,2.166,1.911,1.925,2.181,1.984][f],2,images);
   sheet.drawImage(canvas,f%5*300,Math.floor(f/5)*300,300,300)
  }
  frame(f,0,2.023);const before=g.getImageData(0,0,420,420).data;
  frame(f,0,2.023);const after=g.getImageData(0,0,420,420).data;
  assert.deepEqual(before,after);assert.ok(before.some(n=>n!==0))
 }
 samples.sort((a,b)=>a-b);
 console.log('Frames',samples.length,'ms median',samples[samples.length>>1].toFixed(3),'p95',samples[Math.floor(samples.length*.95)].toFixed(3));
 if(process.argv.includes('--sheet'))fs.writeFileSync(join(__dirname,'boardfx-sheet.jpg'),all.toBuffer('image/jpeg',93))
})().catch(e=>{console.error(e);process.exitCode=1});
