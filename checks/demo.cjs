// Render the live game's screens, movement timeline and combat renderer to MP4.
// Requires @napi-rs/canvas and FFmpeg with libx264 and AAC.
const fs=require('fs'),can=require('@napi-rs/canvas'),{spawn}=require('node:child_process'),{once}=require('node:events');
const source=['models','chess','variation','combat','depth','rig','extrarig','bastion','steed','vanguard','royals','awakening','boardfx','boardfight','training','history','ui','play','animation'].map(f=>fs.readFileSync('app/'+f+'.js','utf8')).join('\n;\n');
const doc={getElementById:()=>can.createCanvas(840,1768),createElement:()=>can.createCanvas(800,800)};
async function main(){
 const img={canvas:can.createCanvas},load=async(k,to)=>{to[k]=await can.loadImage('art/'+k+'.webp')};
 for(const [n,f] of [['heading','Rune'],['sans','Body'],['bold','BodyB']])can.GlobalFonts.registerFromPath('art/'+n+'.ttf',f);
 await Promise.all(['title','map',...Array.from({length:15},(_,i)=>'set'+i)].map(k=>load(k,img)));
 const input=['theme',...Array.from({length:9},(_,i)=>i),'move'];
 let schedule=[],sounds=[],initial;
 new Function('document','can','img','loadImage','schedule','sounds',source+`
 const window={},navigator={},paint=()=>{},localStorage={setItem(){},getItem(){return null}},notice=()=>{},credits=()=>{},modal=()=>{},exportGame=()=>{};
 const panel={open:false},requestAnimationFrame=()=>{};
 Object.assign(s,{local:true,depth:true,army:[12,13],sideFX:[12,13],quality:3,music:false,camera:1,clock:4});
 loadProfile(0);Object.assign(s,{local:true,quality:3,camera:1,sound:false,boardFights:false});
 const canvas=can.createCanvas(840,1768),g=canvas.getContext('2d');g.scale(2,2);
 const output=can.createCanvas(840,1768),q=output.getContext('2d');q.scale(2,2);
 let targets=[],start=0,frame=0;
 function draw(){targets=[];render(g,img,s,can.Path2D,b=>targets.push(b))}
 function add(n,at){
  const cursor=at?livePoint(at):null;
  const a=motion;
  schedule.push(async(send)=>{
    if(a?.type==='duel'){
     duelCanvas.width=duelCanvas.height=920;
     if(!a.ready)throw Error('Missing action frames');
    }
    const base=canvas;
    for(let i=0;i<n;i++){
     q.drawImage(base,0,0,420,884);clearFX();
     if(a?.type==='duel'){
      drawDuel(duelCanvas.getContext('2d'),a.images,a.event,a.duration*i/n);
      fxg.drawImage(duelCanvas,0,131,420,420);fxg.fillStyle='#efc57f';fxg.fillRect(0,550,420*i/n,2)
     }else if(a?.type==='step')travel(a,i/(n-1));
     else if(s.view===4)ambient(frame*1000/30);
     q.drawImage(surface,0,0,420,884);
     if(cursor&&i<13){
      q.save();q.globalAlpha=1-i/13;q.strokeStyle='#fff1aa';q.lineWidth=2;q.beginPath();q.arc(cursor[0],cursor[1],8+17*i/13,0,7);q.stroke();q.restore()
     }
     await send(output);frame++
    }
  });start+=n
 }
 function scene(n,at){schedule.push(async()=>draw());add(n,at)}
 function move(code,variant,fast){
  schedule.push(async()=>{tapSquare(game.at(code.substring(0,2)));draw()});add(18);
  const begin=start;
  schedule.push(async()=>{tapSquare(game.at(code.substring(2,4)));if(motion.event)motion.event.variant=variant;draw()});
  const duration=fast?6:11;
  schedule.push(async(send)=>{add(duration);const f=schedule.pop();await f(send)});
  start+=duration;sounds.push([begin+duration-2,'move',1]);
  schedule.push(async()=>{afterScene();draw();if(motion)for(let t=0;t<100&&!motion.ready;t++)await new Promise(r=>setTimeout(r,25))});
  if(variant!=null){
   const length=fast?60:120;
   sounds.push([start,code==='e4d5'?5:1,fast?2:1]);
   schedule.push(async(send)=>{add(length);await schedule.pop()(send);afterScene();draw()});start+=length
  }
  scene(22)
 }
 scene(35);schedule.push(async()=>startMatch(null));scene(38);
 move('e2e4');schedule.push(async()=>s.depth=false);scene(20);move('d7d5');
 schedule.push(async()=>s.depth=true);scene(22);move('e4d5',3);
 schedule.push(async()=>s.spd=3);scene(16);move('d8d5',8,true);
 schedule.push(async()=>s.tilt=2);scene(49);
 return start
 `)(doc,can,img,load,schedule,sounds);
 const inputs=['-stream_loop','-1','-i','art/theme.m4a'];
 let filters=['[1:a]volume=0.15[a0]'];
 for(let [i,[frame,sound,speed]] of sounds.entries()){
  inputs.push('-i','art/'+sound+'.m4a');
  filters.push('['+(i+2)+':a]atempo='+speed+',volume=0.65,adelay='+Math.floor(frame/30*1000)+':all=1[a'+(i+1)+']')
 }
 filters.push(filters.map((_,i)=>'[a'+i+']').join('')+'amix=inputs='+filters.length+':normalize=0,alimiter=limit=0.95,afade=t=out:st=17.3:d=1.2[aud]');
 let out=process.argv[2]||'checks/demo.mp4';
 const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s','840x1768','-r','30','-i','-',...inputs,'-filter_complex',filters.join(';'),'-map','0:v','-map','[aud]','-c:v','libx264','-crf','19','-preset','veryfast','-threads','4','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-movflags','+faststart','-shortest',out],{stdio:['pipe','ignore','inherit']});
 let count=0;
 async function send(canvas){if(!ff.stdin.write(Buffer.from(canvas.data())))await once(ff.stdin,'drain');count++}
 for(const f of schedule)await f(send);
 ff.stdin.end();const [code]=await once(ff,'close');if(code)throw Error('FFmpeg exit '+code);
 console.log('Rendered '+count+' frames to '+out)
}
main().catch(e=>{console.error(e);process.exit(1)})
