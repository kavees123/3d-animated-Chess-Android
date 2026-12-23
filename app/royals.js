// Articulated regalia for the six sculpted courts. Keep the unposed geometry
// in each joint's frame, then solve the feet, body, weapon and mantle for the
// current combat beat. All transforms use the same +X forward axes as the board.
const royalMesh=(()=>{
 const {PI,sin,cos,sqrt,hypot,max,min,abs}=Math,cache=new Map();
 const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
 const mul=(a,x)=>[a[0]*x,a[1]*x,a[2]*x];
 const unit=a=>mul(a,1/(hypot(...a)||1));
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const Z=[0,0,1],Y=[0,1,0],O=[0,0,0];
 // Columns are orthonormal. Each transform carries a fourth translation column.
 const vec=(m,v)=>add(mul(m[0],v[0]),add(mul(m[1],v[1]),mul(m[2],v[2])));
 const pt=(m,v)=>add(m[3],vec(m,v));
 function turn(p=O,a=0,b=0,c=0){
  const x=cos(a),y=sin(a),u=cos(b),v=sin(b),h=cos(c),k=sin(c);
  return [[x*u,x*v,-y],[y*u*k-v*h,y*v*k+u*h,x*k],[y*u*h+v*k,y*v*h-u*k,x*h],p]
 }
 function joint(m,...args){
  const r=turn(...args);return [vec(m,r[0]),vec(m,r[1]),vec(m,r[2]),pt(m,r[3])]
 }
 function along(a,b){
  const z=unit(sub(b,a)),x=unit(cross(abs(z[1])>.92?Z:Y,z));
  return [x,cross(z,x),z,a]
 }
 function forge(id,king,white){
  const vs=[],ns=[],faces=[],colors=[],light=[],joints=[];
  function bone(name){joints.push({name,first:vs.length})}
  // Each profile is a list of axial distance and radius pairs, in local units.
  function lathe(m,M,profile,sides=8,Yscale=1,occlusion=10){
   let first=vs.length/3;
   for(let i=0;i<profile.length;i++){
    const [z,r]=profile[i],a=profile[max(0,i-1)],b=profile[min(profile.length-1,i+1)];
    const slope=(a[1]-b[1])/max(.0001,b[0]-a[0]);
    for(let j=0;j<sides;j++){
     let t=j*PI*2/sides,x=cos(t),y=sin(t);
     vs.push(...pt(m,[x*r,y*r*Yscale,z]));
     ns.push(...vec(m,unit([x,y/Yscale,slope])));
     colors.push(M);light.push(occlusion);
     if(i){
      let q=first+i*sides+j,r=first+i*sides+(j+1)%sides;
      faces.push(q-sides,r-sides,r,r,q,q-sides)
     }
    }
   }
  }
  function spindle(M,a,b,r,sides=6,width=1,mid=.4){
   const d=hypot(...sub(a,b));
   lathe(along(a,b),M,[[0,.001],[mid*d,r],[d,.001]],sides,width)
  }
  function pole(M,a,b,r,s=r,n=7){
   const d=hypot(...sub(a,b));
   lathe(along(a,b),M,[[0,r],[d,s]],n)
  }
  function orb(M,p,r,w=1,h=1,sides=8){
   lathe(turn(p),M,[[-r*h,.001],[-.65*r*h,.78*r],[0,r],[.65*r*h,.78*r],[r*h,.001]],sides,w)
  }
  function hoop(M,p,r,wire,axis=0,count=14){
   const m=turn(p,axis);
   const circle=j=>pt(m,[r*cos(j*2*PI/count),r*sin(j*2*PI/count),0]);
   for(let j=0;j<count;j++)pole(M,circle(j),circle(j+1),wire,wire,5)
  }
  const main=white?1:2,trim=21,rim=[3,3,34,3,34,3][id],spark=24,dark=22;
  const cloth=white?[63,54,80,65,60,88][id]:[41,54,64,65,66,68][id];
  const helmet=white?main:dark,heavy=king?1.22:1,shoulder=king?.25:.215;
  const ruby=id===3?27:spark;
  // Belt origin, coat of plates and articulated breastplate.
  bone('spine');
  lathe(turn(),main,[[-.08,.142],[.06,.126],[.17,.142],[.36,.201],[.49,.181],[.55,.084]],12,heavy);
  lathe(turn(),rim,[[.001,.15],[.012,.162],[.071,.159],[.079,.144]],12,heavy);
  lathe(turn(),trim,[[.202,.161],[.24,.168],[.275,.175]],12,heavy);
  lathe(turn(),rim,[[.459,.201],[.494,.216],[.519,.198],[.535,.126]],12,heavy);
  pole(dark,[0,0,.46],[0,0,.643],.114,.093);
  spindle(rim,[.163,0,.09],[.206,0,.5],.019,4,3);
  orb(rim,[.204,0,.403],.038,1.64,2);
  orb(spark,[.235,0,.41],.024,1.32,1.92);
  orb(trim,[.158,0,.038],.027,1.82,1.72);
  for(let e of [-1,1]){
   spindle(trim,[.173,0,.29],[.094,e*shoulder,.5],.034,4,1.12);
   orb(rim,[.111,.78*shoulder*e,.465],.044);
  }
  bone('robe');
  const hem=king?.242:.348,drop=king?-.42:-.708;
  lathe(turn(),main,[[drop,hem],[drop+.1,hem*.94],[-.12,.175],[.024,.127]],12,1.12);
  lathe(turn(),trim,[[drop-.01,hem],[drop+.013,hem+.01],[drop+.049,hem*.982]],12,1.14);
  for(let e of [-1,1]){
   spindle(rim,[hem*.895,.59*hem*e,drop+.013],[.11,e*.094,.04],.018,4);
   spindle(cloth,[hem*.95,.28*hem*e,drop-.045],[.13,.046*e,.025],.04,4,1.84);
  }
  // Head, coronet, visor and the shoulder-length locks under it.
  bone('head');
  orb(helmet,[.008,0,.141],.158,1,1.116,12);
  orb(7,[.093,0,.124],.092,1.52,1.14,10);
  for(let e of [-1,1]){
   spindle(spark,[.188,.016*e,.133],[.14,.113*e,.16],.018,5,1);
   spindle(rim,[.183,.012*e,.161],[.112,.161*e,.201],.021,4,1.3);
   spindle(main,[.133,.09*e,.004],[.078,.151*e,.192],.046);
   pole(rim,[.01,.152*e,.111],[0,.165*e,.159],.042);
   if(!king){
    spindle(cloth,[-.191,.154*e,-.274],[-.041,.114*e,.213],.08,8,1,.69);
    spindle(main,[-.088,.16*e,-.157],[0,.14*e,.202],.04,7,1,.61)
   }
  }
  spindle(rim,[.189,0,.046],[.183,0,.229],.023,4,1.11);
  if(king)spindle(trim,[.14,0,-.062],[.164,0,.088],.04,5,2);
  lathe(turn(),rim,[[.185,.151],[.205,.183],[.251,.178],[.26,.167]],12);
  lathe(turn(),trim,[[.211,.186],[.236,.185]],12);
  for(let j=0;j<8;j++){
   const x=cos(j*PI/4),y=sin(j*PI/4),h=(j%2?.34:.394)-(king?.045:0);
   spindle(rim,[.148*x,.148*y,.225],[.201*x,.201*y,h],.044,5,1,.23);
   if(!king)orb(j%2?trim:ruby,[.198*x,.198*y,h],.027,1,1,6)
  }
  if(king){
   orb(main,[0,0,.249],.144,1,.56);
   pole(rim,[0,0,.284],[0,0,.474],.035,.028,6);
   pole(rim,[0,-.083,.401],[0,.083,.401],.024,.024,6);
   orb(spark,[.019,0,.401],.028,1,1,6)
  }
  orb(ruby,[.183,0,.242],.022,1.4,1.76);
  for(let e of [-1,1]){
   const base=[-.04,.122*e,.18];
   if(id===1){
    pole(rim,base,[-.158,.244*e,.273],.086,.062);
    pole(trim,[-.158,.244*e,.273],[-.27,.289*e,.381],.063,.031);
    pole(rim,[-.27,.289*e,.381],[-.296,.305*e,.527],.031,.001)
   }else if(id===2||id===3){
    const p=[-.128,.258*e,.32];
    pole(trim,base,p,.038,.027);
    spindle(id===2?main:trim,base,[-.22,.331*e,.502],.043,5);
    for(let d of [-1,1])spindle(id===2?spark:rim,p,[-.153+.104*d,.308*e,.429],.024,5);
    if(id===3)orb(27,p,.038)
   }else if(id===4){
    spindle(21,base,[-.238,e*.293,.446],.065,5);
    spindle(34,base,[-.17,e*.217,.4],.045,4)
   }
  }
  if(id===5||id===4){
   hoop(trim,[-.149,0,.186],.332,.019,PI/2,16);
   for(let j=0;j<11;j++){
    let a=PI*j/10;
    spindle(j%2?spark:rim,[-.149,.301*cos(a),.186+.301*sin(a)],[-.149,.453*cos(a),.186+.453*sin(a)],.034,4,1.12)
   }
  }
  for(const e of [-1,1]){
   bone('cape'+e);
   // Scallops fan out behind each shoulder independently on the swing.
   for(let j=0;j<4;j++){
    let p=[-.29-.082*j,e*(.513-.136*j),-1.13+.026*(3-j)];
    spindle(cloth,p,[0,e*.045*(4-j),.018],.085,7,1.69,.28);
    if(j===0||j===3)pole(trim,p,[0,e*.047*(4-j),.025],.022,.011)
   }
   bone('wing'+e);
   let wingBase=[0,.152*e,0];
   if(id===1){
    let p=[-.367,.48*e,.419];
    pole(trim,wingBase,p,.071,.048);
    pole(rim,p,[-.412,.531*e,.566],.06,.001);
    const ribs=[wingBase];
    for(let j=0;j<5;j++){
     let t=[-.791-.083*j,(.733-.093*j)*e,.337-.169*j];
     spindle(main,p,t,.075,6,2.08,.54);
     pole(rim,p,t,.025,.004);
     ribs.splice(1,0,t)
    }
    for(let j=1;j<ribs.length;j++){
     const a=ribs[j-1],b=ribs[j],q=add(mul(add(a,b),.36),mul(p,.28));
     for(const tri of [[p,a,q],[p,q,b]]){
      const n=unit(cross(sub(tri[1],p),sub(tri[2],p))),i=vs.length/3;
      for(const v of tri){vs.push(...v);ns.push(...n);colors.push(cloth);light.push(8)}
      faces.push(i,i+1,i+2)
     }
    }
   }else if(id===2||id===3||id===5){
    for(let j=0;j<7;j++){
     let p=[-.39-.067*j,(.513-.006*j)*e,.56-.192*j];
     let a=[-.059,e*(.149+.048*sin(j*.47)),.04-.055*j];
     let u=add(p,[.071,-.078*e,-.027]);
     spindle(id===2?1:id===5?rim:trim,a,p,.074,id===2?4:6,1.32);
     spindle(j%2?main:id===3?28:trim,a,u,.086,5,1.11);
     if(j%2===0)spindle(spark,a,add(p,[.012,-.025*e,0]),.016,4)
    }
   }else if(id===4){
    for(let j=0;j<4;j++){
     const p=[-.594-.082*j,(.506-.037*j)*e,.431-.26*j];
     spindle(22,wingBase,p,.085,6,1.47);
     spindle(21,wingBase,add(p,[.045,.051*e,.034]),.053,4)
    }
   }
   bone('thigh'+e);
   pole(king?dark:main,O,[0,0,.357],.093,.077);
   bone('shin'+e);
   pole(main,O,[0,0,.36],.065,.082);
   pole(trim,[0,0,.27],[0,0,.316],.086,.103);
   orb(rim,[.024,0,.362],.086,1,1.18);
   bone('foot'+e);
   orb(main,[.046,0,.079],.162,.527,.487);
   pole(rim,[.065,0,.058],[.203,0,.043],.061,.021);
   bone('arm'+e);
   pole(cloth,O,[.319,0,0],.082,.077);
   orb(main,O,.123*heavy,1.16,1.13);
   pole(rim,[.048,0,0],[.089,0,0],.13*heavy,.117*heavy,9);
   orb(trim,[.126,0,0],.101*heavy);
   orb(dark,[.321,0,0],.079);
   bone('bracer'+e);
   pole(main,O,[.301,0,0],.09,.061);
   pole(trim,[.022,0,0],[.093,0,0],.094,.118);
   pole(rim,[.229,0,0],[.269,0,0],.076,.072);
   spindle(rim,[.035,.092*e,0],[.269,.063*e,0],.031,4,1.35);
   bone('hand'+e);
   orb(main,O,.082,1,1.17);
   orb(rim,[.052,-.041*e,.022],.046);
   if(e===1){
    if(king){
     orb(main,[.049,.029,0],.065,3.38,4.1);
     hoop(rim,[.067,.029,0],.204,.023,PI/2,10);
     orb(trim,[.119,.029,0],.032,2.28,3.25);
     orb(spark,[.148,.029,0],.029)
    }else{
     orb(spark,[.118,0,.083],.057);
     hoop(trim,[.123,0,.087],.111,.012,PI/2,10)
    }
   }
  }
  // The king wields an axe, sword or spear. The queen channels a focus carried
  // between articulated claws at the end of a scepter.
  bone('weapon');
  pole(dark,[0,0,king?-.186:-.467],[0,0,king?.17:.632],.033,.025);
  orb(rim,[0,0,king?-.185:-.468],.054);
  if(!king){
   pole(trim,[0,0,.221],[0,0,.64],.024,.041);
   orb(rim,[0,0,.561],.067);
   for(let j=0;j<5;j++){
    let a=2*PI*j/5,p=[.147*cos(a),.147*sin(a),.728];
    spindle(id===3?27:trim,[0,0,.544],p,.043,5);
    pole(rim,p,[.137*cos(a),.137*sin(a),.833],.023,.002,5)
   }
   orb(spark,[0,0,.771],.089,1,id===2?1.45:1);
   bone('focus');
   if(id===4){
    for(let j=0;j<7;j++){
     const a=(j-1)*.429;
     pole(j%2?rim:trim,[.224*cos(a),0,.224*sin(a)],[.224*cos(a+.43),0,.224*sin(a+.43)],.037,.025)
    }
   }else{
    for(let j=0;j<6;j++){
     let a=j*PI/3,p=[.164*cos(a),.164*sin(a),0];
     if(id===2||id===5)spindle(id===2?1:rim,mul(p,.68),mul(p,1.53),.027,4);
     else orb(j%2?ruby:rim,p,.028,1,1,5)
    }
   }
  }else if(id===4||id===5){
   pole(rim,[0,0,.091],[0,0,.827],.033,.043);
   orb(spark,[0,0,.761],.056);
   for(let e of [-1,1]){
    if(id===4&&e===-1)continue;
    for(let j=0;j<7;j++){
     let a=(j-3)*.081;
     let p=[e*(.29-.49*a*a),0,.756+a],q=[e*.015,0,.726+a*.35];
     spindle(j===0||j===6?rim:trim,q,p,.046,6,1.26,.6)
    }
   }
  }else{
   const spear=id===2||id===3,end=spear?1.11:.96;
   if(spear)pole(rim,[0,0,.104],[0,0,.674],.028,.033);
   const h=spear?.536:.156;
   for(let e of [-1,1]){
    spindle(rim,[0,0,h],[e*.218,0,h+.056],.054,5);
    if(id===1)spindle(21,[e*.057,0,h],[e*.183,0,h+.275],.041);
   }
   lathe(turn(),id===1?1:34,[[h,.045],[h+.12,.093],[end-.16,.06],[end,.001]],4,.36);
   spindle(spark,[0,.024,h],[0,.022,end-.09],.016,5);
   spindle(spark,[0,-.024,h],[0,-.022,end-.09],.016,5);
   orb(trim,[0,0,h],.069)
  }
  const out={pos:new Float32Array(vs.length),norm:new Float32Array(vs.length),ind:new Uint16Array(faces),
    materials:new Uint8Array(colors),ao:new Uint8Array(light),hdr:[...courtColors.hot[id],king?2.003:1.91,.75,.42]};
  return {out,vs:new Float32Array(vs),ns:new Float32Array(ns),joints,shoulder}
 }
 function animate(rig,id,king,t){
  const {out,vs,ns,joints,shoulder}=rig,{norm,pos}=out,m={};
  t=min(max(t,0),54);
  const f=min(5,Math.floor(t/9)),k=t/9-f,j=k*k*(3-2*k);
  function sample(...row){return row[f]*(1-j)+row[f+1]*j}
  const brace=sample(0,1,0,0,.18,0,0),wind=sample(0,0,1,0,0,0,0),thrust=sample(0,0,0,1,0,0,0),hurt=sample(0,0,0,0,0,1,0),down=sample(0,0,0,0,0,0,1);
  const force=[.96,1.14,1,.89,1.03,1.1][id];
  const bodyPitch=sample(0,.083,-.193,.32,.077,-.335,.75)*force;
  const bodyYaw=sample(.012,-.19,-.6,.37,.11,.35,-.13)*force;
  const high=sample(.785,.723,.735,.705,.764,.718,.433);
  const hip=[sample(0,-.029,-.128,.136,.029,-.12,.01),0,high];
  const spine=m.spine=turn(hip,bodyPitch,bodyYaw,.15*hurt-.083*wind);
  m.head=joint(spine,[.016,0,.565],-.57*bodyPitch+.54*down,-.76*bodyYaw,-.13*hurt);
  m.robe=turn(hip,-.082*thrust+.071*wind,bodyYaw*.4);
  const wing=sample(0,.27,.82,1,.19,.73,.21);
  for(let e of [-1,1]){
   m['cape'+e]=joint(spine,[-.126,0,.47],-bodyPitch+.122+.51*thrust+.23*wind+.28*hurt+.24*down,-.57*bodyYaw-.217*e*wing,e*.076*wing);
   m['wing'+e]=joint(spine,[-.134,0,.46],-.41*bodyPitch+.29*wind-.12*thrust,e*wing*.11,-e*.232*wind+.42*thrust*e);
   // Two-link knee solve, keeps the foot planted through the entire lunge.
   let ankle=[e*(-.119-.108*thrust-.037*wind),e*.137,.076];
   let top=add(hip,[0,e*.089,0]),dist=hypot(...sub(top,ankle));
   let ahead=unit(cross(Y,sub(top,ankle)));
   let mid=add(mul(add(ankle,top),.5),mul(ahead,sqrt(max(0,.365**2-(dist*.5)**2))));
   m['foot'+e]=turn([ankle[0],ankle[1],0],0,e*.12);
   m['thigh'+e]=along(mid,top);m['shin'+e]=along(ankle,mid);
   const right=e===-1;
   const armStart=pt(spine,[0,shoulder*e,.425]);
   const armAngle=right?sample(1.29,.77,-1.96,.037,.88,1.78,1.59):sample(1.37,.71,.07,1.97,1.46,2.24,1.58);
   const elbowAngle=right?sample(.316,-.344,-1.04,.034,.68,.97,.57):sample(.519,-.613,-.471,.72,.244,.55,1.12);
   const arm=m['arm'+e]=turn(armStart,armAngle,e*(.27+.22*brace+.37*hurt-.32*wind)+bodyYaw*.3);
   const fore=m['bracer'+e]=turn(pt(arm,[.319,0,0]),elbowAngle,e*(.083+.22*hurt)-bodyYaw*.25);
   const grip=pt(fore,[.3,0,0]);
   m['hand'+e]=turn(grip,down*.56-.24*wind,e*.32);
   if(right){
    const angle=sample(.338,.54,-1.082,king?1.619:1.37,.648,-.389,1.357);
    m.weapon=turn(grip,angle,-.175*wind+.067*thrust,.146+.143*wind-.27*thrust);
    m.focus=joint(m.weapon,[0,0,.771],.26+.5*wind,t*.236,.17+.612*thrust)
   }
  }
  for(let a=0;a<joints.length;a++){
   const B=m[joints[a].name],stop=joints[a+1]?.first??vs.length;
   const [X,Y,Z,D]=B;
   for(let q=joints[a].first;q<stop;q+=3){
    const x=vs[q],y=vs[q+1],z=vs[q+2],u=ns[q],v=ns[q+1],w=ns[q+2];
    for(let l=0;l<3;l++){
     pos[q+l]=D[l]+X[l]*x+Y[l]*y+Z[l]*z;
     norm[q+l]=X[l]*u+Y[l]*v+Z[l]*w
    }
    if(pos[q+2]<.001)pos[q+2]=0
   }
  }
  return out
 }
 return function royalMesh(id,kind,white,pose=0){
  const key=id*4+(kind-4)*2+(white?1:0),king=kind===5;
  let rig=cache.get(key);
  if(!rig){
   if(cache.size>=4)cache.delete(cache.keys().next().value);
   rig=forge(id,king,white);cache.set(key,rig)
  }
  return animate(rig,id,king,pose)
 }
})();
