// Articulated combat forms of the six heraldic knights. The local +X axis
// faces the opponent. The six rig keys use the same timeline as actionMesh.
const steedMesh=(()=>{
 const {sqrt,sin,cos,PI,max,min,hypot}=Math;
 const mix=(a,b,t)=>a+(b-a)*t;
 const lerp=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
 const offset=(a,x=0,y=0,z=0)=>[a[0]+x,a[1]+y,a[2]+z];
 const frame=(a,pitch=0,yaw=0)=>{
  const c=cos(pitch),s=sin(pitch),u=cos(yaw),v=sin(yaw);
  return(x,y,z)=>[a[0]+u*(x*c-z*s)-v*y,a[1]+v*(x*c-z*s)+u*y,a[2]+x*s+z*c]
 };
 const ring=Array.from({length:17},(_,n)=>Array.from({length:n},(_,k)=>[cos(2*PI*k/n),sin(2*PI*k/n)]));
 function sculpt(id,white,t){
  const xyz=[],nrm=[],mat=[],idx=[];let mouth;
  // Loft an elliptical surface down a chain of control rings. Normals account
  // for the change in radius as well as the local pitch of each segment.
  function loft(c,rows,n=8,ref=1){
   for(let j=0;j<rows.length;j++){
    const [x,y,z,r,q=r]=rows[j],l=rows[j?j-1:0],h=rows[j+1]||rows[j];
    let a=h[0]-l[0],b=h[1]-l[1],d=h[2]-l[2],length=sqrt(a*a+b*b+d*d)||1;
    a/=length;b/=length;d/=length;
    let u=ref===1?-b*a:ref===2?-d*a:1-a*a,
        v=ref===1?1-b*b:ref===2?-d*b:-a*b,
        w=ref===1?-b*d:ref===2?1-d*d:-a*d;
    const m=1/(sqrt(u*u+v*v+w*w)||1);u*=m;v*=m;w*=m;
    const f=b*w-d*v,g=d*u-a*w,k=a*v-b*u;
    const slope=(l[3]-h[3])/length,slopeQ=((l[4]??l[3])-(h[4]??h[3]))/length;
    for(let i=0;i<n;i++){
     const [C,S]=ring[n][i],F=C*q,G=S*r,tilt=C*F*slope+S*G*slopeQ;
     xyz.push(x+u*C*r+f*S*q,y+v*C*r+g*S*q,z+w*C*r+k*S*q);
     const nx=u*F+f*G+a*tilt,ny=v*F+g*G+b*tilt,nz=w*F+k*G+d*tilt;
     const inv=1/(sqrt(nx*nx+ny*ny+nz*nz)||1);
     nrm.push(nx*inv,ny*inv,nz*inv);
     const h=mat.length,o=h+(i===n-1?1-n:1);
     if(j)idx.push(h-n,o-n,h,h,o-n,o);
     mat.push(c)
    }
   }
  }
  function orb([x,y,z],a,b,d,c,n=8){
   const rows=[];
   for(const [z0,r] of [[-1,.006],[-.8,.60],[-.42,.907],[0,1],[.42,.907],[.8,.6],[1,.006]])
    rows.push([x,y,z+z0*d,b*r,a*r]);
   loft(c,rows,n)
  }
  function link(a,b,r,q,c,n=7,ref=1){loft(c,[[...a,r],[...b,q]],n,ref)}
  function edge(a,b,r,c,z=.46){
   const h=lerp(a,b,z);
   loft(c,[[...a,.001],[...h,r],[...b,.001]],6)
  }
  const peak=i=>{const u=max(0,1-Math.abs(t-i)/9);return u*u*(3-2*u)};
  const ready=peak(9),draw=peak(18),strike=peak(27),back=peak(36),hurt=peak(45),fall=peak(54);
  const twist=.19*ready-.41*draw+.26*strike+.22*hurt;
  const skin=white?1:2,gold=id===2?21:3,gem=id===0?(white?5:6):24;
  const dark=22,mane=[white?58:42,21,26,28,21,21][id];
  const dragon=id===1,stag=id===2,unicorn=id===3,phoenix=id===5;
  const lean=.06*ready-.14*draw+.15*strike+.035*back-.16*hurt+.06*fall;
  const rear=.22*ready+(stag?.46:unicorn?.56:.65)*draw+(dragon?.16:unicorn?.22:stag?.15:.32)*strike+.09*back+.43*hurt;
  const recoil=.065*ready-.086*draw+.19*strike-.055*back-.23*hurt+.26*fall;
  const drop=.09*ready+.11*draw+.11*strike+.09*back+.094*hurt+.51*fall;
  const spread=.38*ready+.98*draw+.81*strike+.25*back+.63*hurt-.19*fall;
  function wings(center){
   // The elbow unfolds first. The primaries and tips trail the downstroke.
   const beat=.19+.24*ready+.72*draw-.71*strike+.12*back+.45*hurt-.35*fall;
   for(const sign of [-1,1]){
    const W=(x,y,z)=>offset(center,x,sign*(.10+y*cos(beat)-z*sin(beat)),z*cos(beat)+y*sin(beat));
    const root=W(0,.012,.01),elbow=W(-.13,.38+.15*spread,.2),tip=W(.04,.6+.39*spread,.27+.1*spread);
    const outer=W(-.34,1.05+.55*spread,.65+.09*spread);
    if(dragon){
     const points=[outer,W(-.85,1+.42*spread,.13),W(-1.02,.65+.29*spread,-.11),W(-.76,.26,-.25),W(-.35,.06,-.22)];
     for(let j=0;j<points.length-1;j++){
      const A=points[j],B=points[j+1],M=lerp(tip,lerp(A,B,.5),.77);
      for(const [a,b] of [[A,M],[M,B]]){
       const u=mat.length;
       const [x,y,z]=offset(b,-a[0],-a[1],-a[2]),[X,Y,Z]=offset(tip,-a[0],-a[1],-a[2]);
       const nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X,S=1/(hypot(nx,ny,nz)||1);
       for(const p of [a,b,tip]){xyz.push(...p);nrm.push(nx*S,ny*S,nz*S);mat.push(white?54:56)}
       idx.push(u,u+1,u+2)
      }
      link(tip,A,.045,.009,gold,6,2);
      link(lerp(tip,M,.28),M,.019,.002,skin,5)
     }
     link(elbow,tip,.074,.059,skin,8,2);link(tip,offset(tip,.085,sign*.12,.22),.053,.002,21);
     link(tip,points[4],.055,.008,skin);
    }else{
     // A pair of overlapping, tapered feather fans on each wing.
     for(let j=0;j<10;j++){
      const p=j/9,r=lerp(tip,elbow,p),end=W(-.31-.61*sin(1.86*p),1.07+.59*spread-p*(.92+.5*spread),.69-.81*p);
      const base=lerp(r,end,.37),bend=offset(lerp(r,end,.73),.035,sign*.05,0);
      loft(j%3===1?21:skin,[[...r,.047,.046],[...base,.123,.05],[...bend,.089,.034],[...end,.002,.002]],6,2);
      link(offset(r,.025,0,.042),offset(end,0,0,.01),.019,.003,j%2?gold:gem,5,2);
      const cover=offset(lerp(r,end,.56),.011,0,.059);
      edge(offset(r,.055,0,.025),cover,.085,j%3===0?21:gold)
     }
     link(elbow,tip,.116,.086,gold,8,2);orb(tip,.086,.09,.119,gem);
    }
    link(root,elbow,.154,.086,skin,8,2);
    orb(elbow,.112,.11,.114,gold)
   }
  }
  if(id===4){
   // The wraith's cloak streams behind its shoulders as the hands pivot
   // around a common grip. The grip and blade share one local transform.
   const root=frame([lean,0,.95-drop],-.19*fall-.14*strike+.18*draw,twist);
   const neck=root(.02,0,.45),head=frame(neck,-.17*ready+.19*draw-.38*strike+.3*hurt-.42*fall,-twist*.18);
   loft(skin,[[-.15-lean,0,.008,.38,.39],[-.09,0,.18,.33,.29],[...root(-.025,0,-.19),.165,.164],[...root(0,0,.195),.242,.196],[...neck,.187,.185]],12);
   for(let j=0;j<10;j++){
    const p=j*PI/5,sw=sin(p),cs=cos(p);
    const toe=[-.164+cs*.424-.20*strike,.38*sw+.13*twist,.016+.087*(j%2)];
    loft(j%2?skin:21,[[...toe,.01],[...offset(toe,.05-lean,0,.13),.115],[...root(.14*cs,.192*sw,-.126),.054]],6);
    link(root(.18*cs,.21*sw,.134),root(.16*cs,.18*sw,-.096),.015,.023,gold,5)
   }
   orb(neck,.217,.32,.124,42);
   loft(skin,[[...head(0,0,-.052),.26,.228],[...head(0,0,.21),.277,.272],[...head(-.057,0,.402),.194,.19],[...head(-.18,0,.499),.103,.113],[...head(-.41,0,.456),.006]],12);
   orb(head(.163,0,.152),.158,.226,.228,30,12);
   const swing=.045-.32*ready-1.04*draw+1.32*strike+.32*back-.51*hurt+1.48*fall;
   const grip=frame(root(.38+.25*strike-.14*draw,-.116,.02+.22*draw-.043*strike),-swing,twist*.8);
   link(grip(0,0,-.89),grip(0,0,1.05),.032,.032,42,9);
   link(grip(0,0,.38),grip(0,0,.96),.04,.04,3);
   edge(grip(0,0,.89),grip(0,0,1.25),.101,21);
   const curve=[],rim=[];
   for(let j=0;j<11;j++){
    const u=j/10,x=-u*1.12,z=1.01+.11*sin(u*PI)-.37*u*u;
    curve.push([...grip(x,0,z),.027,.118*(1-u)+.004]);
    rim.push([...grip(x,0,z-.091*(1-u)),.021*(1-u)+.004])
   }
   loft(53,curve,6);loft(gem,rim,6);
   orb(grip(0,0,1.01),.085,.084,.116,gem);
   for(const s of [-1,1]){
    orb(head(.302,s*.091,.17),.026,.037,.042,gem);
    const arm=root(0,.314*s,.313),hand=grip(0,0,-.045+.25*s),elbow=offset(lerp(arm,hand,.44),-.128,.14*s,-.17);
    link(arm,elbow,.098,.107,skin);link(elbow,hand,.105,.063,42);orb(elbow,.115,.111,.115,skin);
    orb(hand,.087,.081,.08,53);orb(arm,.18,.185,.14,53,9);
    edge(arm,offset(arm,-.151,s*.136,.313),.092,53);
    edge(arm,offset(arm,-.249,s*.12,.112),.081,42)
   }
   orb(root(.208,0,.293),.10,.101,.12,53);
   orb(root(.257,0,.293),.076,.075,.095,gem);
   for(let j=0;j<5;j++) {
    const h=j*.062;
    edge(root(-.104,.124-h,.379),root(-.803+.08*j,.192-h,-.318+.36*strike+.23*hurt),.078,j%2?21:skin);
   }
  }else if(phoenix){
   const root=frame([lean,0,.82-drop*.69+.12*draw],.13+.29*draw-.49*strike+.22*hurt-.62*fall,twist);
   const head=frame(root(.272+.079*strike,0,.642),.14*draw-.32*strike-.24*fall,-twist*.17);
   loft(skin,[[...root(-.31,0,-.295),.043],[...root(-.19,0,-.176),.199,.185],[...root(.005,0,.066),.304,.33],[...root(.1,0,.265),.259,.243],[...root(.115,0,.469),.14,.144],[...head(0,0,0),.122,.129]],12);
   for(let j=-3;j<=3;j++){
    const end=root(-1.31+.11*Math.abs(j),j*(.13+.05*spread),.07-.135*Math.abs(j)+.166*draw+.17*strike);
    loft(j%2?21:j===0?skin:73,[[...root(-.16,0,-.164),.045],[...root(-.52,j*.053,-.29),.109,.075],[...root(-.923,.09*j,-.142),.077,.05],[...end,.002]],6);
    edge(end,offset(lerp(end,root(-.923,.09*j,-.142),.67),.014,0,.034),.048,gem)
   }
   wings(root(.017,0,.24));
   orb(root(.131,0,.36),.213,.214,.096,21,10);
   orb(root(.316,0,.321),.075,.091,.108,gem);
   for(let k=-2;k<=2;k++)edge(root(.182,.063*k,.132),root(.316,.087*k,.33),.072,k%2?gold:21);
   orb(head(0,0,0),.216,.187,.208,skin,11);
   for(let j=0;j<3;j++)edge(head(0,0,.095),head(-.44+.123*j,0,.3+.038*j),.076,21);
   loft(gold,[[...head(.095,0,-.02),.122],[...head(.293,0,-.026),.079,.099],[...head(.374,0,-.099),.042,.056],[...head(.362,0,-.216),.002]],8);
   for(let j=0;j<16;j++){
    const a=j*PI/8,H=r=>head(-.089+r*cos(a),r*sin(a),.281);
    const b=a+PI/8;
    link(H(.42),head(-.089+.42*cos(b),.42*sin(b),.281),.019,.019,gold,6,2);
    link(H(.42),H(j%2?.516:.464),.032,.001,gem,5,2)
   }
   for(const s of [-1,1]){
    const thigh=root(-.116,s*.14,-.069),ankle=offset(thigh,-.115+.23*strike,0,-.201+fall*.116),toe=[.038+.59*strike+.07*s,s*.185,.067+(s<0?.45*strike+.15*draw:0)];
    link(thigh,ankle,.112,.09,skin);orb(ankle,.092,.088,.096,skin);
    link(ankle,toe,.045,.057,gold);
    for(let j=-1;j<=1;j++){
     const nail=offset(toe,.133,j*.068,-.018);
     const end=offset(toe,.18,j*.078,-.066);
     link(toe,nail,.038,.022,21,6);link(nail,end,.024,.002,dark,6)
    }
    orb(head(.107,s*.148,.042),.066,.028,.044,dark);orb(head(.127,s*.171,.05),.028,.019,.024,gem)
   }
  }else{
   // A planted hind pair, flexed hocks and a staggered front pair. Weight
   // moves onto the hindquarters during the rear and forward for contact.
   const body=frame([lean-.075,0,.89-drop+.34*rear-(dragon?.113:0)],.08+.66*rear-.31*strike-.27*fall,twist*.52);
   const chest=body(.34,0,.018);
   const muscle=stag?.83:1;
   loft(skin,[[...body(-.704,0,-.011),.01],[...body(-.58,0,.031),.205*muscle,.222],[...body(-.392,0,.046),.242*muscle,.282],[...body(-.15,0,.015),.213*muscle,.243],[...body(.127,0,.004),.27*muscle,.321],[...chest,.261*muscle,.317],[...body(.53,0,.029),.17,.207],[...body(.571,0,.053),.046]],12);
   const neck=frame(chest,.14*ready+.1*draw-(stag?.91:unicorn?.56:.53)*strike+.32*hurt-.56*fall,twist);
   const crown=neck(dragon?.336:.215,0,.68+.13*draw-.082*strike+.07*hurt-.13*fall);
   const head=frame(crown,recoil-(dragon?-.026:stag?.06:.46)-.38*strike-.39*fall+(dragon?.265*draw:0),-twist*.42);
   loft(skin,[[...chest,.231,.253],[...neck(.014,0,.174),.217,.274],[...neck(.046,0,.397),.178,.232],[...neck(.115,0,.548),.149,.19],[...crown,.129,.138]],12);
   if(dragon)wings(body(.195,0,.169));
   const rump=body(-.59,0,.113);
   if(dragon){
    const tail=[rump,offset(rump,-.378,-.166,.067+.13*draw),offset(rump,-.624,-.17,.41+.13*draw),offset(rump,-.714,.14+.25*strike,.566-.42*strike),offset(rump,-.595,.376,.87-.466*strike)];
    loft(skin,tail.map((p,j)=>[...p,.162-.037*j]),9);
    for(let j=1;j<tail.length;j++)edge(tail[j],offset(tail[j],-.147,0,.162),.048,21)
   }else if(stag){
    edge(rump,offset(rump,-.249,0,.191),.115,26)
   }else for(let j=-1;j<=1;j++){
    const end=offset(rump,-.46-.25*strike-.09*j,.09*j+.15*twist,-.69+.135*j+.286*hurt+.26*draw+.173*strike+.41*fall);
    loft(j===0?mane:unicorn?21:skin,[[...rump,.082],[...offset(rump,-.246,.077*j,-.08),.082,.146],[...offset(lerp(rump,end,.7),-.066,.041*j,-.021),.054,.123],[...end,.002]],7)
   }
   for(const s of [-1,1]){
    for(const front of [false,true]){
     const shoulder=body(front?.293:-.39,s*.149*muscle,-.013);
     const lift=front?rear*(s===-1?1.19:.85)+.26*strike+.04*(1-s)*ready:0;
     const x=front?.232+s*.093+.63*strike+.16*rear+.258*fall:-.464+s*.072-.175*draw-.186*strike-.086*hurt;
     const y=s*(.172+(dragon?.068:0)+.11*fall);
     const foot=[x,y,.073+lift],knee=front?
      [mix(shoulder[0],x,.65)+.062+.39*rear+.069*strike-.267*fall,y,.398+.81*lift-.244*fall]:
      [mix(shoulder[0],x,.42)+.153+.159*fall,y,.544+.055*rear-.33*fall];
     const hock=front?offset(foot,-.033-.057*rear,0,.116-.034*fall):[x-.085-.075*fall,y,.306-.155*fall];
     const R=muscle*(dragon?1.12:1),armor=front?gold:mane;
     orb(shoulder,.184*R,.14*R,.236,skin,9);
     loft(skin,[[...shoulder,.128*R,.146*R],[...lerp(shoulder,knee,.5),.084*R,.11*R],[...knee,.061*R,.079*R]],8);
     orb(knee,.082*R,.077*R,.088*R,skin);link(knee,hock,.072*R,.046*R,skin);
     link(lerp(knee,hock,.37),lerp(knee,hock,.52),.075*R,.072*R,armor);
     link(hock,foot,.048*R,.067*R,skin);orb(hock,.061*R,.06*R,.055*R,gold,6);
     if(dragon){
      orb(foot,.103,.098,.071,skin);
      for(let j=-1;j<=1;j++)link(offset(foot,.034,j*.053,0),offset(foot,.21-.04*Math.abs(j),j*.071,-.071),.038,.003,3,6)
     }else{
      loft(dark,[[...offset(foot,.021,0,-.071),.003],[...offset(foot,.025,0,-.065),.075*R,.102*R],[...offset(foot,.011,0,.024),.067*R,.082*R],[...offset(foot,0,0,.048),.033]],8)
     }
    }
    orb(body(.267,s*.258*muscle,.057),.128,.055,.126,gold);
    orb(body(.267,s*(.258*muscle+.044),.057),.074,.037,.079,gem);
    link(body(.267,s*.258*muscle,.057),body(.512,0,-.015),.04,.05,gold);
    link(body(.267,s*.258*muscle,.057),body(-.052,s*.143,.227),.041,.031,gold);
    if(!dragon)link(head(.36,s*.103,-.051),neck(-.12,s*.198,.255),.016,.018,gold,5)
   }
   // Head, ears, eye sockets and an independently hinged lower jaw.
   orb(crown,.211,.156,.192,skin,10);
   const muzzle=dragon?.504:stag?.36:.454;
   loft(skin,[[...head(.03,0,.016),.159,.176],[...head(.189,0,.022),.116,.141],[...head(muzzle-.135,0,.026),.093,.087],[...head(muzzle-.036,0,.026),.115,.085],[...head(muzzle+.031,0,.01),.054,.047],[...head(muzzle+.054,0,.01),.002]],9);
   const jaw=frame(head(.041,0,-.058),recoil-(dragon?.084+.49*draw+.177*strike+.32*hurt:stag?.125+.074*draw:.512+.091*draw)-.38*strike-.39*fall,-twist*.42);
   if(dragon)mouth=lerp(head(.538,0,-.02),jaw(.461,0,-.018),.51);
   loft(dragon?54:skin,[[...jaw(0,0,0),.117,.09],[...jaw(muzzle*.66,0,-.043),.071,.056],[...jaw(muzzle-.033,0,-.036),.091,.045],[...jaw(muzzle-.012,0,-.027),.005]],8);
   if(id===0){
    link(head(.032,0,.099),head(.173,0,.083),.161,.132,gold,9);
    orb(head(.159,0,.19),.075,.06,.049,gem);
   }
   if(dragon){
    for(let j=0;j<4;j++){
     const O=neck(.283-.006*j,0,.147+.106*j);
     orb(O,.043,.125-.009*j,.065,j%2?3:21);
    }
   }
   if(!dragon)link(head(muzzle-.121,0,.031),head(muzzle-.074,0,.031),.118,.117,gold,10);
   for(const s of [-1,1]){
    orb(head(.117,s*.14,.056),.049,.023,.042,7,7);orb(head(.126,s*.158,.064),.027,.013,.023,gem,6);
    orb(head(muzzle-.004,s*.081,.034),.036,.018,.026,dark,6);
    if(dragon){
     for(let j=0;j<4;j++)link(head(.221+.065*j,s*.076,-.033),head(.219+.065*j,s*.075,-.115+.016*(j%2)),.023,.001,34,5);
     loft(21,[[...head(.061,s*.133,.116),.065],[...head(-.18,s*.214,.186),.073],[...head(-.363,s*.268,.264),.048],[...head(-.56,s*.268,.402),.001]],7);
     edge(head(.061,s*.146,.05),head(-.313,s*.261,.042),.086,gold)
    }else{
     edge(head(-.053,s*.078,.075),head(-.218,s*.139,.296),.07,skin);
     link(head(.042,s*.149,.146),head(muzzle-.081,s*.093,-.035),.018,.018,gold,6)
    }
    if(stag){
     const H=(x,y,z)=>head(x,s*y,z);
     loft(26,[[...H(.04,.077,.076),.052],[...H(-.035,.19,.217),.057],[...H(-.192,.27,.345),.048],[...H(-.363,.35,.395),.026],[...H(-.504,.409,.523),.002]],7);
     for(let j=0;j<3;j++)link(H(-.034-j*.152,.188+.074*j,.203+.091*j),H(.068-j*.155,.215+.101*j,.442+.073*j),.039,.001,j===1?gem:26,6)
    }
   }
   if(unicorn){
    link(head(.121,0,.136),head(.487,0,.646),.082,.001,3,10);
    for(let j=0;j<4;j++)link(head(.148+.067*j,0,.172+.093*j),head(.164+.067*j,0,.194+.093*j),.081-.014*j,.071-.014*j,21)
   }
   for(let j=0;j<7;j++){
    const u=j/6,base=lerp(neck(-.121,0,.079),head(-.069,0,.087),u);
    const tip=offset(base,-.315-.077*strike+.091*u,.068*twist,.038+.149*u+.072*draw);
    edge(base,tip,stag?.061:.102,dragon?21:stag?26:mane);
    if(unicorn&&j%2===1){
     const flower=offset(lerp(base,tip,.57),0,0,.04);
     for(const s of [-1,1])orb(offset(flower,0,.084*s,0),.047,.039,.055,27,6)
    }
   }
  }
  // Keep the hooves and the trailing edge of the cloak on the board.
  let top=0,radius=0;
  for(let i=0;i<xyz.length;i+=3){
   xyz[i+2]=max(0,xyz[i+2]);top=max(top,xyz[i+2]);radius=max(radius,Math.abs(xyz[i]),Math.abs(xyz[i+1]))
  }
  return {mouth,pos:new Float32Array(xyz),norm:new Float32Array(nrm),ind:new Uint16Array(idx),
   materials:new Uint8Array(mat),ao:new Uint8Array(mat.length).fill(9),
   hdr:[...(white?[.07,1.42,1.76]:[2.6,.68,.085]),top,radius,.513]}
 }
 // Consecutive poses share their topology. Cache just the surrounding keys
 // for each active fighter, and normalize the interpolated lighting normals.
 const cache=new Map();
 return function steedMesh(id,white,pose=0){
  if(id<0||id>5)return null;
  const signature=id+(white?6:0);
  let rig=cache.get(signature);
  if(!rig){
   if(cache.size>=2)cache.delete(cache.keys().next().value);
   const rest=sculpt(id,white,0);rig={rest,frames:new Map([[0,rest]])};
   cache.set(signature,rig)
  }
  const {rest,frames}=rig;
  function at(t){
   if(t===0)return rest;
   let key=frames.get(t);
   if(key)return key;
   if(frames.size>=8)frames.delete(frames.keys().next().value);
   key=sculpt(id,white,t);frames.set(t,key);return key
  }
  const t=max(0,min(54,pose)),lo=3*Math.floor(t/3);
  if(t===lo)return {...at(lo),hdr:rest.hdr};
  const a=at(lo),b=at(lo+3),u=(t-lo)/3,v=1-u;
  const n=rest.pos.length,pos=new Float32Array(n),norm=new Float32Array(n);
  for(let i=0;i<n;i+=3){
   pos[i]=a.pos[i]*v+b.pos[i]*u;
   pos[i+1]=a.pos[i+1]*v+b.pos[i+1]*u;
   pos[i+2]=a.pos[i+2]*v+b.pos[i+2]*u;
   let x=a.norm[i]*v+b.norm[i]*u,y=a.norm[i+1]*v+b.norm[i+1]*u,z=a.norm[i+2]*v+b.norm[i+2]*u;
   if(x*x+y*y+z*z<.00001){x=a.norm[i];y=a.norm[i+1];z=a.norm[i+2]}
   const inv=1/sqrt(x*x+y*y+z*z);
   norm[i]=x*inv;norm[i+1]=y*inv;norm[i+2]=z*inv
  }
  return {...rest,pos,norm,mouth:a.mouth?lerp(a.mouth,b.mouth,u):null}
 }
})();
