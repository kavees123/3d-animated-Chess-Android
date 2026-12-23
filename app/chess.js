// A compact chess engine. Square 0 is a8. Positive pieces play White.
function makeChess(){
const ranks="87654321",files="abcdefgh",sym=" PNBRQK",cost=[0,100,320,332,509,921,20000];
const knight=[[-1,-2],[1,-2],[2,-1],[2,1],[1,2],[-1,2],[-2,1],[-2,-1]],diagonals=[[1,-1],[-1,-1],[1,1],[-1,1]],straights=[[0,1],[1,0],[-1,0],[0,-1]],all=straights.concat(diagonals);
const data=Array.from({length:64},(_,i)=>{
 const a=[],n=[],k=[],x=i%8,y=i>>3;
 for(const [dx,dy] of all){let r=[];for(let t=1;t<8;t++){let xx=x+dx*t,yy=y+dy*t;if((xx|yy)<0||xx>=8||yy>=8)break;r.push(xx+yy*8)}a.push(r);if(r.length)k.push(r[0])}
 for(const [dx,dy] of knight){let u=x+dx,v=y+dy;if(u>=0&&u<8&&v>=0&&v<8)n.push(u+8*v)}
 return {a,n,k}
});
function name(i){return files[i&7]+ranks[i>>3]}
function at(s){return files.indexOf(s[0])+ranks.indexOf(s[1])*8}
function init(fen='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'){
 const [layout,turn,castle,ep,half,no]=fen.split(' ');let a=[];
 for(let c of layout){if(c==='/')continue;if(/[1-8]/.test(c))a.push(...Array(+c).fill(0));else a.push((c===c.toUpperCase()?1:-1)*sym.indexOf(c.toUpperCase()))}
 return {b:a,side:turn==='w'?1:-1,c:[...'KQkq'].reduce((s,c,i)=>s+(castle.includes(c)?1<<i:0),0),ep:ep==='-'?-1:at(ep),h:+half||0,n:+no||1,wk:a.indexOf(6),bk:a.indexOf(-6)}
}
function attacked(b,i,by){
 const D=data[i],f=i&7;
 if(f&&b[i+8*by-1]===by||f!==7&&b[i+8*by+1]===by)return true;
 for(let j of D.n)if(b[j]===2*by)return true;
 for(let j of D.k)if(b[j]===6*by)return true;
 for(let j=0;j<8;j++)for(let sq of D.a[j]){
  let v=b[sq];if(!v)continue;
  if(v===5*by||v===(j<4?4:3)*by)return true;break
 }
 return false
}
function check(s,side=s.side){return attacked(s.b,side>0?s.wk:s.bk,-side)}
function pseudo(s){
 const a=[],u=s.side,b=s.b,step=-u*8;
 function offer(f,t,p=0,e=-1,castle=0){
    if(b[t]*u>0||Math.abs(b[t])===6)return;
    a.push({f,t,p,e,castle,pc:b[f],cap:b[e>=0?e:t]});
 }
 function pawn(f,t,e=-1){if(t<8||t>=56)for(let p of [5,4,3,2])offer(f,t,p,e);else offer(f,t,0,e)}
 for(let i=0;i<64;i++){
  const r=b[i]*u;if(r<=0)continue;
  const d=data[i],x=i&7;
  if(r===1){
   let t=i+step;if(b[t]===0){pawn(i,t);if((i>>3)===(u===1?6:1)&&!b[t+step])offer(i,t+step)}
   for(let dx of [-1,1]){
    if(x+dx<0||x+dx>7)continue;
    let l=t+dx;
    if(b[l]*u<0)pawn(i,l);else if(l===s.ep&&b[l]===0&&b[i+dx]===-u)pawn(i,l,i+dx)
   }
  }else if(r===2||r===6){
   for(let j of r===2?d.n:d.k)offer(i,j);
   if(r===6&&s.c&&i===(u===1?60:4)&&!attacked(b,i,-u)){
    const rights=u===1?s.c:s.c>>2;
    if((rights&1)&&b[i+3]===4*u&&!b[i+1]&&!b[i+2]&&!attacked(b,i+1,-u))offer(i,i+2,0,-1,1);
    if((rights&2)&&b[i-4]===4*u&&!b[i-1]&&!b[i-2]&&!b[i-3]&&!attacked(b,i-1,-u))offer(i,i-2,0,-1,-1)
   }
  }else for(let j=r===3?4:0;j<(r===4?4:8);j++)for(let t of d.a[j]){offer(i,t);if(b[t])break}
 }
 return a
}
const rights={0:7,7:11,56:13,63:14,4:3,60:12};
function next(s,m){
 let b=s.b.slice(),u=s.side,r=Math.abs(m.pc);
 b[m.f]=0;b[m.t]=m.p?m.p*u:m.pc;
 if(m.e>=0)b[m.e]=0;
 if(m.castle){b[m.f+(m.castle>0?3:-4)]=0;b[m.f+m.castle]=u*4}
 return {b,side:-u,c:s.c&(rights[m.f]??15)&(rights[m.t]??15),ep:r===1&&Math.abs(m.t-m.f)===16?(m.t+m.f)/2:-1,h:r===1||m.cap?0:s.h+1,n:s.n+(u<0?1:0),wk:m.pc===6?m.t:s.wk,bk:m.pc===-6?m.t:s.bk}
}
function legal(s){return pseudo(s).filter(m=>!check(next(s,m),s.side))}
function id(m){return name(m.f)+name(m.t)+(m.p?sym[m.p].toLowerCase():'')}
function key(s,moves){let ep=s.ep>=0&&(moves||legal(s)).some(m=>m.e>=0)?s.ep:'-';return s.b.join(',')+'/'+s.side+'/'+s.c+'/'+ep}
function dead(s){
 let minors=0,bish=0,colors=0;
 for(let i=0;i<64;i++){let a=Math.abs(s.b[i]);if(a===1||a===4||a===5)return false;
 if(a===2||a===3)minors++;
 if(a===3){bish++;colors|=1<<(((i&7)+(i>>3))&1)}}
 return minors<=1||(minors===bish&&colors!==3)
}
function outcome(s,moves,keys){
 if(!moves.length)return check(s)?{title:(s.side>0?'Black':'White')+' wins',why:'Checkmate'}:{title:'Draw',why:'Stalemate'};
 if(dead(s))return {title:'Draw',why:'Insufficient material'};
 if(s.h>=100)return {title:'Draw',why:'Fifty-move rule'};
 const h=key(s,moves);if(keys.filter(k=>k===h).length>=3)return {title:'Draw',why:'Threefold repetition'};
 return null
}
function san(s,m,ms,ns,nextms){
 let c=Math.abs(m.pc),cap=!!m.cap,t="";
 if(m.castle)t=m.castle>0?'O-O':'O-O-O';
 else{
  if(c===1){if(cap)t+=files[m.f&7]}
  else{
   t+=sym[c];
   const others=ms.filter(k=>k.f!==m.f&&k.pc===m.pc&&k.t===m.t);
   if(others.length)t+=!others.some(a=>(a.f&7)===(m.f&7))?files[m.f&7]:!others.some(a=>(a.f>>3)===(m.f>>3))?ranks[m.f>>3]:name(m.f)
  }
  if(cap)t+='x';t+=name(m.t);if(m.p)t+='='+sym[m.p]
 }
 return t+(check(ns)?(!nextms.length?'#':'+'):'')
}
function evalBoard(s){
 let v=0,wb=0,bb=0,material=0;
 for(let z of s.b)if(Math.abs(z)>1&&Math.abs(z)<6)material+=cost[Math.abs(z)];
 for(let i=0;i<64;i++){
  let pc=s.b[i];if(!pc)continue;
  let u=Math.sign(pc),p=Math.abs(pc),f=i&7,row=i>>3,h=u>0?7-row:row,ctr=7-Math.abs(f-3.5)-Math.abs(row-3.5);
  let t=cost[p];
  if(p===1){t+=h*h*2+ctr*2+((f===3||f===4)&&h>2?15:0);if(s.b[i+8*u]===pc)t-=16}
  if(p===2)t+=ctr*8-(h===0?16:0);
  if(p===3){t+=ctr*4+(h?10:0);if(u>0)wb++;else bb++}
  if(p===4)t+=h===6?19:ctr;
  if(p===5)t+=ctr*2-(h>1&&material>5700?12:0);
  if(p===6)t+=material<2350?ctr*9:(h===0&&(f===6||f===2)?38:(-h*13-ctr*6));
  v+=t*u
 }
 return s.side*(v+(wb>=2?25:0)-(bb>=2?25:0))
}
function choose(s,level=1){
 let count=0,timeout={},now=()=>performance.now(),deadline=now()+[135,420,1050,2300][level],maxDepth=[1,3,5,7][level];
 const moves=legal(s);if(!moves.length)return '';
 let best=moves[0],last=[];
 const score=m=>m.p*191+(m.cap?1000+cost[Math.abs(m.cap)]-cost[Math.abs(m.pc)]*.077:0)+Math.random()*.01;
 function sort(ms){for(let m of ms)m.priority=score(m);return ms.sort((a,b)=>b.priority-a.priority)}
 function neg(pos,depth,lo,hi,ply,extension){
  if((++count&255)===0&&now()>deadline)throw timeout;
  let chk=check(pos);
  if(depth<=0&&(!extension||level===0)){
   if(chk&&!legal(pos).length)return -50000+ply;
   return evalBoard(pos)
  }
  if(pos.h>=100||dead(pos))return 0;
  let qs=depth<=0&&!chk, val=qs?evalBoard(pos):-60000;
  if(qs){if(val>=hi)return val;lo=Math.max(lo,val)}
  let list=pseudo(pos);
  if(qs)list=list.filter(m=>m.cap||m.p);
  let ok=false;
  for(let m of sort(list)){
   let ns=next(pos,m);if(check(ns,pos.side))continue;ok=true;
   let sc=-neg(ns,depth-1,-hi,-lo,ply+1,depth<=0?extension-1:extension);
   val=Math.max(sc,val);lo=Math.max(sc,lo);if(lo>=hi)break
  }
  if(!ok&&!qs)return chk?-50000+ply:0;
  return val
 }
 sort(moves);
 for(let depth=1;depth<=maxDepth;depth++){
  let cand=[],alpha=-60000;
  try{
   for(let m of moves){
    const ns=next(s,m);
    let result=-neg(ns,depth-1,-60000,level<2?60000:-alpha,1,level<2?1:3);
    cand.push([m,result]);alpha=Math.max(alpha,result)
   }
  }catch(e){if(e===timeout)break;throw e}
  cand.sort((a,b)=>b[1]-a[1]);last=cand;best=cand[0][0];moves.splice(0,moves.length,...cand.map(c=>c[0]));
  if(cand[0][1]>49000||now()>deadline)break
 }
 if(level===0&&last.length){
   let pool=last.filter(i=>i[1]>last[0][1]-145);
   if(Math.random()<.34)pool=last;
   best=pool[Math.floor(Math.random()*pool.length)][0]
 }else if(level===1&&last.length){
   let pool=last.filter(i=>i[1]>=last[0][1]-33).slice(0,4);
   best=pool[Math.floor(Math.random()*pool.length)][0]
 }
 return id(best)
}
return {attacks:(s,t)=>pseudo(s).filter(m=>m.t===t).map(m=>m.f),name,at,sym,init,legal,next,check,dead,id,key,outcome,san,choose}
}
if(typeof module!=='undefined')module.exports=makeChess;
