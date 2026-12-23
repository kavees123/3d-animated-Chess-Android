// Usage: node release/checks/combat.cjs [--sheet] [--atlases]
const {createCanvas,loadImage}=require('@napi-rs/canvas'),path=require('path'),fs=require('fs'),assert=require('assert/strict');
const draw=require('../app/combat.js');
const atlas=(set,pc)=>set<6?'set'+set:((set>=9?'action'+set:['duel','myth','school'][set-6])+'pnbrqk'[Math.abs(pc)-1]+(pc>0?1:0));
const hall=set=>'hall'+([0,1,2,3,4,5,6,7,8,4,2,0,5,1,6][set]);
const load=key=>loadImage(fs.readFileSync(path.join(__dirname,'../art',key+'.webp')));
const stage=createCanvas(800,800),ctx=stage.getContext('2d'),overview=createCanvas(5*300,3*300),board=overview.getContext('2d');
const timing=[];
(async()=>{
 if(process.argv.includes('--atlases')){
  const sharp=require('sharp');
  for(let set=9;set<15;set++)for(let p=1;p<=6;p++)for(let sign of [-1,1]){
    const key=atlas(set,p*sign),f=path.join(__dirname,'../art',key+'.webp');
    const {data,info}=await sharp(f).raw().toBuffer({resolveWithObject:true});
    assert.equal(info.width,1440);assert.equal(info.height,1600);
    const count=new Array(25).fill(0);
    for(let y=0;y<1600;y++)for(let x=0;x<1440;x++){
     if(data[(y*1440+x)*4+3]>40){
       count[Math.floor(y/320)*5+Math.floor(x/288)]++;
       if(x%288===0||x%288===287||y%320===0||y%320===319)throw Error('clipped '+key);
     }
    }
    assert.ok(Math.min(...count)>1300,'missing frame '+key)
  }
  console.log('Verified 72 transparent atlases / 1800 cells');
 }
 const issue=(s)=>{throw Error('unexpected asset '+s)};
 for(let fx=0;fx<15;fx++){
  const as=fx,ds=[1,3,2,4,5,0,6,8,7,14,9,10,13,12,11][fx];
  const ap=[2,2,4,5,3,2,2,4,5,3,4,2,6,4,2][fx],dp=-[3,4,2,2,2,3,4,1,3,2,2,1,4,2,2][fx];
  const keys=[hall(as),atlas(as,ap),atlas(ds,dp)],images={};
  for(const name of keys)images[name]=await load(name);
  let seen=new Set();
  const dict=new Proxy(images,{get:(obj,key)=>{if(obj[key])seen.add(key);else if(key!=='hall'+as)issue(key);return obj[key]}});
  let samples=new Set();
  for(let variant=0;variant<10;variant++){
    let event={as,ds,ap,dp,fx,variant,quality:variant%4,soft:variant%2!==0,camera:variant%3,seed:variant*10+fx};
    for(let t of [.657,1.394,2.054,2.248,3.208]){
      const start=performance.now();
      draw(ctx,dict,event,t);ctx.getImageData(0,0,1,1);
      timing.push(performance.now()-start);
      if(t===.657)samples.add(require('crypto').createHash('sha256').update(ctx.getImageData(100,200,550,450).data).digest('hex'));
      assert.equal(ctx.globalAlpha,1);
      assert.equal(ctx.getTransform().a,1)
    }
  }
  assert.equal(samples.size,10);assert.equal(seen.size,new Set(keys).size,'missing fighter '+fx);
  const event={as,ds,ap,dp,fx,variant:fx>=9?3:0,camera:1,quality:2,soft:true};
  draw(ctx,dict,event,fx===6?.69:fx===13?1.933:fx===14?1.236:1.584);
  board.drawImage(stage,fx%5*300,Math.floor(fx/5)*300,300,300);
  const stable=()=>{draw(ctx,dict,event,1.422);return ctx.getImageData(0,0,800,800).data};
  event.camera=2;const replay=stable();assert.deepEqual(replay,stable());
  console.log('fx',fx,'passed')
 }
 timing.sort((a,b)=>a-b);
 console.log(timing.length,'frames; median',timing[375].toFixed(2),'ms; p95',timing[712].toFixed(2),'ms on host');
 if(process.argv.includes('--sheet'))fs.writeFileSync(__dirname+'/combat-sheet.jpg',overview.toBuffer('image/jpeg',92))
})()
