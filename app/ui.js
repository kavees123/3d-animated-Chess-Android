const A=['Classic','Dragonforge','Frostcourt','Thornwood','Nightfall','Sunspire','Crown Guard','Drakebound','Astral Academy','Hollow Court','Tideborn','Clockwork Order','Celestial Legion','Infernal Dominion','Shogun Dynasty'];
const FX=['Arcane Strike','Dragonfire','Ice Prison','Thorn Snare','Void Rift','Solar Blades','Steel Duel','Stormcall','Starfall','Soul Harvest','Tidal Crush','Gearstorm','Heaven’s Light','Hellfire','Moon Slash'];
const accents=['#e8be81','#ff8058','#77d8ff','#88e0a1','#c79aff','#ffcc66','#81d6e4','#90dfbd','#90baff','#af99fe','#69e8da','#df985a','#ffe39c','#ff8056','#ff9ba6'];
const roles=['Pawn','Knight','Bishop','Rook','Queen','King'];
const titles=[roles,['Horned pawn','Dragon','Flame bishop','Keep','Queen','King'],['Frost pawn','Ice stag','Bishop','Tower','Queen','King'],['Rose pawn','Unicorn','Bishop','Briar tower','Queen','King'],['Seer','Wraith','Bishop','Rook','Queen','King'],['Sun pawn','Phoenix','Bishop','Sun tower','Queen','King'],['Spearman','Knight','Bishop','Axeman','Queen','King'],['Apprentice','Sky knight','Wizard','Dragon','Storm mage','Archmage'],['Scribe','Sky racer','Professor','Book warden','Star weaver','Chancellor'],['Bone guard','Grave knight','Soulbinder','Tomb tower','Lich queen','Revenant king'],['Reef crab','Seahorse','Tide priest','Kraken','Siren','Sea king'],['Gearling','Brass knight','Oracle owl','Siege tower','Time weaver','Clock king'],['Dawn guard','Winged lancer','Oracle','Sun bastion','Seraph','Archangel'],['Imp','Hellhound','Flame priest','Fire giant','Ember queen','Infernal king'],['Shinobi','Samurai','Mountain monk','Watch pagoda','Fan empress','Shogun']];
const H=[1,1,1,1,1,1,1,3,2,4,3,2,4,5,1];
const themes=[
 ['Moonstone Hall','#eadabd','#2c465a','#efd09b','marble','Moonlit marble',[.5,.38]],
 ['Elderwood','#e6cb94','#28604c','#bfe473','leaf','Fallen leaves',[.2,.72]],
 ['Frostglass','#dbf4fa','#327399','#9ee9ff','ice','Drifting snow',[.83,.69]],
 ['Dragon Keep','#efc39b','#733238','#ff9965','lava','Glowing embers',[.84,.42]],
 ['Sunken Empire','#cbebe0','#147780','#5beadc','wave','Rising bubbles',[.18,.43]],
 ['Violet Citadel','#e5d7e7','#573c78','#ccaeff','star','Spirit wisps',[.19,.24]],
 ['Brassworks','#edc887','#644635','#efba67','gear','Clockwork gears',[.84,.21]],
 ['Obsidian Rift','#e2a679','#37202c','#ff7244','lava','Lava fissures',[.15,.09]],
 ['Sky Palace','#fff0c4','#5c789b','#ffe6a0','sun','Sun rays',[.62,.085]],
 ['Sakura Garden','#f5dfd6','#83465f','#ffabc5','leaf','Cherry blossoms',[.33,.71]],
 ['Walnut Study','#ebc89e','#835337','#e6bd89','wood','Polished wood',[.52,.28]],
 ['Midnight Ink','#e4e7ed','#242b43','#b5d0e8','flat','High contrast',[.45,.48]]];
const ch=[
 ['Enchanted Forest','Easy',3,1,21,74,'Briar crest'],['Frozen Kingdom','Easy',2,2,81,72,'Glacier frame'],['Dragon Fortress','Medium',7,3,79,44,'Dragon banner'],['Sunken Empire','Hard',10,4,18,43,'Pearl crown'],['Undead Citadel','Hard',9,5,21,25,'Spectral aura'],['Mechanical Kingdom','Expert',11,6,82,24,'Clockwork dial'],['Infernal Realm','Master',13,7,18,11,'Ember trail'],['Celestial Throne','Grandmaster',12,8,66,8,'Halo of victory']];
const labels=['Main menu','Adventure','Armies','Boards','Gameplay','Settings','New match','Army detail','Coach','Match history','Training','Offline play','Profile','Capture','Fight variety','Special moves','Match review','Board detail','Board swatch','Practice room'];
const boardStart=[-4,-2,-3,-5,-6,-3,-2,-4,...Array(8).fill(-1),...Array(32).fill(0),...Array(8).fill(1),4,2,3,5,6,3,2,4];
const speed=['0.5×','1×','1.5×','2×','3×'], levels=['Easy','Medium','Hard','Expert','Master','Grandmaster'];
const namesFX=['Classic','Shield rush','Vault','Flurry','High ward','Blink','Sweep','Quake','Three lances','Phantom double'];
const init=()=>({view:0,boardFights:true,depth:true,tilt:1,flip:false,opening:true,chapter:0,army:[12,13],side:0,b:0,detail:0,role:1,bd:10,letters:true,coords:true,spd:1,tab:0,skip:false,major:false,own:false,vib:true,sound:true,music:true,fx:true,auto:false,hints:true,quality:2,camera:2,clock:4,level:1,limit:10,local:false,save:false,steps:0,turn:0,preview:false,guide:true,ai:'Adaptive',cast:1,target:0,weather:true,coach:true,sidePlay:0,customTime:12,customBonus:5,sideFX:[12,13],match:null,history:[],training:{},wins:[],fightCache:{},fxMode:false,chip:0,stage:0,profile:0,replay:0,practice:0,counts:{},pads:true,soft:true});
const W=420,T=884,sea='#79dfd1',gold='#edc88a',ink='#07121e',bone='#fff1d3',fg='#f3f3f1',grey='#adbdca',faint='#334455',line='#3e4853',brass='#917449';
const paths={
 tilt:'M3 15L9 6H16L21 15H3ZM3 18H21M10 12L12 9L14 12',flip:'M4 11A8 8 0 0 1 18 6L20 9M15 9H20V4M20 13A8 8 0 0 1 6 18L4 15M9 15H4V20',
 left:'M15 5L8 12L15 19',right:'M9 5L16 12L9 19',up:'M5 15L12 8L19 15',down:'M5 9L12 16L19 9',yes:'M4 12L10 18L21 6',cross:'M5 5L19 19M19 5L5 19',
 home:'M2 11L12 3L22 11M5 10V21H19V10M10 21V15H14V21',map:'M2 5L9 2L16 5L22 2V19L16 22L9 19L2 22ZM9 2V19M16 5V22',army:'M2 6L7 11L12 3L17 11L22 6L19 17H5ZM5 21H19',
 board:'M3 3H21V21H3ZM3 9H21M3 15H21M9 3V21M15 3V21M4 4H8V8H4ZM10 10H14V14H10ZM16 16H20V20H16Z',
 menu:'M4 7H20M4 12H20M4 17H20',settings:'M3 6H8M14 6H21M3 12H14M20 12H21M3 18H5M11 18H21M13 6A2.5 2.5 0 1 1 8 6A2.5 2.5 0 1 1 13 6M19 12A2.5 2.5 0 1 1 14 12A2.5 2.5 0 1 1 19 12M10 18A2.5 2.5 0 1 1 5 18A2.5 2.5 0 1 1 10 18',
 sword:'M3 2L8 3L19 15L16 18L4 6ZM14 20L21 13M18 17L22 21M3 21L8 16M3 14L10 21M15 8L20 3L22 2L21 7L17 11',
 clock:'M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12M12 6V12L16 15',undo:'M8 5L2 11L8 17M3 11H14Q21 11 21 19',
 hint:'M9 18H15M10 21H14M9 15C9 12 5.5 12 5.5 8A6.5 6.5 0 1 1 18.5 8C18.5 12 15 12 15 15H9Z',
 book:'M12 6Q8 2 2 4V19Q7 17 12 21Q17 17 22 19V4Q16 2 12 6V21',
 replay:'M3 10A9 9 0 1 1 4 17M3 4V10H9M11 9L16 12L11 15Z',
 play:'M7 4L20 12L7 20Z',pause:'M7 5H10V19H7ZM14 5H17V19H14Z',
 sound:'M2 9H6L12 4V20L6 15H2ZM16 9Q19 12 16 15M19 5Q25 12 19 19',
 mute:'M2 9H6L12 4V20L6 15H2ZM16 9L22 15M22 9L16 15',
 target:'M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12M16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12M12 1V5M12 19V23M1 12H5M19 12H23',
 list:'M4 5H6M9 5H20M4 12H6M9 12H20M4 19H6M9 19H20',
 trophy:'M6 3H18V8Q18 15 12 16Q6 15 6 8ZM6 5H2Q2 12 7 12M18 5H22Q22 12 17 12M12 16V20M7 21H17',
 shield:'M12 2L21 6V12Q20 19 12 22Q4 19 3 12V6ZM8 11L11 14L16 9',
 lock:'M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10M12 15V17',
 person:'M16 7A4 4 0 1 1 8 7A4 4 0 1 1 16 7M4 21Q4 14 12 14Q20 14 20 21Z',
 info:'M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12M12 11V17M12 7V7.5',
 bolt:'M14 2L4 14H11L10 22L20 9H13Z',plus:'M5 12H19M12 5V19',minus:'M5 12H19',
 share:'M12 15V3M7 8L12 3L17 8M4 13V21H20V13',gem:'M2 8L6 3H18L22 8L12 21ZM2 8H22M9 3L7 8L12 21L17 8L15 3'
};
function render(g,img,s,Path,action){
 const hit=(x,y,w,h,label,cb)=>{if(action)action({x,y,w,h,label,cb})};
 const go=(id)=>()=>{navigate(id)},tog=(name)=>()=>{s[name]=!s[name];if(name==='letters')s.letterChoice=true};
 const font=(z,f='sans')=>z+'px '+({serif:'Rune',sans:'Body',bold:'BodyB'}[f]);
 function txt(t,x,y,z=15,c=fg,f='sans',a='left',max=396){
   g.font=font(z,f);g.fillStyle=c;g.textAlign=a;g.textBaseline='middle';g.fillText(String(t),x,y,max)
 }
 function tag(t,x,y,c=gold,a='left',z=10.3){g.save();g.letterSpacing='1.4px';txt(t.toUpperCase(),x,y,z,c,'bold',a);g.restore()}
 function bg(x,y,x2,y2,...cols){let m=g.createLinearGradient(x,y,x2,y2);cols.forEach((c,i)=>m.addColorStop(i/(cols.length-1),c));return m}
 function rect(x,y,w,h,c,edge,r=0,l=1){
  g.beginPath();if(r)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);if(c){g.fillStyle=c;g.fill()}if(edge){g.lineWidth=l;g.strokeStyle=edge;g.stroke()}
 }
 function line(x,y,x2,y2,c=lineColor,width=1){g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.strokeStyle=c;g.lineWidth=width;g.stroke()}
 function dot(x,y,r,c,b,l=1){g.beginPath();g.arc(x,y,r,0,Math.PI*2);if(c){g.fillStyle=c;g.fill()}if(b){g.strokeStyle=b;g.lineWidth=l;g.stroke()}}
 function glow(x,y,r,c){let p=g.createRadialGradient(x,y,0,x,y,r);p.addColorStop(0,c);p.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,p)}
 function star(x,y,r,c=gold){g.beginPath();for(let i=0;i<8;i++){let a=i*Math.PI/4,w=r*(i%2?.29:1);g.lineTo(x+.8*w*Math.cos(a),y+w*Math.sin(a))}g.closePath();g.fillStyle=c;g.fill()}
 function icon(k,x,y,r=22,c=gold,w=1.65){
  g.save();g.translate(x-r/2,y-r/2);g.scale(r/24,r/24);g.lineCap='round';g.lineJoin='round';g.strokeStyle=c;g.lineWidth=w;g.stroke(new Path(paths[k]||paths.gem));g.restore()
 }
 function shape(x,y,w,h,cut,fill,edge,weight=1){
  g.beginPath();g.moveTo(x+cut,y);g.lineTo(x+w-cut,y);g.lineTo(x+w,y+cut);g.lineTo(x+w,y+h-cut);g.lineTo(x+w-cut,y+h);g.lineTo(x+cut,y+h);g.lineTo(x,y+h-cut);g.lineTo(x,y+cut);g.closePath();
  if(fill){g.fillStyle=fill;g.fill()}if(edge){g.lineWidth=weight;g.strokeStyle=edge;g.stroke()}
 }
 function piece(set,id,white,x,y,w,h,shadow=true){
  const atlas=img['set'+set];if(!atlas)return;
  g.save();if(shadow){g.shadowColor='#000b';g.shadowBlur=3;g.shadowOffsetY=2}
  g.drawImage(atlas,id*300,white?372:0,300,372,x-w/2,y-h/2,w,h);g.restore()
 }
 function region(idx,x,y,w,h,opacity=1){
  let [u,v]=themes[idx][6],i=img.map;g.save();g.globalAlpha=opacity;
  let ww=idx===0||idx===11?830:480,hh=Math.min(1672,ww*h/w);ww=Math.min(ww,hh*w/h);
  g.drawImage(i,Math.max(0,Math.min(941-ww,941*u-ww/2)),Math.max(0,Math.min(1672-hh,1672*v-hh/2)),ww,hh,x,y,w,h);g.restore()
 }
 function bar(x,y,w,labels,pick,cb,h=38){
  rect(x,y,w,h,'#09121e','#344354',7);let width=w/labels.length;
  labels.forEach((v,i)=>{if(i===pick)rect(x+i*width+1.5,y+1.5,width-3,h-3,'#173c43','#49827e',6);
   txt(v,x+(i+.5)*width,y+h/2+.5,13,i===pick?'#a2f4df':grey,i===pick?'bold':'sans','center',width-7);hit(x+i*width,y,width,h,v,()=>cb(i))})
 }
 function btn(x,y,w,h,t,cb,k='',alt=false){
  let m=bg(x,y,x+w,y+h,'#be8d4a','#ffebbc','#e9ba75');
  shape(x,y,w,h,9,alt?'#112432':m,alt?'#796648':'#ffe5b0');
  if(!alt)shape(x+3,y+3,w-6,h-6,7,null,'#6f47178c',.9);
  const a=alt?gold:'#271a12';if(k)icon(k,x+25,y+h/2,21,a);
  txt(t,x+w/2+(k&&w<235?10:0),y+h/2+1,w>=240?22:18,a,'serif','center',w-(k?52:24));hit(x,y,w,h,t,cb)
 }
 function header(title,back=0,more='info',to=11){
  rect(0,0,420,68,'#091421d9');icon('left',28,35,23,bone);hit(4,7,49,55,'Back',go(back));
  txt(title,210,36,29,bone,'serif','center',292);
  if(more){icon(more,392,35,21,gold);hit(368,8,48,52,labels[to],go(to))}
  line(18,67,402,67,bg(18,0,402,0,'#a48b5400','#ab8958','#a48b5400'));star(210,67,4)
 }
 function nav(act){
  rect(0,807,420,77,'#07121e');line(0,807,420,807,'#364452');
  ['Home','Adventure','Armies','Boards','Settings'].forEach((n,i)=>{
   let x=42+84*i,on=i===act;let c=on?gold:grey;
   if(on){rect(x-40,807,80,64,bg(x,807,x,866,'#c8943d21','#1a213000'));line(x-24,807,x+24,807,gold,2)}
   icon(['home','map','army','board','settings'][i],x,831,22,c);
   txt(n,x,857,11.2,c,on?'bold':'sans','center');
   hit(x-42,807,84,77,n,()=>{if(i===4)s.settingsFrom=0;if(i===0)s.styleFrom=0;navigate([0,1,2,3,5][i])})
  })
 }
 function toggle(x,y,on,cb,label){
  rect(x,y-12,44,24,on?'#225956':'#202f40',on?'#5cbaab':'#475569',13);
  dot(x+(on?31.5:12.5),y,8,on?'#a2f7df':'#9dafbf');
  hit(x-8,y-20,60,40,label,cb)
 }
 function row(y,k,title,descr,cb,extra='',x=20,w=380,h=62){
  if(k)icon(k,x+18,y+h/2,21,gold);
  let l=x+(k?42:3);
  txt(title,l,y+h/2-(descr?9:0),15,fg,'bold','left',w-66-(extra?110:0));
  if(descr)txt(descr,l,y+h/2+12,12.5,grey,'sans','left',w-55);
  if(extra)txt(extra,x+w-27,y+h/2,13,sea,'bold','right',105);
  if(cb){icon('right',x+w-9,y+h/2,18,grey);hit(x,y,w,h,title,cb)}
  line(x+3,y+h,x+w-3,y+h,'#2f4050')
 }
 function setting(y,t,p,detail=''){
  txt(t,23,y-(detail?9:0),15,fg,'sans','left',306);
  if(detail)txt(detail,23,y+13,12,grey,'sans','left',315);
  toggle(352,y,s[p],tog(p),t);line(23,y+(detail?32:25),397,y+(detail?32:25),'#2d3b4c')
 }
 function plate(x,y,w,h,color,lit=false){
  rect(x,y,w,h,bg(x,y,x+w,y+h,color+'36','#0a1522'),lit?gold:'#394855',8,lit?1.6:1)
 }
 const lineColor='#394655';
 g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 rect(0,0,W,T,bg(0,0,0,T,'#0c1d2e','#0a1826','#050e1b'));glow(320,142,350,'#33627822');
  function markSquares(at,point,arr,opts,mini){
  if(mini||!arr)return at;
  let {last=[],targets=[],selected,onSquare,hint=[],danger}=opts;
  for(let i=0;i<64;i++){
    let x=i%8,y=i>>3,ps=[point(x,y),point(x+1,y),point(x+1,y+1),point(x,y+1)],pc=arr[i];
    let [cx,cy,sq]=at(i),target=targets.includes(i),active=selected===i;
    let hue=i===danger?'#ff5550':active?'#fff375':target&&pc?'#ff9355':hint.includes(i)?'#ffce56':last.includes(i)?'#26e0c9':null;
    if(hue){
     g.save();g.beginPath();for(const [u,v] of ps)g.lineTo(u*.94+cx*.06,v*.94+cy*.06);g.closePath();
     g.fillStyle=hue+(pc?'17':'55');g.fill();g.strokeStyle='#0d1c2c99';g.lineWidth=3.7;g.stroke();g.strokeStyle=hue;g.lineWidth=active?2.8:2;g.stroke();g.restore()
    }
    if(target&&!pc)dot(cx,cy,Math.max(4,sq*.12),'#135451','#b6ffe9',1.25)
    if(onSquare&&action){
     let xs=ps.map(p=>p[0]),ys=ps.map(p=>p[1]),a=Math.min(...xs),b=Math.min(...ys),w=Math.max(...xs)-a,h=Math.max(...ys)-b;
     let clip='polygon('+ps.map(([xx,yy])=>100*(xx-a)/w+'% '+100*(yy-b)/h+'%').join(',')+')';
     let label=game.name(i)+(pc?(pc>0?' White ':' Black ')+roles[Math.abs(pc)-1].toLowerCase():'')+(target?' legal move':'');
     action({x:a,y:b,w,h,label,clip,i,cb:()=>onSquare(i)})
    }
  }
  if(hint.length===2){
   let [ax,ay]=at(hint[0]),[bx,by]=at(hint[1]);
   g.save();g.translate(bx,by);g.rotate(Math.atan2(by-ay,bx-ax));line(-Math.hypot(bx-ax,by-ay),0,-9,0,'#12243c',6);line(-Math.hypot(bx-ax,by-ay),0,-9,0,'#ffd374',3.6);
   g.beginPath();g.moveTo(0,0);g.lineTo(-14,-8);g.lineTo(-14,8);g.closePath();g.fillStyle='#ffd374';g.fill();g.restore()
  }
  return at
 }
 function board(x,y,w,theme,arr,mode='play',opts={},surface=false){
   const display=s.depth&&mode!=='mini'&&!surface;
   const reverse=s.flip&&mode!=='mini'&&!surface;
   const armies=opts.army||s.army;let [n,light,dark,trim,pattern]=themes[theme],u=w/8,mini=mode==='mini';
   if(display){
     const pic=tableView({armies,angle:s.tilt,flip:s.flip,position:arr,theme,stage:opts.stage,quality:s.save?0:s.quality,letters:opts.stage?false:s.letters,coords:s.coords,hints:s.hints,makeCanvas:img.canvas},inkCtx=>{
       const temp=g;g=inkCtx;
       try{g.scale(3.2,3.2);board(2.5,2.5,320,theme,arr,mode,opts,true)}finally{g=temp}
     });
     const k=w*1.064/pic.cam.w,left=x+w/2-pic.cam.w*k/2,top=y+(w-pic.cam.h*k)*.5;
     region(theme,0,y-4,420,w+8,theme===10?.13:.31);
     rect(0,y-5,420,w+10,bg(x,y,x,y+w,'#0a1928f9','#08152255','#071420ab','#071421f9'));
     glow(x+w*.5,y+w*.35,w*.6,trim+'19');
     if(opts.stage){
      opts.stage.pic=pic;
      return i=>{const [xx,yy,p]=pic.cam.square(i);return [left+xx*k,top+yy*k,p*k]}
     }
     g.drawImage(pic.canvas,left,top,pic.cam.w*k,pic.cam.h*k);
     return markSquares(i=>{const [xx,yy,p]=pic.cam.square(i);return [left+xx*k,top+yy*k,p*k]},(c,r)=>{const [xx,yy]=pic.cam.pt(c-4,4-r);return [left+xx*k,top+yy*k]},arr,opts,mini)
   }
   rect(x-5,y-5,w+10,w+10,'#0e1824',trim,2,1);rect(x-2.5,y-2.5,w+5,w+5,'#121719',trim,.5,.85);
   for(let i=0;i<64;i++){
    let cell=reverse?63-i:i,col=cell%8,r=cell>>3,a=x+col*u,b=y+r*u,dim=(col+r)%2;
    g.save();g.translate(a,b);g.scale(u,u);
    let base=dim?dark:light;
    rect(0,0,1.001,1.001,base);
    if(pattern!=='flat')rect(0,0,1,1,bg(0,0,1,1,'#ffffff14','#ffffff00','#00000021'));
    g.save();g.beginPath();g.rect(0,0,1,1);g.clip();
    const tint=dim?trim+'35':'#45281f17';let z=0.17*(i%5);
    if(pattern==='wood'||pattern==='wave'){
     for(let j=1;j<=5;j++){g.beginPath();g.moveTo(-.1,j*.2-.1);g.bezierCurveTo(.25,j*.2+z*.17,.42,j*.2-.07-z*.2,1.1,j*.2-.073);g.strokeStyle=tint;g.lineWidth=.018;g.stroke()}
    }else if(pattern==='gear'||pattern==='sun'||pattern==='star'||pattern==='leaf'){
     g.save();g.translate(.5,.5);g.rotate((i%2)*.36);for(let k=0;k<(pattern==='gear'?12:pattern==='star'?4:8);k++){
       if(pattern==='leaf') {g.beginPath();g.moveTo(.065,0);g.quadraticCurveTo(.15,-.13,.364,0);g.quadraticCurveTo(.15,.13,.065,0);g.strokeStyle=tint;g.lineWidth=.014;g.stroke()}
       else if(pattern==='gear')rect(.234,-.035,.077,.07,tint);
       else line(.092,0,.326,0,tint,.02);
       g.rotate(Math.PI*2/(pattern==='gear'?12:pattern==='star'?4:8))
     }dot(0,0,pattern==='gear'?.224:.083,null,tint,.02);if(pattern==='star')star(0,0,.21,tint);g.restore()
    }else if(pattern!=='flat'){
     g.strokeStyle=pattern==='lava'&&dim?trim+'65':tint;
     for(let k=0;k<2;k++){
       let pos=.11+k*.53+z*.42;
       g.beginPath();g.moveTo(-.04,pos);
       for(let j=1;j<7;j++)g.lineTo(j*.18,pos-j*.071+Math.sin(i*17+j*13.4+k)*(.06+(pattern==='ice'?.11:0)));
       g.lineWidth=pattern==='lava'?.018:.012;g.stroke()
     }
    }
    g.restore();rect(.01,.01,.98,.98,null,'#00000031',0,.018);
    g.restore();
    if(!surface&&arr&&arr[i]){
     let pc=arr[i],kind=Math.abs(pc)-1,sz=u*(kind===0?.90:1.01);
     piece(armies[pc>0?0:1],kind,pc>0,a+u*.5,b+u*.52,sz,sz*1.03);
     if(s.letters&&kind>0&&!mini){
      dot(a+u*.175,b+u*.81,u*.139,pc>0?'#fff6db':'#162033',pc>0?'#7d6631':'#ffeead',.7);
      txt('PNBRQK'[kind],a+u*.175,b+u*.817,u*.186,pc>0?ink:bone,'bold','center')
     }
    }
    if(!mini&&!surface&&s.coords){if(!col)txt(reverse?r+1:8-r,a+2,b+6,8.4,dim?bone:ink,'bold');if(r===7)txt('abcdefgh'[reverse?7-col:col],a+u-2,b+u-5,8.4,dim?bone:ink,'bold','right')}
   }
   for(let z of [x-4,x+w+4])for(let q of [y-4,y+w+4])star(z,q,mini?2:4.7,trim);
   return markSquares(i=>{let j=reverse?63-i:i;return [x+(j%8+.5)*u,y+((j>>3)+.5)*u,u]},(c,r)=>[x+(reverse?8-c:c)*u,y+(reverse?8-r:r)*u],arr,opts,mini||surface)
 }
 function viewBar(y,full=true){
   if(!full){tag('Board view',23,y+20);bar(176,y,221,['2D','3D'],+s.depth,i=>s.depth=!!i,40);return}
   bar(21,y,145,['2D','3D'],+s.depth,i=>s.depth=!!i,42);
   if(s.depth){
     let label=['Low','Table','High'][s.tilt];
     rect(175,y,128,42,'#132433','#465865',7);icon('tilt',197,y+21,21,gold);txt(label,236,y+21,13.5,bone,'bold','center');icon('down',283,y+21,17,grey);
     hit(175,y,128,42,'Camera angle · '+label,()=>s.chooseAngle=true)
   }else{
     rect(175,y,128,42,'#10202f','#344354',7);icon('board',198,y+21,18,grey);txt('Overhead',249,y+21,12.4,grey,'sans','center')
   }
   rect(312,y,87,42,s.flip?'#173c43':'#132433',s.flip?'#49827e':'#465865',7);icon('flip',333,y+21,19,s.flip?sea:gold);txt('Flip',368,y+21,13.3,s.flip?sea:bone,'bold','center');hit(312,y,87,42,'Flip board',tog('flip'))
 }
 function angleMenu(){
  rect(0,0,420,884,'#030a14aa');hit(0,0,420,884,'Dismiss angles',()=>s.chooseAngle=false);
  rect(20,333,380,218,'#0d1d2d','#a48b62',14);txt('Camera angle',44,369,27,bone,'serif');icon('cross',366,369,20);hit(344,347,44,44,'Close',()=>s.chooseAngle=false);
  txt('Choose how high you sit above the board.',44,408,13.1,grey);
  ['Low','Table','High'].forEach((title,i)=>{
   let x=43+115*i,active=i===s.tilt;
   plate(x,435,104,91,active?'#4db9a4':'#4d617a',active);
   let h=[18,24,31][i],span=[18,21,24][i];g.beginPath();g.moveTo(x+24,473);g.lineTo(x+52-span,473-h);g.lineTo(x+52+span,473-h);g.lineTo(x+80,473);g.closePath();g.fillStyle=active?'#26564f':'#223954';g.fill();g.lineWidth=1.4;g.strokeStyle=active?sea:grey;g.stroke();
   line(x+52,473-h,x+52,473,active?sea:grey);line(x+40-span*.55,473-h*.53,x+64+span*.55,473-h*.53,active?sea:grey);
   txt(title,x+52,503,14.3,active?gold:fg,'bold','center');
   hit(x,435,104,91,title,()=>{s.tilt=i;s.chooseAngle=false})
  })
 }
 function heroBand(){
  g.drawImage(img.title,0,0,420,420);
  rect(0,326,420,99,bg(0,326,0,424,'#07142100','#081523ce','#091623'));
 }
 function menu(){
  heroBand();
  if(s.match&&!s.match.result){btn(25,384,185,56,'Resume',showMatch,'play');btn(220,384,175,56,'New game',go(6),'sword',true)}
  else btn(25,384,370,56,'Play chess',go(6),'sword');
  for(const [k,id,t,b] of [[1,1,'Adventure','Ch. '+(s.chapter+1)+'  ·  '+ch[s.chapter][0]],[8,10,'Training','Daily puzzle & lessons']]){
    let x=id===1?25:216;
    g.save();shape(x,454,179,105,8,'#061424');g.clip();region(id===1?ch[s.chapter][3]:8,x,454,179,105,.83);
    rect(x,454,179,105,bg(x,454,x,559,'#03121e11','#06142194','#040b16fa'));g.restore();shape(x,454,179,105,8,null,'#927850');
    txt(t,x+13,516,23,bone,'serif');txt(b,x+13,541,11.5,fg,"sans","left",150);icon('right',x+159,517,16,bone);hit(x,454,179,105,t,go(id));
  }
  tag('Current matchup',25,587);line(170,586,394,586,lineColor);
  for(let i=0;i<2;i++){
   let set=s.army[i],x=25+i*190;
   plate(x,605,180,80,accents[set]);glow(x+30,644,42,accents[set]+'32');piece(set,H[set],!i,x+31,644,58,73);
   tag(i?'Black':'White',x+65,629,i?'#ffb391':'#abe6df','left',9.4);txt(A[set],x+65,654,16.2,bone,'serif','left',110);
   hit(x,605,180,80,'Choose '+(i?'black':'white')+' army',()=>{s.side=i;s.view=2});
  }
  row(693,'replay','Match history','Replays and coach reviews',go(9),'',22,374,56);
  icon('person',35,778,17,grey);txt('Player '+(s.profile?'two':'one'),53,778,12.8,grey);hit(20,755,150,44,'Local profile',go(12));
  icon('shield',264,778,16,sea);txt('Offline play',282,778,12.7,sea);icon('right',388,778,15,sea);hit(225,755,174,44,'Offline play',go(11));
  nav(0)
 }
 function world(){
  let sy=65,hh=600;
  g.drawImage(img.map,0,sy,420,hh);rect(0,sy,420,hh,bg(0,sy,0,sy+hh,'#000f1a18','#02081314','#060d1690'));
  const pt=r=>[r[4]*4.2,sy+r[5]*hh/100];
  for(let q=0;q<7;q++){
   let [x,y]=pt(ch[q]),[u,v]=pt(ch[q+1]);
   let y1=q===5?y-64:y+17,y2=q===5?v+51:v+30;
   g.save();g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x*.55+u*.45,y1,x*.51+u*.49,y2,u,v);g.strokeStyle='#081423ab';g.lineWidth=5;g.stroke();g.setLineDash([2.5,7]);g.lineCap='round';g.strokeStyle=s.wins.includes(q)?'#ffda75':'#f3e7c7df';g.lineWidth=2.3;g.stroke();g.restore()
  }
  ch.forEach((t,i)=>{
   let [x,y]=pt(t),act=i===s.chapter;
   let w=[83,78,80,76,79,87,78,79][i],z=x>210?x-w-23:x+23;
   if(i===6)z=x-20;
   let yy=i===6?y+23:i===7?y+24:y-12;
   if(i===7)z=x-51;
   shape(z,yy,w,24,4,act?'#ffe2a3':'#061322e8',act?'#fff4ce':'#cfab6f');
   txt(['Forest','Frost','Dragon','Tides','Citadel','Clockwork','Inferno','Throne'][i],z+w/2,yy+12,12.4,act?ink:bone,'bold','center',w-6);
   if(act){glow(x,y,42,'#ffbd47e3');dot(x,y,23,null,'#ffeaba',1.6)}
   dot(x,y,18,act?'#efbd69':s.wins.includes(i)?'#105658':'#061322',act?'#fff3bf':'#dfc58c',1.7);
   if(s.wins.includes(i))icon('yes',x,y,21,act?ink:'#cef8e0',2.1);else if(i&&!s.wins.includes(i-1))icon('lock',x,y,16,act?ink:bone);else txt(i+1,x,y+1,18,act?ink:bone,'bold','center');
   hit(x-22,y-22,44,44,t[0],()=>s.chapter=i);
   hit(z,yy,w,24,t[0]+' label',()=>s.chapter=i)
  });
  rect(0,599,420,66,bg(0,599,0,665,'#06131f00','#071520'));rect(0,665,420,141,ink);
  const q=ch[s.chapter];
  tag('Chapter '+(s.chapter+1)+' of 8',23,637,sea);txt(q[1],395,637,13,gold,'bold','right');
  txt(q[0],22,673,30,bone,'serif','left',335);
  txt(A[q[2]]+(s.wins.includes(s.chapter)?'   /   Earned · ':'   /   Reward · ')+q[6],23,706,13.1,grey,'sans','left',370);
  const locked=s.chapter&&!s.wins.includes(s.chapter-1);
  btn(23,733,374,53,locked?'Complete chapter '+s.chapter+' first':s.wins.includes(s.chapter)?'Replay chapter':'Play chapter',()=>{if(locked){s.chapter=Math.min(7,s.wins.length);return}startMatch(s.chapter)},'sword',!!locked);
  header('Adventure',0,'trophy',12);nav(1)
 }
 function armies(){
  header('Choose an army',s.styleFrom||0);bar(20,83,380,['White army','Black army'],s.side,i=>s.side=i,39);
  tag('15 sets',21,146);txt('Tap a set to inspect all six pieces',400,146,12.1,grey,'sans','right');
  const order=[12,13,14,9,10,11,6,7,8,1,2,3,4,5,0];
  order.forEach((a,j)=>{
    const i=j%3,r=Math.floor(j/3),x=19+130*i,y=167+127*r,c=accents[a],on=s.army[s.side]===a;
    plate(x,y,122,117,c,on);glow(x+61,y+55,57,c+'3d');
    line(x+15,y+86,x+107,y+86,bg(x+15,0,x+107,0,c+'00',c+'b8',c+'00'));
    piece(a,H[a],s.side===0,x+61,y+45,79,87);
    if(on){dot(x+108,y+14,9,gold);icon('yes',x+108,y+14,12,ink,2.7)}
    txt(A[a],x+61,y+101,15.4,on?gold:bone,'serif','center',114);
    hit(x,y,122,117,A[a],()=>{s.detail=a;s.role=H[a];s.view=7})
  });nav(2)
 }
 function detail(){
  let a=s.detail,c=accents[a],r=s.role,white=!s.side;
  header(A[a],2,'board',3);
  region([0,3,2,1,5,8,0,3,5,5,4,6,8,7,9][a],0,68,420,342,.36);
  rect(0,68,420,346,bg(0,68,0,414,'#07121e2a','#0914205a','#091623'));glow(210,235,187,c+'54');
  piece(a,r,white,210,223,235,286);tag((white?'White':'Black')+'  /  '+roles[r],210,382,c,'center');txt(titles[a][r],210,415,30,bone,'serif','center');
  for(let i of [-1,1]){let x=210+i*171;dot(x,235,20,'#091521df','#917755');icon(i<0?'left':'right',x,235,19,bone);hit(x-23,211,46,48,i<0?'Previous army':'Next army',()=>{s.detail=(a+i+15)%15;s.role=H[s.detail]})}
  bar(21,451,378,['White army','Black army'],s.side,i=>s.side=i);
  for(let i=0;i<6;i++){let x=18+i*64.6;
   plate(x,507,60,92,c,r===i);piece(a,i,white,x+30,542,55,66);txt(roles[i],x+30,583,11.8,r===i?gold:fg,'sans','center');hit(x,507,60,92,roles[i],()=>s.role=i)
  }
  tag('Capture effect',22,636);txt(FX[s.override?.[s.side+'-'+a]??a],397,637,18.5,c,'serif','right');
  row(654,'sword','Fight variety','Up to 10 sequences per matchup',()=>{s.varBack=7;s.cast=s.role;s.effect=s.override?.[s.side+'-'+s.detail]??s.detail;s.view=14},'',20,380,62);
  btn(21,736,378,52,'Use for '+(white?'White':'Black'),()=>{s.army[s.side]=a;if(a>5&&!s.letterChoice)s.letters=true;s.sideFX[s.side]=s.override?.[s.side+'-'+a]??a;equip('army');s.view=s.styleFrom||2},'yes');nav(2)
 }
 function boards(){
  header('Board gallery',s.styleFrom||0);tag('12 designs',21,96);txt('Tap to preview with your armies',400,96,12,grey,'sans','right');
  themes.forEach((t,i)=>{
    let x=18+131*(i%3),y=120+171*Math.floor(i/3),on=i===s.b;
    plate(x,y,122,161,t[3],on);
    board(x+13,y+13,96,i,null,'mini');
    if(on){dot(x+105,y+14,10,gold);icon('yes',x+105,y+14,13,ink,2.6)}
    txt(t[0],x+61,y+130,15.1,bone,'serif','center',111);txt(t[5],x+61,y+146,10.5,t[3],'sans','center',108);
    hit(x,y,122,161,t[0],()=>{s.bd=i;s.view=17})
  });nav(3)
 }
 function boardDetail(){
   const k=s.bd;header(themes[k][0],3,'army',2);
   region(k,0,68,420,112,.78);rect(0,68,420,112,bg(0,68,0,179,'#08121e22','#07121ef5'));
   viewBar(88);txt(themes[k][5],210,156,18,bone,'serif','center');
   board(22,185,376,k,s.preview?null:boardStart,'detail');
   bar(22,586,376,['With pieces','Empty board'],+s.preview,i=>s.preview=!!i);
   for(let i of [-1,1]){let x=209+i*160;icon(i<0?'left':'right',x,666,22);hit(x-23,643,46,46,i<0?'Previous board':'Next board',()=>s.bd=(k+i+12)%12)}
   txt(k+1+'  /  12',210,666,15,grey,'bold','center');
   txt(A[s.army[0]]+'  vs  '+A[s.army[1]],210,705,14,fg,'sans','center');
   btn(22,735,376,53,'Use this board',()=>{s.b=s.bd;equip('board');s.view=s.styleFrom||3},'board');nav(3)
 }
 function match(){
   const duel=motion?.onBoard?motion:null,ctx=duel?.context;
   const r=ctx?.record||s.match,terrain=r.b,mission=r.mission!=null,side=duel?sideIndex(duel.event.ap):pos.side>0?0:1;
   region(terrain,0,0,420,185,.57);rect(0,0,420,185,bg(0,0,0,185,'#0614215c','#0b1c2c','#0b1b2b'));
   icon('left',28,34,23,bone);hit(4,8,48,47,duel?'End capture':'Return to menu',duel?finishScene:go(0));
   txt(mission?ch[r.mission][0]:themes[terrain][0],210,29,23,bone,'serif','center',300);
   txt((mission?'Ch. '+(r.mission+1)+'  ·  ':'')+(r.local?'Two players':(r.adaptive?'Adaptive · ':'')+levels[r.level])+'  ·  Offline',210,53,12.3,fg,'sans','center');
   icon(s.sound?'sound':'mute',389,34,22);hit(366,9,48,48,'Toggle sound',tog('sound'));
   function player(y,color){
    let a=r.army[color],turn=side===color&&(duel||!r.result);
    dot(43,y,23,'#0a1624',turn?sea:gold);piece(a,H[a],color===0,43,y,37,45);
    txt(A[a],78,y-9,20.5,bone,'serif','left',210);
    txt((r.local?'':(color===(r.human<0?1:0)?'You':'Computer')+'  ·  ')+(color?'Black':'White')+(duel?(turn?'  •  Attacking':'  •  Defending'):turn?'  •  To move':''),78,y+14,12.6,turn?sea:grey);
    rect(303,y-20,94,40,turn?'#153c40':'#111f2b',turn?'#5ba698':'#53606d',5);
    txt(!duel||duel.live?timeString(r.times[color]):'Replay',350,y+1,22,turn?'#a3f5dc':fg,'bold','center',88)
   }
   player(98,s.flip?0:1);player(552,s.flip?1:0);
   if(duel){
    board(18,132,384,terrain,ctx.board,'play',{army:r.army,stage:duel});
    const e=duel.event;
    battleSwitch(593,true);
    plate(21,647,378,43,'#2d807f');
    icon('sword',43,668,19,sea);
    txt(ctx.label,62,669,14.5,bone,'bold','left',153);
    txt(roles[Math.abs(e.ap)-1]+' takes '+roles[Math.abs(e.dp)-1].toLowerCase(),385,669,13.7,sea,'bold','right',180);
    tag('Speed',21,723,bone);bar(73,704,227,speed,s.spd,i=>s.spd=i,40);
    toggle(354,724,s.skip,tog('skip'),'Skip animations');txt('Skip',344,724,13,grey,'sans','right');
    tag(namesFX[e.variant],22,777,gold);txt(FX[e.fx],398,777,20,bone,'serif','right',216);
    btn(22,813,376,54,duel.live?'Skip this fight':'Close replay',finishScene,'right',true);
    return
   }
   const last=r.plies.at(-1),prev=last?[game.at(last.slice(0,2)),game.at(last.slice(2,4))]:[];
   let check=game.check(pos),travel=motion?.type==='step';
   livePoint=board(18,132,384,terrain,travel?motion.board:pos.b,'play',{
    army:r.army,last:travel?[]:prev,selected:sel,hint:suggested,targets:s.hints?legal.filter(m=>m.f===sel).map(m=>m.t):[],
    onSquare:r.result||motion?null:tapSquare,danger:!travel&&check?(side?pos.bk:pos.wk):null
   });
   viewBar(592);
   plate(21,647,378,43,'#2d807f');icon(r.result?'trophy':check?'bolt':'target',43,668,20,sea);
   let status=r.result?resultText(r):motion?motion.caption||'Moving…':thinking==='hint'?'Finding a move…':isCPU()?'Thinking…':suggested.length?'Try '+game.name(suggested[0])+' → '+game.name(suggested[1]):check?'Check!':sel>=0?roles[Math.abs(pos.b[sel])-1]+' on '+game.name(sel):'Tap a piece';
   txt(r.result?r.result.why:last?Math.ceil(r.plies.length/2)+(r.plies.length%2?'.  ':'…  ')+r.san.at(-1):'Opening position',62,669,14.6,fg,'bold','left',151);
   txt(status,383,669,13.5,check&&!r.result?'#ffb19a':sea,'bold','right',172);
   tag('Speed',21,723,bone);bar(73,704,227,speed,s.spd,i=>s.spd=i,40);
   toggle(354,724,s.skip,tog('skip'),'Skip animations');txt('Skip',344,724,13,grey,'sans','right');
   const toReview=n=>()=>{s.reviewID=null;s.reviewPly=null;s.view=n}
   let tools=[r.result?['trophy','Result',endDialog]:['undo','Undo',undo],r.result?['book','Coach',toReview(8)]:['hint','Hint',hint],['list','Moves',toReview(16)],['board','Style',()=>{s.styleFrom=4;s.view=3}],['settings','Settings',()=>{s.view=5;s.settingsFrom=4}]];
   tools.forEach(([k,t,cb],i)=>{let x=49+80.4*i;icon(k,x,791,23,i===0&&!last?grey:gold);txt(t,x,817,12.3,fg,'sans','center');hit(x-37,763,74,65,t,cb)});
   if(!r.result&&s.depth){
    bar(21,835,178,['Pause','Resign'],-1,i=>{if(!i)s.view=0;else resign()},38);
    txt('Fight on board',217,854,13.3,s.boardFights?sea:grey,'bold');
    toggle(354,854,s.boardFights,toggleBattleMode,'Fight on board');
    hit(210,835,133,38,'Toggle capture view',toggleBattleMode)
   }else bar(21,835,378,r.result?['Main menu','Rematch']:['Pause & save','Resign'],-1,i=>{if(!i)s.view=0;else if(r.result)rematch();else resign()},38)
 }
 function battleSwitch(y,on){
   rect(21,y,378,41,'#102838','#386066',7);
   icon('board',42,y+20,19,sea);txt('Fight on board',61,y+21,14.7,bone,'bold');
   txt(on?'3D board':'Arena',326,y+21,12.8,sea,'bold','right');
   toggle(342,y+20,on,toggleBattleMode,'Fight on board');
   hit(21,y,306,41,'Change capture view',toggleBattleMode)
 }
 function fight(){
   let e=motion.event,ap=Math.abs(e.ap)-1,dp=Math.abs(e.dp)-1;
   rect(0,0,420,68,'#091421');tag('Capture',26,35,sea);txt(FX[e.fx],393,36,25,bone,'serif','right',270);
   txt(roles[ap]+' takes '+roles[dp].toLowerCase(),210,99,21,bone,'serif','center');
   rect(0,131,420,420,'#040a16');txt('Preparing the arena…',210,337,16,grey,'sans','center');
   for(let j=0;j<2;j++){
    let a=j?e.ds:e.as,id=j?dp:ap,x=109+202*j;
    txt(titles[a][id],x,583,21,accents[a],'serif','center',190);txt(A[a],x,607,12.5,fg,'sans','center')
   }
   star(210,590,6,gold);
   if(motion.context&&s.depth)battleSwitch(614,false);else tag(namesFX[e.variant],210,643,sea,'center');
   bar(21,662,378,speed,s.spd,i=>s.spd=i,42);
   setting(743,'Skip all animations','skip');
   btn(22,790,376,57,motion.live?'Skip this fight':'Close replay',finishScene,'right')
 }
 function storage(){
  header('Offline play',s.infoBack||0,'',0);
  region(8,0,68,420,155,.54);rect(0,68,420,155,bg(0,68,0,223,'#05121d36','#081726'));
  txt('Runeveil Chess',210,128,38,bone,'serif','center');tag('Version 2.2.0',210,175,sea,'center');
  tag('On this device',24,251);
  for(const [i,v] of ['15 armies   •   12 boards   •   8 chapters','All six computer levels work offline.','Your two profiles have separate saves.','The last 60 finished games stay in history.','Export a game from its review to keep a copy.'].entries())txt(v,24,290+i*32,14.4,fg);
  tag('Computer strength',24,479);
  for(const [i,v] of ['Easy through Expert use the local chess engine.','Master uses Stockfish at skill 13.','Grandmaster uses skill 20 for up to 4.2 seconds.','The level names are not certified Elo ratings.'].entries())txt(v,24,516+i*29,14.1,grey);
  row(634,'book','Credits & license','Stockfish.js Lite 17.1  ·  GPLv3',credits);
  btn(22,734,376,52,'Return',go(s.infoBack||0),'left');nav(-1)
 }
 function setup(){
  header('New match');bar(22,88,376,['Computer','Two players'],+s.local,i=>s.local=!!i);
  if(!s.local){
   tag('Computer strength',23,156);bar(192,137,206,['White','Black','Random'],s.sidePlay,i=>s.sidePlay=i,34);
   levels.forEach((a,i)=>{let x=22+128*(i%3),y=178+49*Math.floor(i/3);
    plate(x,y,120,42,'#6eaaaa',!s.auto&&i===s.level);txt(a,x+60,y+21,13.1,!s.auto&&i===s.level?gold:fg,'bold','center',111);hit(x,y,120,42,a,()=>{s.level=i;s.auto=false})
   });
   setting(309,'Adaptive difficulty','auto','Adjusts after each completed game')
  }else{
   plate(22,154,376,179,'#5a587e');piece(s.army[0],H[s.army[0]],true,89,236,104,137);piece(s.army[1],H[s.army[1]],false,334,236,104,137);
   txt('Pass & play',210,223,25,bone,'serif','center');txt('One device',210,254,13,grey,'sans','center')
  }
  tag('Time control',23,369);
  let times=['Bullet  1+0','Blitz  3+2','Rapid  10+0','30 minutes','Unlimited','Custom'];
  times.forEach((a,i)=>{
   let x=22+(i%3)*128,y=391+48*Math.floor(i/3);
   plate(x,y,120,42,'#5e799d',i===s.clock);txt(a,x+60,y+21,13,s.clock===i?gold:fg,'bold','center',111);hit(x,y,120,42,a,()=>s.clock=i)
  });
  if(s.clock===5){stepper(516,'Minutes per player',s.customTime,'',i=>s.customTime=Math.min(180,Math.max(1,s.customTime+i)));stepper(568,'Bonus seconds',s.customBonus,'',i=>s.customBonus=Math.min(120,Math.max(0,s.customBonus+i)))}
  else{txt(s.pads?'Both clocks pause for capture scenes.':'Clocks keep running during captures.',210,524,13.5,grey,'sans','center');txt(s.clock===4?'No time limit':['1 min per side','3 min + 2 s per move','10 min per side','30 min per side'][s.clock],210,555,17,sea,'bold','center')}
  viewBar(593,false);
  for(let i=0;i<2;i++){
    let x=22+192*i;plate(x,648,184,66,'#546b80');icon(i?'board':'army',x+21,668,18,gold);txt(i?'Board':'Armies',x+40,668,14,fg,'bold');icon('right',x+165,668,15,grey);
    txt(i?themes[s.b][0]:A[s.army[0]]+' / '+A[s.army[1]],x+12,695,12.1,grey,'sans','left',159);
    hit(x,648,184,66,i?'Board':'Armies',go(i?3:2))
  }
  btn(22,735,376,54,'Start match',()=>startMatch(null),'sword');nav(0)
 }
 function stepper(y,label,n,end,action){
  txt(label,24,y,14.5,fg);for(let sign of [-1,1]){let x=316+sign*60;dot(x,y,16,'#183144',lineColor);icon(sign<0?'minus':'plus',x,y,17,gold);hit(x-20,y-20,40,40,(sign<0?'Decrease ':'Increase ')+label,()=>action(sign))}
  txt(n+end,316,y,14.5,sea,'bold','center')
 }
 function settings(){
  header('Settings',s.settingsFrom??0,'info',11);
  bar(20,87,380,['Battles','Display','Sound','Play'],s.tab,i=>s.tab=i,41);
  if(s.tab===0){
    setting(168,'Fight on board','boardFights',s.depth?'Off opens the separate arena':'Switch to 3D to use board fights');
    tag('Animation speed',23,222);bar(22,244,376,speed,s.spd,i=>s.spd=i,41);
    setting(319,'Skip all animations','skip');
    setting(377,'Show only major captures','major','Play a scene when a queen or rook falls');
    setting(438,'Only show my captures','own');
    tag('Capture camera',23,487);bar(22,506,376,['Fixed','Cinematic','Random'],s.camera,i=>s.camera=i);
    row(562,'sword','Fight variety','1–10 sequences per matchup',()=>{s.varBack=5;s.effect=s.sideFX[s.side];s.view=14},'Shuffle');
    row(625,'bolt','Special moves','Promotion, checkmate and more',go(15));
    setting(720,'Blood-free combat','soft');
    txt('Fixed keeps the full board in view during a fight.',210,773,12.7,grey,'sans','center')
  }else if(s.tab===1){
   viewBar(150,false);
   tag('3D camera angle',23,222);bar(21,243,378,['Low','Table','High'],s.tilt,i=>{s.tilt=i;s.depth=true});
   tag('Graphics quality',23,314);bar(21,335,378,['Low','Medium','High','Ultra'],s.quality,i=>{s.quality=i;s.save=false});
   setting(408,'Battery saver','save');
   setting(458,'Animated board effects','weather');
   setting(508,'Show piece letters','letters');setting(558,'Board coordinates','coords');
   row(588,'board','Board gallery',themes[s.b][0],go(3));row(650,'army','Choose armies',A[s.army[0]]+' vs '+A[s.army[1]],go(2));
   row(715,'info','Offline play','Engine details and credits',go(11),'v2.2.0')
  }else if(s.tab===2){
   setting(187,'Background music','music','Each kingdom has a soundtrack');stepper(255,'Music volume',s.mv??40,'%',i=>s.mv=Math.min(100,Math.max(0,(s.mv??40)+i*5)));
   setting(333,'Battle sounds','sound','Sword strikes, magic and movement');stepper(402,'Effects volume',s.ev??80,'%',i=>s.ev=Math.min(100,Math.max(0,(s.ev??80)+i*5)));
   setting(481,'Vibration on impact','vib');row(537,'map','Adventure themes','Eight kingdoms',go(1));
   txt('Vibration follows your device settings.',210,660,13.2,grey,'sans','center',372)
  }else{
   setting(180,'Adaptive difficulty','auto','Adjust strength to match recent results');setting(250,'Show legal moves','hints');setting(316,'Coach after each game','coach');setting(382,'Pause clocks during fights','pads');
   row(429,'clock','Time controls','Bullet, blitz, rapid or a custom clock',go(6));row(501,'person','Local profiles','Progress stays on your device',go(12));row(574,'replay','History & export','Review a match or save a PGN file',go(9));
   row(659,'info','Offline play','Engine details and credits',go(11))
  }
  nav(4)
 }
 function variety(){
  header('Fight variety',s.varBack??5,'settings',5);
  let k=s.cast+'-'+s.target,n=s.counts[k]??s.limit,j=s.side;
  bar(21,88,378,['White attacks','Black attacks'],j,i=>{s.side=i;s.effect=s.varBack===7?(s.override?.[i+'-'+s.detail]??s.detail):s.sideFX[i]});
  let a=s.varBack===7?s.detail:s.army[j],d=s.army[1-j];
  for(let i=0;i<2;i++){
   let x=111+198*i,q=i?d:a,r=i?s.target:s.cast;
   plate(x-90,148,180,202,accents[q]);tag(i?'Defender':'Attacker',x,172,accents[q],'center');
   piece(q,r,i===j,x,243,106,128);txt(roles[r],x,321,21,bone,'serif','center');
   for(let dir of [-1,1]){let u=x+dir*66;icon(dir<0?'left':'right',u,321,19);hit(u-22,299,44,44,(dir<0?'Previous ':'Next ')+(i?'defender':'attacker'),()=>{if(i)s.target=(s.target+dir+5)%5;else s.cast=(s.cast+dir+6)%6;s.pick=0})}
  }
  stepper(392,'Sequences in shuffle',n,' / 10',i=>{s.counts[k]=Math.max(1,Math.min(10,n+i));s.pick=0});
  let index=k+'-'+n;s.bags??={};let bag=s.bags[index]??={shown:0,remaining:Array.from({length:n-1},(_,i)=>i+1)};let m=bag.shown,e=s.effect??a;
  function shuffled(){if(n<=1)return;if(!bag.remaining.length){bag.remaining=Array.from({length:n},(_,i)=>i).filter(i=>i!==m);bag.shown=bag.remaining.splice(Math.floor(Math.random()*bag.remaining.length),1)[0];bag.remaining.push(m)}else{bag.shown=bag.remaining.splice(Math.floor(Math.random()*bag.remaining.length),1)[0]}}
  row(420,'bolt','Capture effect','Tap to cycle through all 15 styles',()=>s.effect=(e+1)%15,FX[e]);
  tag('Sample sequence',22,526);
  txt(namesFX[m],22,566,28,bone,'serif');txt((m+1)+' / '+n,397,565,14,sea,'bold','right');
  btn(22,599,376,50,'Watch fight',()=>previewBattle({as:a,ds:d,ap:(j?-1:1)*(s.cast+1),dp:(j?1:-1)*(s.target+1),fx:e,variant:m}),'play');
  btn(22,674,180,49,'Shuffle',shuffled,'replay',true);
  btn(216,674,182,49,'Set all to '+n,()=>{s.counts={};s.limit=n;s.applied=n},'',true);
  txt(s.applied?'All 30 matchups set to '+s.applied+' sequences.':'Kings can attack and cannot be captured.',210,767,12.9,grey,'sans','center');
  btn(22,799,376,54,'Apply capture effect',()=>{s.override??={};s.override[j+'-'+a]=e;if(s.army[j]===a)s.sideFX[j]=e;equip('effect');s.view=s.varBack??5},'yes')
 }
 function special(){
  header('Special moves',5,'settings',5);
  tag('Animation cues',22,108);
  let items=[['Castling','King and rook move together'],['En passant','A passing pawn is caught'],['Promotion','A pawn takes its new form'],['Check','A warning surrounds the king'],['Checkmate','The losing king yields'],['Stalemate','Both armies stand down'],['Double check','Two attacks light up'],['Queen capture','The queen’s crown falls'],['Last pawn','A final march across the board'],['Victory','The winning army takes a bow']];
  items.forEach(([n,t],i)=>{let p='special'+i;if(s[p]===undefined)s[p]=true;setting(155+64*i,n,p,t)});
  nav(4)
 }
 const api={g,img,s,txt,tag,bar,btn,plate,icon,star,glow,rect,line,dot,hit,go,header,nav,board,piece,region,bg,row,game,paint,save,modal,exportGame,changeProfile,playReplay,showMatch};
 const {training,lesson,puzzle}=trainingScreens(api);
 const {historyView,review,coach,profile}=historyScreens(api);
 // SCREENEND
 if(s.view===18){board(10,10,400,s.b,null,'mini');g.restore();return}
 const screens=[menu,world,armies,boards,match,settings,setup,detail,coach,historyView,training,storage,profile,fight,variety,special,review,boardDetail,null,lesson,puzzle];
 screens[s.view]();if(s.chooseAngle){s.removeHits?.();angleMenu()};g.restore()
}
