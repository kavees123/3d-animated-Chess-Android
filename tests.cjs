const E=require('./app/chess.js')(),assert=require('node:assert/strict');
function perft(s,d){if(!d)return 1;let m=E.legal(s);return d===1?m.length:m.reduce((z,a)=>z+perft(E.next(s,a),d-1),0)}
for(let [fen,c] of [[undefined,[20,400,8902,197281]],['r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1',[48,2039,97862]],['8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1',[14,191,2812,43238]]]){
 const s=E.init(fen);let nums=c.map((x,i)=>perft(s,i+1));console.log(nums);assert.deepEqual(nums,c)
}
for(let level=0;level<4;level++){let s=E.init(),time=Date.now(),m=E.choose(s,level);console.log(level,m,Date.now()-time);assert(E.legal(s).some(a=>E.id(a)===m))}
function play(sequence,fen){
 let s=E.init(fen),ks=[E.key(s)],ms=E.legal(s),san=[];
 for(const move of sequence.split(' ').filter(Boolean)){
  const m=ms.find(x=>E.id(x)===move);assert(m,move);
  const ns=E.next(s,m),nms=E.legal(ns);
  san.push(E.san(s,m,ms,ns,nms));s=ns;ms=nms;ks.push(E.key(s,ms))
 }
 return {s,ms,san,end:E.outcome(s,ms,ks)}
}
let ep=play('e2e4 a7a6 e4e5 d7d5 e5d6');
assert.equal(ep.s.b[E.at('d5')],0);assert.equal(ep.s.b[E.at('d6')],1);assert.equal(ep.san.at(-1),'exd6');
let promo=play('a7a8n','4k3/P7/8/8/8/8/8/3K4 w - - 0 1');assert.equal(promo.s.b[0],2);assert.equal(promo.end.why,'Insufficient material');
let cs=play('e1g1 e8c8','r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');assert.deepEqual(cs.san,['O-O','O-O-O']);assert.equal(cs.s.b[61],4);assert.equal(cs.s.b[3],-4);
const checkmate=play('f2f3 e7e5 g2g4 d8h4');assert.equal(checkmate.end.why,'Checkmate');assert.equal(checkmate.san.at(-1),'Qh4#');
const checkReady=play('f2f3 e7e5 g2g4').s;for(let l of [1,2,3])assert.equal(E.choose(checkReady,l),'d8h4');
assert.equal(play('','k7/8/1QK5/8/8/8/8/8 b - - 0 1').end.why,'Stalemate');
assert.equal(play('g1f3 g8f6 f3g1 f6g8 g1f3 g8f6 f3g1 f6g8').end.why,'Threefold repetition');
assert.equal(play('a1a2','4k3/8/8/8/8/8/8/R2K4 w - - 99 1').end.why,'Fifty-move rule');
console.log('Special moves, notation, mate, forced win, stalemate, threefold and fifty-move checks passed.');
