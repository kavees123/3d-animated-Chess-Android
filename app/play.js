// Profiles hold settings, a resumable game and the most recent 60 scoresheets.
// Reconstruct the board and repetition keys from verified legal moves on load.
const game=makeChess(), s=init();
let pos,legal,keys,sel=-1,suggested=[],motion=null,livePoint,thinking='',worker=null,job,watch,workID=0,lastTick=0,suspended=false;
let saveWarn=false;
const readLocal=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
function save(){
 const {view,removeHits,chooseAngle,styleFrom,infoBack,settingsFrom,bags,...data}=s;
 try{
  localStorage.setItem('rv2.'+s.profile,JSON.stringify(data));
  localStorage.setItem('rv2.profile',String(s.profile))
 }catch{if(!saveWarn){saveWarn=true;notice('Storage unavailable. Keep this window open.')}}
}
function loadProfile(id){
 let v=readLocal('rv2.'+id);
 for(const k of Object.keys(s))delete s[k];
 Object.assign(s,init(),v||{},{profile:id,view:0,settingsFrom:0,styleFrom:0,infoBack:0});
 if(!id&&!v){
  const o=readLocal('rv1.options'),old=readLocal('rv1.match');
  if(o){
   Object.assign(s,{spd:o.speed===2?3:1,level:o.level??1,skip:!!o.skip,sound:!!o.sound,music:!!o.music,letters:o.marks!==false,sidePlay:o.side||0,limit:o.limits?.all||10});
   if(o.styles?.length===2){
    const styles=old?.side===-1?o.styles.slice().reverse():o.styles;
    s.army=styles.map(q=>q.a);s.sideFX=styles.map(q=>q.match?q.a:q.b)
   }
   for(let [k,n] of Object.entries(o.limits||{}))if(/^\dx\d$/.test(k))s.counts[(k[0]-1)+'-'+(k[2]-1)]=n
  }
  if(old?.plies){
   s.local=!!old.local;s.level=old.level??1;s.flip=old.side===-1;
   s.match=Object.assign(newRecord(null),{human:old.side||1,plies:old.plies})
  }
 }
 try{rebuild()}catch{notice('Could not restore the saved match.');s.match=null;rebuild()}
}
function changeProfile(id){cancelWork();save();loadProfile(id);s.view=12;save()}
const sideIndex=pc=>pc>0?0:1;
function rebuild(){
 sel=-1;suggested=[];pos=game.init();legal=game.legal(pos);keys=[game.key(pos,legal)];
 let r=s.match;if(!r)return;
 for(let i=0;i<r.plies.length;i++){
  let m=legal.find(m=>game.id(m)===r.plies[i]);if(!m)throw Error('Illegal record');
  const after=game.next(pos,m),more=game.legal(after);
  r.san[i]=game.san(pos,m,legal,after,more);
  if(r.events[i]===undefined)r.events[i]=m.cap?fightEvent(m):null;
  pos=after;legal=more;keys.push(game.key(pos,legal));r.timeline[i+1]??=r.times.slice()
 }
}
function fightEvent(m){
 const r=s.match,i=sideIndex(m.pc),a=Math.abs(m.pc)-1,b=Math.abs(m.cap)-1;
 const variant=makeFights(s.fightCache).next({all:s.counts[a+'-'+b]??s.limit},m.pc,m.cap);
 return {as:r.army[i],ds:r.army[1-i],ap:m.pc,dp:m.cap,fx:r.sideFX[i],variant}
}
function navigate(n){
 if(n===4){showMatch();return}
 if(n===11)s.infoBack=s.view;
 if(n===5&&s.view!==14&&s.view!==15)s.settingsFrom=[4,6].includes(s.view)?s.view:0;
 if([2,3].includes(n)&&![2,3,7,17].includes(s.view))s.styleFrom=[4,5,6].includes(s.view)?s.view:0;
 if(n===0){s.styleFrom=0;s.settingsFrom=0}
 s.view=n
}
function equip(what){
 const r=s.match;if(!r||r.result)return;
 if(what==='board'){r.b=s.b;return}
 const i=s.side;
 if(what==='army')r.army[i]=s.army[i];
 if(r.army[i]===s.army[i])r.sideFX[i]=s.sideFX[i]
}
function showMatch(){if(!s.match){s.view=6;return}s.view=4;s.styleFrom=0;s.settingsFrom=0}
function newRecord(mission,old){
 const local=old?old.local:mission==null&&s.local;
 const human=old?old.human:local||mission!=null?1:s.sidePlay===2?(Math.random()<.5?1:-1):s.sidePlay?-1:1;
 const adaptive=mission==null&&!local&&s.auto;
 const level=old&&!adaptive?old.level:mission!=null?levels.indexOf(ch[mission][1]):adaptive?s.adaptLevel??s.level:s.level;
 const clock=old?old.clock:mission!=null?4:s.clock;
 const customTime=old?.customTime??s.customTime,customBonus=old?.customBonus??s.customBonus;
 const seconds=[60,180,600,1800,null,customTime*60][clock],time=seconds==null?null:seconds*1000;
 const inc=clock===1?2000:clock===5?customBonus*1000:0;
 const army=(old?.army??s.army).slice(),sideFX=(old?.sideFX??s.sideFX).slice();
 if(mission!=null)army[1]=sideFX[1]=ch[mission][2];
 return {id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),date:Date.now(),plies:[],san:[],events:[],local,human,mission,level,adaptive,clock,customTime,customBonus,inc,
  army,sideFX,b:mission!=null?ch[mission][3]:old?.b??s.b,result:null,times:[time,time],timeline:[[time,time]]}
}
function startMatch(mission,old=null){
 const launch=()=>{
  cancelWork();s.match=newRecord(mission,old);s.flip=s.match.human<0;rebuild();showMatch();lastTick=0;save()
 };
 if(s.match&&!s.match.result&&s.match.plies.length)modal('Start a new match?','Starting a new match replaces your unfinished game. You can export its moves first from the Moves screen.',[['Keep playing',showMatch],['Start new',launch]]);
 else launch()
}
function rematch(){startMatch(s.match.mission,s.match)}
function isCPU(){return s.match&&!s.match.result&&!s.match.local&&pos.side!==s.match.human}
function tapSquare(i){
 if(motion||s.match.result||isCPU())return;
 if(thinking==='hint')cancelWork();
 let choices=legal.filter(m=>m.f===sel&&m.t===i);
 if(choices.length>1){
  modal('Promote your pawn','Choose the piece that takes its place.',choices.map(m=>[roles[m.p-1],()=>commit(m)]));return
 }
 if(choices.length===1){commit(choices[0]);return}
 suggested=[];sel=sel!==i&&pos.b[i]*pos.side>0?i:-1
}
function commit(m){
 const r=s.match;if(!r||r.result||!legal.includes(m))return;
 cancelWork();sel=-1;suggested=[];
 let before=pos,ms=legal,side=pos.side,i=sideIndex(side);
 pos=game.next(pos,m);legal=game.legal(pos);keys.push(game.key(pos,legal));
 r.plies.push(game.id(m));r.san.push(game.san(before,m,ms,pos,legal));
 let event=m.cap?fightEvent(m):null;
 r.events.push(event);
 if(r.times[i]!=null)r.times[i]+=r.inc;
 r.timeline.push(r.times.slice());
 const result=game.outcome(pos,legal,keys);
 if(result)complete(result.title==='Draw'?0:side,result.why);
 save();lastTick=0;
 const show=event&&!s.skip&&(!s.own||r.local||side===r.human)&&(!s.major||[4,5].includes(Math.abs(m.cap)));
 const cues=specialCues(m,before);
 const context=show?battlePosition(before.b,m,r,r.plies.length):null;
 if(show&&s.boardFights&&s.depth){playDuel(event,true,cues,context);return}
 if(!s.skip){
  const board=before.b.slice();board[m.f]=0;
  const moves=[[m.pc,m.f,m.t]];
  if(m.castle){
   const rook=m.f+(m.castle>0?3:-4);
   board[rook]=0;if(s.special0!==false)moves.push([side*4,rook,m.f+m.castle]);else board[m.f+m.castle]=side*4
  }
  motion={type:'step',live:true,board,moves,context,caption:show?'Capture':m.castle?'Castling':'Moving…',event:show?event:null,cues,elapsed:0,duration:Math.abs(m.pc)===2?.49:.35,ready:true}
 }else{playSound('move');if(result)endDialog()}
}
function specialCues(m,before){
 let r=s.match,flags=[],king=pos.side>0?pos.wk:pos.bk;
 const add=(index,title,at=m.t)=>{if(s['special'+index]!==false)flags.push({index,title,at})};
 if(m.castle)add(0,'Castling');
 if(m.e>=0)add(1,'En passant',m.e);
 if(m.p)add(2,'Promotion • '+roles[m.p-1]);
 if(Math.abs(m.cap)===5)add(7,'The queen falls');
 if(Math.abs(m.pc)===1&&before.b.filter(v=>v===m.pc).length===1)add(8,'Last pawn');
 if(game.check(pos)){
  let double=false;
  if(!r.result){
   // Removing each attacker in turn is insufficient for pins. Count direct
   // attackers by using an inert target at the king's location.
   const probe={...pos,b:pos.b.slice(),side:-pos.side,ep:-1,c:0};probe.b[king]=pos.side;
   double=new Set(game.attacks(probe,king)).size>1
  }
  if(r.result)add(4,'Checkmate',king);else if(double)add(6,'Double check',king);else add(3,'Check',king)
 }
 if(r.result?.why==='Stalemate')add(5,'Stalemate',king);
 if(r.result?.winner)add(9,resultText(r),r.result.winner===1?pos.wk:pos.bk);
 return flags
}
function undo(){
 let r=s.match;if(!r||r.result||motion)return;
 if(!r.plies.length||(!r.local&&r.human===-1&&r.plies.length===1)){notice('No move to undo yet.');return}
 cancelWork();
 let n=r.plies.length-1;
 if(!r.local&&(n%2===0?1:-1)!==r.human)n--;
 for(const k of ['plies','events','san'])r[k].length=n;
 r.timeline.length=n+1;r.times=r.timeline[n].slice();lastTick=0;rebuild()
}
function complete(winner,why){
 cancelWork();const r=s.match;if(r.result)return;
 r.result={winner,why};r.date=Date.now();
 s.history.unshift(r);s.history.length=Math.min(60,s.history.length);
 if(r.mission!=null&&winner===r.human&&!s.wins.includes(r.mission)){
  s.wins.push(r.mission);s.chapter=Math.min(7,r.mission+1);s.badge=r.mission
 }
 if(!r.local&&r.mission==null)s.adaptLevel=Math.max(0,Math.min(5,r.level+(winner?winner===r.human?1:-1:0)));
 save()
}
function resultText(r){return !r.result.winner?'Draw':(r.result.winner===1?'White':'Black')+' wins'}
function endDialog(){
 let r=s.match;if(!r?.result)return;
 const review=()=>{s.reviewID=null;s.reviewPly=r.plies.length;s.view=s.coach?8:16};
 const won=r.mission!=null&&r.result.winner===r.human;
 const buttons=[[s.coach?'Coach review':'Review moves',review],[won?'Adventure map':'Rematch',won?()=>s.view=1:rematch],['Main menu',()=>navigate(0)]];
 modal(resultText(r),r.result.why+'  ·  '+r.plies.length+(r.plies.length===1?' half-move':' half-moves')+(won?'\n\nEarned the '+ch[r.mission][6].toLowerCase()+'. '+(r.mission===7?'All eight chapters complete!':'The next chapter is unlocked.'):'')+'\n\nSaved in match history.',buttons)
}
function resign(){
 if(motion)return;
 let side=s.match.local?pos.side:s.match.human;
 modal('Resign as '+(side===1?'White':'Black')+'?','This ends the match and saves it in history.',[['Cancel',()=>{}],['Resign',()=>{complete(-side,'Resignation');endDialog()}]])
}
function timeString(ms){
 if(ms==null)return '∞';let t=Math.max(0,Math.ceil(ms/1000));
 return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
}
function running(){return !suspended&&!document.hidden&&!panel.open&&!s.chooseAngle&&s.match&&!s.match.result&&(!motion||motion.live)&&(s.view===4||s.view===13&&motion?.live)}
function tick(){
 let now=performance.now(),r=s.match;
 if(!running()||motion&&(motion.type!=='duel'||s.pads)||r.times[0]==null){lastTick=0;return}
 let i=sideIndex(pos.side),old=r.times[i];
 if(lastTick)r.times[i]=Math.max(0,old-(now-lastTick));lastTick=now;
 if(r.times[i]<=0){
  const opposing=pos.b.filter(v=>v*pos.side<0&&Math.abs(v)!==6);
  const own=pos.b.filter(v=>v*pos.side>0&&Math.abs(v)!==6);
  const bare=!opposing.length || (opposing.length===1&&Math.abs(opposing[0])===2&&own.every(n=>[4,5].includes(Math.abs(n)))) ||
   (opposing.every(n=>Math.abs(n)===3)&&own.every(n=>Math.abs(n)===5)&&new Set(pos.b.flatMap((v,j)=>Math.abs(v)===3?[(j+(j>>3))%2]:[])).size<=1);
  complete(bare?0:-pos.side,bare?'Time • no mating material':'Time expired');disposeScene();showMatch();endDialog();paint();return}
 if(timeString(old)!==timeString(r.times[i])){if(s.view===4)repaintFace();if(Math.ceil(r.times[i]/1000)%5===0)save()}
}
const workerScript='const engine=('+makeChess.toString()+')();self.onmessage=e=>postMessage(engine.choose(e.data.s,e.data.l))';
let localWorkerURL;
function cancelWork(){
 workID++;clearTimeout(job);clearTimeout(watch);
 if(worker)worker.terminate();worker=null;thinking=''
}
function hint(){if(motion||isCPU()||s.match.result)return;if(suggested.length){suggested=[];return}requestMove(true)}
function prepareCPU(){
 if(!running()||motion){if(thinking)cancelWork();return}
 if(!thinking&&isCPU())requestMove(false)
}
function requestMove(help){
 cancelWork();const id=workID,l=help?2:s.match.level;
 thinking=help?'hint':'cpu';
 function finish(code){
  if(workID!==id||!running()||motion)return;
  const m=legal.find(v=>game.id(v)===code);
  if(!m){failed();return}
  tick();if(workID!==id||s.match.result)return;
  cancelWork();
  if(help){sel=m.f;suggested=[m.f,m.t]}else commit(m);
  paint()
 }
 function failed(){
  if(workID!==id)return;
  cancelWork();
  if(l>=4){
   modal('Engine unavailable','Stockfish could not start here. Retry it or finish this match at Expert.',[['Retry',()=>{}],['Use Expert',()=>{s.match.level=3}]]);
   paint()
  }else{
   notice('Using the local engine directly.');let code=game.choose(pos,Math.min(2,l));
   if(help){const m=legal.find(v=>game.id(v)===code);if(m){sel=m.f;suggested=[m.f,m.t]}}else{let m=legal.find(v=>game.id(v)===code);if(m)commit(m)}paint()
  }
 }
 job=setTimeout(()=>{
  if(workID!==id||!running())return;
  watch=setTimeout(failed,16000);
  try{
   if(l>=4){worker=stockfishWorker();askStockfish(worker,l,s.match.plies,finish,failed,()=>{})}
   else{
    localWorkerURL??=URL.createObjectURL(new Blob([workerScript],{type:'text/javascript'}));
    worker=new Worker(localWorkerURL);worker.onerror=e=>{e.preventDefault();failed()};worker.onmessage=e=>finish(e.data);worker.postMessage({s:pos,l})
   }
  }catch{failed()}
 },help?20:280)
}
