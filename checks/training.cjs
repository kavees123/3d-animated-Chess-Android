// Verify the offline lesson script, unique shortest mates, and the user-visible
// training interactions. Run with node checks/training.cjs from release/.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const game=require('../app/chess.js')();
const code=fs.readFileSync(require.resolve('../app/training.js'),'utf8');
const {trainingCourse,trainingPuzzles,trainingScreens}=new Function(`
 const gold='#dba',sea='#8fd',grey='#ddd',bone='#fff',fg='#eee',roles=['Pawn','Knight','Bishop','Rook','Queen','King'];
 ${code}
 return {trainingCourse,trainingPuzzles,trainingScreens}
`)();
function mates(pos){
 return game.legal(pos).filter(m=>{
  const res=game.next(pos,m);
  return game.check(res)&&game.legal(res).length===0
 })
}
function validate(p){
 const pos=game.init(p.fen),keys=mates(pos);
 assert.equal(game.check(pos,-pos.side),false,p.name);
 if(p.line.length===1)return assert.deepEqual(keys.map(game.id),[p.line[0][0]],p.name);
 assert.equal(keys.length,0,p.name);
 const solutions=game.legal(pos).filter(m=>{
  const q=game.next(pos,m),replies=game.legal(q);
  return replies.length&&replies.every(r=>mates(game.next(q,r)).length)
 });
 assert.deepEqual(solutions.map(game.id),[p.line[0][0]],p.name);
 const q=game.next(pos,solutions[0]),replies=game.legal(q);
 assert.deepEqual(replies.map(game.id),[p.line[1][0]],p.name);
 assert.deepEqual(mates(game.next(q,replies[0])).map(game.id),[p.line[2][0]],p.name)
}
trainingPuzzles.forEach(validate);
assert.equal(trainingCourse.length,9);
assert.equal(trainingPuzzles.length,20);
let s={practice:0,army:[0,1],view:10,b:10},buttons,painted,arr,options,saves=0;
const nop=()=>{};
function paint(){
 buttons={};painted=[];
 const hit=(_x,_y,_w,_h,name,cb)=>buttons[name]=cb;
 const menu=(_y,_ico,name,_hint,cb)=>buttons[name]=cb;
 const button=(_x,_y,_w,_h,name,cb)=>buttons[name]=cb;
 const pages=trainingScreens({
  s,game,g:{measureText:t=>({width:t.length*7.8})},hit,txt:(t,x,y)=>painted.push([t,y]),tag:nop,plate:nop,icon:nop,star:nop,glow:nop,rect:nop,line:nop,dot:nop,header:nop,nav:nop,piece:nop,region:nop,bg:nop,row:menu,btn:button,
  bar:(x,y,w,labels,index,cb)=>labels.forEach((l,i)=>buttons[l]=()=>cb(i)),go:n=>()=>{s.view=n},
  board:(x,y,w,b,a,mode,opts)=>{arr=a;options=opts},save:()=>saves++
 });
 pages[{10:'training',19:'lesson',20:'puzzle'}[s.view]]();
 for(const [t,y] of painted) if(y===695)throw Error('Long prompt '+t)
}
function tap(action){
 if(typeof action==='string'){assert(buttons[action],action);buttons[action]()}
 else options.onSquare(action);
 // Imitate leaving the page, saving the serializable state and relaunching it.
 s=JSON.parse(JSON.stringify(s));paint()
}
function play(item,key){
 let pos=game.init(item.fen);
 for(const [id,instruction] of item.line){
  const move=game.legal(pos).find(m=>game.id(m)===id);
  assert(move,item.name+' '+id);
  if(instruction){
   assert.deepEqual(arr,pos.b,item.name);
   tap('Hint');assert.equal(options.selected,move.f);
   tap('Hide hint');assert.equal(options.selected,-1);
   tap(move.f);assert(options.targets.includes(move.t));tap(move.t);
   if(move.p){
    tap('Promote to Bishop');assert.deepEqual(pos.b,arr);
    tap(move.f);tap(move.t);tap('Promote to Rook')
   }
  }
  pos=game.next(pos,move)
 }
 assert.deepEqual(pos.b,arr);
 assert.equal(s.training.completed[key],true);
 tap('Replay');assert.deepEqual(arr,game.init(item.fen).b);
 assert.equal(s.training.completed[key],true);
}
paint();tap('How pieces move');tap(52);tap(36);assert.deepEqual(arr,game.init().b);
for(const [i,item] of trainingCourse.entries()){
 s.view=10;paint();tap(['Lessons','Openings','Endgames'][Math.floor(i/3)]);tap(item.name);
 play(item,'l'+i)
}
s.view=10;paint();tap('Try puzzle');
const today=s.training.puzzle;
tap('Previous puzzle');tap('Next puzzle');assert.equal(s.training.puzzle,today);
for(let j=0;j<trainingPuzzles.length;j++){
 const i=s.training.puzzle;
 play(trainingPuzzles[i],'p'+i);
 tap('Next puzzle')
}
assert.equal(Object.keys(s.training.completed).length,29);
s.view=10;paint();tap('Puzzle collection');assert.equal(s.view,20);
assert.equal(s.training.puzzle,today);assert(saves>29);
console.log('Training passed. 9 interactive lessons and 20 unique shortest mates, with hints, promotion, progress, navigation and replay.');
