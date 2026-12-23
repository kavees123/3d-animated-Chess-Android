// Run with node checks/history.cjs from release/. Only the platform's
// storage, navigation, replay and export callbacks are stubbed.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const can = require('@napi-rs/canvas');
const game = require('../app/chess.js')();
const src = ['models','depth','training','history','ui'].map(f=>fs.readFileSync('app/'+f+'.js','utf8')).join('\n');
const fn=new Function('env',
  'const {game,paint,save,modal,exportGame,changeProfile,playReplay,showMatch,navigate}=env;\n'+
  src.replace("opts={},surface=false){","opts={},surface=false){env.board(arr,opts);")+
  '\nreturn {render,init}');
const outcome={winner:-1,why:'Checkmate'};
function match(id=0, seq='f2f3 e7e5 g2g4 d8h4', result=outcome){
  const plies=seq?seq.split(' '):[];
  let p=game.init(), san=[], events=[];
  for (const uci of plies){
    const legal=game.legal(p), m=legal.find(x=>game.id(x)===uci);assert(m,uci);
    const q=game.next(p,m);san.push(game.san(p,m,legal,q,game.legal(q)));
    events.push(m.cap?{ap:m.pc,dp:m.cap,as:7,ds:12,fx:4,variant:5}:null);p=q
  }
  return {id:String(id),plies,san,events,result,clock:1,b:1,local:false,human:1,level:5,army:[7,12],mission:null,date:Date.now()-id*3600000}
}
(async()=>{
 const captures=match(8,'e2e4 d7d5 e4d5 d8d5 b1c3 d5d8 g1f3 g8f6 f1b5 b8d7 e1g1 e7e6 d2d4 f8e7 c1g5 e8g8 f1e1 h7h6',null);
 const mate=match(), ep=match(10,'e2e4 a7a6 e4e5 d7d5 e5d6',null), miss=match(15,'f2f3 e7e5 g2g4 f7f6',null);
 const state={};
 const env={game,paint(){},save(){},navigate(n){state.view=n},showMatch(){state.view=4},modal(t,text){env.notice={t,text}},exportGame(p,name){env.export={p,name}},
  changeProfile(i){state.profile=i},playReplay(r,i){env.replay={r,i}},board(arr,opt){env.position=arr;env.options=opt}};
 const {init,render}=fn(env);
 Object.assign(state,init(),{view:9,history:[],army:[7,12],depth:false,match:null,wins:[]});
 for(const [f,a] of [['heading','Rune'],['sans','Body'],['bold','BodyB']])can.GlobalFonts.registerFromPath('art/'+f+'.ttf',a);
 const img={canvas:can.createCanvas};
 for(const f of fs.readdirSync('art').filter(i=>/^(map|set\d+)\.(png|webp)$/.test(i)))img[f.split('.')[0]]=await can.loadImage('art/'+f);
 const c=can.createCanvas(420,884),g=c.getContext('2d'), sheet=can.createCanvas(420*3,884*2).getContext('2d');
 const text=[],paintText=g.fillText.bind(g);g.fillText=(t,...args)=>{text.push(t);paintText(t,...args)};
 function draw(i){
  text.length=0;const hits=[];
  render(g,img,state,can.Path2D,o=>hits.push(o));
  for(const {label,x,y,w,h,cb} of hits)assert(x>=0&&y>=0&&x+w<=421&&y+h<=885&&typeof cb==='function'&&label,String(label)+' bounds');
  if(i!=null)sheet.drawImage(c,i%3*420,Math.floor(i/3)*884);
  return hits
 }
 function click(label){
  const hits=draw();let h=hits.find(o=>o.label===label);
  assert(h,'Missing '+label+' among '+hits.map(o=>o.label));h.cb()
 }
 draw(0);click('Local profile');click('Player two');assert.equal(state.profile,1);
 state.profile=0;
 state.history=Array.from({length:14},(_,i)=>({...match(i),level:i%6,human:i%3?1:-1,local:i===2,mission:i===3?5:null}));
 state.match=captures;state.view=9;
 draw(1);click('Next page');assert.equal(state.historyPage,1);click('Previous page');click('Move list');
 assert.equal(state.view,16);draw(2);click('Previous page');click('Review 2. exd5');
 assert.equal(state.view,8);draw(3);assert(text.includes('Pawn takes pawn'));assert.equal(env.position[game.at('d5')],1);
 assert.equal(state.reviewPly,3);assert.deepEqual(env.options.last,[36,27]);
 click('Replay capture');assert.equal(env.replay.r,captures);assert.equal(env.replay.i,2);
 click('Next');assert.equal(state.reviewPly,4);click('Move list');click('Export as PGN');
 assert(env.export.p.includes('1. e4 d5 2. exd5 Qxd5'));assert(env.export.p.includes('6. O-O e6'));assert(env.export.p.includes('8. Bg5 O-O'));
 assert(env.export.p.endsWith('*\n\n'));assert(env.export.p.split('\n').every(l=>l.length<=78));
 click('Next page');assert.equal(state.reviewPly,11);click('Replay capture');assert.equal(env.replay.i,3);click('Resume match');assert.equal(state.view,4);
 state.view=12;draw(4);click('Results by level');assert.match(env.notice.text,/Grandmaster/);
 state.view=9;state.match=null;state.history=[mate];click('Review match');click('Export as PGN');
 assert.match(env.export.p,/\[Result "0-1"\]/);assert.match(env.export.p,/1\. f3 e5 2\. g4 Qh4# 0-1/);
 click('Coach review');state.depth=true;draw(5);state.depth=false;assert(text.includes('Checkmate'));click('Previous');draw();assert(text.includes('Mate in one'));
 state.match=ep;state.reviewID=null;state.reviewPly=null;draw();assert(text.includes('En passant'));
 state.match=miss;draw();assert(text.includes('Missed checkmate'));
 state.match=match(30,'',null);draw();assert(text.includes('The opening'));click('Move list');draw();assert(text.includes('No moves yet'));
 state.match.plies=['e2e4'];click('Coach review');draw();assert.equal(env.position[36],1);
 state.match.plies=['d2d4'];draw();assert.equal(env.position[35],1);
 state.reviewPly=null;state.match=match(81,'e2e4 d7d5 d1h5 d5d4 h5h7',null);
 draw();assert(text.includes('Material at risk'));
 state.match=match(82,'a2a4 h7h5 a4a5 h5h4 a5a6 h4h3 a6b7 h3g2 b7a8n',null);
 state.match.clock=5;state.match.customTime=12;state.match.customBonus=3;
 click('Move list');click('Export as PGN');assert(env.export.p.includes('bxa8=N'));assert(env.export.p.includes('[TimeControl "720+3"]'));
 state.match.result={winner:0,why:'Threefold repetition'};click('Export as PGN');assert(env.export.p.includes('[Result "1/2-1/2"]'));
 state.match.plies.push('a1a2');env.notice=null;click('Export as PGN');assert.equal(env.notice.t,'Cannot export');
 state.view=8;
 state.match=null;draw();assert(text.includes('No match selected'));
 fs.writeFileSync('checks/history-sample.jpg',sheet.canvas.toBuffer('image/jpeg',93));
 console.log('History, paging, castling in PGN, review, profile, replay, mate, missed mate, en passant, undo and empty views passed.')
})().catch(err=>{console.error(err);process.exitCode=1});
