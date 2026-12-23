// The board footage uses actual game records, camera and renderer. Only the
// title, chapter progress, move labels and audio mix are composed here.
const fs=require('fs'),can=require('@napi-rs/canvas'),{spawn,execFileSync}=require('child_process'),{once}=require('events'),lines=require('./scenes.cjs');
const root='work/showcase',fps=30,each=150,W=840,H=1152;
fs.mkdirSync(root,{recursive:true});
const num=i=>String(i).padStart(2,'0');
async function render(first,last,review=false){
 const v=await require('./board-scene.cjs')();
 const canvas=can.createCanvas(W,H),g=canvas.getContext('2d');
 function text(str,x,y,size,color,face='BodyB',alignment='center',max=790){
  g.font=size+'px '+face;g.fillStyle=color;g.textAlign=alignment;g.textBaseline='middle';
  g.fillText(str,x,y,max)
 }
 function line(x,y,x2,y2,c,w=1){
  g.beginPath();g.lineWidth=w;g.strokeStyle=c;g.moveTo(x,y);g.lineTo(x2,y2);g.stroke()
 }
 function diamond(x,y,s,c){
  g.beginPath();g.moveTo(x,y-s);g.lineTo(x+s,y);g.lineTo(x,y+s);g.lineTo(x-s,y);g.closePath();g.fillStyle=c;g.fill()
 }
 for(let i=first;i<last;i++){
  const [lineMoves,variant,b,tilt=0,flip=false]=lines[i],codes=lineMoves.split(' '),move=codes.pop();
  v.setup({army:[i,i],sideFX:[i,i],tilt,flip,b,boardFights:true,quality:3,camera:1});
  v.prepareMoves(codes.join(' '));v.select(move.slice(0,2));
  const start=can.createCanvas(W,788);start.getContext('2d').drawImage(v.frame(),0,254,W,788,0,0,W,788);
  let m=v.move(move,variant);
  if(!m.onBoard||m.event.as!==i||m.event.ds!==i||m.event.fx!==i)throw Error('bad event');
  const {ap,dp}=m.event,ak=Math.abs(ap)-1,dk=Math.abs(dp)-1;
  const main=v.A[i],role=v.titles[i][ak],other=v.titles[i][dk],theme=v.themes[b],tint=v.accents[i],active=main+'  /  '+v.FX[i];
  const command=m.context.label.trim().replace(/ +/g,' '),ft=Math.round(fps*m.duration);
  const ff=review?null:spawn('ffmpeg',['-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s',W+'x'+H,'-r',String(fps),'-i','-','-an','-c:v','libx264','-crf','16','-preset','veryfast','-g','150','-bf','2','-threads','2','-pix_fmt','yuv420p',root+'/'+num(i)+'.mp4'],{stdio:['pipe','ignore','inherit']});
  const plate=can.createCanvas(W,H),pg=plate.getContext('2d');
  const shade=g.createLinearGradient(0,0,0,H);
  shade.addColorStop(0,'#132638');shade.addColorStop(.153,'#071421');shade.addColorStop(.87,'#071421');shade.addColorStop(1,'#0f1e2e');
  g.fillStyle=shade;g.fillRect(0,0,W,H);
  const halo=g.createRadialGradient(420,235,0,420,235,550);halo.addColorStop(0,tint+'30');halo.addColorStop(1,tint+'00');g.fillStyle=halo;g.fillRect(0,0,W,200);
  const gold='#f4d49b',warm='#fff5de',silver='#c1d3e1';
  text('R U N E V E I L    C H E S S',35,38,18,gold,'BodyB','left');
  text('ARMY    '+num(i+1)+'   /   15',804,38,18,silver,'BodyB','right');
  diamond(420,38,6,gold);line(335,38,401,38,gold+'74');line(439,38,505,38,gold+'74');
  text(main,420,109,72,warm,'Rune','center',790);
  const barY=167,botY=barY+788;
  for(let y of [barY-2,botY+2])line(0,y,W,y,gold+'ac',2);
  text(v.FX[i],420,1006,46,tint,'Rune');
  const l=v.img['set'+i];
  g.drawImage(l,ak*300,372,300,372,19,973,92,115);g.drawImage(l,dk*300,0,300,372,729,973,92,115);
  text(role+' takes '+other.toLowerCase(),420,1053,25,warm,'BodyB','center',586);
  text(theme[0]+'     •     '+command+'     •     '+v.namesFX[variant],420,1102,21,silver,'Body','center',772);
  pg.drawImage(canvas,0,0);
  for(let j of review?[0,45,68,77,143]:Array.from({length:each},(_,j)=>j)){
   g.drawImage(plate,0,0);
   let current=j-12;
   if(current<0)g.drawImage(start,0,barY);
   else{
    if(current>=ft&&v.get()===m)v.end();
    g.drawImage(v.frame(Math.min(current/ft,1),j/fps),0,254,840,788,0,barY,840,788)
   }
   for(let n=0;n<15;n++){
    let x=27+n*52.75;
    g.fillStyle=n<i?'#b7945b':'#354755';g.fillRect(x,1130,47,4);
    if(n===i){g.fillStyle=tint;g.fillRect(x,1128,47*(j+1)/each,7)}
   }
   if(j<6||j>143){g.fillStyle='rgba(3,10,17,'+(.71*(1-Math.min(j,149-j)/6))+')';g.fillRect(0,0,W,H)}
   if(review)fs.writeFileSync(root+'/'+num(i)+'f'+j+'.jpg',canvas.toBuffer('image/jpeg',95));
   else if(!ff.stdin.write(Buffer.from(canvas.data())))await once(ff.stdin,'drain');
  }
  if(ff){ff.stdin.end();const [rc]=await once(ff,'close');if(rc)throw Error('encode '+rc)}
  fs.writeFileSync(root+'/'+num(i)+'.json',JSON.stringify({active,command,role,other,audio:m.audio,theme:theme[0]}));
  console.log(num(i+1),active,role,other,command)
 }
}
function finish(out){
 let list='',metadata=';FFMETADATA1\ntitle=Runeveil Chess • The Fifteen Armies\nartist=Runeveil Chess\n';
 const tracks=['theme','realm2','realm7'],music=[],effects=[],mix=[];
 for(let j=0;j<3;j++){
  music.push('-stream_loop','-1','-i','art/'+tracks[j]+'.m4a');
  mix.push('['+(2+j)+':a]atrim=duration=26,asetpts=PTS-STARTPTS,aresample=44100,aformat=channel_layouts=stereo,afade=in:d=0.8,afade=out:st=24.8:d=1.2,volume=0.35,adelay='+j*24800+':all=1[m'+j+']')
 }
 for(let i=0;i<15;i++){
  let {active,audio}=JSON.parse(fs.readFileSync(root+'/'+num(i)+'.json','utf8'));
  list+='file '+num(i)+'.mp4\n';
  metadata+='[CHAPTER]\nTIMEBASE=1/1000\nSTART='+5000*i+'\nEND='+5000*(i+1)+'\ntitle='+active+'\n';
  effects.push('-i','art/'+audio+'.m4a');
  mix.push('['+(i+5)+':a]aresample=44100,aformat=channel_layouts=stereo,afade=out:st=3.5:d=0.5,volume=.9,adelay='+(i*5000+400)+':all=1[m'+(i+3)+']')
 }
 mix.push(Array.from({length:18},(_,j)=>'[m'+j+']').join('')+'amix=inputs=18:normalize=0,alimiter=limit=.94,afade=out:st=73.8:d=1.1[a]');
 fs.writeFileSync(root+'/list.txt',list);fs.writeFileSync(root+'/chapters.txt',metadata);
 execFileSync('ffmpeg',['-y','-loglevel','error','-f','concat','-safe','0','-i',root+'/list.txt','-f','ffmetadata','-i',root+'/chapters.txt',...music,...effects,'-filter_complex',mix.join(';'),'-map','0:v','-map','[a]','-map_metadata','1','-map_chapters','1','-c:v','copy','-c:a','aac','-b:a','160k','-t','75','-movflags','+faststart',out],{stdio:'inherit'})
}
const mode=process.argv[2];
if(mode==='mix')finish(process.argv[3]||'checks/showcase.mp4');
else render(+process.argv[3]||0,+process.argv[4]||15,mode==='review').catch(err=>{console.error(err.stack.slice(-750));process.exit(1)})
