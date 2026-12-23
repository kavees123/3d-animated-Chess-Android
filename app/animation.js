// Board travel, capture playback and rule-specific cues form one timeline.
const surface=document.getElementById('motion'),fxg=surface.getContext('2d'),duelCanvas=document.createElement('canvas');
const speedValue=()=>[.5,1,1.5,2,3][s.spd];
let music,track,noise,userGesture=false,previousFrame=0,weatherAt=0;
const playClip=a=>{try{a.play()?.catch(()=>{})}catch{}};
function syncMusic(){
 let wanted=[4,13].includes(s.view)&&s.match?.mission!=null?'realm'+s.match.mission:'theme';
 if(track!==wanted){music?.pause();track=wanted;music=new Audio(pack[track]);music.loop=true}
 music.volume=(s.mv??40)/100*(motion?.type==='duel'?.18:.36);
 if(s.music&&userGesture&&!suspended&&!document.hidden){if(music.paused)playClip(music)}else music.pause();
 if(noise){noise.muted=!s.sound;noise.volume=(s.ev??80)/100;noise.playbackRate=speedValue()}
}
function playSound(name){
 noise?.pause();if(!s.sound||suspended||document.hidden)return;
 noise=new Audio(pack[name]);noise.playbackRate=speedValue();noise.volume=(s.ev??80)/100;playClip(noise)
}
function vibrate(){
 if(!s.vib)return;
 try{if(window.RuneDevice)RuneDevice.haptic();else navigator.vibrate?.(30)}catch{}
}
function playReplay(r,i){
 let e=r.events?.[i];if(!e){notice('This move has no capture.');return}
 let before=game.init(),m;
 for(let j=0;j<=i;j++){
  m=game.legal(before).find(o=>game.id(o)===r.plies[j]);
  if(!m){notice('This move could not be reconstructed.');return}
  if(j<i)before=game.next(before,m)
 }
 playDuel(e,false,[],battlePosition(before.b,m,r,i+1))
}
function playDuel(event,live,cues=[],context=null){
 const e={...event,camera:s.camera,soft:s.soft,quality:s.save?0:s.quality};
 const act=motion={type:'duel',event:e,returnTo:live?4:s.view,live,cues,elapsed:0,duration:e.fx===6?3.58:4,images:Object.create(img),impacts:e.fx===6?[.694,1.414,2.22]:[2.02],context};
 act.audio=[0,1,2,3,4,5,6,7,8,4,2,0,5,1,6][e.fx];
 setBattleMode(act,!!(s.boardFights&&s.depth&&context))
}
function setBattleMode(act,board){
 clearFX();previousFrame=0;
 act.onBoard=board;s.view=board?4:13;
 if(board){
  act.ready=true;
  if(act.started&&noise&&noise.paused&&!suspended&&!document.hidden&&s.sound)playClip(noise);
  return
 }
 if(act.arenaReady){act.ready=true;return}
 act.ready=false;const e=act.event;
 if(act.loading)return;
 act.loading=true;
 if(act.started)noise?.pause();
 duelCanvas.width=duelCanvas.height=[480,640,800,920][e.quality];
 const need=['hall'+[0,1,2,3,4,5,6,7,8,4,2,0,5,1,6][e.as]];
 for(let [id,p] of [[e.as,e.ap],[e.ds,e.dp]])if(id>=6)need.push((id>=9?'action'+id:['duel','myth','school'][id-6])+'pnbrqk'[Math.abs(p)-1]+(p>0?1:0));
 Promise.all(need.map(k=>loadImage(k,act.images))).then(()=>{
  if(motion!==act)return;
  act.arenaReady=true;act.loading=false;
  if(!act.onBoard){
   act.ready=true;previousFrame=0;
   if(act.started&&noise&&!suspended&&!document.hidden){try{noise.currentTime=act.elapsed}catch{}playClip(noise)}
  }
 }).catch(()=>{act.loading=false;if(motion===act&&!act.onBoard){notice('Could not open this fight.');finishScene();paint()}})
}
function toggleBattleMode(){
 s.boardFights=!s.boardFights;
 if(motion?.type==='duel'&&motion.context&&s.depth)setBattleMode(motion,s.boardFights)
 else if(motion?.type==='step'&&motion.context&&s.depth&&s.boardFights){
  const a=motion;disposeScene();playDuel(a.event,true,a.cues,a.context)
 }
}
function clearFX(){fxg.setTransform(2,0,0,2,0,0);fxg.clearRect(0,0,420,884)}
function disposeScene(){
 if(motion?.type==='duel'){noise?.pause();duelCanvas.width=duelCanvas.height=1}
 motion=null;previousFrame=0;clearFX()
}
function finishScene(){
 const a=motion;if(!a)return;
 disposeScene();s.view=a.returnTo??4;
 if(a.live&&s.match?.result)endDialog()
}
function afterScene(){
 const a=motion;if(!a)return;
 if(a.type==='step'){
  playSound('move');
  if(a.event){playDuel(a.event,true,a.cues,a.context);paint();return}
 }
 if(a.cues?.length&&!s.skip){
  const cue=a.cues.shift();disposeScene();showMatch();
  motion={type:'cue',cue,cues:a.cues,live:true,elapsed:0,ready:true,caption:cue.title,duration:[4,9].includes(cue.index)?1.32:.78};
  paint();return
 }
 finishScene();paint()
}
// Extract the actual projected model for a move so it matches the other pieces
// at both endpoints. The flat view uses the corresponding painted artwork.
function getModel(a,pc,from){
 let q=s.save?0:s.quality,w=[540,688,864,1152][q],d=s.flip?-1:1,r=s.match;
 let key=[w,d,s.tilt,r.army[sideIndex(pc)],Math.abs(pc)-1,pc>0,from%8-3.5,3.5-(from>>3)].join('/');
 if(a.models?.[key])return a.models[key];
 let v=stamps.get(key);if(!v)return;
 let x0=w,x1=0,y0=w,y1=0;
 for(let p of v.index){let x=p%w,y=Math.floor(p/w);x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1)}
 if(x1<x0)return;
 let ww=x1-x0+1,hh=y1-y0+1,c=img.canvas(ww,hh),ctx=c.getContext('2d'),im=ctx.createImageData(ww,hh),b=new Uint32Array(im.data.buffer);
 for(let j=0;j<v.index.length;j++){let p=v.index[j];b[(Math.floor(p/w)-y0)*ww+p%w-x0]=v.color[j]}
 ctx.putImageData(im,0,0);const [x,y,k]=tiltLens(s.tilt,s.flip,w).square(from);
 a.models??={};return a.models[key]={c,x:(x0-x)/k,y:(y0-y)/k,w:ww/k,h:hh/k}
}
function travel(a,p){
 let u=p*p*(3-2*p),g=fxg;
 for(let [pc,from,to] of a.moves){
  let [x,y,w]=livePoint(from),[xx,yy,ww]=livePoint(to),size=w+(ww-w)*u;
  let arc=Math.sin(p*Math.PI),cx=x+(xx-x)*u,cy=y+(yy-y)*u;
  g.fillStyle='#03121b77';g.beginPath();g.ellipse(cx,cy+size*(s.depth?.05:.28),size*.35,size*.106,0,0,7);g.fill();
  cy-=size*arc*(Math.abs(pc)===2?.87:.17);
  let model=s.depth&&getModel(a,pc,from);
  if(model)g.drawImage(model.c,cx+model.x*size,cy+model.y*size,model.w*size,model.h*size);
  else{const k=Math.abs(pc)-1,atlas=img['set'+s.match.army[sideIndex(pc)]];
   size*=k===0?.91:1.01;g.drawImage(atlas,k*300,pc>0?372:0,300,372,cx-size/2,cy-size*(s.depth?.84:.49),size,size*1.03)}
 }
}
function ruleCue(a,p){
 const g=fxg,{at,index}=a.cue,t=Math.sin(p*Math.PI),[x,y,size]=livePoint(at);
 let col=[3,4,6].includes(index)?'#ff6845':index===5?'#84caff':index===1?'#82ffeb':'#ffcf62';
 g.save();g.globalAlpha=t;g.strokeStyle=col;g.fillStyle=col;g.lineWidth=2.7;g.shadowColor=col;g.shadowBlur=8;
 function ring(cx,cy,r){g.beginPath();g.ellipse(cx,cy,r,r*(s.depth?.68:1),0,0,Math.PI*2);g.stroke()}
 if(index===9||index===5){
  for(let i=0;i<64;i++){const v=pos.b[i];if(!v||index===9&&v*pos.side>0)continue;let [a,b,d]=livePoint(i);ring(a,b,d*(.46-.18*t))}
 }else{
  ring(x,y,size*(.5+.22*t));
  if(index===6)ring(x,y,size*(.65+.29*t));
  if(index===7||index===4){
   g.translate(x,y-size*1.5*(1-p));g.rotate(p*.62);
   g.beginPath();for(let [i,j] of [[-.36,-.2],[-.18,0],[0,-.31],[.18,0],[.36,-.2],[.29,.21],[-.29,.21]])g.lineTo(i*size,j*size);
   g.closePath();g.fill()
  }else if([1,2,8].includes(index)){
   for(let j=0;j<18;j++){let b=j*2.4+p*2;g.fillRect(x+size*Math.cos(b)*.5,y+size*(Math.sin(b)*.33-p),2.5,4)}
  }
 }
 g.restore()
}
function ambient(t){
 if(s.view!==4||!s.weather||s.save||s.skip||s.chooseAngle||panel.open)return;
 const g=fxg,k=s.match.b;if(k===11||k===10)return;
 g.save();g.fillStyle=themes[k][3];g.strokeStyle=themes[k][3];g.lineWidth=.8;
 for(let i=0;i<26;i++){
  let p=((t*.00007*(1+i%4*.13)+i*.637)%1),x=(i*93%406)+7+5*Math.sin(p*6+i);
  let y=125+388*([3,4,5,7].includes(k)?1-p:p);
  g.globalAlpha=(.19+.38*Math.sin(Math.PI*p))*(x>30&&x<390?.65:1);
  g.beginPath();g.ellipse(x,y,i%3+.6,k===9||k===1?.85:i%3+.6,Math.PI*p+i,0,7);if(k===4)g.stroke();else g.fill()
 }g.restore()
}
function drawFrame(t){
 requestAnimationFrame(drawFrame);
 if(suspended||document.hidden||panel.open||s.chooseAngle){previousFrame=0;return}
 const a=motion;
 if(!a){if(t-weatherAt>74&&s.view===4){weatherAt=t;clearFX();ambient(t)}return}
 if(!a.ready)return;
 if(previousFrame&&t-previousFrame<(s.save?39:13))return;
 if(a.type==='duel'&&!a.started){playSound(a.audio);a.started=true}
 a.elapsed+=previousFrame?Math.min(.24,(t-previousFrame)/1000)*speedValue():0;previousFrame=t;
 const p=Math.min(1,a.elapsed/a.duration);clearFX();
 if(a.type==='step')travel(a,p);
 if(a.type==='cue')ruleCue(a,p);
 if(a.type==='duel'){
  if(a.onBoard)drawTableBattle(fxg,a,p);else{
  drawDuel(duelCanvas.getContext('2d'),a.images,a.event,a.elapsed);
  fxg.drawImage(duelCanvas,0,131,420,420);
  fxg.fillStyle='#efc57f';fxg.fillRect(0,550,420*p,2);}
  if(a.elapsed>=a.impacts[0]){a.impacts.shift();vibrate()}
 }
 if(p>=1)afterScene()
}
