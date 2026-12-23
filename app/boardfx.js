// Two passes around the animated meshes. Positions are in board space until the
// last projection, including the shadows, rings, and particles at ground level.
// Every trajectory is a function of scene time, so seeking and speed changes
// have no simulation history to catch up on.
function drawBoardFX(g,event,state,front){
 const {t,project,att:A,def:D,impact:H}=state;
 if(t<=0||t>=3.96)return;
 const {PI,sin,cos,min,max,abs,floor,atan2,hypot}=Math,TAU=2*PI;
 const f=event.fx|0,v=event.variant|0,Q=state.quality??event.quality??2;
 const detail=[.36,.62,.9,1.12][Q]||.9,soft=(state.soft??event.soft)!==false;
 const palettes=[
  ['#69f4ff','#3276f5','#e6fcff'],['#ff973e','#f43212','#fff2a0'],
  ['#87f5ff','#3571e5','#efffff'],['#a6ed58','#16a464','#fdf98a'],
  ['#cd87ff','#6231ce','#fff1ff'],['#ffce3c','#fa8b0d','#fffdd3'],
  ['#ffe0a2','#dd8539','#ffffff'],['#b4bdff','#7447ec','#f3fdff'],
  ['#ffdf72','#8469eb','#fffce1'],['#66fdd6','#328bad','#d9fff8'],
  ['#57eafa','#067ac7','#e0fcff'],['#ffc262','#b9631f','#fff7cf'],
  ['#fff2b5','#f6a933','#fffef2'],['#ff8331','#c71326','#ffe082'],
  ['#ffbddb','#e14891','#fefbff']
 ];
 const [c,edge,white]=palettes[f]||palettes[0],dt=t-H,clash=f===6;
 const clamp=n=>max(0,min(1,n)),lerp=(a,b,u)=>a+(b-a)*u;
 const smooth=n=>{n=clamp(n);return n*n*(3-2*n)};
 const rise=(a,b,x=t)=>smooth((x-a)/(b-a));
 const beat=(a,b,d,e,x=t)=>rise(a,b,x)*(1-rise(d,e,x));
 const seed=(v+1)*179+f*103+(abs(event.ap)||2)*7+(abs(event.dp)||3);
 const rnd=n=>{let a=sin(seed*2.613+n*23.72)*7128.67;return a-floor(a)};
 const X=D[0]-A[0],Y=D[1]-A[1],len=hypot(X,Y);
 const dx=len>.001?X/len:1,dy=len>.001?Y/len:0;
 const P=(p,x=0,y=0,z=0)=>project(p[0]+x,p[1]+y,(p[2]||0)+z);
 const L=(p,x=0,y=0,z=0)=>P(p,x*dx-y*dy,x*dy+y*dx,z);
 const ground=p=>[p[0],p[1],.012];
 const ga=ground(A),gd=ground(D);
 const ah=abs(event.ap)===1?.58:.79,dh=abs(event.dp)===1?.56:.76;
 const near=(u,z=0,side=0)=>project(lerp(A[0],D[0],u)-side*dy,lerp(A[1],D[1],u)+side*dx,lerp(A[2]+ah,D[2]+dh,u)+z);
 const hand=state.mouth||near(min(.32,.26/max(.35,len)),.054),chest=P(D,0,0,dh);
 const scale=max(8,min(150,abs(chest[2])||62)),sz=scale/72;
 const total=g.globalAlpha*beat(0,.17,3.45,3.96)*(1-(state.stageOut||0));
 const wind=beat(.22,1.25,H-.27,H+.07);

 g.save();g.lineCap='round';g.lineJoin='round';
 const op=(a,add=false)=>{
  g.globalAlpha=clamp(a)*total;
  g.globalCompositeOperation=add?'lighter':'source-over'
 };
 function path(ps,color,width,alpha,add=false,loop=false){
  if(alpha<.005||ps.length<2)return;
  op(alpha,add);g.beginPath();g.moveTo(ps[0][0],ps[0][1]);
  for(let j=1;j<ps.length;j++)g.lineTo(ps[j][0],ps[j][1]);
  if(loop)g.closePath();
  if(width){g.lineWidth=max(.54,width);g.strokeStyle=color;g.stroke()}
  else{g.fillStyle=color;g.fill()}
 }
 function strand(ps,w,a,col=c){
  if(a<.01)return;
  path(ps,edge,w*3.1,.35*a);path(ps,col,w*1.6,.81*a);path(ps,white,w*.67,.94*a,true)
 }
 function dot(p,r,color,a,add=false){
  if(a<.01||r<.14)return;
  op(a,add);g.fillStyle=color;g.beginPath();g.arc(p[0],p[1],r,0,TAU);g.fill()
 }
 function halo(p,r,color,a,add=true){
  if(a<.009||r<.5)return;
  const [x,y]=p,h=g.createRadialGradient(x,y,0,x,y,r);
  h.addColorStop(0,color);h.addColorStop(.32,color+'99');h.addColorStop(.72,color+'29');h.addColorStop(1,color+'00');
  op(a,add);g.fillStyle=h;g.fillRect(x-r,y-r,2*r,2*r)
 }
 function spark(p,r,color,a,angle=0,stretch=1){
  if(a<.01||r<.2)return;
  const [x,y]=p,co=cos(angle),si=sin(angle);
  const pts=[];
  for(let i=0;i<8;i++){
   const l=i%2?.162*r:r,u=cos(i*PI/4)*l*stretch,v=sin(i*PI/4)*l;
   pts.push([x+u*co-v*si,y+u*si+v*co])
  }
  path(pts,color,0,a,true)
 }
 function curve(n,pt){
  let a=[];for(let i=0;i<=n;i++)a.push(pt(i/n,i));
  return a
 }
 function ring(o,r,z,color,w,a,phase=0,sweep=TAU){
  if(r<.02||a<.01)return;
  path(curve(max(8,floor(33*abs(sweep)/TAU)),u=>P(o,r*cos(phase+sweep*u),r*sin(phase+sweep*u),z)),color,w,a)
 }
 function spike(a,b,w,color,k,glint=true){
  const [x,y]=a,[ex,ey]=b,l=hypot(ex-x,ey-y)||1;
  const nx=(y-ey)*w/l,ny=(ex-x)*w/l;
  const m=[lerp(x,ex,.32),lerp(y,ey,.32)];
  path([a,[m[0]+nx,m[1]+ny],b,[m[0]-nx,m[1]-ny]],color,0,k);
  if(glint)path([a,[m[0]+nx*.77,m[1]+ny*.77],b],white,0,k*.73,true)
 }
 function seal(o,r,alpha,turn,fancy){
  if(alpha<.02)return;
  const N=f===11?12:f===8?5:f===2?6:8;
  const at=(a,u=1)=>P(o,r*cos(a)*u,r*sin(a)*u,.002);
  const ringPath=curve(34,q=>at(q*TAU));
  path(ringPath,'#130c29',0,.24*alpha);
  path(ringPath,edge,3*sz,.61*alpha);
  path(ringPath,c,1.36*sz,.95*alpha);
  ring(o,r*.79,.011,c,sz,.69*alpha);
  if(fancy&&Q>0){
   const pts=curve(N*2,(_,i)=>at(turn+i*PI/N,i%2?.49:.78));
   path(pts,c,sz,.52*alpha);
  }
  for(let i=0;i<N;i++){
   const a=turn+TAU*i/N;
   path([at(a-.069,.91),at(a,1.125),at(a+.069,.91),at(a,.75)],c,0,.84*alpha);
   if(Q>0)ring(o,r*.906,.014,white,.84*sz,.85*alpha,a+.14,TAU/N-.28)
  }
 }
 function cog(p,r,a,spin){
  const at=(phi,m)=>[p[0]+m*r*cos(phi),p[1]+m*r*sin(phi)];
  const rim=curve(40,(_,j)=>at(spin+TAU*j/40,j%4===1||j%4===2?1:.79));
  path(rim,'#653626',3.2*sz,a,false,true);
  path(rim,c,1.94*sz,a,false,true);
  for(let j=0;j<5;j++){
   const phi=spin+j*TAU/5;
   path([at(phi,.12),at(phi,.75)],c,1.75*sz,a)
  }
  dot(p,r*.25,white,a)
 }
 function bolt(a,b,id,width,alpha){
  const [x,y]=a,[u,v]=b,m=13;
  const pts=curve(m,(q,i)=>{
   const shift=scale*sin(q*PI)*.34*(rnd(id+i+floor(t*17)*37)-.5);
   return [lerp(x,u,q)+shift,lerp(y,v,q)+shift*.4]
  });
  strand(pts,width*sz,alpha);
  if(Q>0)for(const i of [4,8]){
   const B=pts[i],sign=i===4?1:-1;
   path([B,[B[0]+scale*.16*sign,B[1]+scale*.14],[B[0]+scale*.112*sign,B[1]+scale*.18],[B[0]+scale*.28*sign,B[1]+scale*.31]],white,.91*sz,alpha*.87,true)
  }
 }
 // A tapered swept blade. The travelling tip is brighter than the wake.
 function blade(center,angle,r,w,u,alpha,curvature=.32){
  if(alpha<.01)return;
  const co=cos(angle),si=sin(angle),begin=clamp(1.57*u-.57),end=clamp(u*1.57);
  const at=(q,b)=>{
   const l=(q-.5)*r*2,off=sin(q*PI)*(curvature*r+b*w);
   return [center[0]+l*co-si*off,center[1]+l*si+co*off]
  };
  const side=b=>curve(18,h=>at(lerp(begin,end,h),b));
  const outside=side(0),tip=outside[18];
  path(outside.concat(side(-1.76).reverse()),edge,0,alpha*.39);
  path(outside.concat(side(-1).reverse()),c,0,alpha*.81);
  path(outside,white,sz*1.74,alpha,true);
  path(side(.35),c,sz*.9,alpha*.72);
  spark(tip,sz*6,white,alpha,angle,1.5)
 }
 if(!front){
  // Ground light and directional windup stay below the bases.
  const a=beat(.12,.7,H-.38,H+.12),d=beat(.74,H-.34,H+.27,H+.93);
  const rA=.34+.21*rise(.15,.73)+.024*sin(t*7);
  if(!clash)seal(ga,rA,a*(.66+.08*cos(7*t)),t*1.7,true);
  if(f===4){
   const rad=.72*beat(H-1,H-.18,H+.38,H+1.05);
   path(curve(40,x=>P(gd,rad*cos(TAU*x),rad*sin(TAU*x),0)),'#140e2b',0,.93*d);
   for(let n=0;n<4;n++)ring(gd,rad*(.98-.11*n),.015,c,sz*(2.3-.38*n),d,t*4+n*1.5,4.9)
  }
  if(!clash)seal(gd,.38+.22*d,d*.81,-t*1.49,v===4||f===0||f===8);
  for(const q of [0,.16]){
   let u=(dt-q)/.657;
   if(u>0&&u<1){
    let r=.19+(.88-.22*q)*(1-(1-u)**3);
    ring(gd,r,.018,edge,sz*3.9,(1-u)*.62);
    ring(gd,r,.023,white,sz*1.52,(1-u)*.9);
   }
  }
  if((v===7||f===13)&&dt>-.14&&dt<1.03){
   const k=beat(-.14,.16,.39,1.03,dt);
   for(let j=0;j<8;j++){
    const theta=TAU*j/8;
    const p=curve(6,(u,i)=>{
     let d=theta+(rnd(j*21+i)-.5)*.47,r=u*(.74+.4*rnd(j))*rise(-.14,.22,dt);
     return P(gd,r*cos(d),r*sin(d),.022)
    });
    path(p,'#180d16',2.8*sz,k);path(p,c,sz,k*.96)
   }
  }
  if(v===5){
   for(const o of [ga,gd])for(let i=0;i<3;i++){
    const p=beat(.66,.86,1.04,1.32);
    ring(o,.49+.12*sin(t*18),.12+i*.25,c,sz*2,p*.77)
   }
  }
  if((v===1||v===4)&&t<1.72){
   const b=beat(.23,.53,.73,1.04)+.77*beat(1,1.25,1.37,1.69);
   const o=near(t<1?.29:.73,.03);
   const r=.58*scale*b;
   const at=(k,m)=>[o[0]+cos(k)*m*r*.82,o[1]+sin(k)*m*r];
   if(b>.02){
    const p=curve(6,(u)=>at(u*TAU+t,1));
    path(p,edge,0,.32*b);strand(p,1.42*sz,b);
    for(let j=0;j<3;j++)path([at(t+j*TAU/3,.83),at(t+(j+1)*TAU/3,.83),at(t+(j+2)*TAU/3,.83)],c,.84*sz,.57*b)
   }
  }
  if(v===9&&wind>.03){
   const q=L(D,.76,.18,.66);
   halo(q,scale*.52,c,.48*wind);
   blade(q,-.79,.61*scale,.29*scale,.43,wind*.45,.69)
  }
  if(!clash&&wind>.01){
   halo(hand,scale*.57,c,.36*wind);
   // Motions on the far side of the piece disappear behind the mesh.
   for(let i=0;i<3;i++){
    const a=t*(2+i*.6)+i*TAU/3,r=.45+.11*sin(t*6+i);
    const ps=curve(13,q=>P(A,r*cos(a+q*2),r*sin(a+q*2),.035+.37*i+.27*q));
    path(ps,c,sz*(1.44-i*.23),wind*.72)
   }
  }
  // The attacker's backlight is keyed to its chosen school of magic.
  if(wind>.04){
   const power=beat(.54,1.21,H-.49,H-.04);
   const p=P(A,0,0,ah+.085);
   if(f===12||f===5){
    for(let j=-5;j<=5;j++){
     const a=j*.245,q=sz*(64+9*cos(j*PI+t*1.7))*power;
     const m=[p[0]+q*sin(a),p[1]-q*cos(a)];
     spike(p,m,sz*(j%2?2.2:4.2),c,power*.83);
    }
   }else if(f===8||f===0||f===4){
    const r=sz*(31+7*power);
    const at=(j,R)=>[p[0]+R*r*cos(j),p[1]+R*r*sin(j)];
    const n=f===8?5:f===4?3:6;
    path(curve(31,u=>at(u*TAU,1)),c,sz*1.64,power*.8);
    path(curve(n*2,(_,j)=>at(-t*2+PI*j/n,j%2?.49:1)),white,sz*.86,power*.68);
    for(let j=0;j<n;j++)spark(at(-t*2+TAU*j/n,1),sz*5,c,power,t);
   }else if(f===11)cog(p,sz*39,power*.84,t*1.8);
   else if(f===7){
    const top=P(A,0,0,1.57);
    for(let j of [-1,1])bolt(top,P(A,j*.48,0,.49),j*74,1.12,power*.51)
   }else if(f===14){
    blade([p[0],p[1]-sz*21],t*2.5,sz*47,sz*7,.456,power*.8,-.78)
   }
  }
  // Motion ribbons trail the rush and vault in local board coordinates.
  if((v===1||v===2||v===5||clash)&&t<H+.05){
   const k=beat(H-.51,H-.26,H-.067,H+.035);
   if(k>.015)for(let i=-1;i<=1;i++){
    const R=L(A,-.094,i*.126,.32+i*.151);
    const S=L(A,-.98-.24*cos(i),i*.236,.26+i*.215-.14*(v===2));
    spike(R,S,1.64*sz,white,k*.62)
   }
  }
  if(f===12||f===8){
   const u=beat(-.82,-.34,.09,.61,dt);
   if(u>.01){
    for(let j=-2;j<=2;j++){
     const b=P(gd,j*.125,0,.025),a=[b[0]+j*scale*.31,b[1]-scale*3.55];
     path([a,b],j%2===0?white:c,(j?7:23)*sz,u*(j?.22:.34),true)
    }
    for(let j=0;j<3;j++)ring(gd,.54-j*.067,1.43+j*.144,white,sz*1.71,u,-t*4+j,5.45)
   }
  }
  if(f===13||f===1){
   const u=beat(-.42,0,.18,.76,dt);
   if(u>.02)for(let j=0;j<10;j++){
    const ang=TAU*j/10,x=.439*cos(ang),y=.439*sin(ang);
    const l=(.72+.49*rnd(j)+.19*sin(j+t*8))*u*(f===1?.63:1);
    const glow=P(gd,x,y,.21);
    if(j%2===0)halo(glow,scale*.47,edge,u*.54,false);
    for(let i=0;i<2;i++){
     const flameHeight=l*(1-i*.37);
     const poly=curve(17,q=>{
      const k=sin(PI*q);
      return P(gd,x+.097*sin(k*5+t*11+j)*k+(1-2*q)*.221*(1-i*.42),y,k**3*flameHeight)
     });
     path(poly,i?c:edge,0,u*(i?.88:.81));
     if(Q>0&&i===1)path(poly.slice(2,7),white,.89*sz,.73*u,true)
    }
   }
  }
 }
 // Radial effects are split into the near and far halves relative to the live
 // lens. This also works when Black plays from the bottom of the board.
 function isNear(o,x,y){return P(o,x,y,0)[1]>=P(o)[1]}
 if(f===2&&dt>-.61&&dt<1){
  for(let j=0;j<9;j++){
   const a=TAU*j/9+.26,x=.387*cos(a),y=.387*sin(a);
   if(front!==isNear(gd,x,y))continue;
   const q=dt-rnd(j+21)*.19,k=beat(-.57,-.12,.36,.76,q);
   if(k<.01)continue;
   const h=(.56+.62*rnd(11+j))*(front?.69:1.22)*k;
   const root=P(gd,x,y,.005),tip=P(gd,x*1.35,y*1.35,h);
   const s=scale*.109*k;
   const U=[root[0]-s,lerp(root[1],tip[1],.43)],V=[root[0]+s,lerp(root[1],tip[1],.37)];
   path([root,U,tip,V],edge,0,k*.89);
   path([U,tip,V],c,0,k*.81);path([root,U,tip],white,0,k*.57,true);
   path([U,tip,V],white,sz*1.31,k*.91);
   if(j%3===0)spark(tip,sz*7,white,k)
  }
 }
 if((f===3||f===10||f===9)&&dt>-.85&&dt<.95){
  const k=beat(-.85,-.19,.2,.95,dt),green=f===3,water=f===10;
  for(let j=0;j<3;j++){
   const angle=TAU*j/3+(green?.94:3.85)*dt;
   const at=q=>{
    const a=angle+q*4.14,r=(.51+.077*sin(a*3))*(water?1.34:1);
    const x=r*cos(a),y=r*sin(a);
    const z=green?1.38*k*q:water?.065+k*(q*.82+.17*cos(a*2.1)):.31+k*(.95*q+dt*.84);
    return [P(gd,x,y,max(.01,z)),isNear(gd,x,y)]
   };
   let seg=[];
   function paint(){
    if(seg.length>1){
     const w=sz*(green?3.24:water?2.08:2.38);
     if(water){
      const wave=seg.map((q,n)=>{
       const e=sin(PI*n/(seg.length-1));
       return [q[0]+sz*(3.4+1.8*cos(n*.7+t*9))*e,q[1]+sz*(15+6*sin(n*.22+t*7))*e]
      });
      const foam=seg.map((q,n)=>[q[0]+sz*cos(n*.59+t*9),q[1]+sz*(2+1.66*sin(n*1.63+t*7))]);
      path(foam.concat(wave.reverse()),edge,0,.68*k);
      path(foam,white,sz*1.21,.68*k,true);
     }
     path(seg,edge,w*1.64,.72*k);
     path(seg,c,w*.93,.87*k);
     path(seg,white,w*.29,.88*k,true)
    }
    seg=[]
   }
   for(let i=0;i<=25;i++){
    const [pt,facing]=at(i/25);
    if(facing!==front){if(seg.length){seg.push(pt);paint()}continue}
    if(!seg.length&&i>0)seg.push(at((i-1)/25)[0]);
    seg.push(pt);
    if(green&&i%4===0){
     const dir=i%8===0?-1:1;
     spike(pt,[pt[0]+dir*sz*8,pt[1]-sz*10],sz*3.94,c,k)
    }else if(water&&i%3===0){
     const u=(j*.234+i*.483+t*2.14)%1;
     const z=[pt[0]+sz*(4+17*u)*sin(i+j),pt[1]-sz*(5+12*sin(PI*u))];
     dot(z,(1.9+1.3*rnd(j*30+i))*sz,c,k*(1-u));
     dot(z,sz*1.26,white,k*(1-u),true)
    }
   }
   paint();
   if(!green&&!water){
    const [tip,b]=at(1);
    if(front===b){halo(tip,.24*scale,c,k*.89);dot(tip,sz*4.47,white,k)}
   }
  }
 }
 if(front){
  // Brief, physical weapon contact for parries. The final strike uses the
  // attacker's selected style, including for characters from different sets.
  let hits=state.hits||[H];
  for(let j=0;j<hits.length;j++){
   const when=hits[j],main=abs(when-H)<.01,x=t-when;
   if(x<-.34||x>.72)continue;
   const pos=main?near(clash?.73:.88,v===6?-.13:.005):near(.53,v===4?.137:-.012);
   const angle=atan2(chest[1]-hand[1],chest[0]-hand[0]);
   const sign=j%2?1:-1;
   if(clash||!main||v===6||v===2||v===3){
    const k=beat(-.218,-.055,.032,.211,x);
    const ang=angle+(v===6?-.17:v===2?1.25:sign*(.613+.14*v%1));
    const r=(main?.79:.54)*scale;
    blade(pos,ang,r,(main?.11:.072)*scale,clamp((x+.218)/.429),k,(v===6?-.49:.24*sign));
    if(clash&&v===3)blade(pos,ang+1.27,r*.74,.067*scale,clamp((x+.135)/.34),k*.73,-.12)
   }
   if(v===8&&x<.07&&x>-.34){
    const k=beat(-.34,-.203,-.028,.07,x);
    for(let n=-1;n<=1;n++){
     const u=rise(-.327,-.019,x-.016*n),r=.26*n*(1-u);
     const head=near(u,.074+n*.03+r*.33,r);
     const tail=near(max(0,u-.52),.103+n*.079+.086,.23*n);
     spike(tail,head,.051*scale,c,k);
     halo(head,.198*scale,c,.52*k)
    }
   }
   if(!main||clash){
    const k=beat(-.047,.008,.055,.188,x);
    halo(pos,(main?.63:.38)*scale,c,.7*k);
    spark(pos,(main?.34:.21)*scale,white,k,angle+.41,1.68);
    if(v===4)ring(gd,.71,.47,c,sz*1.69,k);
    if(x<0)continue;
    for(let i=0;i<floor((main?21:13)*detail)+4;i++){
     const a=rnd(i+53*j)*TAU,speed=.8+1.99*rnd(i+137);
     const progress=y=>[pos[0]+scale*cos(a)*speed*y,pos[1]+scale*(sin(a)*speed*y+2.18*y*y)];
     const u=x/(.17+.39*rnd(i+72));
     if(u>1)continue;
     const p=progress(x);
     path([progress(max(0,x-.054*(1-u))),p],i%3?white:c,sz*(1.7-u),1-u,true);
     if(i%4===0)dot(p,sz*1.45,c,1-u)
    }
   }
  }
  if(!clash){
   // Condense streamers around the casting hand, then send a curved bolt
   // between the moving models. Its path is also used for the effect trails.
   const charge=beat(.46,1.42,H-.49,H-.236);
   if(charge>.02){
    const r=(.098+.028*sin(t*11))*scale;
    halo(hand,r*3.15,edge,charge*.89,false);
    halo(hand,r*2.15,c,charge*.74);
    dot(hand,r*.77,c,charge);dot(hand,r*.4,white,charge,true);
    spark(hand,r*1.42,white,.81*charge,t*.78);
    for(let n=0;n<floor(11*detail);n++){
     const u=(rnd(n)+t*.93)%1,a=TAU*rnd(n+31)+u*2.72;
     const x=hand[0]+(1-u)*scale*.45*cos(a),y=hand[1]+(1-u)*scale*.51*sin(a);
     dot([x,y],sz*(1.4+.8*rnd(n+70)),n%2?c:white,charge*sin(u*PI),true)
    }
   }
   const go=clamp((dt+.473)/.474),release=beat(-.48,-.35,-.016,.126,dt);
   const arc=(u,i=0)=>{
    const b=sin(clamp(u)*PI);
    if(state.mouth&&f===1)return [lerp(hand[0],chest[0],u),lerp(hand[1],chest[1],u)+scale*b*(.077*sin(t*11+i)-.06)];
    return near(.135+.854*u,.026+b*(.196+sin(t*6+i)*.058)+(v===2?.26*b:0),b*(i*.079+.12*cos(v*PI)))
   };
   const tail=clamp((dt+.244)/.415),head=arc(go);
   if(release>.01&&![5,7,8,12,14].includes(f)){
    const stream=curve(14,u=>arc(lerp(tail,go,u)));
    if(f===1||f===13){
     path(stream,edge,scale*.173,release*.63);
     path(stream,c,scale*.106,release*.88);
     path(stream,white,scale*.039,release,true);
     for(let j=0;j<floor(16*detail)+3;j++){
      const u=(t*2.4+rnd(j))%1,p=arc(lerp(go,tail,u),sin(u*19+j)*1.37);
      const z=[p[0]+scale*(rnd(28+j)-.5)*.145,p[1]-.29*scale*u*u];
      dot(z,scale*(.017+.073*(1-u)),j%3?c:edge,(1-u)*release*.85);
      if(j%3===0)dot(z,sz*1.66,white,release,true)
     }
    }else{
     strand(stream,(f===2?2.1:3.2)*sz,release);
     if(f===0||f===10||f===9){
      for(let k of [-1,1]){
       path(curve(21,u=>{
        const p=arc(lerp(tail,go,u),k);
        return [p[0]+scale*.072*sin(PI*u)*sin(10*u+t*18)*k,p[1]+scale*.111*sin(PI*u)*cos(10*u+t*18)*k]
       }),c,sz*1.72,release*.76)
      }
     }
    }
    halo(head,scale*.29,c,release*.87);
    if(f===11)cog(head,.177*scale,release,t*8);else spark(head,sz*8,white,release,t,1.15)
   }
   if(f===7&&dt>-.62&&dt<.314){
    const power=beat(-.62,-.206,.09,.31,dt);
    const tip=near(.2+.8*rise(-.5,-.06,dt),.07);
    bolt(hand,tip,1,2.17,power);
    if(dt>-.21){
     const a=[chest[0]+scale*.32,chest[1]-scale*2.53];
     bolt(a,chest,71,3.8,power);
     if(Q>0)bolt([a[0]-scale*.77,a[1]],chest,96,1.66,power*.64)
    }
   }
   if(f===8){
    for(let i=-2;i<=2;i++){
     const u=clamp((dt+.59-.075*i)/.57),a=sin(u*PI)**.6;
     if(a<=.008)continue;
     const head=P(D,i*.198+(1-u)*1.67,i*.1,dh+(1-u)*2.75);
     const tail=P(D,i*.198+(1-u)*1.67+.345,i*.1,dh+(1-u)*2.75+.554);
     spike(tail,head,sz*5.9,c,a);
     halo(head,.35*scale,c,.7*a);spark(head,.145*scale,white,a,.32*t+i*1.57,1.18)
    }
   }
   if(f===11&&dt>-.742&&dt<.591)for(let j=0;j<3;j++){
    const a=TAU*j/3+t*3.38,rad=.49+.14*sin(a);
    const p=P(D,rad*cos(a),rad*sin(a),dh+.51*sin(a));
    cog(p,scale*(.15+.021*j),beat(-.74,-.31,.12,.59,dt),t*7*(j%2?1:-1))
   }
   if(f===5||f===14){
    const k=f===5?3:2;
    for(let j=0;j<k;j++){
     const x=dt+(k-j-1)*.146;
     if(x<-.254||x>.222)continue;
     const u=clamp((x+.254)/.476),p=near(.77,.067+.092*(j-1));
     const ang=(f===14?.664:1.15)*(j%2?1:-1)+(j===2?1.06:0);
     const alpha=sin(u*PI);
     blade(p,ang,.94*scale,scale*(f===5?.087:.12),u,alpha,j%2?-.26:.24);
     if(f===5){
      const q=lerp(-.76,.76,u);
      spark([p[0]+cos(ang)*scale*q,p[1]+sin(ang)*scale*q],sz*10,white,alpha,ang)
     }
    }
   }
   if(f===12&&dt>-.39&&dt<.55){
    const u=beat(-.39,-.081,.088,.55,dt);
    const m=P(gd,0,0,1.53);
    halo(m,scale*.63,c,u*.78);
    spark(m,.26*scale,white,u,0,1.49);
    const root=P(gd,0,0,.027);
    path([m,root],c,sz*7.13,.39*u,true);
    path([m,root],white,sz*1.42,.92*u,true)
   }
  }
  if(!clash&&dt>-.13&&dt<.54){
   const u=beat(-.13,-.016,.05,.349,dt);
   halo(chest,scale*.78,edge,u*.68,false);
   halo(chest,scale*.55,c,u*.92);
   spark(chest,.351*scale,white,.91*u,.24+t*.51,1.37);
   spark(chest,.239*scale,c,u,.24+t*.51+PI/4,1.58);
   if(Q>0)path([[chest[0]-u*scale*.75,chest[1]],[chest[0]+u*scale*.75,chest[1]]],white,sz*1.24,.83*u,true)
  }
 }
 // Physical debris inherits the side of impact and falls back to the board.
 // The second wave rises as the defeated model dissolves.
 if(dt>-.035&&dt<1.63){
  const nb=floor((clash?15:29)*detail)+7;
  for(let i=0;i<nb;i++){
   const a=TAU*rnd(13*i+8),age=dt+.035-.157*rnd(i+36),life=.37+.6*rnd(i+300);
   const u=age/life;
   if(u<0||u>=1)continue;
   const k=(1-smooth(u))*rise(0,.044,age),speed=(.56+1.94*rnd(31+i))*(f===4?.65:1);
   const offset=.048+min(.95,age)*speed;
   const x=offset*cos(a)+dx*.33*age,y=offset*sin(a)+dy*.33*age;
   if(isNear(D,x,y)!==front)continue;
   const gravity=f===14||f===3?1.66:3.84;
   const h0=dh*.93+(rnd(i+51)-.5)*.355;
   const vz=(rnd(i+29)*2.9-.57);
   const z=h0+vz*age-gravity*age*age;
   if(z<0)continue;
   const p=P(D,x,y,z),r=sz*(1.72+rnd(4*i+1)*3.8)*(1-.55*u);
   const turn=.62*a+age*(rnd(i*4+9)-.5)*16;
   const nx=cos(turn)*r,ny=sin(turn)*r;
   const tint=i%3?c:edge;
   if(f===14||f===3){
    const [a,b]=p;
    path([[a-nx,b-ny],[a-ny*.6,b+nx*.67],[a+nx,b+ny],[a+ny*.43,b-nx*.58]],i%3?c:white,0,.93*k);
    path([[a-nx,b-ny],[a+nx,b+ny]],edge,.83*sz,.77*k)
   }else if(f===10){
    const [a,b]=p;
    dot(p,r*.71,c,.6*k);
    dot([a-.21*r,b-.18*r],.28*r,white,.91*k,true)
   }else if(f===8||f===12||f===9||f===0){
    spark(p,r*1.72,i%3?white:c,k,turn);
    if(i%4===0)halo(p,r*3.9,tint,.74*k)
   }else if(f===2||f===4||f===11||v===7){
    spike([p[0]-nx,p[1]-ny],[p[0]+nx*1.63,p[1]+ny*1.63],r*.49,tint,k)
   }else{
    const q=P(D,x-.094*speed*cos(a),y-.094*speed*sin(a),z-(vz-gravity*2*age)*.054);
    path([q,p],tint,r*.59,.89*k);dot(p,r*.34,white,k,true)
   }
  }
  if(dt>.123){
   const cnt=floor(27*detail)+6;
   for(let i=0;i<cnt;i++){
    const fall=(state.alpha==null?rise(.16,.67,dt):clamp(1-state.alpha));
    const u=(dt-.145-rnd(i+260)*.62)/.809;
    if(u<0||u>=1)continue;
    const a=rnd(i+63)*TAU+u*(f===4?5.45:1.45);
    const rad=(.12+.29*rnd(i+37))*(1+.92*u);
    const x=rad*cos(a),y=rad*sin(a);
    if(isNear(gd,x,y)!==front)continue;
    const z=(.067+.76*rnd(i+18))*(1-.53*u)+u*(.69+rnd(i+235)*.63);
    const p=P(gd,x,y,z),r=(1.1+2.44*rnd(i+7))*sz;
    let alpha=sin(PI*u)*(.44+.56*fall);
    if(soft||f!==6){
     if(i%5===0)spark(p,r*1.72,white,alpha,t);
     else dot(p,r*.8,i%2?c:white,alpha,true);
     if(i%4===0&&Q>0)halo(p,r*3.7,edge,alpha*.77,false)
    }else{
     spike(p,[p[0]+r*cos(t*9),p[1]-r*1.57],r*.67,'#9e7243',alpha)
    }
   }
  }
 }
 if(!front&&dt>.54&&dt<1.75){
  const u=clamp((dt-.54)/1.21);
  ring(ga,.49+.19*u,.025,c,sz*1.36,sin(u*PI)*.63)
 }
 g.restore()
}
if(typeof module!=='undefined')module.exports=drawBoardFX;
