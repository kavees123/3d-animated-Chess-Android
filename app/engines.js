// Stockfish.js Lite 17.1 from Chess.com and the Stockfish authors, GPLv3.
// This wrapper sends the embedded engine bytes directly to the worker.
let fishURL;
function stockfishWorker(){
 if(!fishURL){
    const src=atob(sf.js).replace('u=function(n){r={locateFile:', 'u=function(n){r={wasmBinary:binary,locateFile:');
    if(!src.includes('wasmBinary:binary'))throw new Error('Engine build mismatch');
    const start='self.onmessage=function(boot){const binary=boot.data;self.onmessage=null;\n';
    fishURL=URL.createObjectURL(new Blob([start,src,'\n};'],{type:'text/javascript'}))
 }
 let bytes;
 if(typeof Uint8Array.fromBase64==='function')bytes=Uint8Array.fromBase64(sf.wasm);
 else{let binary=atob(sf.wasm);bytes=new Uint8Array(binary.length);for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i)}
 const w=new Worker(fishURL);
 w.postMessage(bytes,[bytes.buffer]);
 return w
}
function askStockfish(w,level,plies,done,fail,progress){
 const send=text=>w.postMessage(text);
 const master=level===4;
 w.onerror=e=>{e.preventDefault();fail()};
 w.onmessage=e=>{
  const line=String(e.data);
  if(line==='uciok'){
   send('setoption name Hash value 16');
   send('setoption name Skill Level value '+(master?13:20));
   send('setoption name UCI_LimitStrength value false');
   send('ucinewgame');send('isready')
  }else if(line==='readyok'){
   send('position startpos'+(plies.length?' moves '+plies.join(' '):''));
   send(master?'go movetime 1050':'go movetime 4200')
  }else if(line.startsWith('bestmove '))done(line.split(/\s+/)[1]);
  else if(line.startsWith('info depth ')){
   const depth=Number(line.split(' ')[2]);if(depth>0)progress(depth)
  }
 };
 send('uci')
}
