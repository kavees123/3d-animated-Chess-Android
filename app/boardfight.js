// On-board captures reuse the board camera, lit meshes and depth buffer.
// The game has already committed the legal move before this timeline starts.
function battlePosition(before,m,record,ply){
 const board=before.slice(),victim=m.e>=0?m.e:m.t;
 board[m.f]=board[victim]=0;
 const label=Math.ceil(ply/2)+(ply%2?'.  ':'…  ')+(record.san[ply-1]||game.name(m.f)+' × '+game.name(m.t));
 return {board,record,from:m.f,to:m.t,victim,label}
}
function previewBattle(e){
 const pc=e.ap,sign=Math.sign(pc),army=sign>0?[e.as,e.ds]:[e.ds,e.as];
 let f=[0,36,45,45,43,35,36][Math.abs(pc)],v=[0,27,28,27,27,28,27][Math.abs(pc)];
 if(sign<0){f=63-f;v=63-v}
 const board=boardStart.slice();
 board[12]=board[11]=board[51]=board[52]=0;
 if(Math.abs(pc)===6)board[sign>0?60:4]=0;
 board[f]=pc;board[v]=e.dp;
 const r={army,b:s.b,san:['', ''],local:true,human:sign,mission:null};
 const ctx=battlePosition(board,{f,t:v,e:-1},r,sign>0?1:2);
 ctx.label=game.name(f)+' × '+game.name(v);
 playDuel(e,false,[],ctx)
}
function fightPath(a,p){
 const e=a.event,m=a.context,t=p*a.duration,v=e.variant;
 const {cos,sin,atan2,hypot,PI,min,max,abs}=Math;
 const clamp=x=>max(0,min(1,x)),mix=(x,y,u)=>x+(y-x)*u;
 const ease=(l,r)=>{let u=clamp((t-l)/(r-l));return u*u*(3-2*u)};
 const bump=(l,h,r)=>ease(l,h)*(1-ease(h,r));
 const flight=(l,r)=>{let u=clamp((t-l)/(r-l));return 4*u*(1-u)};
 const at=j=>[j%8-3.5,3.5-(j>>3),0];
 const from=at(m.from),to=at(m.to),enemy=at(m.victim);
 const melee=e.fx===6,impact=melee?2.22:2.02;
 const hit1=melee?.694:.652,hit2=melee?1.414:1.255,H=impact;
 const hits=melee||[1,3,4,6,8].includes(v)?[hit1,hit2,impact]:[impact];
 let dx=enemy[0]-from[0],dy=enemy[1]-from[1],length=hypot(dx,dy)||1;
 dx/=length;dy/=length;
 // On a file, step slightly to one side so the opponent remains visible.
 let angle=atan2(dy,dx),turn=0;
 if(abs(dx)<.59){
  let sign=dx?Math.sign(dx):enemy[0]>.3?1:enemy[0]<-.3?-1:v%2?1:-1;
  if(!dx&&abs(enemy[0])<3.2){
   const neighbour=m.victim-(dy>0?-8:8);
   if(m.board[neighbour-sign]&&!m.board[neighbour+sign])sign*=-1
  }
  let goal=atan2(Math.sign(dy)*.64,sign*.77);
  turn=atan2(sin(goal-angle),cos(goal-angle))
 }
 const arrive=melee?.508:.78,approach=ease(.052,arrive);
 let yaw=angle+turn*approach;
 const wind=bump(H-.64,H-.27,H-.04),finish=ease(H+.35,a.duration-.18);
 const counter=v===1||v===4||v===6,early=hits.length>1;
 let strike1=early?bump(hit1-.233,hit1,hit1+.24):0,strike2=early?bump(hit2-.25,hit2,hit2+.23):0;
 let strike=bump(H-.263,H,H+.43);
 let reach=melee?1.34:min(2.07,max(1.38,length*.78)),recoil=.04,side=0,z=0,spin=0;
 let ad=0,dd=0;
 const knight=abs(e.ap)===2,rook=abs(e.ap)===4;
 if(knight||e.as===7&&rook)z+=flight(.08,arrive)*(knight?.62:.34);
 switch(v){
  case 1: dd-=.28*strike1;ad+=.15*bump(hit1,hit1+.16,hit1+.39);ad-=.22*strike2;break;
  case 2: z+=flight(H-.72,H+.045)*.85;ad+=.29*wind;side=.19*sin(PI*ease(.28,H));break;
  case 3: ad-=.17*(strike1+strike2);dd+=.085*(strike1+strike2);break;
  case 4: dd-=.17*(strike1+strike2);side=.34*wind;ad+=.17*strike2;break;
  case 5: side=-.53*sin(PI*ease(.53,H));ad-=.22*bump(.82,1.31,H);z+=.2*flight(1,1.68);break;
  case 6: side=.36*bump(.64,1.23,H)-.16*strike;spin=2*PI*ease(H-.69,H-.04);break;
  case 7: z+=.54*flight(H-.548,H);ad+=.21*wind;recoil=.17;break;
  case 8: ad-=.09*(strike1+strike2);side=.18*(strike2-strike1);break;
  case 9: side=.45*sin(PI*2*ease(.24,H));ad+=.25*wind;z+=.32*flight(1.38,H);break
 }
 // Standoff distance leaves room between the dragon's jaws and its target.
 if(!melee&&e.as===1&&knight)reach=Math.max(reach,1.94);
 const lunge=melee?.36:.23;
 ad+=.14*wind-lunge*strike;
 if(melee&&!counter)ad-=.18*strike1;
 if(melee&&counter)ad-=.135*strike2;
 const ux=cos(yaw),uy=sin(yaw);
 const offset=reach+ad;
 let ax=mix(from[0],enemy[0]-ux*offset-uy*side,approach);
 let ay=mix(from[1],enemy[1]-uy*offset+ux*side,approach);
 let advance=finish;
 if(m.victim!==m.to)advance=ease(H+.23,a.duration-.11);
 // The survivor walks onto the legal destination, including en passant.
 const capBoard=n=>max(-3.72,min(3.72,n));
 const att=[mix(capBoard(ax),to[0],advance),mix(capBoard(ay),to[1],advance),z+.055*flight(H+.46,a.duration-.23)];
 const hitBack=ease(H-.02,H+.335);
 dd+=hitBack*(.238+recoil)+.081*(strike1+strike2);
 const def=[capBoard(enemy[0]+ux*dd),capBoard(enemy[1]+uy*dd),flight(H,H+.413)*(v===7?.24:.099)];
 const alpha=1-ease(H+.315,H+.89);
 const pose=(arr)=>{let last=arr[0];for(const pair of arr.slice(1)){if(t<=pair[0])return mix(last[1],pair[1],ease(last[0],pair[0]));last=pair}return last[1]};
 const contact=melee?H:H-.16;
 let aPose=pose([[0,0],[.22,6],[hit1-.211,counter?9:early?18:6],[hit1,counter?9:early?27:8],[hit1+.271,early?7:10],[hit2-.16,early?18:11],[hit2,early?27:14],[hit2+.22,10],[contact-.245,18],[contact,27],[H+.189,29],[H+.574,36]]);
 let dPose=pose([[0,0],[hit1-.22,counter?18:6],[hit1,counter?27:9],[hit1+.31,counter?34:5],[hit2-.16,early?7:10],[hit2,early?9:8],[hit2+.22,early?4:7],[H-.041,9],[H+.157,45],[H+.63,54]]);
 const close=1-ease(a.duration-.47,a.duration-.031);
 const tEnd=a.duration;
 const camera=e.camera===0?0:e.camera===1?1:a.shot??(a.shot=Math.random()<.5?.79:1);
 const zoom=ease(.088,.98)*(1-ease(H+.51,tEnd-.025))*camera;
 const face=atan2(def[1]-att[1],def[0]-att[0]);
 const aAngle=face+spin-.145*Math.sign(ux||1),dAngle=face+PI+.182*Math.sign(ux||1);
 return {t,p,from,to,enemy,att,def,alpha,impact,hits,aPose,dPose,aAngle,dAngle,zoom,
  quality:e.quality,soft:e.soft,close,stageIn:ease(.014,.27),stageOut:ease(tEnd-.295,tEnd-.015),
  dim:ease(0,.46)*(1-ease(tEnd-.642,tEnd)),flash:bump(H-.026,H+.018,H+.204)}
}
// Local framebuffer for the two moving meshes. Keep the projected scene and
// stationary pieces cached, even as the camera tracks the two combatants.
function battleBuffer(a){
 const w=[434,568,754,944][a.event.quality],canvas=img.canvas(w,w),g=canvas.getContext('2d');
 const field=g.createImageData(w,w);
 const buf={w,h:w,canvas,g,field,rgba:field.data,packed:new Uint32Array(field.data.buffer),depth:new Float32Array(w*w),touched:[],owner:new Uint8Array(w*w),shW:0};
 return buf
}
function drawTableBattle(g,a,p){
 const pic=a.pic;if(!pic)return;
 const style=a.event,m=a.context,state=fightPath(a,p),cam=pic.cam;
 const {att,def,t,zoom,dim,alpha,flash}=state;
 const {min,max,sin,cos,abs,PI}=Math;
 let w=384*1.064/cam.w;
 // Long wings, raised weapons and rear hooves need more space than a pawn.
 const span=(id,p)=>id<6&&abs(p)===2&&id!==4?1.2:id===7&&abs(p)===4?1.18:1;
 const spanA=span(style.as,style.ap),spanD=span(style.ds,style.dp);
 const margin=max(spanA,spanD),balance=.50+.30*(spanA-spanD);
 const focus=cam.pt(att[0]*balance+def[0]*(1-balance),att[1]*balance+def[1]*(1-balance),.72+(att[2]+def[2])*.49);
 const magnification=1+zoom*(Math.min(3.57,111/((1+.68*(margin-1))*focus[2]*w))-1);
 const k=w*magnification;
 let left=210-cam.w*k*.5+(cam.w*.5-focus[0])*k*zoom;
 let top=210-cam.h*k*.5+(cam.h*.5-focus[1])*k*zoom;
 // Use the same pinhole projection for actors, overlaid magic and tile markings.
 state.project=(x,y,z=0)=>{const v=cam.pt(x,y,z);return [left+v[0]*k,top+v[1]*k,v[2]*k]};
 const project=state.project;
 const buf=a.stage??(a.stage=battleBuffer(a)),d=buf.w/420;
 Object.assign(buf,{sn:cam.sn,cs:cam.cs,dist:cam.dist,dir:cam.dir,originX:(left+cam.w*k*.5)*d,mid:(top+cam.mid*k)*d,lens:cam.lens*k*d});
 const q=buf.w;
 g.save();g.imageSmoothingQuality="low";g.translate(0,114);g.beginPath();g.rect(0,13,420,394);g.clip();
 g.drawImage(pic.canvas,left,top,cam.w*k,cam.h*k);
 const center=project((att[0]+def[0])*.5,(att[1]+def[1])*.5,.55);
 const grad=g.createRadialGradient(center[0],center[1],36,center[0],center[1],182+zoom*48);
 grad.addColorStop(0,'rgba(1,8,17,'+.05*dim+')');grad.addColorStop(.52,'rgba(2,10,21,'+.27*dim+')');grad.addColorStop(1,'rgba(2,9,19,'+.58*dim+')');
 g.fillStyle=grad;g.fillRect(0,13,420,394);
 const glowColor=accents[style.as];
 function tile(i,color,luminance){
  const x=i%8-3.5,y=3.5-(i>>3);
  g.save();g.globalAlpha=luminance;g.strokeStyle=color;g.lineWidth=1.25+zoom;g.lineJoin="round";
  g.beginPath();for(let [u,v] of [[-.47,.47],[.47,.47],[.47,-.47],[-.47,-.47]]){const [a,b]=project(x+u,y+v,0);g.lineTo(a,b)}
  g.closePath();g.stroke();g.globalAlpha*=.19;g.fillStyle=color;g.fill();g.restore()
 }
 tile(m.to,'#f7ce75',dim*.84);tile(m.from,'#63efe2',.66*dim);
 if(m.victim!==m.to)tile(m.victim,'#ff9661',.8*dim);
 function shadow(pos,a){
  const [x,y,f]=project(pos[0],pos[1],.007);
  g.save();g.translate(x,y);g.scale(1,cam.sn);g.globalAlpha=a*(1-.59*min(1,pos[2]));g.rotate(-.5);
  for(const [r,u,v,o] of [[.44,.77,-.23,.31],[.34,.33,0,.54]]){
   const shade=g.createRadialGradient(0,v*f,0,0,v*f,f*r);shade.addColorStop(0,'rgba(0,6,12,'+o+')');shade.addColorStop(1,'#03081000');
   g.fillStyle=shade;g.scale(1,u/r);g.fillRect(-f,v*f-f,2*f,2*f);g.scale(1,r/u)
  }
  g.restore()
 }
 shadow(att,1);if(alpha>0)shadow(def,alpha);
 drawBoardFX(g,style,state,false);
 // Z test interleaved triangles from the two actors. Depth values for static
 // meshes are read from the original perspective image at the current zoom.
 const prev=buf.touched;
 for(let i=0;i<prev.length;i++){const n=prev[i];buf.depth[n]=buf.packed[n]=0}
 prev.length=0;
 
 function mesh(side,rest){
  const id=side?style.ds:style.as,pc=side?style.dp:style.ap,kind=abs(pc)-1,white=pc>0;
  const pt=side?def:att,angle=side?state.dAngle:state.aAngle,pose=side?state.dPose:state.aPose;
  const whole=rest;
  const model=whole?loadCourt(id)[kind+(white?6:0)]:battleMesh(id,kind,white,pose);
  const height=[1.25,1.53,1.53,1.48,1.64,1.71][kind];
  const scale=(id===7&&kind===3?.695:height/max(model.hdr[3],1.56))*(side?1-.14*(1-alpha):1);
  const rotation=whole?undefined:angle;
  if(!side&&!whole&&model.mouth){
   const [x,y,z]=model.mouth;
   state.mouth=project(pt[0]+(x*cos(angle)-y*sin(angle))*scale,
     pt[1]+(x*sin(angle)+y*cos(angle))*scale,pt[2]+z*scale)
  }
  drawSculpture(buf,model,id,kind,white,pt[0],pt[1],{side,height:pt[2],angle:rotation,scale:whole?undefined:scale})
 }
 const rest=state.stageIn<.32||state.stageOut>.72;
 if(alpha>.005)mesh(1,rest);
 
 mesh(0,rest);
 let lx=q,ly=q,hx=0,hy=0;
 const inv=1/(d*k),zz=pic.depth,offX=left/k,offY=top/k;
 for(let j=0;j<prev.length;j++){
  let n=prev[j],x=n%q,y=(n/q)|0,xx=((x+.5)*inv-offX)|0,yy=((y+.5)*inv-offY)|0;
  let idx=yy*cam.w+xx,behind=xx>=0&&xx<cam.w&&yy>=0&&yy<cam.h&&zz[idx]*k*d>buf.depth[n]+.003;
  let opacity=behind?.14+.50*dim:1;
  if(buf.owner[n])opacity*=alpha;
  const offset=n*4;
  if(opacity<1)buf.rgba[offset+3]=Math.round(opacity*255);
  if(flash>.02||dim>.5){
   let light=flash*.39+.105*dim;
   buf.rgba[offset]+=light*106;buf.rgba[offset+1]+=light*83;buf.rgba[offset+2]+=light*58
  }
  if(x<lx)lx=x;if(y<ly)ly=y;if(x>hx)hx=x;if(y>hy)hy=y
 }
 if(hx>=lx&&hy>=ly)buf.g.putImageData(buf.field,0,0,lx,ly,hx-lx+1,hy-ly+1);
 if(hx>=lx&&hy>=ly)g.drawImage(buf.canvas,lx,ly,hx-lx+1,hy-ly+1,lx/d,ly/d,(hx-lx+1)/d,(hy-ly+1)/d);
 // The original six armies have distinct chess and combat forms.
 if(style.as<6)wakeSeal(g,state,att,style.as);
 if(style.ds<6&&alpha>.6)wakeSeal(g,state,def,style.ds);
 drawBoardFX(g,style,state,true);
 g.restore();
 g.fillStyle='#374854';g.fillRect(22,519,376,2);
 g.fillStyle=glowColor;g.fillRect(22,519,376*p,2)
}
