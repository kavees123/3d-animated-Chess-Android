// Scripted, legal capture sequence. Uses the release UI, live movement and
// perspective renderer. Only the small pointer ripple and audio mix are added.
const fs=require('fs'),path=require('path'),{spawn}=require('child_process'),{once}=require('events'),can=require('@napi-rs/canvas');
async function main(){
 const v=await require('./board-scene.cjs')();
 const fps=30,clips=[],sounds=[];
 let n=0;
 function show(count,cb){clips.push({count,cb,start:n});n+=count}
 function cmd(fn){show(0,fn)}
 function wait(count,ripple){show(count,(_,j)=>[0,ripple,j])}
 function pointer(control){const {x,y,w,h}=v.ctl(control);return [x+w/2,y+h/2]}
 function indicate(p,j){
  if(!p||j>=16)return;
  const [x,y]=typeof p==='string'?pointer(p):p,g=v.cursor;
  g.save();g.globalAlpha=1-j/16;g.fillStyle='#fff7cb42';g.lineWidth=1.6;g.strokeStyle='#ffe2a6';
  g.beginPath();g.arc(x,y,6+j*.94,0,Math.PI*2);g.fill();g.stroke();g.restore()
 }
 function play(code,variant,speed=1,fx=null){
  const from=code.slice(0,2);
  cmd(()=>v.select(from));wait(15,()=>v.point(from));
  cmd(()=>{v.s.sound=false;v.move(code,variant);v.s.sound=true;v.draw()});
  const len=Math.round((fx==null?(code==='b1c3'?.49:.35):fx===6?3.58:4)*fps/speed);
  sounds.push([n+(fx==null?len-2:0),fx??'move',speed]);
  show(len,p=>[p,null,0]);
  cmd(()=>{v.s.sound=false;v.end();v.s.sound=true;v.draw()});wait(fx==null?11:23)
 }
 v.setup({army:[6,7],sideFX:[6,7],boardFights:false,quality:3,tilt:0,camera:1,sound:true,b:0});
 v.s.sound=false;v.play('e2e4 d7d5');v.s.sound=true;v.draw();
 wait(13);
 cmd(()=>v.click('Fight on board'));wait(22,'Fight on board');
 play('e4d5',3,1,6);
 play('d8d5',8,1,7);
 play('b1c3',0);
 play('g7g6',0);
 cmd(()=>v.click('Settings'));wait(19);cmd(()=>v.click('Fixed'));wait(24,'Fixed');
 cmd(()=>v.click('Back'));wait(12);
 play('c3d5',2,1,6);
 wait(30);
 const inputs=['-stream_loop','-1','-i','art/theme.m4a'];
 let filters=['[1:a]volume=0.26[a0]'];
 for(let [i,[frame,sound,speed]] of sounds.entries()){
  inputs.push('-i','art/'+sound+'.m4a');
  filters.push('['+(i+2)+':a]atempo='+speed+',volume=0.93,adelay='+Math.floor(frame/fps*1000)+':all=1[a'+(i+1)+']')
 }
 filters.push(filters.map((_,i)=>'[a'+i+']').join('')+'amix=inputs='+filters.length+':normalize=0,alimiter=limit=0.96,afade=t=out:st='+(n/fps-1.45).toFixed(3)+':d=1.35[aud]');
 let out=process.argv[2]||'checks/board-video.mp4';
 const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s','840x1768','-r',String(fps),'-i','-',...inputs,'-filter_complex',filters.join(';'),'-map','0:v','-map','[aud]','-c:v','libx264','-crf','17','-preset','veryfast','-threads','4','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart','-shortest',out],{stdio:['pipe','ignore','inherit']});
 let sent=0;
 for(let {count,cb,start} of clips){
  if(!count){cb();continue}
  for(let i=0;i<count;i++){
   let [p,r,j]=cb(i/(count-1),i);
   const image=v.frame(p,(start+i)/fps);indicate(typeof r==='function'?r():r,j);
   if(!ff.stdin.write(Buffer.from(image.data())))await once(ff.stdin,'drain');
   sent++;
  }
 }
 ff.stdin.end();const [code]=await once(ff,'close');if(code)throw Error('FFmpeg '+code);
 console.log('Rendered '+sent+' frames in '+(n/fps).toFixed(2)+'s of video. Final SAN',v.s.match.san)
}
main().catch(e=>{console.error(e.stack.slice(0,500));process.exit(1)})
