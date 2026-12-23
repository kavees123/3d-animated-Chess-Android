// Board and arena share the animated combat forms of the six sculpted sets.
function battleMesh(id,kind,white,pose){
 if(id>8)return extraMesh(id,kind,white,pose);
 if(id>5)return actionMesh(id,kind,white,pose);
 if(kind===1)return steedMesh(id,white,pose);
 if(kind===3)return bastionMesh(id,white,pose);
 if(kind>=4)return royalMesh(id,kind,white,pose);
 return vanguardMesh(id,kind,white,pose)
}
// Show a short ring of light where the chess figure changes form. The screen
// position uses the same camera point as the fighter, including flipped views.
function wakeSeal(g,state,pt,id){
 const t=Math.max(state.stageOut,1-state.stageIn),k=Math.sin(Math.PI*t);
 if(k<.01)return;
 const [x,y,w]=state.project(...pt),n=state.stageIn<1?1-state.stageIn:state.stageOut;
 const color=accents[id];
 g.save();g.translate(x,y);g.globalCompositeOperation='lighter';
 g.globalAlpha=.88*k;
 const glow=g.createRadialGradient(0,-w*.46,0,0,-w*.46,w*.96);
 glow.addColorStop(0,'#fff4d2b5');glow.addColorStop(.46,color+'89');glow.addColorStop(1,color+'00');
 g.fillStyle=glow;g.fillRect(-w,-1.55*w,2*w,2.1*w);
 g.strokeStyle=color;g.lineWidth=1.45;
 g.beginPath();g.ellipse(0,-w*.86*n,w*(.4+.21*k),w*.22,0,0,6.284);g.stroke();
 g.lineWidth=1;g.strokeStyle='#fffbe5';
 for(let j=0;j<12;j++){
  let a=j*.524+n,dx=w*.44*Math.cos(a),dy=.21*w*Math.sin(a)-n*w*(.37+.8*(j%5)/4);
  g.beginPath();g.moveTo(dx,dy);g.lineTo(dx,dy-.27*w*k);g.stroke()
 }
 g.restore()
}
// Each encounter keeps only two small targets, reused for the optional
// reflection pass. Release the buffers as soon as the event is discarded.
const arenaBuffers=new WeakMap();
function arenaActor(event,player,set,pc,pose,quality){
 let cache=arenaBuffers.get(event);
 if(!cache)arenaBuffers.set(event,cache=[]);
 const slot=player?0:1,ratio=[.46,.67,.86,1.07][quality],w=Math.round(840*ratio),h=Math.round(716*ratio);
 let fr=cache[slot];
 if(!fr||fr.w!==w){
  const canvas=img.canvas(w,h),ctx=canvas.getContext('2d'),field=ctx.createImageData(w,h);
  fr=cache[slot]={canvas,ctx,field,w,h,rgba:field.data,depth:new Float32Array(w*h),
    touched:[],shW:0,sn:.215,cs:Math.sqrt(1-.215*.215),dist:22,dir:1,originX:w*.455,
    mid:h*.849,lens:22*201*ratio,
    rect:{canvas,x:840*.455,y:716*.849,w:840,h:716}}
 }
 if(fr.pose!==pose||fr.set!==set||fr.pc!==pc){
  fr.pose=pose;fr.set=set;fr.pc=pc;
  fr.depth.fill(0);fr.rgba.fill(0);fr.touched.length=0;
  const kind=Math.abs(pc)-1,mesh=battleMesh(set,kind,pc>0,pose);
  drawSculpture(fr,mesh,set,kind,pc>0,0,0,{angle:-.49,scale:[1.76,1.89,1.96,1.93,2.07,2.09][kind]/Math.max(1.63,mesh.hdr[3])});
  fr.ctx.putImageData(fr.field,0,0)
 }
 return fr.rect
}
