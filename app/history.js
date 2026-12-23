// A record is immutable during review. Keep reconstructed positions and notes out
// of profile storage. The live record can change after an undo or a new move.
const reviewCache = new WeakMap();
function historyScreens(api){
 const {g,img,s,txt,tag,bar,btn,plate,icon,star,glow,rect,line,dot,hit,go,header,nav,board,piece,region,bg,row,game,paint,save,modal,exportGame,changeProfile,playReplay,showMatch}=api;
 const history=s.history||[], player=['Player one','Player two'][s.profile||0];
 const color=n=>n>0?'White':'Black';
 const pad=n=>String(n).padStart(2,'0');
 const score=r=>!r.result?'*':r.result.winner===1?'1-0':r.result.winner===-1?'0-1':'1/2-1/2';
 const level=r=>levels[r.level]||'Computer';
 const name=r=>ch[r.mission]?.[0]||(r.local?'Two players':level(r)+' computer');
 const result=r=>!r.result?'In progress':!r.result.winner?'Draw':r.local?color(r.result.winner)+' wins':r.human===r.result.winner?'Victory':'Defeat';
 const moves=r=>Math.ceil(r.plies.length/2)+(Math.ceil(r.plies.length/2)===1?' move':' moves');
 function date(r,format){
  const d=new Date(r.date);
  if(!Number.isFinite(d.getTime()))return format?'????.??.??':'On this device';
  if(format)return [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('.');
  return d.toLocaleDateString('en',{day:'numeric',month:'short',year:'numeric'})+'   '+pad(d.getHours())+':'+pad(d.getMinutes());
 }
 const selected=()=>s.reviewID==null?s.match:history.find(r=>r.id===s.reviewID);
 function open(r,view=16,n=null){
  s.reviewID=r===s.match?null:r.id;s.reviewPly=n;s.view=view
 }
 function timeline(r){
  const key=r.plies.join(' ');
  let t=reviewCache.get(r);
  if(t?.key===key)return t;
  let p=game.init(), options=game.legal(p);
  t={key,positions:[p],moves:[],san:[],notes:[]};
  for(const uci of r.plies){
   let m=options.find(o=>game.id(o)===uci);
   if(!m)break;
   const q=game.next(p,m), replies=game.legal(q);
   t.san.push(game.san(p,m,options,q,replies));
   t.moves.push(m);t.positions.push(q);
   p=q;options=replies
  }
  reviewCache.set(r,t);
  return t
 }
 function exportPGN(r){
  const t=timeline(r);
  if(t.moves.length!==r.plies.length){modal('Cannot export','The stored moves could not be verified.');return}
  const side=n=>r.local?['Player one','Player two'][n>0?0:1]:r.human===n?player:'Runeveil ('+level(r)+')';
  const day=date(r,true), result=score(r);
  const headers={Event:'Runeveil - '+name(r),Site:'Local',Date:day,Round:'-',White:side(1),Black:side(-1),Result:result};
  let tc=['60','180+2','600','1800','-'][r.clock];
  if(r.clock===5&&r.customTime!=null&&r.customBonus!=null)tc=r.customTime*60+'+'+r.customBonus;
  if(tc)headers.TimeControl=tc;
  let rows=Object.entries(headers).map(([k,v])=>'['+k+' "'+String(v).replace(/["\\]/g,'\\$&')+'"]');
  rows.push('');
  let text='';
  const tokens=t.san.map((m,i)=>i%2?m:((i/2+1)+'. '+m)).concat(result);
  for(const word of tokens){
   if(text.length+word.length>=79){rows.push(text);text=''}
   text+=(text?' ':'')+word
  }
  rows.push(text,'','');
  const stamp=day.includes('?')?'match':day.replaceAll('.','-');
  exportGame(rows.join('\n'),'Runeveil-'+stamp+'-'+String(r.id||'game').replace(/[^a-z0-9_-]/gi,'').slice(-10)+'.pgn')
 }
 function pager(y,label,prev,next){
  txt(label,210,y,13,grey,'bold','center',216);
  for(const [left,cb] of [[true,prev],[false,next]]){
   let x=left?22:328;
   if(cb)rect(x,y-20,70,40,'#112432','#3d5060',6);
   icon(left?'left':'right',x+35,y,20,cb?gold:faint);
   if(cb)hit(x,y-22,70,44,left?'Previous page':'Next page',cb)
  }
 }
 function historyView(){
  header('Match history',0,'person',12);
  tag('On this device',22,102);txt(player,397,102,13,grey,'sans','right');
  const live=s.match&&!s.match.result?s.match:null;
  const featured=live||history[0];
  if(!featured){
   region(8,0,130,420,208,.42);
   rect(0,130,420,210,bg(0,130,0,340,'#0b1b2a','#0b1b2a00','#0b1927'));
   glow(210,244,124,gold+'41');piece(s.army[0],1,true,210,237,132,164);
   txt('Your first match awaits',210,381,28,bone,'serif','center');
   txt('This profile keeps the last 60 finished games.',210,429,15,fg,'sans','center');
   txt('Review each move, replay captures and export PGN.',210,455,14,grey,'sans','center');
   btn(22,511,376,54,'New match',go(6),'sword');
   row(605,'book','Training','Learn the moves and practice tactics',go(10));
   row(676,'person','Local profile','See achievements or switch players',go(12));
   nav(-1);return
  }
  const f=featured, army=f.army||s.army;
  plate(21,126,378,162,'#30817a');
  tag(live?'In progress':'Latest  /  '+result(f),41,155,sea);
  txt(name(f),40,191,25,bone,'serif','left',228);
  txt(moves(f)+'   /   '+(live?color(f.plies.length%2?-1:1)+' to move':f.result.why),41,222,13,grey,'sans','left',229);
  piece(army[1],1,false,329,208,101,125);
  txt(live?'Resume match':'Review match',41,259,14,sea,'bold');icon('right',178,259,16,sea);
  hit(21,126,378,162,live?'Resume match':'Review match',live?showMatch:()=>open(f));
  if(live)row(296,'list','Move list','Review or export the game in progress',()=>open(live));
  const y=live?394:330, count=live?5:6, pages=Math.ceil(history.length/count);
  const pg=Math.max(0,Math.min(s.historyPage||0,pages-1));
  tag('Completed',22,y);txt(history.length+' saved',396,y,13,grey,'sans','right');
  if(!history.length)txt('Your finished games will appear here.',210,y+71,14,grey,'sans','center');
  history.slice(pg*count,(pg+1)*count).forEach((r,i)=>{
   const mid=y+50+64*i;
   piece((r.army||s.army)[1],5,false,44,mid,39,49);
   txt(name(r),76,mid-10,15,fg,'bold','left',196);
   txt(date(r)+'   ·   '+moves(r),76,mid+13,12,grey,'sans','left',270);
   txt(result(r),368,mid-10,13,result(r)==='Victory'?sea:gold,'bold','right',88);
   icon('right',391,mid,18,grey);
   hit(20,mid-31,380,63,'Review '+name(r)+' '+date(r),()=>open(r));
   line(23,mid+32,397,mid+32,'#2f4050')
  });
  if(pages>1)pager(765,'Page '+(pg+1)+' of '+pages,pg?()=>s.historyPage=pg-1:null,pg+1<pages?()=>s.historyPage=pg+1:null);
  else if(history.length)txt('Tap a game to review its moves.',210,765,13,grey,'sans','center');
  nav(-1)
 }
 function absent(){
  txt('No match selected',210,320,29,bone,'serif','center');
  txt('Open a saved game or start a new match.',210,370,15,grey,'sans','center');
  btn(22,437,376,52,'Match history',go(9),'list');
  btn(22,500,376,52,'New match',go(6),'sword',true);nav(-1)
 }
 function moveTag(t,n){
  return n?Math.ceil(n/2)+(n%2?'. ':'… ')+t.san[n-1]:'Starting position'
 }
 function review(){
  const r=selected();
  header('Move list',9,'person',12);
  if(!r){absent();return}
  const t=timeline(r), total=t.moves.length, n=Math.max(0,Math.min(s.reviewPly??total,total));
  txt(name(r),22,99,20,bone,'serif','left',230);
  txt(result(r),398,99,14,sea,'bold','right',138);
  txt(date(r),22,126,12.5,grey);txt(r.result?r.result.why+'   '+score(r):moves(r),398,126,12.5,grey,'sans','right',199);
  // Keep neighbouring moves together, even with only one move over a page.
  const pairs=Math.ceil(total/2), pages=Math.max(1,Math.ceil(pairs/8));
  const page=Math.max(0,Math.floor(Math.floor((n-1)/2)*pages/Math.max(pairs,1)));
  const start=2*Math.ceil(page*pairs/pages), stop=2*Math.ceil((page+1)*pairs/pages);
  ['Move','White','Black'].forEach((l,i)=>tag(l,[30,111,260][i],164,sea));
  if(!total){
   piece((r.army||s.army)[0],0,true,210,310,90,112);
   txt('No moves yet',210,409,23,bone,'serif','center')
  }
  for(let i=0;start+i<Math.min(total,stop);i+=2){
   const y=204+22*i;
   if(i%4===0)rect(21,y-22,378,44,'#132638');
   txt((start+i)/2+1+'.',30,y,14,grey);
   for(let j=0;j<2;j++){
    const index=start+i+j, x=94+150*j, m=t.moves[index];
    if(!m){txt('—',x+17,y,15,grey);continue}
    const picked=index+1===n;
    if(picked)rect(x,y-20,148,40,'#214045','#477273',6);
    txt(t.san[index],x+17,y,15,picked?gold:fg,'bold','left',95);
    if(m.cap&&r.events?.[index])icon('replay',x+128,y,17,sea);
    hit(x,y-22,148,44,'Review '+moveTag(t,index+1),()=>open(r,8,index+1))
   }
  }
  if(pages>1)pager(565,'Page '+(page+1)+' of '+pages,page?()=>s.reviewPly=start:null,stop<total?()=>s.reviewPly=stop+1:null);
  else txt('Select a move for its position and coach notes.',210,562,13,grey,'sans','center');
  let last=-1;
  if(r.events?.[n-1]&&t.moves[n-1]?.cap)last=n-1;
  else for(let i=0;i<total;i++)if(r.events?.[i]&&t.moves[i].cap)last=i;
  row(595,'hint','Coach review',moveTag(t,n),()=>open(r,8,n));
  if(last>=0)row(657,'replay','Replay capture',moveTag(t,last+1),()=>playReplay(r,last));
  else row(657,'replay','Capture replay','No captures recorded',null);
  const live=!r.result&&r===s.match;
  btn(22,735,181,51,'Export as PGN',()=>exportPGN(r),'share',true);
  btn(216,735,182,51,live?'Resume match':'Match history',live?showMatch:go(9),live?'play':'list');
  nav(-1)
 }
 // Evaluate only forced mates in one and short, legal capture sequences.
 // There is no centipawn score or inferred engine accuracy.
 function analyze(t,n){
  if(!n)return ['The opening','White moves first. A central pawn move like e4','frees the bishop on f1 and contests d5.'];
  const before=t.positions[n-1], pos=t.positions[n], move=t.moves[n-1];
  const mover=color(before.side), opponent=color(pos.side);
  const options=game.legal(before), replies=game.legal(pos);
  const checked=game.check(pos), sq=game.name(move.t);
  const pieceName=pc=>roles[Math.abs(pc)-1].toLowerCase();
  const values=[0,1,3,3,5,9,0];
  const gain=m=>values[Math.abs(m.cap)]+(m.p?values[m.p]-1:0);
  const title=move.castle?'Castling':move.p?'Pawn promotion':move.e>=0?'En passant':move.cap?roles[Math.abs(move.pc)-1]+' takes '+pieceName(move.cap):checked?'Check':roles[Math.abs(move.pc)-1]+' to '+sq;
  function notation(p,m,list){
   const q=game.next(p,m);
   return game.san(p,m,list,q,game.legal(q))
  }
  function mateInOne(p,moves){
   return moves.find(m=>{
    const q=game.next(p,m);
    return game.check(q)&&game.legal(q).length===0
   })
  }
  if(!replies.length)return checked?['Checkmate',mover+' delivers check with '+t.san[n-1]+'.',opponent+' has no legal way to escape.']:['Stalemate',opponent+' has no legal move, but the king','is safe. The game ends in a draw.'];
  const missed=mateInOne(before,options);
  if(missed)return ['Missed checkmate',mover+' could have played '+notation(before,missed,options)+' instead.','Step back to see the position before the move.'];
  if(game.dead(pos))return ['Insufficient material','Neither side has enough material to mate.','The game ends in a draw.'];
  const threat=mateInOne(pos,replies);
  if(threat)return ['Mate in one',opponent+' can end the game with '+notation(pos,threat,replies)+'.','Look for ways to guard '+game.name(threat.t)+' before this move.'];
  let danger=null, loss=gain(move);
  for(const m of replies){
   if(!m.cap||gain(m)<=loss)continue;
   const recapture=game.legal(game.next(pos,m)).some(a=>a.cap&&a.t===m.t);
   const net=gain(m)-(recapture?values[Math.abs(m.p||m.pc)]:0);
   if(net>loss){loss=net;danger={m,recapture}}
  }
  if(danger){
   const {m,recapture}=danger;
   return ['Material at risk',opponent+' can take the '+pieceName(m.cap)+' with '+notation(pos,m,replies)+'.',recapture?'A recapture still leaves a material loss.':'There is no immediate recapture on '+game.name(m.t)+'.']
  }
  if(move.p)return [title,mover+' chose a '+pieceName(move.p)+' on '+sq+'.',checked?'The promotion gives check.':'A knight can give a check a queen cannot.'];
  if(move.e>=0)return [title,'The pawn on '+game.name(move.e)+' is removed as '+mover,'captures on '+sq+'. This chance lasts one turn.'];
  if(move.castle)return [title,mover+' moves the king and rook together.','The rook now sits on '+game.name(move.f+move.castle)+' beside the king.'];
  if(checked)return ['Check',opponent+' must answer the check.','There '+(replies.length===1?'is one legal reply':'are '+replies.length+' legal replies')+', including '+notation(pos,replies[0],replies)+'.'];
  if(move.cap){
   const back=replies.find(o=>o.cap&&o.t===move.t);
   return [title,mover+' captures on '+sq+'.',back?opponent+' can recapture with '+notation(pos,back,replies)+'.':'No legal reply recaptures on '+sq+'.']
  }
  if(game.check(before))return ['Out of check',mover+' escapes with '+t.san[n-1]+'.','Look for a counterattack on the next turn.'];
  const chance=options.filter(m=>m.cap&&m.e<0).sort((a,b)=>gain(b)-gain(a)).find(m=>!game.legal(game.next(before,m)).some(a=>a.cap&&a.t===m.t));
  if(chance)return ['Another idea',mover+' could also play '+notation(before,chance,options)+' to take a '+pieceName(chance.cap)+'.','There is no immediate recapture on '+game.name(chance.t)+'.'];
  const advice=['','Check which diagonals this pawn now guards.','Look for a fork that attacks two pieces.','Check both diagonals for targets.','Look for an open file for this rook.','Check if a minor piece can chase the queen.','Check the escape squares around the king.'];
  return [title,mover+' moves from '+game.name(move.f)+' to '+sq+'.',advice[Math.abs(move.pc)]]
 }
 function coach(){
  const r=selected();
  header('Coach',r?16:9,'book',10);
  if(!r){absent();return}
  const t=timeline(r), total=t.moves.length, n=Math.max(0,Math.min(s.reviewPly??total,total));
  const m=t.moves[n-1], terminal=n===total&&r.result;
  let notes=t.notes[n]||(t.notes[n]=analyze(t,n));
  if(terminal&&terminal.why==='Threefold repetition')notes=['Threefold repetition','The same position occurred three times with','the same player to move and the same options.'];
  if(terminal&&terminal.why==='Fifty-move rule')notes=['Fifty-move rule','Each player made 50 moves without a capture','or a pawn move. The game ends in a draw.'];
  txt(n?color(n%2?1:-1)+'    /    '+moveTag(t,n):'Starting position',210,100,14,sea,'bold','center');
  const pos=t.positions[n];
  board(40,132,340,r.b??s.b,pos.b,'detail',{last:m?[m.f,m.t]:[],army:r.army||s.army,danger:game.check(pos)?(pos.side>0?pos.wk:pos.bk):null});
  rect(22,490,376,45,'#0a1825','#344354',7);
  const step=(x,text,enabled,dir)=>{
   if(enabled)hit(x,490,123,45,text,()=>s.reviewPly=n+dir);
   icon(dir<0?'left':'right',x+(dir<0?18:105),512,17,enabled?gold:faint);
   txt(text,x+(dir<0?72:51),513,13,enabled?fg:grey,'bold','center')
  };
  step(22,'Previous',n>0,-1);step(275,'Next',n<total,1);
  txt(n+' / '+total,210,513,14,sea,'bold','center');
  txt(notes[0],23,572,26,bone,'serif');
  txt(notes[1],23,609,14.4,fg,'sans','left',374);
  txt(notes[2],23,633,14.4,fg,'sans','left',374);
  const capture=m?.cap&&r.events?.[n-1];
  if(capture){
   icon('replay',33,683,20,sea);
   txt('Replay capture',52,683,14,sea,'bold');hit(21,657,173,51,'Replay capture',()=>playReplay(r,n-1))
  }else txt('Tactical notes',23,683,13,grey);
  txt(terminal?result(r)+'  ·  '+r.result.why:color(t.positions[n].side)+' to move',397,683,13,grey,'sans','right',200);
  btn(22,734,180,52,'Move list',go(16),'list',true);
  if(!r.result&&r===s.match)btn(215,734,183,52,'Resume match',showMatch,'play');
  else if(total)btn(215,734,183,52,n===total?'Start over':'Final position',()=>s.reviewPly=n===total?0:total,n===total?'undo':'target');
  else btn(215,734,183,52,'Match history',go(9),'list');
  nav(-1)
 }
 function profile(){
  header('Local profile',0,'settings',5);
  tag('On this device',210,99,sea,'center');
  bar(21,122,378,['Player one','Player two'],s.profile,i=>{if(i!==s.profile)changeProfile(i)},43);
  let a=s.army[s.profile]??0;
  glow(210,249,137,accents[a]+'48');piece(a,5,!s.profile,210,255,128,155);
  txt(A[a],210,355,28,bone,'serif','center');
  const cpu=history.filter(r=>!r.local&&r.result);
  function stats(list){
   let w=0,d=0,l=0;
   for(const r of list)if(!r.result.winner)d++;else if(r.result.winner===r.human)w++;else l++;
   return [w,d,l]
  }
  const totals=stats(cpu);
  tag('Against computer',22,402);
  txt(cpu.length+(cpu.length===1?' game':' games'),398,402,13,grey,'sans','right');
  ['Wins','Draws','Losses'].forEach((label,i)=>{
   const x=22+i*128;
   plate(x,422,120,80,accents[a]);
   txt(totals[i],x+60,448,25,bone,'bold','center');txt(label,x+60,479,13,grey,'sans','center')
  });
  row(511,'list','Results by level','Wins, draws and losses against each opponent',()=>{
   const rows=levels.map((v,i)=>v+'     '+stats(cpu.filter(r=>r.level===i)).join('  /  '));
   modal('Results by level','Wins  /  Draws  /  Losses\n\n'+rows.join('\n')+'\n\nOnly saved computer games on this profile count.')
  });
  tag('Achievements',22,604);
  const wins=new Set(s.wins||[]).size;
  row(621,'trophy','First victory','Win against the computer',go(9),totals[0]?'Earned':'0 / 1');
  row(685,'gem','Realm walker','Complete all eight chapters',go(1),wins===ch.length?'Earned':wins+' / '+ch.length);
  if(wins){
   const badge=s.wins.includes(s.badge)?s.badge:s.wins[0];
   const tint=themes[ch[badge][3]][3];
   const symbols=['shield','gem','sword','army','bolt','clock','star','trophy'];
   glow(306,225,42,tint+'48');
   dot(306,225,25,'#091827',tint,1.6);dot(306,225,21,null,tint+'99',.9);
   if(badge===6)star(306,225,16,tint);else icon(symbols[badge],306,225,24,tint);
   tag('Badge',22,776,tint);
   txt(ch[badge][6],210,777,17,bone,'serif','center');
   icon('right',385,776,19,gold);
   hit(18,753,385,49,'Change badge',()=>{s.badge=s.wins[(s.wins.indexOf(badge)+1)%s.wins.length];save()});
  }else txt('Adventure victories unlock profile badges.',210,777,13,grey,'sans','center');
  nav(-1)
 }
 return {historyView,review,coach,profile}
}
