// Joint intervals come from the same geometry as loadCourt. Remove the base,
// put the actor in local axes, then pose the weapon, wrist, elbow and shoulder
// in that order. No textures, extra keyframe meshes or downloads are needed.
const extraMesh=(()=>{
 const cache=new Map();
 const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};

 function compose(a,b){
  const out=[];
  for(let r=0;r<12;r+=4)for(let c=0;c<4;c++)
   out.push(a[r]*b[c]+a[r+1]*b[c+4]+a[r+2]*b[c+8]+(c===3?a[r+3]:0));
  return out
 }
 function turn(c,pitch=0,yaw=0,roll=0,dx=0,dy=0,dz=0){
  const cp=Math.cos(pitch),sp=Math.sin(pitch),cy=Math.cos(yaw),sy=Math.sin(yaw),cr=Math.cos(roll),sr=Math.sin(roll);
  const m=[cy*cp,cy*sp*sr-sy*cr,cy*sp*cr+sy*sr,0,
           sy*cp,sy*sp*sr+cy*cr,sy*sp*cr-cy*sr,0,
           -sp,cp*sr,cp*cr,0];
  const x=c[0],y=c[1],z=c[2];
  m[3]=x+dx-m[0]*x-m[1]*y-m[2]*z;
  m[7]=y+dy-m[4]*x-m[5]*y-m[6]*z;
  m[11]=z+dz-m[8]*x-m[9]*y-m[10]*z;
  return m
 }
 function bind(id,kind,white){
  const shape=loadCourt(id)[kind+(white?6:0)];
  const [total,base,scale,angle,...bands]=extraJoints[id-9][kind];
  const start=bands[0][0],count=total-start,co=Math.cos(angle),si=Math.sin(angle);
  const rest=new Float32Array(3*count),normal=new Float32Array(3*count);
  let height=0,spread=0,foot=0;
  for(let i=0;i<rest.length;i+=3){
   let j=i+start*3,x=shape.pos[j],y=shape.pos[j+1],z=(shape.pos[j+2]-base)/scale;
   rest[i]=(co*x+si*y)/scale;rest[i+1]=(co*y-si*x)/scale;rest[i+2]=z;
   height=Math.max(height,z);spread=Math.max(spread,Math.abs(rest[i]),Math.abs(rest[i+1]));
   if(z<.15)foot=Math.max(foot,Math.hypot(x,y)/scale);
   const a=shape.norm[j],b=shape.norm[j+1],c=shape.norm[j+2],q=1/Math.sqrt(a*a+b*b+c*c||1);
   normal[i]=(a*co+b*si)*q;normal[i+1]=(b*co-a*si)*q;normal[i+2]=c*q
  }
  let offset=0;
  while(offset<shape.ind.length&&shape.ind[offset]<start)offset+=3;
  const ind=new Uint16Array(shape.ind.length-offset);
  for(let i=0;i<ind.length;i++)ind[i]=shape.ind[offset+i]-start;
  const out={materials:shape.materials.subarray(start),ind,ao:shape.ao.subarray(start),
    pos:new Float32Array(rest.length),norm:new Float32Array(rest.length),hdr:[...shape.hdr.slice(0,3),height,spread,foot]};
  const parts=bands.map(([begin,name,side,x,y,z],k)=>({
    name,side,pivot:[x,y,z],from:(begin-start)*3,to:((bands[k+1]?.[0]??total)-start)*3
  }));
  return {parts,out,rest,normal}
 }
 function animate(actor,id,kind,t){
  const {parts,out,rest,normal}=actor,{pos,norm}=out;
  const pulse=n=>ease(1-Math.abs(t-n)/9);
  const guard=pulse(9),wind=pulse(18),hit=pulse(27),recover=pulse(36),hurt=pulse(45),kneel=pulse(54);
  const tower=kind===3&&id!==12&&id!==13,horse=id===10&&kind===1,crab=id===10&&kind===0;
  const monster=horse||crab||(id===13&&kind===1);
  const power=guard*.58+wind*.94+hit+.43*recover;
  const pitch=(tower?.41:horse?1.57:1)*(.092*guard-.21*wind+.35*hit+.128*recover-.31*hurt+.59*kneel);
  const face=id===11&&(kind===1||kind===5)?-1:1;
  const yaw=(tower?1.96:monster?.46:face)*(.15*guard-.49*wind+.29*hit+.12*recover+.34*hurt-.08*kneel);
  const drop=(tower?.32:monster?.66:1)*(.066*guard+.142*wind+.043*hit+.08*recover+.055*hurt+.39*kneel);
  const step=(tower?.32:1)*(.052*guard-.079*wind+.124*hit+.051*recover-.115*hurt+.063*kneel);
  const root=turn([0,0,monster?.45:.71],pitch,yaw,.11*hurt-.04*wind,step,0,-drop);
  const arms={},elbows={},sweeps={};
  const wave=.36*guard+.69*wind-.68*hit-.26*recover+.52*hurt-.63*kneel;
  const dogTurn=(p,j)=>turn(p,-.28*wind+.28*hit+.37*kneel,-j*(.19*hit-.17*wind+.29*hurt),0,.15*hit,0,.075*wind);
  for(const {name,side:j,pivot:p,from,to} of parts){
   let mat=root,soft=name==='torso'||name==='leg',leg=name==='leg';
   switch(name){
    case 'head':
     mat=compose(root,turn(p,-.65*pitch+.37*kneel-.12*hurt,-.75*yaw,.17*hurt));break;
    case 'arm':{
     const offhand=(id===11&&kind===1&&j<0)||(j>0&&(id===9||id===10||id===12||id===13||kind===2));
     const f=offhand?.55:1;
     const lift=f*(-.54*guard-.88*wind-.97*hit-.43*recover+.22*hurt+.075*kneel);
     const sweep=j*f*(.13*guard+.64*wind-.29*hit-.16*recover+.52*hurt);
     mat=compose(root,turn(p,lift,sweep,j*.18*power));
     arms[j]=elbows[j]=mat;sweeps[j]=lift;
     break
    }
    case 'fore':{
     const bend=-.15*guard-.27*wind+.17*hit-.085*recover-.23*kneel;
     mat=compose(arms[j],turn(p,bend,-j*(.28*guard+.19*hit+.07*recover)));
     elbows[j]=mat;sweeps[j]+=bend;
     break
    }
    case 'pad':
     mat=compose(root,turn(p,sweeps[j]*.31,0,j*.14*power));break;
    case 'grip':{
     const low=j<0&&((id===9&&(kind===0||kind===1))||((id===12||id===13)&&(kind===0||kind===5)));
     const shield=j>0&&(id===9||id===10||id===12||id===13);
     // Hold the weapon in world-space guard, then deliver an overhead cut.
     const aim=low?-.15-1.05*guard-1.93*wind-1.18*hit-.56*recover-.37*hurt-1.02*kneel:
                 shield?.18*guard-.22*wind+.31*hit-.17*hurt+.16*kneel:
                 .33*guard-.32*wind+1.55*hit+.98*recover-.37*hurt+1.17*kneel;
     const roll=(id===14||id===11)?j*.33*hit:0;
     mat=compose(elbows[j],turn(p,aim-sweeps[j]-pitch,-j*.12*hit,roll));break
    }
    case 'wing':
     mat=compose(root,turn(p,0,-j*wave,j*(.54*wave-.26*kneel)));break;
    case 'dog':case 'jaw':
     mat=compose(root,dogTurn(p,j));
     if(name==='jaw')mat=compose(mat,turn([p[0]+.028,p[1],p[2]-.203],.14*guard+.72*wind+.22*hit+.41*hurt));
     break;
    case 'claw':
     mat=compose(root,turn(p,.29*guard-.44*wind+1.084*hit+.32*recover-.39*hurt+.45*kneel,-j*.41*hit));break;
    case 'kraken':
     mat=compose(root,turn(p,.42*hit-.17*wind+.37*kneel));break;
    case 'tentacle':{
     const radial=Math.cos(j*Math.PI/4),swing=.46*wind-.71*hit-.25*guard+.32*hurt;
     mat=compose(root,turn(p,swing*(.59+.42*radial),-.38*Math.sin(j*Math.PI/4)*hit,.21*wave*Math.sin(j)));
     break
    }
    case 'skull':
     mat=compose(root,turn(p,.25*hit-.32*wind,-yaw*.84,0,.15*hit));break;
    case 'flame':
     mat=compose(root,turn([0,0,1.13],.41*hit-.15*wind,yaw*.75,0,0,0,.067*wind));break;
    case 'wheel':
     mat=compose(root,turn(p,0,0,-1.46*wind+2.48*hit+1.37*recover));break;
    case 'cannon':
     mat=compose(root,turn(p,.26*guard+.51*wind+1.37*hit+.31*recover+.45*kneel,-j*.17*hit));break;
    case 'tier':
     mat=compose(root,turn(p,0,(-1)**j*(.26+.37*j)*(-wind+hit+.42*hurt)));break
   }
   const [a,b,c,d,e,f,g,h,k,l,m,n]=mat;
   for(let i=from;i<to;i+=3){
    const x=rest[i],y=rest[i+1],z=rest[i+2],nx=normal[i],ny=normal[i+1],nz=normal[i+2];
    let u=a*x+b*y+c*z+d,v=e*x+f*y+g*z+h,w=k*x+l*y+m*z+n;
    let A=a*nx+b*ny+c*nz,B=e*nx+f*ny+g*nz,C=k*nx+l*ny+m*nz;
    if(soft&&z<.79){
     const strength=ease((z-.06)/(monster?.55:.73)),lock=1-strength;
     u=u*strength+x*lock;v=v*strength+y*lock;w=w*strength+z*lock;
     if(leg){
      const lead=j===1,slide=lead?.18*hit+.064*guard+.085*recover:-.125*wind-.16*kneel;
      const knee=ease((z-.084)/.35)*ease((.79-z)/.33);
      u+=slide*lock+knee*(.43*drop+.11*kneel);
      w-=knee*(lead?.04:.165)*kneel;
     }
     A=A*strength+nx*lock;B=B*strength+ny*lock;C=C*strength+nz*lock;
     const inv=1/Math.sqrt(A*A+B*B+C*C);
     A*=inv;B*=inv;C*=inv
    }
    pos[i]=u;pos[i+1]=v;pos[i+2]=w<0?0:w;
    norm[i]=A;norm[i+1]=B;norm[i+2]=C
   }
  }
  return out
 }
 return function extraMesh(id,kind,white,pose=0){
  if(id<9||id>14||kind<0||kind>5)return null;
  const key=id*12+kind+(white?6:0);
  let actor=cache.get(key);
  if(!actor){
   if(cache.size>=2)cache.delete(cache.keys().next().value);
   actor=bind(id,kind,white)
  }else cache.delete(key);
  cache.set(key,actor);
  return animate(actor,id,kind,Math.max(0,Math.min(54,pose)))
 }
})();
