// Headless integration of the real canvas UI handlers, rules and match records.
const assert=require('node:assert/strict'),fs=require('node:fs'),can=require('@napi-rs/canvas');
const files=['models','chess','variation','combat','depth','rig','extrarig','bastion','steed','vanguard','royals','awakening','boardfx','boardfight','training','history','ui','play','animation'];
const src=files.map(i=>fs.readFileSync('app/'+i+'.js','utf8')).join('\n;\n');
const buffer={},store={getItem:k=>buffer[k]||null,setItem:(k,v)=>buffer[k]=v};
const document={hidden:false,getElementById:()=>can.createCanvas(840,1768),createElement:()=>can.createCanvas(420,420)};
const init=new Function('localStorage','document','img','can','assert','fs','loadImage',`
 const window={},process=globalThis.process,sf={},panel={open:false},alerts=[],pack={},Audio=class{pause(){} play(){}},performance={now:()=>now};
 let now=1000;
 const modal=(title,details,items)=>{alerts.push({title,details,items});panel.open=true};
 function notice(text){alerts.push({title:text})}
 function paint(){}
 function repaintFace(){}
 function exportGame(){}
 function credits(){}
 const requestAnimationFrame=()=>{};
 ${src}
 return async function(){
  let canvas=can.createCanvas(840,1768),ctx=canvas.getContext('2d');ctx.scale(2,2);
  let buttons=[];
  function paintScene(){buttons=[];s.removeHits=()=>buttons.length=0;render(ctx,img,s,can.Path2D,b=>buttons.push(b))}
  function click(label){let button=buttons.find(b=>b.label===label);assert(button,'Missing '+label+' at '+s.view);button.cb();save();paintScene()}
  function sq(name){let b=buttons.find(b=>b.i===game.at(name));assert(b,name);b.cb();save();paintScene()}
  function play(text){for(let code of text.split(' ')){const m=legal.find(o=>game.id(o)===code);assert(m,code);commit(m)}}
  const sample=can.createCanvas(5*300,2*632),g=sample.getContext('2d');
  function grab(n){g.drawImage(canvas,(n%5)*300,Math.floor(n/5)*632,300,632)}
  loadProfile(0);paintScene();grab(0);
  click('Play chess');grab(1);click('Two players');click('Blitz  3+2');click('Start match');grab(2);
  assert.equal(buttons.filter(o=>o.i!=null).length,64);
  for(let flip of [false,true])for(let tilt of [0,1,2]){
   s.flip=flip;s.tilt=tilt;paintScene();
   let centers=new Set();
   for(const {x,y,w,h,i} of buttons.filter(b=>b.i!=null)){
    const [u,v]=livePoint(i);assert(u>x&&u<x+w&&v>y&&v<y+h);centers.add(u+' '+v)
   }
   assert.equal(centers.size,64)
  }
  click('Flip board');click('Camera angle · High');click('Table');
  tick();now+=2100;tick();assert.equal(s.match.times[0],177900);
  sq('e2');click('2D');assert.equal(sel,52);grab(3);sq('e4');assert.equal(s.match.times[0],179900);
  assert.equal(motion.type,'step');drawFrame(500);drawFrame(700);drawFrame(900);assert(!motion);
  click('3D');sq('d7');sq('d5');drawFrame(1200);drawFrame(1400);drawFrame(1600);paintScene();
  assert(s.boardFights);sq('e4');sq('d5');assert.equal(s.view,4);assert(motion.onBoard);assert(motion.pic.depth);
  assert.equal(motion.context.board[27],0);assert.equal(motion.context.board[36],0);
  assert.equal(buttons.filter(o=>o.i!=null).length,0);
  drawFrame(1800);drawFrame(2020);drawFrame(2220);
  const originalTime=motion.elapsed,originalFight=motion.event,originalBoard=pos.b.slice();
  click('Fight on board');assert.equal(s.view,13);assert.equal(s.boardFights,false);
  assert.equal(motion.elapsed,originalTime);assert.equal(motion.event,originalFight);
  for(let j=0;j<30&&!motion.ready;j++)await new Promise(r=>setTimeout(r,35));
  assert(motion.ready);drawFrame(2250);paintScene();click('Fight on board');assert.equal(s.view,4);assert(motion.onBoard);assert.deepEqual(pos.b,originalBoard);click('2×');
  for(let t=2350;t<=3250;t+=100)drawFrame(t);
  assert.equal(motion.elapsed>1.9,true);ctx.drawImage(surface,0,0,420,884);grab(4);
  click('Skip this fight');assert.equal(s.view,4);assert.equal(s.match.san.at(-1),'exd5');assert.equal(pos.b[27],1);
  click('Moves');click('Replay capture');assert.equal(s.view,4);assert(motion.onBoard);assert.equal(motion.context.from,36);click('Fight on board');assert.equal(s.view,13);click('Close replay');assert.equal(s.view,16);click('Resume match');click('Undo');
  assert.equal(pos.b[27],-1);assert.equal(s.match.plies.length,2);assert.equal(s.match.times[0],179900);
  assert(!s.boardFights);sq('e4');sq('d5');assert.equal(motion.type,'step');afterScene();assert.equal(s.view,13);finishScene();undo();paintScene();
  click('Settings');click('Fight on board');click('Back');assert(s.boardFights);assert.equal(s.view,4);
  click('2D');sq('e4');sq('d5');afterScene();assert.equal(s.view,13);assert.equal(motion.onBoard,false);finishScene();undo();paintScene();
  click('3D');click('Skip animations');sq('e4');sq('d5');assert(!motion);assert.equal(pos.b[27],1);
  changeProfile(1);assert.equal(s.match,null);s.depth=false;s.local=true;s.skip=true;
  startMatch(null);play('f2f3 e7e5 g2g4 d8h4');assert.equal(s.match.result.winner,-1);
  assert.equal(s.history.length,1);panel.open=false;paintScene();
  click('Coach');grab(5);click('Home');click('Armies');grab(6);click('Boards');grab(7);
  click('Home');click('Training');grab(8);click('Home');click('Adventure');grab(9);
  click('Dragon Fortress');click('Complete chapter 2 first');assert.equal(s.chapter,0);
  for(let chapter=0;chapter<8;chapter++){
   startMatch(chapter);
   const r=s.match;assert.equal(r.level,levels.indexOf(ch[chapter][1]));assert.equal(r.b,ch[chapter][3]);
   s.side=0;s.army[0]=7;equip('army');assert.equal(r.army[1],ch[chapter][2]);assert.equal(r.b,ch[chapter][3]);
   play('e2e4 e7e5 f1c4 b8c6 d1h5 g8f6 h5f7');assert.equal(r.result.winner,1);assert.equal(r.result.why,'Checkmate');assert.equal(s.wins.length,chapter+1);
   panel.open=false
  }
  changeProfile(0);assert.equal(s.match.san.at(-1),'exd5');assert.equal(pos.b[27],1);assert.equal(s.wins.length,0);
  changeProfile(1);assert.equal(s.wins.length,8);assert.equal(s.history.length,9);paintScene();click('Change badge');
  assert.equal(s.badge,0);
  s.local=true;s.clock=5;s.customTime=1;s.customBonus=2;startMatch(null);assert.equal(s.match.times[0],60000);tick();now+=60100;tick();
  assert.equal(s.match.result.why,'Time expired');assert.equal(s.match.result.winner,-1);
  panel.open=false;s.clock=4;startMatch(null);
  play('a2a4 b7b5 a4b5 c7c6 b5c6 d7d5 c6c7 d5d4');tapSquare(game.at('c7'));tapSquare(game.at('b8'));
  assert.equal(alerts.at(-1).title,'Promote your pawn');alerts.at(-1).items[3][1]();assert.equal(pos.b[1],2);
  panel.open=false;complete(0,'Test');startMatch(null);play('e2e4 a7a6 e4e5 d7d5 e5d6');
  assert.equal(pos.b[27],0);assert.equal(s.match.events[4].dp,-1);
  s.depth=true;s.boardFights=true;playReplay(s.match,4);assert(motion.onBoard);assert.equal(motion.context.victim,27);assert.equal(motion.context.to,19);paintScene();drawFrame(3420);finishScene();
  complete(0,'Test');startMatch(null);play('e2e4 e7e5 g1f3 b8c6 f1c4 f8c5');s.skip=false;play('e1g1');assert.equal(motion.moves.length,2);finishScene();
  assert.equal(pos.b[61],4);assert.equal(pos.b[62],6);
  localStorage.setItem('rv2.0','null');localStorage.setItem('rv1.match',JSON.stringify({level:3,side:-1,local:false,plies:['e2e4','d7d5','e4d5']}));
  localStorage.setItem('rv1.options',JSON.stringify({styles:[{a:6,b:6,match:true},{a:7,b:8,match:false}],limits:{all:8,'1x1':1}}));
  loadProfile(0);assert(s.boardFights);assert.equal(s.match.san.at(-1),'exd5');assert.equal(s.match.events.at(-1).variant,0);assert.deepEqual(s.match.army,[7,6]);assert.deepEqual(s.match.sideFX,[8,6]);
  assert.equal(s.match.human,-1);assert.equal(isCPU(),false);undo();assert.equal(s.match.plies.length,1);assert.equal(pos.side,-1);
  if(process.argv.includes('--sheet'))fs.writeFileSync('checks/game.jpg',sample.toBuffer('image/jpeg',90));
  console.log('Passed 2D and 3D controls, all camera angles, animations, clocks, undo, profiles, history, old saves, all 8 chapters, promotion, castling, en passant and checkmate.')
 }
`);
(async()=>{
 for(const [f,a] of [['heading','Rune'],['sans','Body'],['bold','BodyB']])can.GlobalFonts.registerFromPath('art/'+f+'.ttf',a);
 const img={canvas:can.createCanvas};
 const loadImage=async(k,to)=>{to[k]=await can.loadImage('art/'+k+'.webp')};
 await Promise.all(['title','map',...Array.from({length:15},(_,i)=>'set'+i)].map(k=>loadImage(k,img)));
 await init(store,document,img,can,assert,fs,loadImage)()
})().catch(err=>{console.error(err.stack.slice(-1200));process.exit(1)})
