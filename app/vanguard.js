// Chessmen awaken as armoured sentries and spellcasters. Geometry is authored
// in joint space. The rest mesh is shared by both colours, with a separate
// palette on each side. Coordinates are in figure units, +X forward, +Z up.
const vanguardMesh=(()=>{
 const {PI,sin,cos,hypot,max,min,sqrt}=Math,TAU=2*PI, X=[1,0,0], Y=[0,1,0], Z=[0,0,1], O=[0,0,0];
 const add=(a,b,m=1)=>[a[0]+m*b[0],a[1]+m*b[1],a[2]+m*b[2]];
 const sub=(a,b)=>add(a,b,-1), cross=([x,y,z],[i,j,k])=>[y*k-z*j,z*i-x*k,x*j-y*i];
 const unit=a=>add(O,a,1/(hypot(...a)||1));
 function at([o,x,y,z],a,b,c){return add(add(add(o,x,a),y,b),z,c)}
 function frame(o,yaw=0,pitch=0,roll=0){
  let x=[cos(yaw)*cos(pitch),sin(yaw)*cos(pitch),-sin(pitch)],y=[-sin(yaw),cos(yaw),0],z=cross(x,y);
  if(roll){y=add(add(O,y,cos(roll)),z,sin(roll));z=cross(x,y)}
  return [o,x,y,z]
 }
 function along(o,b,hint=Y){
  let z=unit(sub(b,o)),x=cross(hint,z);
  if(hypot(...x)<.01)x=cross(X,z);
  x=unit(x);return [o,x,cross(z,x),z]
 }
 // Elbows and knees follow the end effectors while preserving limb lengths.
 function bend(a,b,h,l){
  const d=sub(b,a),v=unit(cross(d,cross(h,d)));
  return add(add(a,d,.5),v,sqrt(max(.001,l*l-.25*hypot(...d)**2)))
 }
 const assets=new Map();
 function build(id,mage){
  const pos=[],norm=[],ind=[],ao=[],mat=[[],[]],parts=[];
  const enamel=[2,1], iron=41, dark=50, shadow=22, gem=24, trim=id===2?53:45;
  const cloth=[[42,55],[86,81],[90,80],[2,28],[69,60],[86,47]][id];
  const colour=[3,21,26,28,21,21][id], sigil=[59,15,24,27,36,24][id];
  function joint(name){parts.push({name,start:pos.length})}
  // Surface of revolution, including elliptical profiles and fluted armour.
  function spin(c,F,rings,n=10,sy=1,flute=0){
   const base=pos.length/3;
   for(let i=0;i<rings.length;i++){
    const [h,r]=rings[i],[a,b]=rings[max(0,i-1)],[u,v]=rings[min(rings.length-1,i+1)];
    for(let j=0;j<n;j++){
     const s=j*TAU/n,x=cos(s),y=sin(s),q=r*(1+flute*(j%2));
     pos.push(...at(F,x*q,y*q*sy,h));
     const dir=unit(at([O,...F.slice(1)],x*(u-a),y*(u-a)/sy,b-v));
     norm.push(...dir);ao.push(i===0?6:9);
     for(let side=0;side<2;side++)mat[side].push(Array.isArray(c)?c[side]:c);
     if(i){
      const k=base+i*n+j,l=k+(j===n-1?1-n:1);
      ind.push(k-n,l-n,l,k-n,l,k)
     }
    }
   }
  }
  function orb(c,p,w,d=w,h=w,n=10){
   spin(c,frame(p),[[-h,.001],[-h*.79,w*.63],[-h*.41,w*.912],[0,w],[h*.41,w*.912],[h*.79,w*.63],[h,.001]],n,d/w)
  }
  function rod(c,a,b,r,t=r,n=8,sy=1,hint=Y){
   const l=hypot(...sub(a,b));
   spin(c,along(a,b,hint),[[0,.001],[.002,r],[l-.002,t],[l,.001]],n,sy)
  }
  function petal(c,a,b,r,d=.48,hint=Y){
   const h=hypot(...sub(b,a));
   spin(c,along(a,b,hint),[[0,.002],[.35*h,r],[.69*h,r*.73],[h,.001]],6,d)
  }
  function arc(c,pt,r,steps=12){
   let prev=pt(0);
   for(let i=1;i<=steps;i++){let b=pt(i/steps);rod(c,prev,b,r,r,5);prev=b}
  }
  for(const j of [-1,1]){
   joint('foot'+j);
   orb(shadow,[.043,0,-.01],.148,.092,.07,12);
   orb(enamel,[.075,0,.008],.126,.087,.064,12);
   rod(trim,[.05,-.083,.023],[.05,.083,.023],.027);
   joint('shin'+j);
   spin(enamel,frame(O),[[0,.055],[.15,.075],[.294,.099],[.34,.065],[.346,.002]],10);
   rod(colour,[0,0,.072],[0,0,.115],.077,.08);
   orb(iron,[.023,0,.369],.098,.101,.106);
   orb(trim,[.095,0,.37],.046,.071,.074,8);
   joint('thigh'+j);rod(shadow,O,[0,0,.4],.079,.081);
   joint('cape'+j);
   spin(cloth,frame(O),[[0,.09],[.19,.156],[.57,.189],[mage?1.17:.876,.218],[mage?1.24:.98,.002]],14,.27,.095);
   rod(trim,[0,.038,0],[0,.066,mage?1.17:.878],.012,.019);
   petal(colour,[0,.072,.243],[0,.082,.638],.052,.38);
   rod(trim,[-.166,.052,mage?1.115:.821],[.166,.052,mage?1.115:.821],.015,.015,5);
   joint('arm'+j);rod(iron,O,[0,0,.322],.095,.078);orb(shadow,[0,0,.308],.087);
   joint('pad'+j);
   orb(trim,[0,0,-.025],.168,.158,.114);
   orb(enamel,O,.172,.161,.132);
   orb(colour,[.01,j*.144,.032],.064,.039,.064);
   if(id===1||id===2)for(let i=0;i<3;i++)petal(i%2?trim:colour,[0,j*.069,.033],[(i-1)*.13-.05,j*(.202-.033*i),.236-i*.041],.056,.77);
   if(id===3||id===5)for(let i=0;i<3;i++)petal(i===1?enamel:colour,[.099,j*.074,.041],[-.233,j*(.161-.04*i),.043+i*.087],.065,.47);
   if(id===4)petal(21,[.02,j*.013,.011],[-.17,j*.18,.29],.115,.61);
   joint('fore'+j);rod(enamel,O,[0,0,.26],.091,.063);rod(trim,[0,0,.22],[0,0,.253],.085,.078);
   rod(colour,[0,0,.05],[0,0,.084],.102,.099);
   joint('hand'+j);orb(iron,O,.099,.08,.101);orb(shadow,[.029,.012,0],.085,.085,.083);
  }
  joint('body');
  spin(mage?enamel:cloth,frame(O),[[-(mage?.735:.234),.02],[-(mage?.72:.217),mage?.318:.23],[-.164,.224],[.021,.183],[.1,.144],[.148,.138]],20,1,.092);
  spin(enamel,frame(O),[[.047,.16],[.227,.192],[.39,.24],[.457,.236],[.526,.166],[.571,.105]],16,.94);
  rod(shadow,[0,0,.032],[0,0,.122],.197,.181,14);
  rod(trim,[0,0,.055],[0,0,.077],.201,.198,14);
  orb(colour,[.188,0,.072],.042,.078,.078);
  rod(cloth,[0,0,.458],[0,0,.612],.227,.19,14);
  rod(trim,[0,0,.489],[0,0,.508],.234,.233,14);
  orb(trim,[.234,0,.403],.052,.076,.082);
  orb(sigil,[.264,0,.403],.034,.042,.052);
  for(let j of [-1,1]){
   petal(colour,[.23,j*.011,.374],[.012,j*.258,.502],.054,.56);
   petal(trim,[.182,0,.214],[.053,j*.219,.41],.028,.69);
   if(mage){
    rod(colour,[.146,j*.091,.026],[.274,j*.155,-.727],.042,.061,6);
    petal(trim,[.3,j*.152,-.672],[.289,j*.156,-.456],.044,.94)
   }
  }
  joint('head');
  // Round pawn helmets and split bishop mitres echo the original carvings.
  orb(enamel,[0,0,0],.186,.174,.206,14);
  orb(dark,[.103,0,-.028],.101,.156,.128,14);
  if(mage){
   spin(enamel,frame(O),[[.036,.183],[.123,.178],[.228,.145],[.359,.036],[.378,.001]],14);
   rod(trim,[0,0,.046],[0,0,.086],.189,.192,14);
   rod(shadow,[.171,-.094,.101],[.065,.023,.333],.023);
   orb(trim,[0,0,.369],.046);
  }else{
   rod(trim,[0,0,.021],[0,0,.066],.201,.189,15);
   orb(enamel,[.078,0,-.117],.122,.144,.085);
   petal(trim,[.197,0,.09],[.22,0,-.12],.03,.82);
  }
  for(const j of [-1,1]){
   rod(gem,[.206,j*.026,-.027],[.168,j*.104,-.013],.012,.02,6);
   orb(colour,[0,j*.164,.014],.078,.035,.069);
   if(id===1){
    rod(trim,[0,j*.134,.034],[.029,j*.281,.179],.085,.058,8);
    rod(21,[.029,j*.281,.179],[.062,j*.311,.299],.059,.038);
    rod(trim,[.062,j*.311,.299],[.052,j*.311,.418],.038,.003);
   }else if(id===2){
    for(let k=0;k<3;k++)petal(k%2?80:26,[.093-.075*k,j*.116,.024],[-.022-.13*k,j*(.21+k*.044),.368-.063*k],.074,.91)
   }else if(id===3){
    for(let k=0;k<3;k++)petal(k===0?21:28,[.073,j*.116,.039],[-.152-.074*k,j*.169,.314-k*.099],.088,.49);
    for(let k=0;k<5;k++)orb(k%2?27:54,[.032+.052*cos(k*1.257),j*.19,.055+.052*sin(k*1.257)],.045,.04,.046,7);
    orb(36,[.038,j*.219,.059],.035)
   }else if(id===4){
    petal(21,[-.047,j*.112,.021],[-.167,j*.177,.287],.082,.57);
   }else if(id===5){
    for(let k=0;k<3;k++)petal(k===1?enamel:45,[0,j*.127,-.041],[-.247-k*.057,j*(.212-k*.029),.29-k*.091],.054,.52)
   }
  }
  if(id===2||id===1)petal(id===2?26:21,[.166,0,.013],[.12,0,mage?.33:.286],.056,.96);
  if(id===4||id===5){
   let r=mage?.339:.286;
   arc(id===4?53:45,t=>[-.11,r*sin(TAU*t),.097+r*cos(TAU*t)],.014,18);
   if(id===5)for(let i=0;i<11;i++){
    let a=(i-5)*.369;rod(21,[-.11,r*sin(a),.097+r*cos(a)],[-.11,(r+.095)*sin(a),.097+(r+.095)*cos(a)],.03,.002,6)
   }
  }
  if(id===0&&!mage)orb(45,[0,0,.174],.036,.036,.072);
  orb(sigil,[.186,0,.065],.026,.037,.037);
  joint('off');
  if(!mage){
   // The shield pivots about its handle as the left shoulder braces.
   const sh=along([.062,0,0],X,Y);
   spin(trim,sh,[[-.031,.006],[-.021,.263],[.022,.262],[.028,.001]],16,1.14);
   spin(enamel,sh,[[.024,.235],[.069,.222],[.106,.105],[.114,.002]],16,1.14);
   orb(colour,[.15,0,0],.059,.105,.108);orb(sigil,[.192,0,0],.033,.053,.053);
   for(let i=0;i<6;i++){
    const a=TAU*i/6;petal(trim,[.158,.072*cos(a),.07*sin(a)],[.112,.216*cos(a),.238*sin(a)],.031,.96,Z)
   }
  }else{
   orb(colour,[.062,0,.043],.077);orb(gem,[.093,0,.16],.087);
  }
  joint('weapon');
  let height=mage?.86:.672;
  rod(48,[0,0,mage?-.785:-.224],[0,0,height-.086],.031,.026,9);
  rod(colour,[0,0,mage?-.786:-.238],[0,0,mage?-.666:-.17],.056,.038);
  orb(45,[0,0,mage?-.793:-.24],.048);
  if(mage){
   rod(trim,[0,0,.107],[0,0,height-.076],.025,.041,9);
   orb(colour,[0,0,height-.094],.091,.082,.058);
   for(let j=0;j<4;j++){
    const a=j*PI/2;
    rod(colour,[0,0,height-.11],[.142*cos(a),.142*sin(a),height+.015],.04,.028);
    rod(trim,[.142*cos(a),.142*sin(a),height+.015],[.15*cos(a),.15*sin(a),height+.169],.03,.003)
   }
   joint('orb');
   orb(gem,O,.104,.104,.108,12);
   if(id===3){
    for(let k=0;k<7;k++){
     const a=TAU*k/7;
     petal(k%2?27:54,[0,0,-.107],[.143*sin(a),.143*cos(a),.14],.078,.88)
    }
   }else if(id===4||id===5){
    const rad=.182;
    arc(id===4?53:45,t=>[rad*sin((t-.5)*(id===4?4.61:TAU)),0,-rad*cos((t-.5)*(id===4?4.61:TAU))],.022,14);
    if(id===5)for(let j=0;j<8;j++){
     const a=j*TAU/8;petal(colour,[rad*sin(a),0,rad*cos(a)],[.26*sin(a),0,.26*cos(a)],.034)
    }
   }else if(id!==0){
    for(let j=-1;j<=1;j++)petal(id===1?21:26,[0,0,-.069],[.119*j,0,j===0?.267:.192],.066,.95)
   }else{
    rod(45,O,[0,0,.198],.024);rod(45,[-.08,0,.148],[.08,0,.148],.025)
   }
  }else{
   rod(trim,[0,0,.117],[0,0,.159],.075,.079);
   for(let j of [-1,1])petal(45,[0,0,.127],[.187*j,0,.203],.047,.89);
   orb(sigil,[0,-.065,.153],.034);
   if(id===1){
    for(let j of [-1,1]){
     petal(53,[0,0,.404],[.203*j,0,.813],.133,.31);
     petal(colour,[0,-.033,.433],[.139*j,-.039,.723],.05,.35);
    }
    rod(21,[0,0,.472],[0,0,.783],.067,.004);
   }else if(id===4){
    rod(53,[0,0,.615],[.261,0,.649],.09,.063,6,.58);
    petal(53,[.165,0,.654],[.38,0,.392],.079,.39);
    rod(21,[-.094,0,.64],[.299,0,.676],.032,.032);
    orb(36,[0,0,.646],.062);
   }else{
    spin(id===2?80:53,frame(O),[[.141,.069],[.264,.086],[.702,.055],[.91,.002]],6,.38);
    petal(id===3?28:colour,[0,-.033,.163],[0,-.02,.764],.024,.66);
    if(id===2||id===5)for(let j of [-1,1])petal(id===2?26:21,[0,0,.214],[.105*j,0,.551],.04,.74)
   }
  }
  parts.forEach((p,i)=>p.end=parts[i+1]?.start??pos.length);
  return {parts,rest:Float32Array.from(pos),normal:Float32Array.from(norm),ind:Uint16Array.from(ind),
    ao:Uint8Array.from(ao),mat:mat.map(v=>Uint8Array.from(v)),height:0}
 }
 // Pose keys are shared with the battle timeline. Neck, cape, haloes and
 // weapon head have independent secondary movement during windup and impact.
 function animate(a,id,mage,white,t){
  const pulse=n=>{let s=max(0,1-Math.abs(t-n)/9);return s*s*(3-2*s)};
  const g=pulse(9),w=pulse(18),f=pulse(27),r=pulse(36),h=pulse(45),k=pulse(54);
  const power=.32*g+.8*w+f,delta=id===1?1:id===2?-.71:id===4?.63:0;
  const crouch=.073*g+.11*w+.09*f+.027*r+.068*h+.421*k;
  const hip=[-.052*g-.12*w+.174*f-.068*h-.051*k,0,.837-crouch];
  const yaw=-.247*g-.528*w+.424*f+.163*h+.28*k,pitch=.024-.08*g-.212*w+.24*f-.32*h+.614*k;
  const body=frame(hip,yaw,pitch),joints={body};
  joints.head=frame(at(body,0,0,.75),.18*yaw,-.068+.21*f-.19*h+.66*k,-.083*h+.131*k);
  for(let j of [-1,1]){
   const rear=j<0;
   const heel=[j*(.19+.087*power)+(rear?.123*k:.082*k),j*.141,.08];
   const hipJoint=at(body,0,.101*j,0);
   let knee=bend(heel,hipJoint,[1,.22*j,0],.39);
   if(rear)knee=add(knee,sub([.036,-.153,.103],knee),k);
   joints['foot'+j]=frame(heel,j*.249);
   joints['shin'+j]=along(heel,knee);
   joints['thigh'+j]=along(knee,hipJoint);
   joints['shin'+j][3]=add(O,sub(knee,heel),1/.369);
   joints['thigh'+j][3]=add(O,sub(hipJoint,knee),1/.4);
   const start=at(body,-.086,j*.119,.49);
   const tip=[hip[0]-.476-.249*f+.116*h-.269*w,j*(.179+.147*power+.044*w*delta),max(.039,hip[2]-(mage?.669:.405))+.322*f+.223*w];
   joints['cape'+j]=along(start,tip,[-1,0,0]);
   const shoulder=at(body,0,j*.24,.45);
   const right=[.325+.082*g-.328*w+.567*f-.129*h+.091*k,-.381+.078*g-.085*w+.24*f-.107*h,.997+.209*g+.57*w+.16*f-.211*h-.813*k];
   const left=[.341+.166*g-.128*w-.091*f-.133*h+.132*k,.382-.196*g+.143*w+.081*f,.978+.197*g+.201*w+.06*f-.089*h-.724*k];
   if(mage){left[0]+=.15*w+.321*f;left[2]+=.105*w+.044*f}
   let hand=rear?right:left;
   let elbow=bend(shoulder,hand,[-.56,j*.61,-.94],.328);
   const upper=along(shoulder,elbow),lower=along(elbow,hand);
   // Keep bracers connected while arm reach changes.
   upper[3]=add(O,upper[3],hypot(...sub(elbow,shoulder))/.31);
   lower[3]=add(O,lower[3],hypot(...sub(hand,elbow))/.316);
   joints['arm'+j]=upper;
   joints['pad'+j]=frame(shoulder,yaw,pitch,-j*(.21+.32*w));
   joints['fore'+j]=lower;
   joints['hand'+j]=frame(hand,0,.09*f);
   if(rear){
    let blade=mage?.081+.201*g-.856*w+1.404*f+.706*h+1.379*k:.314+.237*g-1.04*w+1.18*f+.401*h+1.092*k;
    blade+=delta*(.141*w+.043*f);
    const pole=frame(hand,.12*g-.28*w+.08*f+.084*k,blade,.06-.13*g+.37*w-.11*f);
    joints.weapon=pole;
    joints.orb=frame(at(pole,0,0,.93+.095*w+.111*f),-.15*g+.679*w+1.22*f-.145*h-.321*k,blade,.225*f)
   }else joints.off=frame(hand,.628-.58*g+.62*f-.401*w,.078-.213*g-.232*h+.14*k)
  }
  const {parts,rest,normal,ind,mat,ao}=a,n=rest.length;
  const pos=new Float32Array(n),norm=new Float32Array(n);
  let height=0,spread=0,foot=0;
  for(let part of parts){
   const [o,x,y,z]=joints[part.name];
   const ax=1/hypot(...x),ay=1/hypot(...y),az=1/hypot(...z);
   for(let i=part.start;i<part.end;i+=3){
    let u=rest[i],v=rest[i+1],q=rest[i+2];
    let px=o[0]+u*x[0]+v*y[0]+q*z[0],py=o[1]+u*x[1]+v*y[1]+q*z[1],pz=max(0,o[2]+u*x[2]+v*y[2]+q*z[2]);
    pos[i]=px;pos[i+1]=py;pos[i+2]=pz;
    if(!a.height){height=max(height,pz);spread=max(spread,Math.abs(px),Math.abs(py));if(pz<.12)foot=max(foot,hypot(px,py))}
    u=normal[i]*ax;v=normal[i+1]*ay;q=normal[i+2]*az;
    norm[i]=u*x[0]+v*y[0]+q*z[0];norm[i+1]=u*x[1]+v*y[1]+q*z[1];norm[i+2]=u*x[2]+v*y[2]+q*z[2]
   }
  }
  if(!a.height){a.height=height;a.spread=spread;a.foot=foot}
  const hdr=white?[.07,1.42,1.76]:[2.6,.68,.085];
  hdr.push(a.height,a.spread,a.foot);
  return {pos,norm,ind,materials:mat[white?1:0],ao,hdr}
 }
 return function vanguardMesh(id,kind,white,pose=0){
  if(id<0||id>5||kind!==0&&kind!==2)return null;
  const key=id*6+kind,mage=kind===2;
  let a=assets.get(key);
  if(!a){
   a=build(id,mage);
   if(assets.size>=4)assets.delete(assets.keys().next().value);
   assets.set(key,a);
   if(pose!==0)animate(a,id,mage,white,0)
  }
  return animate(a,id,mage,white,max(0,min(54,pose)))
 }
})();
