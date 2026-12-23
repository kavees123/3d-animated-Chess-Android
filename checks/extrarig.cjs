const fs=require('fs'),canvas=require('@napi-rs/canvas'),assert=require('assert');
const get=new Function(['models','depth','extrarig'].map(p=>fs.readFileSync('app/'+p+'.js','utf8')).join('\n')+'\nreturn {extraMesh,drawSculpture,loadCourt}');
const {extraMesh,drawSculpture,loadCourt}=get();
const poses=[0,9,18,27,36,45,54];
let max=0,verts=0,frames=0,dt=0;
for(let id=9;id<15;id++){
 const pic=canvas.createCanvas(1316,1056),g=pic.getContext('2d');
 const base=loadCourt(id);
 for(let k=0;k<6;k++)for(const side of [false,true]){
  let previous=null,original=base[k+(side?6:0)].pos.slice();
  for(const t of [...poses,4.75,21.5,41.67,50.98]){
   let begin=performance.now(),mesh=extraMesh(id,k,side,t);
   if(t!==0){dt+=performance.now()-begin;frames++}
   const {pos,norm,materials,ao,ind}=mesh;
   assert.equal(pos.length,3*materials.length);assert.equal(norm.length,pos.length);assert.equal(ao.length,materials.length);
   let min=7,zmax=-1,bad=0,total=0;
   for(let i=0;i<pos.length;i+=3){
    let n=norm[i]*norm[i]+norm[i+1]*norm[i+1]+norm[i+2]*norm[i+2];
    if(!Number.isFinite(pos[i]+pos[i+1]+pos[i+2]+n)||Math.abs(n-1)>.015)bad++;
    if(previous)total+=Math.abs(previous[i]-pos[i]);
    min=Math.min(min,pos[i+2]);zmax=Math.max(zmax,pos[i+2]);max=Math.max(max,pos[i]);verts++
   }
   if(bad)throw Error('Normal issue '+id+' '+k+' '+t+' '+bad);
   if(previous&&total<.01)throw Error('Pose static '+id+' '+k+' '+t);
   if(min<-.001||min>.035)throw Error('Floating '+id+' '+k+' '+t+' '+min);
   assert(zmax>.5&&zmax<3.9);
   if(t===0)for(const index of ind)assert(index<materials.length);
   previous=pos.slice();
   let x=poses.indexOf(t);
   if(side&&x>=0){
    let w=376,h=352;
    const b=canvas.createCanvas(w,h),ctx=b.getContext('2d'),field=ctx.createImageData(w,h);
    const f={w,h,lens:1800,dist:15,sn:.249,cs:.968,mid:318,dir:1,rgba:field.data,depth:new Float32Array(w*h),shW:1,touched:[],originX:145};
    drawSculpture(f,mesh,id,k,side,0,0,{scale:1,angle:-.52});
    ctx.putImageData(field,0,0);
    assert(f.touched.length>300);
    g.fillStyle=(k+x)%2?'#161f2a':'#1d2e3e';g.fillRect(x*188,k*176,188,176);
    g.drawImage(b,x*188,k*176,188,176);g.fillStyle='#b2cef1';g.font='12px sans-serif';g.fillText(id+' '+'PNBRQK'[k]+' '+t,x*188+5,k*176+15)
   }
  }
  assert.deepEqual(original,base[k+(side?6:0)].pos);
 }
 fs.writeFileSync('checks/extrarig'+id+'.jpg',pic.toBuffer('image/jpeg',94))
}
console.log('Validated 72 distinct mesh instances at 11 poses each.',verts,'vertices, max reach',max,'mean deformation',dt/frames,'ms');
