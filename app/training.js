// Offline course. Each guided step is a legal move and a teaching prompt.
// A missing prompt denotes a forced reply played by the trainer.
const trainingCourse = [
 {
  name:'How pieces move', note:'Try all six roles in one exercise',
  line:[
   ['g1f3','Jump the knight from g1 to f3. Knights move two squares in one direction and one to the side.'],
   ['d7d6'],
   ['e2e4','Advance the pawn on e2 two squares. A pawn can take this longer step only on its first move.'],
   ['g7g6'],
   ['f1c4','Move the bishop from f1 to c4. Bishops slide diagonally and stay on one square color.'],
   ['b8c6'],
   ['h1g1','Slide the rook from h1 to g1. Rooks travel along rows or columns.'],
   ['g8f6'],
   ['d1e2','Move the queen from d1 to e2. She can slide like a bishop or a rook.'],
   ['f8g7'],
   ['e1f1','Move the king from e1 to f1. A king can take one step in any direction if the square is safe.']
  ],
  end:'You moved all six roles. Try these moves again with a different army. The same rules apply.'
 },
 {
  name:'Capture and recapture', note:'Play both sides of a trade',
  fen:'r1bqr1k1/ppp2pp1/2n4p/3p4/3Pn3/B1PB1N2/P1Q2PPP/R4RK1 w - - 0 13',
  line:[
   ['d3e4','Use the bishop on d3 to take the knight on e4. Before moving, spot the pawn that defends it.'],
   ['d5e4','Now play Black. Recapture the bishop with the pawn on d5. Pawns capture one square diagonally.'],
   ['f3d2','The black pawn now attacks f3. Bring the white knight back to d2, where it attacks that pawn.']
  ],
  end:'White traded a bishop for a knight. The recapturing pawn gained time by attacking another piece.'
 },
 {
  name:'King safety', note:'Castle kingside in one move',
  fen:'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
  line:[['e1g1','Castle by moving the king from e1 to g1. The path is clear and safe. Neither king nor rook has moved.']],
  end:'The king moved to g1 and the rook to f1. You cannot castle out of check, through check or into check.'
 },
 {
  name:'Italian Game',note:'Develop toward the weak f7 square',
  line:[
   ['e2e4','Open with the white pawn from e2 to e4. This frees a diagonal for the f1 bishop.'],
   ['e7e5','Play Black’s reply e7 to e5. Both players now have a pawn in the center.'],
   ['g1f3','Bring the white knight from g1 to f3. It attacks the e5 pawn.'],
   ['b8c6','Play Black. Defend the e5 pawn by developing the knight from b8 to c6.'],
   ['f1c4','Move the white bishop from f1 to c4. Follow its diagonal toward the black king.']
  ],
  end:'The bishop eyes f7, defended only by the black king. White has also cleared the way to castle.'
 },
 {
  name:'Queen’s Gambit',note:'Offer a pawn for central control',
  line:[
   ['d2d4','Start with d2 to d4. The queen on d1 protects the advanced pawn.'],
   ['d7d5','Answer with d7 to d5 for Black. Both pawns now hold their ground in the center.'],
   ['c2c4','Offer the white c-pawn by playing c2 to c4. This attacks Black’s central pawn.'],
   ['d5c4','Accept the gambit for Black. Capture on c4 with the pawn from d5.'],
   ['e2e4','Play e2 to e4. White uses the time to occupy the center with two pawns.']
  ],
  end:'White now holds d4 and e4. The bishop on f1 can also help recover the pawn on c4.'
 },
 {
  name:'Sicilian Defense',note:'Challenge the center from the flank',
  line:[
   ['e2e4','Begin with e2 to e4. White lays claim to d5 and f5.'],
   ['c7c5','Play the Sicilian Defense for Black with c7 to c5. The pawn now controls d4.'],
   ['g1f3','Develop the knight from g1 to f3 for White. It supports a future push to d4.'],
   ['d7d6','Play d7 to d6 for Black. This supports c5 and opens a diagonal for the c8 bishop.'],
   ['d2d4','Play d2 to d4 for White. The pawns on c5 and d4 now attack each other.'],
   ['c5d4','Trade Black’s c-pawn for the central pawn. Capture from c5 to d4.'],
   ['f3d4','Recapture with the white knight on f3. Land on d4 to complete the exchange.']
  ],
  end:'This is an Open Sicilian. White has active pieces and Black has more central pawns.'
 },
 {
  name:'Promote a pawn',note:'Choose a new role on the last rank',
  fen:'7k/P7/6K1/8/8/8/8/8 w - - 0 1',
  line:[['a7a8r','Push the pawn from a7 to a8. Promote to a rook to give checkmate. A queen also mates here.']],
  end:'A rook is enough. It covers the back rank while the king on g6 guards g7 and h7.'
 },
 {
  name:'King and rook',note:'Cut off the last escape squares',
  fen:'7k/8/8/6K1/2R5/8/8/8 w - - 0 1',
  line:[
   ['g5g6','Move your king to g6 to cover g7 and h7. Black will have just one legal move.'],
   ['h8g8'],
   ['c4c8','The kings face each other. Slide the rook from c4 to the eighth rank to deliver mate.']
  ],
  end:'The rook covers every escape along the eighth rank. White’s king guards the three squares below.'
 },
 {
  name:'King and queen',note:'Trap the king without stalemate',
  fen:'6k1/8/4K3/8/7Q/8/8/8 w - - 0 1',
  line:[
   ['e6f6','Bring the king from e6 to f6. The queen covers h8, so Black must move to f8.'],
   ['g8f8'],
   ['h4h8','Slide the queen up the h-file to h8. Give check along the last rank to deliver mate.']
  ],
  end:'The king cannot escape the check. If a player has no legal moves and is safe from check, it is stalemate.'
 }
];

// Composed positions plus two opening traps. Each has one shortest solution.
// In two-move puzzles the defender has exactly one reply to the key move.
const trainingPuzzles = [
 ['Back rank','6k1/5ppp/8/8/8/8/5PPP/4R1K1','e1e8','The king’s own pawns block all three exits. The rook checks along the eighth rank.'],
 ['Hidden jumper','6rk/6pp/8/4N3/8/8/8/6K1','e5f7','The rook and pawns trap their own king. A knight’s check cannot be blocked.'],
 ['First alarm','rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR','d8h4','Moving both the f- and g-pawns exposed a diagonal straight to the king. This is Fool’s Mate.','b'],
 ['Two ladders','1k6/8/8/8/2R5/3K3R/8/8','h3h7 b8a8 c4c8','The first rook cuts off the seventh rank. The other sweeps the eighth rank.'],
 ['Weak point','r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR','h5f7','The c4 bishop protects the queen on f7. This early trap is known as Scholar’s Mate.'],
 ['Quiet force','5k2/8/1Q2K3/8/8/8/8/8','b6g1 f8e8 g1g8','The queen took away the g-file. After the forced king move, a check along the back rank ends it.'],
 ['Long diagonal','5k2/8/4Q3/2r5/5BK1/5n2/4p3/8','f4h6','The bishop checks along the diagonal. The queen covers the flight squares.'],
 ['Narrow escape','2k5/1p2Rp2/8/1KN5/3B4/8/8/8','e7e8 c8c7 d4e5','The rook drives the king to c7. The bishop checks from e5, with the knight covering the exits.'],
 ['Last file','7k/2Np2n1/2b1R3/8/7K/1B6/8/8','e6h6','The rook checks on the h-file and uncovers the b3 bishop. The bishop now guards g8.'],
 ['Closing net','k7/8/K5N1/6B1/N7/8/8/8','a4b6 a8b8 g5f4','After the knight check, the bishop reaches the diagonal to b8. The knight on b6 controls a8 and c8.'],
 ['Royal escort','6k1/Q7/6K1/1rb5/4R3/1p6/8/8','a7g7','The queen checks at close range. Its king on g6 protects it from capture.'],
 ['Overloaded','4k2q/1r6/1R3Q2/2N5/8/5K2/8/8','b6e6 b7e7 f6e7','The first rook forces a block on e7. The queen then captures the blocker under the rook’s protection.'],
 ['Knight’s gate','2k5/1rBp4/8/3N4/4N3/2K5/8/8','e4d6','The knight on d6 gives check. The defenders on b7 and d7 occupy two potential exits.'],
 ['Corner trap','k2r4/8/K7/8/Q7/1N6/8/8','a4c6 a8b8 c6b7','The queen’s diagonal check forces the king to b8. The white king guards the queen on b7.'],
 ['A rook’s reach','1k6/4p2R/1K6/8/6N1/6r1/8/8','h7h8','The checking rook controls the back rank. The king on b6 seals all three escape squares.'],
 ['Forked path','4k3/b2r4/4P3/1B2K3/8/5Q2/8/8','f3f7 e8d8 f7d7','The queen forces the king onto d8, then takes the rook on d7. The bishop guards the queen.'],
 ['Blockade','k7/4R3/1K6/r4p2/N7/8/8/8','e7e8','The king and rook form a wall. Black’s own rook cannot block the check.'],
 ['Twin threats','7k/3BN3/7K/1N6/8/8/8/8','e7g6 h8g8 d7e6','The knight covers h8 while the bishop checks from e6. The white king guards g7 and h7.'],
 ['Edge of night','6k1/2r5/2N3K1/7p/8/3R4/8/8','d3d8','The rook checks from d8. The white king on g6 guards f7, g7 and h7.'],
 ['Shield breaker','6k1/1rR4N/Q7/8/8/4q3/6K1/8','a6g6 g8h8 g6g7','The queen attacks along the g-file and then moves to g7. The rook on c7 protects her there.']
].map(([name,layout,moves,end,color='w'])=>{
 const seq=moves.split(' ');
 return {name,end,fen:layout+' '+color+' - - 0 1',line:seq.map((id,i)=>[id,i%2?null:seq.length===3&&i===0?'Force checkmate in two moves. Your opponent will play the only possible reply.':'Deliver checkmate in one move. Look for a check that leaves no escape.'])}
});

function trainingScreens(api){
 const {g,s,txt,tag,bar,btn,plate,icon,star,glow,rect,line,dot,hit,go,header,nav,board,piece,region,bg,row,game,save}=api;
 const t=s.training||(s.training={});
 t.completed=t.completed||{};
 t.sessions=t.sessions||{};
 const now=new Date(),day=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000;
 const count=trainingPuzzles.length,daily=((day%count)+count)%count;
 const wins=(kind,n)=>Array.from({length:n},(_,i)=>!!t.completed[kind+i]).filter(Boolean).length;
 const stateKey=(p,i)=>(p?'p':'l')+i;
 function open(p,i,reset=false){
  const key=stateKey(p,i);
  if(reset||!t.sessions[key])t.sessions[key]={step:0,selected:-1};
  if(p)t.puzzle=i;
  else{s.practice=Math.floor(i/3);t.lesson=i}
  s.view=p?20:19;
  save()
 }
 function training(){
  const d=trainingPuzzles[daily],done=t.completed['p'+daily],solved=wins('p',count);
  header('Training',0,'trophy',12);
  region(8,0,68,420,231,.72);
  rect(0,68,420,231,bg(0,68,0,299,'#06132122','#0a1625cc','#0b1927'));
  rect(0,68,255,231,bg(0,0,255,0,'#081424bf','#08142400'));
  glow(325,189,130,'#78a9e34b');
  piece(7,2,true,321,182,159,200);
  tag('Daily puzzle',23,111,sea);
  txt(d.name,22,152,30,bone,'serif','left',225);
  txt((d.fen.includes(' b ')?'Black':'White')+' to move   ·   Mate in '+(d.line.length===1?'1':'2'),23,189,13.5,fg);
  btn(22,222,193,49,done?'Solved · Replay':'Try puzzle',()=>open(true,daily,!!done),done?'yes':'target');
  s.practice=[0,1,2].includes(s.practice)?s.practice:0;
  tag('Practice room',22,323);
  txt(wins('l',9)+' / 9 completed',397,323,13,sea,'bold','right');
  bar(22,348,376,['Lessons','Openings','Endgames'],s.practice,i=>s.practice=i,41);
  for(let i=0;i<3;i++){
   const k=i+s.practice*3,l=trainingCourse[k],key='l'+k;
   row(404+73*i,['book','target','shield'][i],l.name,l.note,()=>open(false,k),t.completed[key]?'Done':t.sessions[key]?.step?'Resume':'',20,380,71)
  }
  let next=daily;
  for(let i=0;i<count;i++){
   const j=(daily+i)%count;
   if(!t.completed['p'+j]){next=j;break}
  }
  row(641,'gem','Puzzle collection','Practice one- and two-move checkmates',()=>open(true,next),solved+' / '+count,20,380,70);
  row(714,'hint','Match history','Review your own games with the coach',go(9),'',20,380,70);
  nav(-1)
 }
 function moveAt(pos,id){
  const legal=game.legal(pos),m=legal.find(m=>game.id(m)===id);
  if(!m)return null;
  const after=game.next(pos,m);
  return {m,after,san:game.san(pos,m,legal,after,game.legal(after))}
 }
 function study(p){
  const catalog=p?trainingPuzzles:trainingCourse;
  const raw=p?t.puzzle:t.lesson;
  const index=Number.isInteger(raw)&&catalog[raw]?raw:p?daily:0;
  const item=catalog[index],key=stateKey(p,index);
  const run=t.sessions[key]||(t.sessions[key]={step:0,selected:-1});
  let pos=game.init(item.fen),last=[],history=[];
  for(let i=0;i<run.step;i++){
   const step=item.line[i],result=step&&moveAt(pos,step[0]);
   if(!result){run.step=i;break}
   const {m,after,san}=result;
   history.push((pos.side===1?pos.n+'. ':i===0?pos.n+'… ':'')+san);
   last=[m.f,m.t];
   pos=after
  }
  const done=run.step===item.line.length;
  const [answer,prompt]=item.line[run.step]||[];
  const expected=done?null:moveAt(pos,answer);
  const moves=done?[]:game.legal(pos),turn=pos.side===1?'White':'Black';
  const choices=moves.filter(m=>m.f===run.selected);
  const size=item.line.filter(a=>a[1]).length;
  const step=item.line.slice(0,run.step).filter(a=>a[1]).length;
  const targetInfo=expected?roles[Math.abs(expected.m.pc)-1]+'   ·   '+game.name(expected.m.f)+'  →  '+game.name(expected.m.t):'';
  const keyColor=done?sea:gold;
  function accept(m){
   run.promote=null;
   if(game.id(m)!==answer){
    run.selected=-1;
    run.error=m.p?'Choose the rook for this exercise.':p?'That move misses the mate. Try again.':'Legal move. Try the move in the lesson.';
    return
   }
   run.step++;
   while(item.line[run.step]&&!item.line[run.step][1])run.step++;
   run.error='';run.selected=-1;run.hint=false;
   if(run.step===item.line.length)t.completed[key]=true;
   save()
  }
  function choose(i){
   if(done||run.promote!=null||i<0||i>63)return;
   run.error='';
   if(i===run.selected){run.selected=-1;return}
   if(pos.b[i]*pos.side>0){
    run.selected=i;
    if(!moves.some(m=>m.f===i))run.error='That piece has no legal move.';
    return
   }
   const m=choices.find(m=>m.t===i);
   if(!m){run.error=run.selected<0?'Tap a '+turn.toLowerCase()+' piece first.':'That square is out of reach.';return}
   if(m.p){run.promote=i;return}
   accept(m)
  }
  header(p?'Puzzle collection':'Practice room',10,'book',10);
  if(p){
   for(let dir of [-1,1]){
    const x=dir===-1?39:381;
    icon(dir===-1?'left':'right',x,114,21,gold);
    hit(x-23,82,46,59,dir<0?'Previous puzzle':'Next puzzle',()=>open(true,(index+dir+count)%count))
   }
  }
  const prefix=p?(index===daily?'Daily puzzle   ·   ':'Puzzle ')+(index+1)+' / '+count:'Lesson '+(index+1)+' / 9';
  tag(prefix,210,91,sea,'center');
  txt(item.name,210,124,27,bone,'serif','center',290);
  board(23,157,374,s.b,pos.b,'detail',{
   selected:run.selected,last,hint:run.hint&&expected?[expected.m.f,expected.m.t]:[],targets:[...new Set(choices.map(m=>m.t))],onSquare:choose
  });
  const text=history.length?history.join('   '):'Select a piece, then tap its destination.';
  txt(text,210,558,13.3,history.length?bone:grey,history.length?'bold':'sans','center',376);
  line(23,577,397,577,'#33465a');
  if(run.promote!=null){
   tag('Choose a promotion',23,602,sea);
   [5,4,3,2].forEach((r,i)=>{
    const x=22+i*96;
    plate(x,624,88,91,'#346c6e');
    piece(s.army[0],r-1,true,x+44,657,50,60);
    txt(roles[r-1],x+44,699,12.5,bone,'bold','center');
    hit(x,624,88,91,'Promote to '+roles[r-1],()=>accept(choices.find(m=>m.t===run.promote&&m.p===r)))
   });
   btn(22,737,376,52,'Cancel',()=>{run.promote=null},'',true);
   nav(-1);return
  }
  const status=done?(p?'Checkmate':'Lesson complete'):turn+' to move';
  tag(status,23,601,keyColor);
  const meter=done?size:step+1;
  for(let i=0;i<size;i++){
   const x=393-14*(size-1-i);
   dot(x,600,3.8,i<step?sea:i===step?gold:'#172733',i<step?sea:i===step?gold:'#59708b')
  }
  txt(done?'✓':meter+' / '+size,383-14*size,601,13,keyColor,'bold','right');
  const words=(done?item.end:prompt).split(' '),lines=[''];
  g.font='14.5px Body';
  for(const word of words){
   const j=lines.length-1,proposal=(lines[j]+' '+word).trim();
   if(g.measureText(proposal).width>368&&lines[j])lines.push(word);
   else lines[j]=proposal
  }
  lines.forEach((l,i)=>txt(l,23,632+i*21,14.5,fg,'sans','left',375));
  if(done){
   const lastLesson=!p&&index===catalog.length-1;
   const next=()=>{if(lastLesson)s.view=10;else open(p,(index+1)%catalog.length)};
   btn(22,738,148,51,'Replay',()=>open(p,index,true),'replay',true);
   btn(182,738,216,51,p?'Next puzzle':lastLesson?'Finish':'Next lesson',next,'right')
  }else{
   const info=run.error||(run.hint?targetInfo:run.selected>=0?roles[Math.abs(pos.b[run.selected])-1]+' on '+game.name(run.selected)+' selected':'');
   if(info)txt(info,210,710,13.2,run.error?'#ffb594':sea,'bold','center',375);
   btn(22,738,166,51,'Restart',()=>open(p,index,true),'replay',true);
   btn(201,738,197,51,run.hint?'Hide hint':'Hint',()=>{
    run.error='';run.hint=!run.hint;run.selected=run.hint?expected.m.f:-1
   },'hint')
  }
  nav(-1)
 }
 function lesson(){study(false)}
 function puzzle(){study(true)}
 return {training,lesson,puzzle}
}
