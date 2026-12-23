// The six sculpted rooks wake as castle guardians. Each joint has its own
// local mesh. Pivots stay attached as the upper arm turns and the elbow folds.
const bastionMesh=(()=>{
 const {cos,sin,hypot,PI,max,min,abs}=Math,twopi=PI*2,cache=new Map();
 function build(id,white){
  const parts=[],xyz=[],norm=[],index=[],mats=[],occlusion=[];
  const stone=white?1:2,bronze=white?3:4,trim=21,light=24,shade=22;
  function part(key){parts.push({key,start:xyz.length})}
  function vertex(x,y,z,u,v,w,m,ao=9){
   let s=1/(hypot(u,v,w)||1);
   xyz.push(x,y,z);norm.push(u*s,v*s,w*s);mats.push(m);occlusion.push(ao)
  }
  function bridge(o,n){
   for(let j=0;j<n;j++){let a=o+j,b=o+(j+1)%n;index.push(a,b,b+n,a,b+n,a+n)}
  }
  function lathe(m,x,y,z,r,h,R=r,n=12,tilt=0){
   const b=mats.length;
   for(const end of [0,1])for(let j=0;j<n;j++){
    let a=j*twopi/n+tilt,c=cos(a),s=sin(a),rad=end?R:r;
    vertex(x+c*rad,y+s*rad,z+h*end,c,s,(r-R)/h,m,end?10:7)
   }
   bridge(b,n);
   for(let e=0;e<2;e++){
    if((e?R:r)<.004)continue;
    const i=mats.length;
    for(let j=0;j<n;j++){
     let a=(b+j+e*n)*3;
     vertex(xyz[a],xyz[a+1],xyz[a+2],0,0,e?1:-1,m)
    }
    for(let k=1;k<n-1;k++)index.push(i,i+k,i+k+1)
   }
  }
  function block(m,x,y,z,w,d,h,a=0){
   const c=cos(a),s=sin(a);
   for(let n=0;n<3;n++)for(let dir of [-1,1]){
    const i=mats.length,t=[0,0,0];t[n]=dir;
    for(const j of [0,1,3,2]){
     let q=t.slice();q[(n+1)%3]=j&1?1:-1;q[(n+2)%3]=j&2?1:-1;
     vertex(x+(q[0]*w*c-q[1]*d*s)/2,y+(q[0]*w*s+q[1]*d*c)/2,z+q[2]*h/2,
      t[0]*c-t[1]*s,t[1]*c+t[0]*s,t[2],m,q[2]>0?10:7)
    }index.push(i,i+1,i+2,i,i+2,i+3)
   }
  }
  function jewel(m,x,y,z,r,h){
   lathe(m,x,y,z-h*.42,r*.04,h*.42,r,5);lathe(m,x,y,z,r,h*.58,.001,5)
  }
  function crest(x,y,z,r,u){
   if(id===0){block(stone,x,y,z,r,r,r*1.28,u);block(bronze,x,y,z+r*.55,r*1.03,r*1.03,r*.23,u)}
   if(id===1){lathe(bronze,x,y,z-r*.67,r*.52,r*1.1,r*.32,7);lathe(trim,x,y,z+r*.4,r*.34,r*1.04,0,7)}
   if(id===2){jewel(white?26:35,x,y,z+r*.15,r*.63,r*2.66);jewel(light,x,y,z+r*.63,r*.32,r*1.87)}
   if(id===3){jewel(trim,x,y,z+r*.19,r*.57,r*2.23);jewel(27,x+.046*cos(u),y+.046*sin(u),z,r*.39,r*.97)}
   if(id===4){lathe(2,x,y,z-r*.74,r*.46,r*2.06,0,5);jewel(light,x+.036*cos(u),y+.036*sin(u),z,r*.22,r*1.14)}
   if(id===5){lathe(3,x,y,z-r*.58,r*.57,r*.73,r*.5,6);jewel(trim,x,y,z+r*.53,r*.42,r*1.55)}
  }
  part('hull');
  lathe(shade,0,0,-.27,.24,.53,.33,8);
  for(let j=0;j<3;j++)lathe(stone,0,0,-.25+j*.102,.27+j*.012,.094,.265+j*.012,10);
  lathe(bronze,0,0,-.29,.29,.074,.299,10);
  lathe(stone,0,0,.046,.31,.308,.43,10);lathe(trim,0,0,.31,.432,.046,.422,10);
  lathe(stone,0,0,.36,.414,.083,.378,10);lathe(bronze,0,0,.442,.392,.039,.346,10);
  for(let j=-2;j<=2;j++){
   const a=.62*j;block(trim,.344*cos(a),.344*sin(a),.189,.061,.062,.258,a)
  }
  for(let y of [-1,1])block(3,.405,.101*y,.18,.074,.086,.228,y*.28);
  jewel(4,.459,0,.21,.119,.369);jewel(light,.532,0,.218,.087,.28);
  part('helm');
  lathe(shade,0,0,0,.206,.335,.237,10);lathe(7,0,0,.058,.252,.181,.259,12);
  for(let s of [-1,1]){
   block(light,.23,.098*s,.143,.047,.139,.039,.45*s);
   block(stone,.14,s*.194,.109,.14,.118,.203,.69*s);
  }
  block(bronze,.273,0,.129,.068,.044,.206);
  lathe(bronze,0,0,.199,.263,.093,.316,12);lathe(stone,0,0,.29,.315,.109,.32);
  lathe(trim,0,0,.385,.33,.036,.33);
  part('crown');
  for(let j=0;j<8;j++){
   const a=j*twopi/8;crest(.274*cos(a),.274*sin(a),.486,.122,a)
  }
  if(id===5||id===4)for(let i=0;i<14;i++){
   let a=i*twopi/14;block(i%2?trim:light,.351*cos(a),.351*sin(a),.627,.023,.132,.025,a)
  }
  for(let side of [-1,1]){
   part('boot'+side);
   block(shade,0,0,.198,.29,.267,.355);
   block(bronze,.059,0,.056,.412,.332,.109);
   block(stone,.069,0,.153,.372,.328,.119);
   lathe(stone,0,0,.186,.186,.218,.149,8);
   lathe(trim,0,0,.352,.184,.042,.176,8);
   block(4,.167,0,.29,.089,.121,.159);block(light,.216,0,.29,.014,.052,.102);
   part('shin'+side);lathe(shade,0,0,0,.131,1,.145,9);lathe(bronze,0,0,.42,.148,.118,.151,9);
   part('arm'+side);
   lathe(bronze,0,0,-.459,.124,.495,.182,8);
   lathe(shade,0,0,-.365,.167,.24,.18,8);
   lathe(stone,0,0,-.156,.249,.19,.212,8);lathe(trim,0,0,-.126,.254,.045,.251,8);
   lathe(stone,0,0,.035,.21,.084,.152,8);
   for(let j=-1;j<2;j++)crest(j*.12,side*.068,.152,.087,j*.5);
   part('hammer'+side);
   lathe(stone,0,0,-.37,.236,.344,.177,8);lathe(trim,0,0,-.321,.244,.068,.238,8);
   lathe(4,0,0,-.132,.201,.045,.192,8);
   block(shade,0,0,-.479,.321,.335,.242);
   for(let j=-1;j<=1;j++)block(stone,j*.111,0,-.567,.103,.371,.156);
   block(bronze,.139,-.159*side,-.467,.151,.13,.212);
   jewel(light,0,side*.205,-.204,.061,.201)
  }
  return {parts,xyz,norm,out:{pos:new Float32Array(xyz.length),norm:new Float32Array(norm.length),
   materials:new Uint8Array(mats),ind:new Uint16Array(index),ao:new Uint8Array(occlusion),hdr:[...courtColors.hot[id],2.12,.91,.46]}}
 }
 function local(x,y,z,pitch=0,yaw=0,roll=0){
  let a=cos(pitch),b=sin(pitch),c=cos(yaw),d=sin(yaw),u=cos(roll),v=sin(roll);
  return [c*a,c*b*v-d*u,c*b*u+d*v,x,d*a,d*b*v+c*u,d*b*u-c*v,y,-b,a*v,a*u,z]
 }
 function join(a,b){
  const d=[];for(let i=0;i<12;i+=4)for(let j=0;j<4;j++)d.push(a[i]*b[j]+a[i+1]*b[j+4]+a[i+2]*b[j+8]+(j===3?a[i+3]:0));
  return d
 }
 return function bastionMesh(id,white,t){
  const key=id*2+(white?1:0);
  if(!cache.has(key)){if(cache.size>3)cache.delete(cache.keys().next().value);cache.set(key,build(id,white))}
  const {parts,xyz,norm,out}=cache.get(key);
  const pulse=n=>{const u=max(0,1-abs(t-n)/9);return u*u*(3-2*u)};
  const g=pulse(9),w=pulse(18),a=pulse(27),r=pulse(36),h=pulse(45),k=pulse(54);
  const stride=.09*g-.104*w+.238*a+.046*r-.147*h+.115*k;
  const z=.967-.077*g-.123*w-.066*a-.028*r-.096*h-.287*k;
  const hull=local(stride,0,z,.105*g-.18*w+.32*a-.205*h+.56*k,.285*g-.71*w+.29*a+.24*h,-.08*k+.12*h);
  const helm=join(hull,local(.026,0,.434,.09*g+.17*w-.26*a+.062*h+.133*k,.366*w-.16*a));
  const transforms={hull,helm,crown:join(helm,local(0,0,0,0,t*.027+.47*w+.95*a))};
  for(let s of [-1,1]){
   let strong=s<0;
   const arm=join(hull,local(0,.499*s,.324,
    strong?-.21-.48*g+.72*w-1.44*a-.45*r+.41*h:-.46-.89*g-1.06*w+.58*a-.18*r-.57*h,
    strong?.159*w-.24*a:-.39*g+.21*w,.26*s+.093*s*w+.57*s*h+.56*s*k));
   transforms['arm'+s]=arm;
   transforms['hammer'+s]=join(arm,local(0,0,-.405,strong?-.48-1.2*g-1.83*w+.346*a-.74*k:-.42-.88*g-.43*w-.08*a-.28*k,s*(.27+.18*g),-.19*s));
   const x=(strong?.193:-.152)+stride*(strong?.9:.29),y=s*.23;
   transforms['boot'+s]=local(x,y,0,0,.12*s);
   const hip=join(hull,local(0,.159*s,-.136)),dx=hip[3]-x,dy=hip[7]-y,dz=hip[11]-.321;
   const leg=local(x,y,.321,Math.atan2(hypot(dx,dy),dz),Math.atan2(dy,dx));
   for(let j of [2,6,10])leg[j]*=hypot(dx,dy,dz);
   transforms['shin'+s]=leg;
  }
  for(let j=0;j<parts.length;j++){
   const M=transforms[parts[j].key],end=parts[j+1]?.start??xyz.length;
   // The shin is telescopic. Transform normals by its inverse transpose.
   const shin=parts[j].key.startsWith('shin'),zScale=shin?1/(M[2]**2+M[6]**2+M[10]**2):1;
   for(let i=parts[j].start;i<end;i+=3)for(let d=0;d<3;d++){
    let m=d*4;
    out.pos[i+d]=M[m]*xyz[i]+M[m+1]*xyz[i+1]+M[m+2]*xyz[i+2]+M[m+3];
    out.norm[i+d]=M[m]*norm[i]+M[m+1]*norm[i+1]+M[m+2]*norm[i+2]*zScale
   }
   if(shin)for(let i=parts[j].start;i<end;i+=3){const a=out.norm,r=1/hypot(a[i],a[i+1],a[i+2]);a[i]*=r;a[i+1]*=r;a[i+2]*=r}
  }
  return out
 }
})();
