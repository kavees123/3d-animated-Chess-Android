const fs=require('fs'),can=require('@napi-rs/canvas');
const source=['models','chess','variation','combat','depth','rig','extrarig','bastion','steed','vanguard','royals','awakening','boardfx','boardfight','training','history','ui','play','animation'].map(f=>fs.readFileSync('app/'+f+'.js','utf8')).join('\n;\n');
const doc={hidden:false,getElementById:()=>can.createCanvas(840,1768),createElement:()=>can.createCanvas(800,800)};
module.exports=async function prepare(){
 const img={canvas:can.createCanvas},load=async(k,to)=>{to[k]=await can.loadImage('art/'+k+'.webp')};
 for(const [n,f] of [['heading','Rune'],['sans','Body'],['bold','BodyB']])can.GlobalFonts.registerFromPath('art/'+n+'.ttf',f);
 await Promise.all(['title','map',...Array.from({length:15},(_,i)=>'set'+i)].map(k=>load(k,img)));
 return new Function('document','can','img','loadImage',source+`
 const window={},navigator={},paint=()=>{},localStorage={setItem(){},getItem(){return null}},notice=()=>{},credits=()=>{},modal=()=>{},exportGame=()=>{};
 const panel={open:false},requestAnimationFrame=()=>{};
 const canvas=can.createCanvas(840,1768),g=canvas.getContext('2d');g.scale(2,2);
 const output=can.createCanvas(840,1768),q=output.getContext('2d');q.scale(2,2);
 let targets=[];
 function draw(){targets=[];s.removeHits=()=>targets=[];render(g,img,s,can.Path2D,b=>targets.push(b))}
 function click(button){const b=targets.find(b=>b.label===button);if(!b)throw Error('Missing '+button);b.cb();draw()}
 function setup(opts={}){
  disposeScene();loadProfile(0);Object.assign(s,{local:true,quality:3,camera:1,tilt:0,music:false,sound:false,army:[6,6],sideFX:[6,6]},opts);
  startMatch(null);if(opts.flip)s.flip=true;draw()
 }
 function frame(p=0,t=0){
  q.drawImage(canvas,0,0,420,884);clearFX();
  const a=motion;
  if(a?.type==='duel'){
   if(a.onBoard)drawTableBattle(fxg,a,p);
   else {drawDuel(duelCanvas.getContext('2d'),a.images,a.event,p*a.duration);fxg.drawImage(duelCanvas,0,131,420,420)}
  }else if(a?.type==='step')travel(a,p);
  else if(a?.type==='cue')ruleCue(a,p);
  else if(s.view===4)ambient(t*1000);
  q.drawImage(surface,0,0,420,884);
  return output
 }
 function move(code,v){
  let m=legal.find(m=>game.id(m)===code);if(!m)throw Error('Illegal '+code);
  commit(m);
  if(v!=null&&motion?.event){motion.event.variant=v;s.match.events.at(-1).variant=v}
  draw();return motion
 }
 function prepareMoves(seq){s.skip=true;for(const code of seq.split(' ')){const m=legal.find(m=>game.id(m)===code);if(!m)throw Error('Illegal '+code);commit(m)}s.skip=false;draw()}
 function play(seq){const prev=s.skip;s.skip=true;for(let c of seq.split(' '))move(c);s.skip=prev;draw()}
 function end(){afterScene();draw()}
 function select(sq){tapSquare(game.at(sq));draw()}
 function ctl(sq){return targets.find(b=>b.label===sq)}
 function point(sq){return livePoint(game.at(sq))}
 return {s,setup,draw,prepareMoves,A,roles,titles,themes,FX,accents,namesFX,img,frame,move,play,end,click,point,ctl,select,get:()=>motion,cursor:q,preview:previewBattle,fightPath,loc:()=>pos,targets:()=>targets,game,playReplay}
 `)(doc,can,img,load)
}
if(require.main===module)(async()=>{
 const v=await module.exports(),panel=can.createCanvas(1450,1350),g=panel.getContext('2d');
 const times=[.18,.74,1.18,1.82,2.21,2.66,3.12];
 const fights=[
 [[6,6],0,'e2e4 d7d5','e4d5',3,0],
 [[7,6],1,'e2e4 d7d5 e4d5','d8d5',1,0],
 [[12,13],0,'e2e4 d7d5','e4d5',2,0],
 [[7,13],0,'e2e4 e7e5 g1f3 b8c6 f1c4 g8f6','c4f7',5,1],
 [[14,10],1,'e2e4 d7d5','e4d5',6,2]];
 if(process.argv[2]==='alt')fights.splice(0,5,...[
 [[6,7],1,'e2e4 d7d5 e4d5','d8d5',8,0],
 [[12,13],1,'e2e4 d7d5 e4d5','d8d5',6,0],
 [[6,6],1,'e2e4 e7e5 g1f3 b8c6 f1c4 g8f6','c4f7',2,0],
 [[7,6],0,'e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 f1b5 b8c6','b5c6',7,1],
 [[0,1],0,'e2e4 d7d5','e4d5',1,10]]);
 for(const [n,[army,tilt,seq,code,variant,b]] of fights.entries()){
  v.setup({army,sideFX:army,tilt,b});v.play(seq);const m=v.move(code,variant);
  const shots=[times[0],times[1],times[2],m.event.fx===6?1.8:1.7,m.event.fx===6?2.218:2.02,m.event.fx===6?2.49:2.27,3.12];
  for(let [i,t] of shots.entries()){
   const image=v.frame(t/m.duration);
   if(i<5)g.drawImage(image,0,218,840,850,i*290,n*270,290,290);
   if(i===4&&n===0)fs.writeFileSync('checks/sample-game.jpg',image.toBuffer('image/jpeg',93))
  }
 }
 fs.writeFileSync('checks/board-'+(process.argv[2]||'all')+'.jpg',panel.toBuffer('image/jpeg',92))
})().catch(e=>{console.error(e.stack.slice(0,650));process.exit(1)})
