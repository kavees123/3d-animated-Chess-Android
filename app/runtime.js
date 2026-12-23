const $=id=>document.getElementById(id), face=$('face'),base=face.getContext('2d'),container=$('targets'),panel=$('panel');
const img={canvas(w,h){let el=document.createElement('canvas');el.width=w;el.height=h;return el}};
base.scale(2,2);
let toastTimeout,buttons=[],loaded=false,dragFrom=null,skipClick=false;
function loadImage(k,to=img){
 return new Promise((resolve,reject)=>{
  if(to[k]){resolve();return}
  let im=new Image();im.onload=()=>{to[k]=im;resolve()};im.onerror=()=>reject(new Error('Missing game art '+k));im.src=pack[k]
 })
}
function notice(t){
 clearTimeout(toastTimeout);$('message').textContent=t;$('message').hidden=false;
 toastTimeout=setTimeout(()=>$('message').hidden=true,2800)
}
function modal(title,text,actions=[['Close',()=>{}]]){
 cancelWork();lastTick=0;
 $('heading').textContent=title;$('bodyText').textContent=text;$('bodyText').scrollTop=0;
 $('options').replaceChildren();
 for(let [label,fn] of actions){
  const b=document.createElement('button');b.textContent=label;b.onclick=()=>{panel.close();run(fn)};$('options').append(b)
 }
 if(!panel.open)panel.showModal();$('bodyText').scrollTop=0
}
function credits(){modal('Credits & license','Runeveil Chess 2.2.0\nStockfish.js Lite 17.1 by the Stockfish authors and Chess.com. The corresponding engine source is in the Runeveil source package.\n\n'+sf.authors+'\n\n'+sf.license)}
function exportGame(body,name){
 if(window.RuneDevice){RuneDevice.exportPGN(body,name);return}
 const url=URL.createObjectURL(new Blob([body],{type:'application/x-chess-pgn'}));
 const link=document.createElement('a');link.href=url;link.download=name;document.body.append(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(url),60000)
}
function run(fn){
 if(!loaded)return;
 userGesture=true;const before=s.view,off=s.skip;
 tick();if(panel.open)return;
 fn();
 if(motion&&(!off&&s.skip||s.view!==(motion.onBoard?4:13)&&motion.type==='duel'||s.view!==4&&motion.type!=='duel')){
  if(s.skip&&!off)finishScene();else disposeScene()
 }
 if(s.view===0){s.styleFrom=0;s.settingsFrom=0}
 if(before!==s.view){s.chooseAngle=false;lastTick=0}
 save();paint()
}
function tapHandler(b){
 let el=document.createElement('button');
 el.style.left=b.x/4.2+'%';el.style.top=b.y/8.84+'%';el.style.width=b.w/4.2+'%';el.style.height=b.h/8.84+'%';
 if(b.clip)el.style.clipPath=b.clip;el.setAttribute('aria-label',b.label||'Select');
 if(b.i!=null)el.dataset.square=b.i;
 el.onclick=ev=>{if(skipClick&&ev.detail){skipClick=false;return}run(b.cb)};
 return el
}
container.addEventListener('pointerdown',ev=>{
 skipClick=false;dragFrom=null;
 if(s.view===4&&ev.target.dataset.square!=null&&!motion&&!isCPU()&&!s.match.result){
  let from=+ev.target.dataset.square;if(pos.b[from]*pos.side>0)dragFrom=from
 }
});
container.addEventListener('pointercancel',()=>dragFrom=null);
document.addEventListener('pointerup',ev=>{
 if(dragFrom==null)return;
 let from=dragFrom;dragFrom=null;
 const value=document.elementFromPoint(ev.clientX,ev.clientY)?.dataset.square;
 if(s.view!==4||value==null||+value===from||motion)return;
 const end=Number(value);
 skipClick=true;run(()=>{sel=from;tapSquare(end)})
});
function repaintFace(){render(base,img,s,Path2D,null)}
function paint(){
 if(!loaded)return;
 if(!motion||motion.type!=='duel'||s.chooseAngle)clearFX();
 buttons=[];s.removeHits=()=>buttons.length=0;
 render(base,img,s,Path2D,b=>buttons.push(b));
 if(motion?.onBoard&&motion.ready&&!s.chooseAngle){clearFX();drawTableBattle(fxg,motion,motion.elapsed/motion.duration)}
 const frag=document.createDocumentFragment();for(let b of buttons)frag.append(tapHandler(b));container.replaceChildren(frag);
 container.setAttribute('aria-label',labels[s.view]||'Chess training');
 syncMusic();prepareCPU()
}
function back(){
 if(!loaded)return false;
 if(panel.open){panel.close();paint();return true}
 if(s.chooseAngle){s.chooseAngle=false;paint();return true}
 if(motion){finishScene();paint();return true}
 if(s.view===4&&sel>=0){sel=-1;suggested=[];paint();return true}
 if(!s.view){save();return false}
 let prev=buttons.find(b=>b.label==='Back'||b.label==='Return to menu');
 run(prev?prev.cb:()=>navigate(0));return true
}
window.runeBack=back;
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){e.preventDefault();back()}
 if(e.key===' '&&!panel.open&&motion){e.preventDefault();run(finishScene)}
});
function closeModal(){panel.close();paint()}
$('dismiss').onclick=closeModal;panel.addEventListener('cancel',e=>{e.preventDefault();closeModal()});
function visibility(){
 if(!loaded)return;
 lastTick=0;previousFrame=0;
 if(suspended||document.hidden){cancelWork();music?.pause();noise?.pause();save()}
 else{if(motion?.type==='duel'&&motion.started&&noise&&s.sound)playClip(noise);paint()}
}
window.runePause=flag=>{suspended=flag;visibility()};
document.addEventListener('visibilitychange',visibility);window.addEventListener('pagehide',()=>{if(loaded)save()});
async function boot(){
 loadProfile(readLocal('rv2.profile')===1?1:0);
 await Promise.all([...'Rune Body BodyB'.split(' ').map(f=>document.fonts.load('16px '+f)),...['title','map',...A.map((_,i)=>'set'+i)].map(k=>loadImage(k))]);
 loaded=true;$('loading').hidden=true;paint();save();setInterval(tick,120);requestAnimationFrame(drawFrame)
}
boot().catch(e=>{$('loading').hidden=false;$('loading').textContent='Unable to start. '+e.message;console.error(e)})
