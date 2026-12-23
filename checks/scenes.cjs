// One legal capture for each army. These short openings deliberately exchange
// major pieces early to feature a wide selection of fighters in the middle.
const rook='a2a4 b8c6 a4a5 c6d4 a1a4 e7e5 a4d4';
const beast='b1c3 e7e5 g1f3 f8c5 e2e3 c5d4 f3d4';
const queen='d2d4 b8c6 d1d3 c6d4 d3d4';
const lancer='e2e4 d7d5 e4d5 d8d5 b1c3 g7g6 c3d5';
const mage='e2e4 g8f6 f1c4 f6d5 c4d5';
const tower='a2a4 d7d5 a4a5 c8g4 a1a4 g4f5 a4b4 f5e4 b4e4';
const pawn='e2e4 g8f6 d2d3 f6d5 e4d5';
const king='e2e4 b8c6 e1e2 c6d4 e2e3 d4f5 e3f4 f5h4 f4g4 h4g6 g4g5 g6e5 g5f5 e5g4 f5g4';
const vault='g1f3 a7a5 d2d3 a5a4 b1d2 a8a5 d2e4 a5d5 e4g3 d5d4 f3d4';
const scenes=[
 [rook,3,0],[lancer,4,3],[mage,1,2],[queen,8,1],[beast,6,5],[vault,2,8],
 [pawn,1,10],[tower,4,3],['d2d4 e7e5 d1d3 g8f6 d3e4 f6d5 e4d5',8,5],
 [queen,5,11],[rook,7,4],[lancer,3,6],[king,4,8],[tower,7,7],[beast,6,9]
];
module.exports=scenes;
if(require.main===module){
 const game=new Function(require('fs').readFileSync('app/chess.js','utf8')+';return makeChess()')();
 for(const [id,[seq]] of scenes.entries()){
  let P=game.init(),line=[],m;
  for(let c of seq.split(' ')){
   let legal=game.legal(P);m=legal.find(q=>game.id(q)===c);
   if(!m){console.log(id,'FAIL',c);break}
   const Q=game.next(P,m);line.push(game.san(P,m,legal,Q,game.legal(Q)));P=Q
  }
  if(m)console.log(id,line.join(' '),m.pc,m.cap)
 }
}
