const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const load=p=>fs.readFileSync(path.join(__dirname,'../app/'+p+'.js'),'utf8');
const {actionMesh,drawSculpture}=new Function(load('models')+'\n'+load('depth')+'\n'+load('rig')+'\nreturn {actionMesh,drawSculpture}')();
const raw=fs.existsSync(path.join(__dirname,'../work/rig/rig.raw'))?fs.readFileSync(path.join(__dirname,'../work/rig/rig.raw')):null;
let offset=0;
const times=[],startup=[],frames=[0,5,9,14,18,21,24,27,30,33,36,41,45,49,54];
for(let id=6;id<=8;id++)for(let role=0;role<6;role++){
 const start=performance.now();
 let a=actionMesh(id,role,false,0);
 startup.push(performance.now()-start);
 const n=a.materials.length,m=a.ind.length;
 assert.equal(a.pos.length,3*n);
 assert.equal(a.norm.length,3*n);
 assert.equal(a.ao.length,n);
 assert.equal(a.hdr.length,6);
 assert.ok(a.hdr[3]>1.72&&a.hdr[3]<2.26,'standing height');
 assert.ok(a.ao.every(x=>x<=10));
 assert.ok(a.ind.every(x=>x<n));
 assert.ok(a.materials.every(x=>x>0&&x<97));
 assert.ok(n>=1500&&n<8500&&m>=3000&&m<=21000);
 const b=actionMesh(id,role,true,0);
 assert.notDeepEqual(a.materials,b.materials);
 assert.deepEqual(a.pos,b.pos);
 if(raw){
  assert.equal(raw.readUInt32LE(offset),n);
  assert.equal(raw.readUInt32LE(offset+4),m);
  offset+=8;
  for(let i=0;i<m;i++)assert.equal(a.ind[i],raw.readUInt16LE(offset+2*i));
  offset+=m*2;
  for(const attr of [a.materials,b.materials,a.ao]){
   assert.ok(raw.subarray(offset,offset+n).equals(Buffer.from(attr)));
   offset+=n
  }
 }
 let low=Infinity,peak=0,forward=-Infinity,maxError=0;
 for(let j=0;j<=108;j++){
  const t=j*.5,start=performance.now(),mesh=actionMesh(id,role,!!(j%2),t);
  times.push(performance.now()-start);
  const sample=raw&&frames.includes(t);
  const check=sample&&(id===7&&role===3||![5,41].includes(t));
  let zMax=0,zMin=Infinity,reach=-Infinity;
  for(let i=0,v=0;i<n;i++,v+=3){
   const {norm,pos}=mesh;
   const len2=norm[v]**2+norm[v+1]**2+norm[v+2]**2;
   if(!(Math.abs(len2-1)<.000005))throw Error('invalid normal '+[id,role,t,i,len2]);
   zMax=Math.max(zMax,pos[v+2]);zMin=Math.min(zMin,pos[v+2]);
   reach=Math.max(reach,pos[v]);
   if(check){
    for(let q=0;q<3;q++)maxError=Math.max(maxError,Math.abs(raw.readInt16LE(offset+(q*n+i)*2)/500-pos[v+q]));
   }
  }
  if(sample)offset+=9*n;
  assert.ok(zMin>=0&&zMin<.03,'feet off board');
  if(t===54)low=zMax;
  if(t===27)forward=reach;
  peak=Math.max(peak,zMax);
 }
 assert.ok(maxError<.00001);
 assert.ok(low<a.hdr[3]*.885,'kneel '+id+'/'+role);
 assert.ok(forward>1.13,'strike '+id+'/'+role+' reaches '+forward);
 console.log('id',id,'pnbrqk'[role],n,'verts',m/3,'tris','stand',a.hdr[3].toFixed(2),'peak',peak.toFixed(2),'kneel',low.toFixed(2),'strike',forward.toFixed(2));
}
if(raw)assert.equal(offset,raw.length);
const q=(arr,v)=>arr.sort((a,b)=>a-b)[Math.floor(v*arr.length)].toFixed(3);
console.log('Checked',times.length,'poses, initial decode median',q(startup,.5),'ms. Pose time median',q(times,.5),'ms p95',q(times,.95),'ms');
if(process.argv.includes('--sheet')){
 const {createCanvas}=require('@napi-rs/canvas');
 const rows=[[6,1,1],[6,3,0],[7,2,1],[7,3,0],[8,1,1],[8,5,0]];
 const phases=[0,9,18,22.5,27,45,54];
 const w=300,h=310,cols=phases.length,out=createCanvas(w*cols,h*rows.length),canvas=createCanvas(w,h),g=canvas.getContext('2d'),c=out.getContext('2d');
 for(let row=0;row<rows.length;row++)for(let col=0;col<cols;col++){
   const [id,k,white]=rows[row],frame=phases[col];
   const actor=actionMesh(id,k,!!white,frame);
   const angle=-.51;
   const lens=883,dist=9.5,el=.22,sn=Math.sin(el),cs=Math.cos(el),dir=1,mid=271;
   const field=g.createImageData(w,h),fr={w,h,lens,dist,sn,cs,dir,mid,rgba:field.data,depth:new Float32Array(w*h),shades:new Float32Array(4),shW:2,shadowed:[],touched:[]};
   drawSculpture(fr,actor,id,k,white,-.324,0,{angle,scale:1.024});
   g.putImageData(field,0,0);
   c.fillStyle=(col+row)%2?'#293b50':'#1c2c42';c.fillRect(col*w,row*h,w,h);
   c.drawImage(canvas,col*w,row*h);
 }
 fs.writeFileSync(path.join(__dirname,'rig-sheet.jpg'),out.toBuffer('image/jpeg',94))
}
