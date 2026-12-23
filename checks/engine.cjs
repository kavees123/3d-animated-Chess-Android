const fs=require('node:fs'),vm=require('node:vm'),{Worker}=require('node:worker_threads'),assert=require('node:assert/strict'),E=require('../app/chess.js')();
const sf={js:fs.readFileSync('engine/stockfish.js').toString('base64'),wasm:fs.readFileSync('engine/stockfish.wasm').toString('base64')};
const source=fs.readFileSync('app/engines.js','utf8');
const bridge="const {parentPort}=require('node:worker_threads');const self=globalThis;self.location={origin:'null',hash:'',pathname:'worker'};self.importScripts=()=>{};self.postMessage=x=>parentPort.postMessage(x);self.global=undefined;self.process=undefined;parentPort.on('message',data=>self.onmessage({data}));\n";
async function run(level,ms){
 let worker;
 const env={sf,Uint8Array,atob,console,URL:{createObjectURL:src=>src.str},Blob:class{constructor(v){this.str=v.join('')}},Worker:class{constructor(src){worker=new Worker(bridge+src,{eval:true});worker.on('message',s=>this.onmessage({data:s}));worker.on('error',e=>{throw e})}postMessage(...args){worker.postMessage(...args)}}};
 vm.runInNewContext(source,env);
 let w=env.stockfishWorker(),depth=0;
 try{
  let output=await new Promise((res,rej)=>{let stop=setTimeout(()=>rej('No move'),13000);env.askStockfish(w,level,ms,t=>{clearTimeout(stop);res(t)},rej,d=>depth=d)});
  console.log('level',level,'depth',depth,'move',output);
  let s=E.init();
  for(let id of [...ms,output]){
    let move=E.legal(s).find(v=>E.id(v)===id);assert(move);s=E.next(s,move)
  }
  if(ms.length===3)assert.equal(E.outcome(s,E.legal(s),[]).why,'Checkmate')
 }finally{await worker.terminate()}
}
(async()=>{await run(4,['e2e4']);await run(5,['f2f3','e7e5','g2g4'])})()
