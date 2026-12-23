// The same time-based scene is used for the loadout preview and for captures.
// Keep a random camera consistent through pauses and speed changes. Weak keys
// let preview events expire without retaining the loaded character atlases.
const duelCameras=new WeakMap();
function drawDuel(ctx,images,event,t) {
 const {as,ds,ap,dp,fx}=event, human=as>=6||typeof arenaActor!=="undefined",opp=ds>=6||typeof arenaActor!=="undefined",clash=fx===6;
 const h=clash?2.22:2.02, q=t-h, W=ctx.canvas.width, H=ctx.canvas.height;
 const {abs,sin,cos,PI,floor,exp}=Math, tau=2*PI, cap=v=>Math.min(1,Math.max(0,v)),mix=(a,b,r)=>a+(b-a)*r;
 function rise(a,b){const u=cap((t-a)/(b-a));return u*u*(3-2*u)}
 function flash(p,w){return exp(-(((t-p)/w)**2))}
 function rand(i){let r=sin(135.7*i+6.48)*67547.174;return r-floor(r)}
 function animate(arr){for(let i=1;i<arr.length;i++)if(t<=arr[i][0])return mix(arr[i-1][1],arr[i][1],rise(arr[i-1][0],arr[i][0]));return arr[arr.length-1][1]}
 const color=['#4dfbff','#ff6819','#62d5ff','#6aff87','#bd60ff','#ffdb45','#ffe393','#b397ff','#ffdd7c','#7effd9','#4de5ff','#ffc169','#fff6ad','#ff581c','#ffacc0'][fx];
 const quality=event.quality??2,detail=[.29,.61,1,1.23][quality]??1,soft=event.soft!==false;
 let camera=event.camera??1;
 if(camera===2){
   if(!duelCameras.has(event))duelCameras.set(event,Math.floor((event.seed==null?Math.random():rand(event.seed))*3));
   camera=duelCameras.get(event)
 }
 const ramp=rise(.49,1.24)*(1-rise(2.08,2.46));
 const pop=rise(h-.12,h+.04)*(1-rise(h+.09,h+.71));
 const step=rise(h+.4,h+1.24);

 const wind=rise(.8,1.78)-rise(h+.04,h+.65);
 let ax=clash?animate([[0,179],[.65,232],[1,187],[1.43,176],[1.84,177],[2.24,295],[2.51,282],[3.45,558]]):190+53*wind+388*step;
 let dx=clash?animate([[0,619],[.68,531],[1,610],[1.41,521],[1.87,568],[2.23,568],[2.66,636],[3.52,657]]):609;
 let ay=618-(clash?19*flash(.43,.177)+32*flash(1.995,.129)+22*flash(2.981,.237):wind*48+82*flash(2.775,.288));
 let dy=618-(clash?25*flash(1.24,.188):0);
 if(fx===3)dy-=rise(1.17,2.05)*36;
 if(fx===4)dy+=rise(1.54,2.32)*374;
 // Each row is a timed combat beat. The rig indices are 0 idle, 9 parry, 18 wind-up,
 // 27 strike, 36 recover, 45 stagger, 54 kneel. Airborne moves use ballistic arcs.
 // Beat: attacker x, defender x, attacker pose, defender pose.
 const A=abs(ap),D=abs(dp),v=event.variant>=1&&event.variant<=9?(event.variant|0):0;
 const dragon=as===7&&A===4,wings=ds===7&&D===4;
 
 let fa,fd,shade=1,enemy=1,ghost=0,frameRoll=0,zoom=0,switchSides=false;
 const cut=(a,b)=>cap((t-a)/(b-a));
 function arcJump(a,b,height){let u=cut(a,b);return height*4*u*(1-u)}
 function beat(a,b,c,d){return rise(a,b)*(1-rise(c,d))}
 const thunder=fx===7,astral=fx===8;
 const heavy=A===4||A===6,reach=[0,9,0,6,-6,5,9][A];
 let air=0,lift=0;
 if(v){
  // The attack beat of a physical duel is aligned with the sword impacts. A spell
  // leaves the weapon earlier, with a separate arrival time at the defender.
  let seq,ja=0,jd=0;
  const closing=h, first=clash?.694:.635, second=clash?1.414:1.26;
  const shift=clash?0:-.18;
  const delay=clash?0:-35;
  switch(v){
   case 1: // Shield rush. The defender attacks first and is pushed back twice.
    seq=[[.29,171,595,7,18],[first,191,481,10,26],[.87,155,482,43,30],
     [1.13,176,502,18,4],[second,263,552,26,10],[1.65+shift,235,619,32,43],
     [1.92+shift,270,641,17,39],[closing,367+delay,630,27,44]];
    ja=arcJump(.98,second,25)+arcJump(closing-.31,closing,20);
    jd=arcJump(.39,.78,41)+arcJump(second,second+.34,48);
    frameRoll=.027*(flash(first,.135)-flash(second,.12));break;
   case 2: // High vault and descending cut.
    seq=[[.32,155,612,17,8],[first,242,521,25,10],[.92,203,559,31,12],
     [1.18,169,538,9,18],[second,134,453,7,26],[1.6+shift,115,476,10,31],
     [1.82+shift,195,542,18,36],[closing-.11,285,576,21,10],[closing,318+delay,579,27,44]];
    ja=arcJump(.34,.82,65)+arcJump(closing-.68,closing,149);
    jd=arcJump(.96,second,21);zoom=-.085*flash(closing-.36,.27);break;
   case 3: // Flurry. Two rapid jabs, a counterstroke and a thrust.
    seq=[[.18,169,587,18,8],[.43,241,535,26,10],[.53,209,516,33,7],
     [first,236,509,26,8],[.92,201,579,36,42],[1.12,175,560,10,17],
     [second,174,451,9,27],[second+.185,138,480,42,34],[closing-.392,166,523,16,0],
     [closing-.211,210,552,23,9],[closing,300+delay,553,27,44]];
    ja=arcJump(second,second+.34,29);jd=arcJump(.72,1.07,33);break;
   case 4: // High ward. The first attack rebounds. A spinning seal releases the riposte.
    seq=[[.33,181,572,7,18],[first,203,494,9,25],[.939,197,578,12,40],
     [1.09,170,605,18,35],[second,264,576,25,9],[second+.234,184,610,34,0],
     [closing-.27,179,606,17,10],[closing,336+delay,608,27,45]];
    ja=arcJump(1.05,second+.104,75);
    jd=arcJump(first,first+.4,76)+arcJump(second,second+.32,36);
    zoom=.069*beat(.25,.66,.82,1.21);break;
   case 5: // Blink. Both combatants vanish, trade places and reappear before the counter.
    seq=[[.28,148,611,16,3],[first,248,543,26,8],[.888,215,579,17,14],
     [1.004,260,552,13,17],[1.156,202,579,8,18],[second,197,499,10,26],
     [second+.183,151,504,42,33],[closing-.33,162,553,17,5],[closing,311+delay,567,27,44]];
    shade=1-beat(.73,.953,1.039,1.238);enemy=1-beat(.79,.99,1.018,1.206);
    switchSides=t>=1.001;ja=arcJump(.691,1.257,90)+arcJump(closing-.39,closing,49);
    jd=arcJump(.812,1.2,64);break;
   case 6: // Step back from a high cut, then sweep in from below.
    seq=[[.3,167,601,8,18],[first,160,467,10,26],[.854,126,483,41,31],
     [1.099,145,495,18,5],[second,238,508,26,9],[second+.222,199,576,34,40],
     [closing-.275,193,572,45,6],[closing,303+delay,567,26,44]];
    ja=arcJump(.699,.993,31);jd=arcJump(.29,.749,104)+arcJump(second,second+.4,37);
    frameRoll=-.053*flash(first,.224)+.061*flash(closing,.187);break;
   case 7: // Quake. Both fighters land a heavy blow and the floor erupts.
    seq=[[.38,170,612,17,18],[first,259,536,26,26],[.958,173,624,44,45],
     [1.116,171,594,6,19],[second,179,501,10,26],[second+.16,161,525,13,31],
     [closing-.287,174,587,18,9],[closing,300+delay,579,27,46]];
    ja=arcJump(.289,first,84)+arcJump(first,first+.35,48)+arcJump(closing-.58,closing,98);
    jd=arcJump(.349,first,109)+arcJump(first,first+.37,58)+arcJump(second-.16,second+.159,27);break;
   case 8: // Three airborne lances and a retreating guard.
    seq=[[.365,187,596,17,3],[first,229,539,26,10],[.885,192,603,31,43],
     [1.137,157,606,18,10],[second,213,564,25,10],[second+.26,158,619,35,40],
     [closing-.251,171,617,17,6],[closing,338+delay,611,27,44]];
    ja=arcJump(.38,.962,68)+arcJump(1.015,second+.318,92);
    jd=arcJump(first,first+.352,47)+arcJump(second,second+.379,73);break;
   case 9: // Phantom double. A spectral echo arrives from behind the defender.
    seq=[[.29,147,600,17,8],[first,233,508,25,10],[.92,166,551,34,36],
     [1.133,153,521,8,17],[second,181,453,10,26],[second+.24,176,478,37,35],
     [closing-.28,155,517,17,9],[closing,274+delay,546,27,44]];
    ja=arcJump(.31,.748,45)+arcJump(closing-.439,closing+.02,43);
    ghost=beat(.808,1.233,closing,closing+.203);zoom=-.063*ghost;break;
  }
  seq.unshift([0,179,619,0,0]);
  seq.push([h+.225,seq[seq.length-1][1]-29,Math.min(658,seq[seq.length-1][2]+70),29,48],
   [h+.515,315,654,33,54],[h+1.213,558,657,36,54]);
  let a=seq[0],b=seq[1];
  for(let i=2;i<seq.length&&t>b[0];i++){a=b;b=seq[i]}
  let w=rise(a[0],b[0]);const lane=i=>mix(a[i],b[i],w);
  ax=lane(1)-reach*rise(0,.42)*(1-step);dx=lane(2)+(D===4?12:0)*rise(0,.44);
  fa=lane(3);fd=lane(4);
  air=ja*(heavy?.87:1)+(clash?0:52*beat(.57,1.21,h,h+.32))+arcJump(h+.523,h+1.19,38+(A===2?35:0));
  lift=jd*(D===4?.79:1)+(fx===3?36*rise(1.17,2.05):0);
  ay=618-air;dy=618-lift+(fx===4?rise(1.54,2.32)*374:0);
  // Keep heads and raised weapons inside the shot during jumps.
  zoom-=Math.max(air,lift)*.00065;
 }
 if(dragon)ay-=36*beat(.06,.462,h+.57,h+1.065)*(1+.375*sin(t*8.5));
 if(wings)dy-=36*beat(.06,.342,h-.16,h+.25)*(1+.333*sin(t*8.8+.93));
 const flying=(army,p)=>army===12&&p!==4||army===13&&p!==2&&p!==4||army===11&&p===3;
 if(flying(as,A))ay-=beat(.068,.47,h+.533,h+1.13)*(42+16*sin(8.7*t)+44*flash(h-.264,.23));
 if(flying(ds,D))dy-=beat(.082,.465,h-.22,h+.18)*(29+11*cos(9.8*t));
 if(as>=9&&!v&&!clash){
   ax+=108*flash(h-.014,.197)-38*flash(h-.415,.173);
   ay-=arcJump(h-.491,h+.058,A===2?90:heavy?38:59);
 }
 if(ds>=9)dx+=35*rise(h-.03,h+.217);
 if(camera===0)frameRoll=0;
 if(camera===2)frameRoll+=.033*beat(.15,.81,h-.32,h+.72)*sin(3*t);
 // Wide wings and axes need extra lead room. Widen the shot only when
 // someone approaches the edge, and let the final close-up take over.
 const safeEdge=Math.min(ax-(dragon||as>=9?176:142),800-dx-(wings||ds>=9?176:142));
 const margin=cap((28-safeEdge)/112)*.204*(1-rise(h,h+.55));
 const cam=camera===0?-.094:rise(.2,h-.04)*.068+step*.205+zoom-margin+(camera===2?.084*flash(h,.36)-.061*flash(.971,.57):0);
 const shake=camera===0?0:(flash(h+.04,.198)+.37*flash(.7,.1)*clash+.37*flash(1.4,.09)*clash)*(soft?3:6);
 const fade=fx===4?1-rise(2.02,2.34):opp&&clash?1-rise(h+.41,h+.85):1-rise(h-.006,h+.148);
 const g=ctx;
 function image(i){return images[i]}
 function path(list,stroke,w=2,fill,close=false){
  g.beginPath();for(let i=0;i<list.length;i++)i?g.lineTo(...list[i]):g.moveTo(...list[0]);if(close)g.closePath();
  if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}
 }
 function circle(x,y,r,fill,ry=r){if(r<=0||ry<=0)return;g.beginPath();g.ellipse(x,y,r,ry,0,0,tau);g.fillStyle=fill;g.fill()}
 function ring(x,y,r,ry,c,width){if(r<=0||ry<=0)return;g.beginPath();g.ellipse(x,y,r,ry,0,0,tau);g.lineWidth=width;g.strokeStyle=c;g.stroke()}
 function glow(x,y,r,c,p=1){
  if(r<.01||p<=.001)return;
  g.save();g.globalCompositeOperation='lighter';g.globalAlpha*=cap(p);
  const grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,c);grad.addColorStop(.17,c+'8c');grad.addColorStop(1,c+'00');circle(x,y,r,grad);g.restore()
 }
 function comet(x,y,r,c){
   if(r<.1)return;
   if(r>3||quality>=3)glow(x,y,r*5,c,.56);
   else if(quality>0)circle(x,y,r*2.31,c+'24');
   circle(x,y,r,c);if(r>1.35)circle(x,y,r*.41,'#fffde0')
 }
 function glint(x,y,w,c){glow(x,y,2*w,c,.44);path([[x,y-w],[x+w*.13,y-w*.15],[x+w*.69,y],[x+w*.1,y+w*.12],[x,y+w],[x-w*.109,y+w*.15],[x-w*.69,y],[x-w*.11,y-w*.157]],null,0,c,true)}
 function arc(x,y,r,b,e,w,col){
   g.beginPath();g.arc(x,y,r,b,e);g.lineWidth=w;g.strokeStyle=col;g.stroke()
 }
 function beam(points,w,c,p){
   g.save();g.globalCompositeOperation='lighter';g.globalAlpha*=cap(p);path(points,c+'28',w*5);path(points,c+'6c',w*2);path(points,c,w);path(points,'#ffffdf',w*.38);g.restore()
 }
 g.save();g.setTransform(W/800,0,0,H/800,0,0);g.fillStyle='#0a141b';g.fillRect(0,0,800,800);g.lineJoin='round';g.lineCap='round';
 if(switchSides){g.translate(800,0);g.scale(-1,1)}
 const pan=camera?184*step:0;
 g.translate(400+shake*sin(124*t)-pan,393+shake*cos(94*t));g.scale(1+cam,1+cam);if(frameRoll)g.rotate(frameRoll);g.translate(-400,-393);
 const bg=image('hall'+as)||image('hall'+[4,2,0,5,1,6][as-9]);if(bg){
   // Keep the room fixed during the teleport.
   if(switchSides){g.save();g.translate(800,0);g.scale(-1,1)}
   const pad=Math.max(0,(410+pan)/(1+cam)-400)+abs(frameRoll)*427;
   g.drawImage(bg,-pad,-pad,800+2*pad,800+2*pad);
   if(switchSides)g.restore()
 }
 let fog=g.createLinearGradient(0,0,0,800);fog.addColorStop(0,'#01131f8b');fog.addColorStop(.55,'#05142115');fog.addColorStop(1,'#00050cee');g.fillStyle=fog;g.fillRect(-177,-177,1154,1154);
 if(as>=9){
   let light=['#47126e','#056f87','#a8540a','#ffda79','#ca2507','#a32645'][as-9];
   glow(400,154,575,light,.36);
 }
 if(thunder||astral){
   const n=beat(.152,.744,2.077,2.845);
   g.fillStyle=astral?'#040c38':'#17073c';g.globalAlpha=.58*n;g.fillRect(-177,-177,1154,1154);g.globalAlpha=1;
   if(astral)for(let j=0;j<88*detail;j++){
     let x=rand(j*14)*867-27,y=rand(j+31)*608-21,r=rand(j*18+5);
     let a=.5+.49*sin(t*(2+r*4)+j);
     g.globalAlpha=n*(.188+.642*a);glint(x,y,1.36+r*(1.1+8*a),j%3?'#abd5ff':'#ffc672')
   }
 }
 for(let i=0;i<53*detail;i++){
  let x=rand(i)*789+sin(t+i)*26,y=640-(rand(i+124)*620+t*27)%628;
  g.globalAlpha=.14+.27*abs(sin(t*2+i));comet(x,y,.6+rand(i+14)*1.89,i%3?color:'#ffcf72')
 }
 g.globalAlpha=1;
 function shadow(x,base){circle(x,626,110,'#05070c44',23);circle(x,620,79,'#01060b55',16);if(base)circle(x,620,60,'#04060ba9',11)}
 g.globalAlpha=shade*(v?1-air/260:1);shadow(ax,true);g.globalAlpha=1;
 if(fade>0){g.save();g.globalAlpha=fade*enemy*(v?1-lift/240:1);shadow(dx,true);g.restore()}
 if(!clash&&ramp){
  g.save();g.globalAlpha=ramp*shade;ring(ax,615,125,33,color,2.8);ring(ax,615,109,30,color+'92',1.8);
  for(let i=0;i<36;i++){let a=t*2.6+i*tau/36;glint(ax+118*cos(a),615+32*sin(a),i%3?2:5,color)}g.restore()
 }
 if(fx===4){
   let f=rise(.79,1.45)*(1-rise(2.47,2.9));
   if(f>0){circle(dx,609,143*f,'#0c0414',47*f);for(let i=0;i<7;i++){let r=(.48+.067*i+.094*sin(t*6+i))*f;ring(dx,609,158*r,45*r,i%2?'#a336ff':'#f8b8ff',1.5+i*.32)}glow(dx,606,149,color,.413*f)}
 }
 function piece(player,x,y,f,opacity=1,mirror=1,reflect=false){
   if(opacity<=.005)return;
   let pc=player?ap:dp,set=player?as:ds,kind='pnbrqk'[abs(pc)-1];
   const atlas=set>=6?image((set>=9?'action'+set:['duel','myth','school'][set-6])+kind+(pc>0?1:0)):null;
   const actor=set<6&&typeof arenaActor!=='undefined'?arenaActor(event,player,set,pc,f,quality):null;
   const man=!!atlas||!!actor,src=actor?.canvas||atlas||image('set'+set);
   if(!src)return;
   g.save();g.globalAlpha*=cap(opacity*(player?shade:enemy));
   if(!player&&fx===4){g.beginPath();g.rect(-100,-100,1100,719);g.clip()}
   g.translate(x,y);
   if(reflect){g.translate(0,(620-y)*1.42);g.scale(1,-.41);g.globalAlpha*=.114}
   g.scale(mirror,1);
   if(v&&!man){
     const windup=Math.max(0,1-abs(f-18)/9),hit=Math.max(0,1-abs(f-27)/9);
     const stagger=Math.max(0,1-abs(f-45)/8);
     g.rotate(-.21*windup+.265*hit-.145*stagger)
   }
   if(actor){
     g.drawImage(src,-actor.x,-actor.y,actor.w,actor.h)
   }else if(man&&set>=9){
     // Four intervals per rig beat instead of nine. The camera shifts for the
     // long swords to leave room for an extended blade through the entire stab.
     const long=(set===11||set===14)&&'bnk'.includes(kind);
     const frame=Math.round(cap(f/54)*24);
     let w=646*(long?2.99/2.81:1)*(kind==='p'?1.052:1),hh=w*320/288;
     g.drawImage(src,frame%5*288,floor(frame/5)*320,288,320,-(long?.386:.434)*w,-(long?.789:.807)*hh,w,hh)
   }else if(man){
     f=Math.round(Math.max(0,Math.min(54,f)));
     let w=664*(kind==='p'?.943:kind==='k'?1.03:1),hh=w*1.1;
     g.drawImage(src,f%11*360,floor(f/11)*396,360,396,-.383*w,-.821*hh,w,hh);
   }else{
     let rot=player?(clash?(-.26*flash(.42,.18)+.29*flash(.7,.15)-.11*flash(1.47,.12)-.38*flash(1.957,.151)+.37*flash(2.237,.105)):(-.22*flash(1.352,.375)+.198*flash(h,.227))):clash?.208*flash(1.38,.145)-.26*flash(h+.081,.107):.042*sin(48*t)*pop;
     g.rotate(rot*(v?.22:1));
     let w=437,hh=w*1.24;
     g.drawImage(src,(abs(pc)-1)*300,pc>0?372:0,300,372,-.50*w,-.907*hh,w,hh);
   }
   g.restore()
 }
 if(!v){fa=clash?animate([[0,0],[.465,18],[.694,25],[.821,23],[1.079,10],[1.43,9],[1.54,5],[1.885,18],[2.231,26],[2.405,27],[2.89,35],[3.23,36]]):animate([[0,0],[.956,10],[1.54,18],[1.969,26],[2.2,27],[2.963,36]]);
 fd=clash?animate([[0,0],[.63,9],[.737,11],[1,16],[1.184,18],[1.4,25],[1.57,29],[1.891,36],[2.185,39],[2.337,45],[2.729,54]]):animate([[0,0],[1.419,9],[2.1,41],[2.51,54]]);
 }
 if(quality>=2){piece(true,ax,ay,fa,1,1,true);piece(false,dx,dy,fd,fade,-1,true)}
 if(fx===2&&ramp){
  for(let i=0;i<15;i++){
   let x=dx+cos(i*2.38)*80,f=rise(.817+i*.048,1.41+i*.046)*(1-rise(h+.069,h+.556));
   let tipX=x+(x-dx)*f*.733,tipY=dy-(146+rand(i+88)*235)*f;
   if(f>0){path([[x-30*f,dy],[tipX,tipY],[x+34*f,dy]],'#8deeff',2,'#126d99',true);path([[x-24*f,dy],[tipX,tipY],[x+7*f,dy]],null,1,'#83ddf3',true);comet(tipX,tipY,4*f,'#aaffff')}
  }
 }
 if(ghost){
   g.save();g.globalAlpha=ghost*.51;g.globalCompositeOperation='lighter';
   let shift=rise(h-.26,h),x=dx+164-82*shift;
   glow(x,dy-248,155,'#70ffff',.699);
   piece(true,x,dy-28,18+9*shift,1,-1);g.restore()
 }
 if(clash&&t>1&&t<1.78) {piece(true,ax,ay,fa);piece(false,dx,dy,fd,fade,-1)}
 else{piece(false,dx,dy,fd,fade,-1);piece(true,ax,ay,fa)}
 const tx=dx-6,ty=dy-202;
 function impact(x,y,dt,c,scale,shards){
   if(dt<-.08||dt>1.09)return;
   let u=Math.max(0,dt);glow(x,y,230*scale,c,exp(-dt*dt/.014));glow(x,y,72*scale,'#fff6db',exp(-dt*dt/.0081));
   if(dt<0)return;
   for(let i=0;i<(shards?153:59)*detail;i++){
    let l=.281+.72*rand(i*14+7);if(u>=l)continue;
    let r=rand(i+273),v=(135+362*r)*scale,ang=i*2.4157,
     sx=x+cos(ang)*u*v*.89,sy=y+sin(ang)*v*u+scale*(414*u*u-181*u);
    if(sy>624)sy=624-(sy-624)*.17;
    let w=(1-u/l)*(2+rand(i+18)*8)*scale;
    if(shards&&i%3===0){
      g.save();g.translate(sx,sy);g.rotate(t*5+i);path([[-w,-w],[w*1.681,-w*.762],[w*.386,w*1.72]],c,1.23,i%2?'#102531':c,true);g.restore()
    }else{
      path([[sx,sy],[sx-cos(ang)*w*2.885,sy-sin(ang)*w*2.885]],i%3?'#ffe194':c,Math.max(.44,w*.45));comet(sx,sy,w*.42,c)
    }
   }
 }
 // Luminous traces are sampled in board space. The attack and recoil stay attached
 // to the active pieces, including when roles, colours or the speed control change.
 // The fire tracks the actual jaw opening as the dragon moves through
 // its guard, lunge and recoil. The offsets come from the 3D pose atlas.
 function jaw(frame){
   const points=[[0,151,278],[6,107,267],[9,103,261],[14,121,286],[18,123,311],[22,166,270],
    [26,226,210],[27,222,217],[31,167,266],[36,151,278],[41,124,283],[44,99,286],[48,115,201],[54,132,93]];
   let i=1;while(i<points.length-1&&points[i][0]<frame)i++;
   const a=points[i-1],b=points[i],u=cap((frame-a[0])/(b[0]-a[0]));
   return [mix(a[1],b[1],u),mix(a[2],b[2],u)]
 }
 const [px,py]=dragon?jaw(Math.round(fa)):[human?110:A===2?94:34,human?306:A===1?191:254];
 const handX=ax+px,handY=ay-py;
 
 function trail(fn,t0,t1,w,c,strength,n=22){
  if(t0>=t1||strength<=.001)return;
  let points=[];
  for(let i=0;i<=n;i++)points.push(fn(mix(t0,t1,i/n)));
  beam(points,w,c,strength)
 }
 function thunderbolt(x,y,x2,y2,seed,p,width=4){
  const f=floor(t*15)*271+seed,N=23;
  let seq=[];
  for(let i=0;i<=N;i++){
   let a=i/N,offset=(rand(f+i)*2-1)*25*sin(PI*a);
   let xx=mix(x,x2,a)+offset+sin(a*tau*2)*14,yy=mix(y,y2,a)+6*sin(a*tau*3);
   seq.push([xx,yy]);
   if(i%6===4){
    let j=rand(f+i+127)>.5?1:-1;
    beam([[xx,yy],[xx+j*21,yy+25],[xx+j*18,yy+34],[xx+j*58,yy+61]],1.38,'#9677ff',p*.69)
   }
  }
  beam(seq,width,'#ad71ff',p);
 }
 function seal(x,y,r,angle,ink,c=6){
  g.save();g.translate(x,y);g.rotate(angle);
  ring(0,0,r,r,ink,2.1);ring(0,0,r*.935,r*.935,ink,1.08);
  for(let j=0;j<c;j++){
   const a=tau/c,b=a*.5;
   g.rotate(a);
   path([[r*.96,0],[r*.51*cos(b),-r*.51*sin(b)],[r*.96*cos(2*a),-r*.96*sin(2*a)]],ink,1.4);
   glint(r,0,6.7,ink);circle(r*.747*cos(b),r*.747*sin(b),1.85,ink)
  }
  g.restore()
 }
 function launchComet(curve,p,w,ink){
   if(p<=0||p>=1.225)return;
   g.save();g.globalAlpha*=cap((1.225-p)/.225);
   for(let i=2;i>=0;i--)trail(curve,Math.max(0,p-(i+1)*.145),Math.min(p,1),w*(.65-i*.20),ink,.96-i*.215,14);
   const [x,y]=curve(Math.min(1,p));comet(x,y,w,ink);glint(x,y,w*1.68,'#ffefba');
   g.restore()
 }
 // The new armies share the same time cues, allowing any signature to be
 // paired with any attacker. Draw effects in world coordinates, before the
 // shot's camera transformation and the defender's final disintegration.
 if(fx>=9&&t>.17&&q<.97){
  const strength=beat(.17,.658,h+.074,h+.823),burst=rise(h-.54,h);
  const x0=handX,y0=handY+(A===1?64:0);
  g.save();g.globalAlpha=strength;
  if(fx===9){
    // Soul Harvest. A spectral skull rises from a rotating sigil while
    // twisting threads carry the defender's energy back to the caster.
    const mint='#68ffda',violet='#bb74ff';
    const gate=beat(.417,1.026,h+.11,h+.722);
    const cy=329-184*rise(.384,1.32)+180*rise(1.648,h);
    glow(tx,cy,211,violet,.58*gate);
    if(gate>.001){
      g.save();g.translate(tx,cy);g.scale(gate,gate);
      seal(0,0,109+22*burst,-t*1.324,violet,7);
      const bone='#c8fdec';
      circle(0,-9,56,'#0a3839',51);
      path([[-45,-26],[-29,-50],[0,-59],[29,-50],[45,-26],[49,10],[33,27],[23,29],[19,51],[-19,51],[-23,29],[-33,27],[-49,10]],mint,3,'#aaffdc',true);
      for(let d of [-1,1]){
        path([[d*39,-15],[d*6,-4],[d*12,13],[d*29,11],[d*37,2]],null,0,'#06132a',true);
        comet(d*22,1,4.9,violet);
        path([[d*7,25],[d,16],[0,26]],null,0,'#13283f',true);
      }
      for(let i=-2;i<=2;i++)path([[i*6.2,36],[i*6.2,50]],'#094343',2.7);
      path([[-19,-32],[0,-48],[19,-32]],bone,5);
      g.restore()
    }
    for(let j=0;j<4;j++){
      const curl=(u)=>[mix(tx,x0,u)+57*sin(PI*u)*sin(u*8+j*PI/2+t*6),
       mix(ty,y0,u)-sin(PI*u)*(119+75*cos(u*8+j*PI/2+t*6))];
      let p=rise(.65+j*.14,1.5+j*.14);
      trail(curl,0,p,3.8,j%2?mint:violet,.69*shade);
      launchComet(curl,((t+j*.31)*1.36)%1,7,mint)
    }
    glow(x0,y0,110,mint,.9*burst*shade)
  }else if(fx===10){
    // Tidal Crush. Curling breaker with two layers of foam and spray.
    const blue='#23bff9',foam='#b1fffb',sea='#074fa5';
    const crest=rise(.493,h-.067),waveX=mix(ax-124,tx+25,crest)+180*rise(h,h+.49);
    const tall=beat(.428,1.39,h-.018,h+.519);
    if(tall>0){
      g.save();g.translate(waveX,617);g.scale(1,tall);
      const lip=rise(1.184,h+.123);
      g.beginPath();g.moveTo(-394,0);g.bezierCurveTo(-137,-41,-269,-468,-19,-468);
      g.bezierCurveTo(119,-468,157,-325,68,-258+99*lip);
      g.bezierCurveTo(118,-474,-177,-365,-59,-121);g.quadraticCurveTo(-11,-16,135,0);
      const wave=g.createLinearGradient(0,-468,0,0);
      wave.addColorStop(0,'#c0ffffec');wave.addColorStop(.23,'#0db9dbda');wave.addColorStop(.76,'#006aaace');wave.addColorStop(1,'#003d7c66');
      g.fillStyle=wave;g.fill();
      for(let j=0;j<7;j++){
       const r=94+j*7;
       let whirl=u=>[-20+r*cos(u),-321+r*sin(u)+lip*66*Math.max(0,sin(u))];
       trail(whirl,-3.19,.93,2.8,j%2?blue:foam,.52);
       trail(u=>[-350+39*j+u*(180-31*j)+26*sin(u*4.5+j),-u*(290+j*15)],0,1,3.4,j%2?sea:blue,.48)
      }
      for(let j=0;j<89*detail;j++){
       let a=-3.2+4.29*((rand(j)+t*.61)%1),r=131+40*rand(16+j);
       circle(-20+r*cos(a),-321+r*sin(a)+lip*66*Math.max(0,sin(a)),2+6*rand(j+55),j%3?foam:'#ffffff')
      }
      g.restore()
    }
    for(let i=0;i<42*detail;i++){
      const p=(rand(i)+t*.64)%1,x=tx+143*cos(i*3.1+t),y=613-p*474,r=4+8*rand(i+3);
      ring(x,y,r,r,foam,1.15);circle(x-r*.42,y-r*.42,r*.22,'#fff')
    }
    ring(tx,612,39+246*burst,18+48*burst,foam,4)
  }else if(fx===11){
    // Gearstorm. Counter-rotating teeth and a clock face lock onto the target.
    function cog(x,y,r,angle,teeth,ink,dial=false){
      g.save();g.translate(x,y);g.rotate(angle);
      let profile=[];
      for(let i=0;i<teeth;i++)for(const [p,s] of [[0,.83],[.09,1],[.42,1],[.49,.83]]){
        let a=(i+p)*tau/teeth;profile.push([s*r*cos(a),s*r*sin(a)])
      }
      path(profile,ink,2.7,null,true);
      ring(0,0,r*.74,r*.74,'#df8735',r*.105);
      ring(0,0,r*.685,r*.685,'#fff1b0',1.9);
      for(let i=0;i<12;i++){
        g.rotate(PI/6);
        path([[0,r*.62],[0,r*(dial?.516:i%2?.48:.145)]],ink,i%3?2.2:4.3)
      }
      if(dial){
        path([[-.072*r,.367*r],[0,0],[.49*r,-.25*r]],'#fff6c3',5)
      }
      comet(0,0,r*.087,'#fff4af');g.restore()
    }
    const brass='#ffd98e';
    const radius=rise(.21,.942)*123;
    glow(tx,ty,195,'#ff8d19',.32);
    cog(tx,ty,radius+67*burst,t*.97+burst*5,18,brass,true);
    for(let i=0;i<4;i++){
      const p=cap((t-.29-i*.204)/.817);
      if(p<=0)continue;
      const u=i*PI*.5+t,r=181*(1-burst);
      const x=mix(x0,tx+r*cos(u),p),y=mix(y0,ty+r*sin(u),p)-sin(PI*p)*104;
      cog(x,y,47*p,t*-5.7+i,10,i%2?brass:'#72d9ff')
    }
  }else if(fx===12){
    // Heaven's Light. A crown of sunbeams opens above a descending lance.
    const ivory='#fffde3',gold='#ffcf54';
    const high=142-56*burst,open=rise(.224,.842);
    glow(tx,high,231,gold,.67);
    g.save();g.translate(tx,high);g.scale(1,.38);
    seal(0,0,149*open,t*1.76,gold,12);
    seal(0,0,114*open,-t*1.09,ivory,8);g.restore();
    let length=rise(.716,h),tip=mix(high,606,length);
    for(let j=-4;j<=4;j++){
      const x=tx+j*(32-23*burst),end=tx+j*(68-43*burst);
      path([[x,high],[end-13,tip],[end+13,tip]],null,0,'#ffe57846',true);
      beam([[x,high],[end,tip]],j===0?5+11*burst:1.24,j%2?gold:ivory,j===0?.84:.372)
    }
    glint(tx,tip,63,gold);
    for(let i=0;i<24*detail;i++){
      let p=(.54*t+rand(i+89))%1,angle=sin(8*p+i),x=tx+176*cos(i*2.399)+39*angle,y=high+482*p;
      g.save();g.translate(x,y);g.rotate(angle);g.scale(.64+rand(i)*.53,.64+rand(i)*.53);
      path([[0,-22],[6,-6],[4,3],[0,12],[-4,-2],[-2,-11]],gold,1,ivory,true);
      path([[0,-14],[0,17]],'#e3a83b',1.18);g.restore()
    }
  }else if(fx===13){
    // Hellfire. Fissures spread outwards before jets erupt in a ring.
    const red='#ff3c0c',yellow='#ffd544';
    const lava=rise(.307,1.003);
    circle(tx,616,177*lava,'#49081be5',39*lava);
    for(let j=0;j<12;j++){
      const a=j*tau/12;
      let r=(122+97*rand(j))*lava;
      const point=(u,b)=>[tx+cos(b)*r*u,611+sin(b)*r*u*.31];
      beam([point(0,a),point(.38,a-.14),point(.61,a+.12),point(1,a)],2.93,red,.84)
    }
    for(let j=0;j<13;j++){
      const side=j%2?-1:1,x=tx+(156-j*12)*side;
      let grow=beat(.48+j*.087,.903+j*.079,h+.039+j*.008,h+.47+j*.02);
      let y=611+19*sin(j*2.61),l=(147+burst*276+59*sin(10*t+j))*grow;
      if(l<.1)continue;
      const bend=48*sin(7.3*t+j);
      glow(x,y-.45*l,139,red,.39*grow);
      for(let k=0;k<3;k++){
        const len=l*(1-k*.195),w=(38-k*12)*grow;
        g.beginPath();g.moveTo(x-w,y);
        g.bezierCurveTo(x-74,y-len*.4,x+33,y-len*.72,x+bend,y-len);
        g.bezierCurveTo(x+75,y-len*.44,x+w*1.5,y-len*.26,x+w,y);
        g.fillStyle=['#fc1c0660','#ff861387','#fff058ae'][k];g.fill();
      }
      comet(x+bend,y-l,4,yellow)
    }
    for(let i=0;i<47*detail;i++){
      const u=(rand(i)+t*.917)%1,x=tx+176*sin(i*2.39+u),y=600-472*u;
      path([[x,y],[x+4,y+16]],i%3?yellow:red,1.91)
    }
  }else if(fx===14){
    // Moon Slash. Two intersecting silver crescents and falling petals.
    const rose='#ff7499',silver='#bcdfff';
    let moonX=405,moonY=138;
    glow(moonX,moonY,165,silver,.71);
    g.beginPath();g.arc(moonX,moonY,66,-.56,4.357);
    g.arc(moonX+23,moonY-29,52,3.85,-.112,true);
    g.fillStyle='#ffefdc';g.fill();
    for(let i=0;i<3;i++){
      const end=[.635,1.26,h][i],u=(t-end+.357)/.608;
      if(u<=0||u>=1)continue;
      const x=mix(x0-61,tx+92,u),y=mix(y0,ty,u);
      g.save();g.translate(x,y);g.rotate([.78,-.919,.316][i]);g.globalAlpha*=sin(u*PI);
      const r=i===2?296:192;
      g.beginPath();g.moveTo(-143,-r);g.quadraticCurveTo(171,0,-143,r);
      g.quadraticCurveTo(68,0,-143,-r);g.fillStyle='#ffbcd6bf';g.fill();
      trail(p=>[-143+628*p*(1-p),r*(2*p-1)],0,1,6.8,i===1?silver:rose,.93);
      glint(13,0,43,'#fffcea');g.restore()
    }
    for(let j=0;j<71*detail;j++){
      const p=(rand(j+153)+.378*t)%1;
      let x=777*rand(j*33+3)+52*sin(t*2+j)+74*burst,y=p*733;
      let a=4.1*t+j*9;
      g.beginPath();g.ellipse(x,y,4.3+2.8*sin(a),8.3,a,0,tau);
      g.fillStyle=j%3?'#ff9bbdd1':'#fff6e2d8';g.fill()
    }
  }
  g.restore()
 }
 if(thunder){
  const storm=beat(.32,.92,h+.12,h+.62),sky=beat(.73,1.066,h+.052,h+.236);
  if(storm>.001){
   g.save();g.globalAlpha=storm*shade;
   let cx=dx-47,cy=106;
   glow(cx,cy,216,'#8926ff',.69);
   // Luminous storm eye and cloud bands.
   for(let k=0;k<8;k++){
    let a=k*2.39+t*(k%2?2.8:-3.17);
    trail(u=>[cx+(162-k*9)*cos(u),cy+(38-k*2)*sin(u)-7*k],a,a+2.91,1.91,'#974dff',.73)
   }
   for(let k=0;k<5;k++){
    let phase=1.047+k*.218;
    let x=cx+(k%2===0?-71:59)+15*sin(k*22);
    const p=flash(phase,.063);
    if(p>.048){
     thunderbolt(x,cy-16,dx+46*cos(k*18),dy-181+94*sin(k*57),k*117,p,3.82);
     glow(x,cy,120,'#ab84ff',p*.93)
    }
   }
   if(sky>.004){
    const charge=rise(.73,1.084),final=flash(h,.145);
    thunderbolt(cx,cy,cx+charge*(tx-cx),mix(cy,ty,charge),509,sky*(.49+.33*final),3.27+6.55*final);
    glow(tx,ty,206,'#d29eff',sky*(.25+.35*final));
    for(let j=0;j<19;j++){
     const p=rand(j+53),x=dx+246*(p-.5),y=(1137*rand(j+19)+t*482)%531+47;
     path([[x,y],[x-3.5,y+14+p*21]],'#c4bdff99',1.2)
    }
   }
   const ignition=rise(.44,.87)*(1-rise(1.99,2.23))*shade;
   if(ignition>.01){
    const l=rise(.552,1.148),curl=v===0?0:46*sin(v*2.1);
    for(let j=0;j<5;j++){
     let fn=u=>[mix(handX,tx,u),mix(handY,ty,u)+sin(PI*u)*(curl+10*sin(18*u-t*15+j*.94))+u*27*(j-2)];
     trail(fn,0,l,j===2?6.67:4.3,j===2?'#ffc025':j%2?'#ff7624':'#ec3e13',.83*ignition);
    }
    glow(handX,handY,76,'#ff7e2c',.98*ignition);
    for(let k=0;k<67*detail;k++){
     let u=(rand(k+114)+1.53*t)%1,r=rand(k*7+17);
     let x=mix(handX,tx,u*l),y=mix(handY,ty,u*l)+(r-.5)*u*132+curl*sin(PI*u*l);
     let len=(2+u*10)*sin(u*PI)*ignition;
     path([[x,y],[x-len*1.67,y-len*.53],[x-len*2.23,y+len*.81]],null,0,k%3?'#ffb443e6':'#ff6d0ebd',true)
    }
   }
   g.restore()
  }
 }
 if(astral){
  const stars=beat(.302,.804,h+.105,h+.616),c='#ffd37e',blue='#4e9bff';
  if(stars>.001){
   g.save();g.globalAlpha=stars*shade;
   let cx=435,cy=140;
   glow(cx,cy,263,blue,.53);glow(handX,handY,94,c,.71);
   seal(cx,cy,92*mix(.48,1,rise(.264,.918)),t*1.035,c,8);
   for(let j=0;j<3;j++){
    let angle=t*2.14+j*tau/3;
    let points=u=>[cx+145*cos(u),cy+59*sin(u)+25*cos(u)];
    trail(points,angle-.952,angle,2.44,blue,.82);
    glint(...points(angle),13,c)
   }
   for(let k=0;k<6;k++){
    const n=k/5,p=(t-.55-k*.126)/.768;
    const fn=u=>[mix(handX,tx,u)+sin(PI*u)*122*(n-.5),mix(handY,ty,u)-sin(PI*u)*(220+n*162+22*sin(1.88*v))];
    launchComet(fn,p,6.6,k%2?blue:c)
   }
   const release=rise(1.44,h);
   if(release>0){
    let x=mix(cx,dx,release),y=mix(cy,ty,release);
    let a=release*6.48;
    for(let i=0;i<6;i++){
     const b=a+i*PI/3;
     trail(u=>[mix(cx,dx,u)+32*cos(b+6*u),mix(cy,ty,u)+18*sin(b+u*6)],Math.max(0,release-.654),release,2.26,i%2?blue:c,.73);
    }
    glow(x,y,115,blue,.71);glint(x,y,40,c);glint(x,y,29,'#fffbe3')
   }
   if(q>0){
    g.globalAlpha*=1-rise(h+.031,h+.533);
    for(let i=0;i<20;i++){
     let a=i*2.39+.391,r=sin(Math.min(1,q*1.77)*1.56)*(111+121*rand(i));
     glint(dx+r*cos(a),ty+r*sin(a),6+17*rand(i+64),i%2?blue:c)
    }
   }
   g.restore()
  }
 }
 // The impact cue is fixed while each move follows a different path. The cue
 // derives from the actual attacker's position in either orientation.
 if(v){
  const first=clash?.694:.635,second=clash?1.414:1.26;
  const foe=v===1||v===4||v===6;
  function swipe(a,offense,dir,slope,span,scale=1){
   let u=(t-a+.179)/.32;
   if(u<=0||u>=1)return;
   const c=clash?(offense?'#ffd15c':'#8cdfff'):color;
   const mid=mix(ax,dx,offense?.631:.369),y=mix(ay,dy,.45)-253;
   g.save();g.translate(mid,y);
   g.scale(offense?1:-1,dir);
   g.rotate(slope);g.globalAlpha=sin(u*PI);
   function locus(w){
    let a=w*2.419-1.572;
    return [(cos(a)-.887)*span,(sin(a)+.263)*span*.86]
   }
   trail(locus,Math.max(0,u-.50),u,8.1*scale,c,.48);
   trail(locus,Math.max(0,u-.32),u,3.79*scale,c,.86);
   for(let j=0;j<5;j++){
    let k=u-.063*j;if(k<.001)break;
    let [x,y]=locus(k);glint(x,y,8-j*.81,c)
   }
   g.restore()
  }
  if(clash){
   for(const [at,pos] of [[first,!foe],[second,v===1||v===6||v===8],[h,true]]){
    let hitX=mix(ax,dx,pos?.595:.405),hitY=mix(ay,dy,.45)-(at===h?246:280);
    if(v!==8||at===h)swipe(at,pos,(v===6||v===3&&at===second)?-1:1,(v===3?.7:v===2?-.4:.08),(at===h?202:159),heavy?1.24:1);
    impact(hitX,hitY,t-at,pos?'#ffd381':'#bdf0ff',at===h?.91:.57,false)
   }
  }
  if(v===1){
   const guard=beat(.36,.598,.716,1.006);
   if(guard>0){
    g.save();g.globalAlpha=guard;g.translate(ax+108,ay-236);g.scale(.398,1);seal(0,0,132,t,'#85faff');
    glow(0,0,159,'#39aaff',.81);g.restore()
   }
   const strike=beat(h-.278,h-.052,h+.02,h+.154);
   if(strike){
    g.save();g.globalAlpha=strike;
    for(let i=0;i<13;i++){
     let yy=dy-249+182*(rand(453+i)-.5),length=81+130*rand(383+i);
     path([[ax-52,yy],[ax-52-length,yy]],color+'8a',1.1+3.12*rand(341+i))
    }
    g.restore()
   }
  }else if(v===2){
   const fly=beat(h-.614,h-.349,h-.07,h+.012);
   if(fly){
    g.save();g.globalAlpha=fly;
    for(let i=0;i<14;i++){
     const p=rand(i+37),u=(t*2+rand(i+45))%1;
     let x=ax-103+132*p-72*u,y=ay+u*(618-ay);
     path([[x-9,y+22],[x,y]],i%2?'#ffe39c':'#c3f2ff',2*(1-u)+.51)
    }
    g.restore()
   }
   if(q>=0&&q<.563){
    g.save();g.globalAlpha=1-rise(h+.013,h+.51);
    ring(ax+65,617,302*rise(h,h+.45),47*rise(h,h+.45),color,4.31);g.restore()
   }
  }else if(v===3){
   swipe(.43,true,-1,1.23,153,.76);
   if(clash)impact(mix(ax,dx,.615),dy-207,t-.442,color,.484,false);
   if(t>.576&&t<h+.17){
    for(let j=0;j<3;j++){
     let p=(t-h+.588-j*.147)/.287;
     launchComet(u=>[mix(handX,tx,u),mix(handY,ty+56*(j-1),u)+(j-1)*54*sin(u*PI)],p,5.4,color)
    }
   }
  }else if(v===4){
   const ward=beat(.13,.579,1.41,h);
   if(ward>.001){
    g.save();g.globalAlpha=ward;g.translate(ax+139,ay-236);g.scale(.486,1);
    seal(0,0,169,t*-1.634,'#dcb574',8);seal(0,0,104,t*1.974,'#76eaff');
    glow(0,0,155,'#57bdff',.69);g.restore()
   }
   if(q>-.436&&q<.31){
    let p=rise(h-.436,h+.027);let x=mix(ax+129,dx,p);
    g.save();g.globalAlpha=1-rise(h,h+.31);g.translate(x,dy-257);g.scale(.52,1);
    seal(0,0,131,p*4.2,color);g.restore()
   }
  }else if(v===5){
   const blink=beat(.628,.953,1.036,1.41);
   if(blink>.001){
    g.save();g.globalAlpha=blink;
    for(let x of [189,611]){
     let ink=x===189?'#8d78ff':color;
     ring(x,615,156*blink,35*blink,ink,4);
     for(let i=0;i<14;i++){
      let dx=x+(rand(153+i)-.5)*243,sy=656-((rand(34+i)+1.57*t)%1)*583;
      beam([[dx,sy],[dx,sy-66-126*rand(i+72)]],1.65,ink,.63*blink)
     }
     glow(x,391,232,ink,.896*blink)
    }
    g.restore()
   }
  }else if(v===6){
   const u=cut(h-.383,h+.182);
   if(u>0&&u<1){
    g.save();g.globalAlpha=sin(u*PI);
    for(let j=0;j<3;j++){
     const a=u*4.63-2.2+.19*j;
     trail(k=>[(ax+dx)/2+(240-j*13)*cos(k),574-(j*9)+71*sin(k)-64*u],a-1.71,a,5.88-j*2,color,.91-j*.16)
    }
    g.restore()
   }
  }else if(v===7){
   const k=q>.001?q:t-first;
   if(k>0&&k<.623){
    const center=q>0?dx:(ax+dx)/2;
    g.save();g.globalAlpha=1-cap(k/.623)**2;let u=cap(k/.35);
    for(let i=0;i<11;i++){
     let a=i*2.41,l=(117+133*rand(i+34))*u;
     const x=center+l*cos(a),y=609+.27*l*sin(a);
     path([[center,609],[center+.46*l*cos(a),618+.14*l*sin(a)],[x,y]],color,2.13);
     let height=sin(PI*k/.623)*(rand(i+45)*140+109);
     g.translate(x,y);g.rotate(k*(rand(i+72)-.5));
     path([[-13,-height],[4,-height-28],[17,-height-7],[8,-height+10]],'#9d7854',2,'#372e30',true);
     g.rotate(-k*(rand(i+72)-.5));g.translate(-x,-y)
    }
    ring(center,613,297*u,71*u,color,3.66);g.restore()
   }
  }else if(v===8){
   for(let j=0;j<3;j++){
    let start=[first,second,h][j],u=(t-start+.482)/.482;
    const fn=w=>[mix(handX,tx,w),mix(handY,ty,w)-sin(w*PI)*(111+61*j)];
    launchComet(fn,u,11.9,j===1?'#92daff':color)
   }
  }else if(v===9&&ghost){
   g.save();g.globalAlpha=ghost;
   let delta=rise(h-.246,h);
   const x=dx+139-68*delta,y=dy-262;
   trail(w=>[x+126*cos(w),y+169*sin(w)],1.68+delta*2.4,2.969+delta*2.4,5.5,'#84ccff',.85);
   if(q>-.14)glow(dx+72,ty,87,'#88cfff',.97*flash(h,.09));g.restore()
  }
 }
 if(clash&&!v){
   for(let [a,x,y,d] of [[.694,420,304,1],[1.414,339,319,-1],[2.22,515,372,1]]){
    let u=(t-a+.162)/.276;
    if(u>0&&u<1){
      g.save();g.translate(x-185*d,y+61);g.scale(d,1);g.globalAlpha=sin(u*PI);
      let v=-1.583+u*1.788;
      arc(0,0,218,v-.88,v,16,'#ffc45071');arc(0,0,217,v-1.11,v,5,'#ffd167');arc(0,0,219,v-.62,v,2.3,'#fffcec');g.restore()
    }
    impact(x,y,t-a,'#ffc34b',a===2.22?.89:.69,false)
   }
 }else if(!clash&&ramp>.002&&fx<6){
   let fire=fx===1;
   const originX=handX,originY=handY;
   g.save();g.globalAlpha=ramp*shade;
   if(fx===0||fx===4||fire||fx===2){
    let extent=rise(.86,1.497);
    for(let j=0;j<(fire?10:3)&&extent>.005;j++){
     let line=[];
     for(let k=0;k<=25;k++){
      let u=k/25*extent;let beamY=mix(originY,fx===4?558:ty,u)+(v?[0,40,-112,9,-34,29,54,-70,-158,-51][v]*sin(PI*u):0)+sin(t*9+u*8+j*2)*sin(u*PI)*(fire?24:33)+u*(rand(k+5*j)-.5)*22;
      line.push([mix(originX,tx,u),beamY]);
     }
     beam(line,fire?3+j*.47:2.1,fire?j%2?'#f43f0b':'#ff960f':color,fire?.4:1)
    }
    glow(originX,originY,51,color,ramp);
    for(let j=0;j<88*detail;j++){
      let f=(t*1.56+rand(j))%1,y=ty+111-337*f;
      if(fx===2)glint(dx+153*cos(j*4+t),y,4+6*rand(j),color);
      else if(fire)comet(tx+118*sin(3.2*j+f),dy-22-f*(120+rand(j+9)*218),2.8+5*(1-f),'#ff6f0d');
      else comet((fx===0?ax:tx)+122*cos(4*f+j*.343+t*5.4),y,1.5+2*rand(j*25),color)
    }
   }
   if(fx===3||fx===4||fx===0){
    const vines=fx===3;
    for(let j=0;j<3;j++){
     let from=fx===0?ax:tx, yy=fx===0?ay:607,parts=[];
     for(let k=0;k<95;k++){
      let f=k/94*rise(.68+j*.09,1.768+j*.084),a=f*10+t*(vines?1:6)+j*2.09;
      let x=from+cos(a)*(fx===0?116:vines?87:153-98*f),y=yy-24-f*327+sin(a)*30;
      if(sin(a)<-.11){parts=[];continue}
      if(parts.length){path([parts.at(-1),[x,y]],vines?'#104f29':color+'66',vines?12:6);path([parts.at(-1),[x,y]],vines?'#77dc48':color,vines?5:2)}
      parts.push([x,y]);
      if(vines&&k%7===2){path([[x,y],[x-21,y-7],[x-28,y-33],[x,y-21]],'#cbf687',1.6,'#43902f',true)}
      if(vines&&k%16===0){for(let n=0;n<6;n++)circle(x+cos(n*1.048)*9,y+sin(n*1.048)*10,8,'#fd5f82');circle(x,y,6,'#ffe48d')}
      if(!vines&&k%7===1)comet(x,y,3,color);
     }
    }
   }
   if(fx===5){
    for(let k=-1;k<=1;k++){
     let off=k*57,sy= -147+437*rise(.746+.217*k,1.429+.172*k)+313*rise(1.79,2.041);
     g.save();g.translate(dx+off,sy);g.rotate(.134*k);
     beam([[0,-315],[0,-3]],9,color,.49);
     path([[0,0],[-16,-44],[-12,-168],[12,-168],[16,-44]],'#fff1b7',3,'#fecd48',true);
     path([[0,-15],[0,-230]],'#fff2a3',6);path([[-44,-158],[0,-169],[44,-158]],'#ffe190',10);
     comet(0,-226,12,color);g.restore()
    }
   }
   g.restore()
 }
 if(q>-.11&&fx!==4&&!clash)impact(dx,dy-179,q,color,1.152,true);
 if(fx===4&&q>-.15)impact(dx,fx===4?585:dy-90,q+.03,color,.94,false);
 if(q>-.09&&q<.74){
   // Expanding pressure wave and floor contact, followed by flying sparks.
   const progress=rise(h-.07,h+.54),radius=16+226*progress;
   const cx=fx===4?dx:tx,cy=fx===4?584:ty;
   g.save();g.globalAlpha=beat(h-.09,h+.023,h+.124,h+.62);
   ring(cx,cy,radius,radius*(fx===4?.26:1),color,(1-progress)*4+.91);
   ring(cx,620,radius*1.39,radius*.23,color,3.4);
   glow(cx,619,radius,color,.27);
   for(let i=0;i<18*detail;i++){
     let a=i*2.4,len=radius*(.64+rand(i*23)*.66);
     let x=cx+cos(a)*len,y=cy+sin(a)*len;
     path([[x,y],[x+cos(a)*32,y+sin(a)*32]],i%3?color:'#ffedce',1.73)
   }
   if(!soft&&opp&&q>0){
    // Optional, stylized red droplets on character captures only.
    for(let i=0;i<24*detail;i++){
      let a=rand(i+29)*3.47-2.2,speed=109+248*rand(i+114);
      let x=cx+q*speed*cos(a),y=cy+q*speed*sin(a)+317*q*q;
      let r=(1-progress)*(4.1+rand(i)*7);
      path([[x,y],[x-r*cos(a)*2.4,y-r*sin(a)*2.4]],i%3?'#9d142b':'#df2a43',r+.12)
    }
   }
   g.restore()
 }
 if(step>0&&step<1){g.globalAlpha=1-step;ring(562,619,151*step,26*step,color,3);g.globalAlpha=1}
 g.restore()
}
if(typeof module!=='undefined')module.exports=drawDuel;
