// Run node release/tools/rig/bake.cjs to regenerate release/app/rig.js.
// Uses the original character generators from views/model/0, GCC and Embree 4.
const fs=require('node:fs'),path=require('node:path'),{execFileSync:exec}=require('node:child_process'),zlib=require('node:zlib');
const dir=__dirname,base=path.resolve(dir,'../views/model/0'),work=path.resolve(dir,'../../work/rig'),output=path.resolve(dir,'../../app/rig.js');
fs.mkdirSync(work,{recursive:true});
function adapt(file,patches){
 let data=fs.readFileSync(path.join(base,file),'utf8');
 for(const [a,b] of patches){
  if(!data.includes(a))throw Error('Expected '+a+' in '+file);
  data=data.replace(a,b)
 }
 fs.writeFileSync(path.join(work,file),data)
}
if(!process.argv.includes('--pack')){
 for(const f of fs.readdirSync(base).filter(f=>f.endsWith('.h')))adapt(f,[]);
 // Retain silhouette details while reducing the number of vertices shaded
 // per frame. Use a consistent tube frame on the swinging sword and staff.
 adapt('forms.h',[
  ['n=min(n,22)','n=min(n,14)'],
  ['size<.04?5:size<.10?7:size<.16?9:13','size<.04?4:size<.10?5:size<.16?7:10'],
  ['size<.04?3:size<.10?4:size<.16?6:8','size<.04?2:size<.10?3:size<.16?4:6'],
  ['n=min(n,n>16?10:6);segments=min(segments,2)','n=min(n,n>16?7:5);segments=1'],
  ['u=fabsf(v.z)<.88?Z:Y','u=fabsf(v.y)<.87?Y:Z'],
  ['n=min(n,radius<.11f?10:17);sides=min(sides,5)','n=min(n,radius<.11f?7:12);sides=min(sides,4)']
 ]);
 adapt('fantasy.h',[
  ['V axis=norm(b-a),side=norm(tangent-axis*dot(axis,tangent))','count=min(count,4); V axis=norm(b-a),side=norm(tangent-axis*dot(axis,tangent))'],
  ['V u=norm(b-a),v=norm(cross(u,abs(u.z)>.823f?X:Z))','layers=min(layers,5); V u=norm(b-a),v=norm(cross(u,abs(u.y)>.91f?Z:Y))'],
  ['n<=52;n++){float f=n/52.f','n<=24;n++){float f=n/24.f']
 ]);
 adapt('dragon.h',[['const int m=9','const int m=5'],['a<=10;a++','a<=6;a++'],['float t=a*.1f','float t=a/6.f']]);
 exec('g++',['-I',work,'-O3','-ffast-math','-std=c++17','-fopenmp','-Wno-narrowing','-Wno-enum-compare',path.join(dir,'bake.cpp'),'-l:libembree4.so.4','-o',work+'/bake'],{stdio:'inherit'});
 const raw=exec(work+'/bake',[],{env:{...process.env,OMP_NUM_THREADS:'3'},maxBuffer:50000000});
 fs.writeFileSync(work+'/rig.raw',raw)
}
const raw=fs.readFileSync(work+'/rig.raw');
let offset=0,total=0,all=[];
const take=n=>{const section=raw.subarray(offset,offset+n);offset+=n;return section};
for(let a=0;a<18;a++){
 const prefix=take(8),n=prefix.readUInt32LE(),m=prefix.readUInt32LE(4);
 const idx=take(2*m),mat=take(3*n);
 const indices=Buffer.alloc(m),extended=Buffer.alloc(2*m);
 let next=0,ext=0;
 for(let i=0;i<m;i++){
   let v=idx.readUInt16LE(2*i),d=next-v;if(!d)next++;
   indices[i]=Math.min(255,d);
   if(d>=255){extended.writeUInt16LE(d,ext);ext+=2}
 }
 let result=[prefix,indices,extended.subarray(0,ext),mat],base=[];
 for(let f=0;f<15;f++){
  for(let q=0;q<6;q++){
    let wide=q<3,data=take(n*(wide?2:1)),values=new Int16Array(n),lo=Buffer.alloc(n),hi=Buffer.alloc(n);
    for(let j=0;j<n;j++){
      const v=wide?data.readInt16LE(j*2):data.readInt8(j);
      values[j]=v;
      let d=v-(f?base[q][j]:0);
      if(wide&&j)d-=values[j-1]-(f?base[q][j-1]:0);
      lo[j]=d;hi[j]=d>>8
    }
    if(!f)base.push(values);
    // The human rest and recovery poses are identical. At the two short
    // transitions involving the guard and stagger, interpolate the endpoints.
    // Keep the dragon's extra samples for its independent wing/jaw easing.
    if(a!==9&&(f===1||f===10||f===11))continue;
    result.push(lo);if(wide)result.push(hi)
  }
 }
 const bin=zlib.deflateSync(Buffer.concat(result),{level:9});
 total+=bin.length;all.push(bin.toString('base64'));
 console.log(6+Math.floor(a/6),'pnbrqk'[a%6],n,'vertices',m/3,'triangles',bin.length,'bytes')
}
if(offset!==raw.length)throw Error('raw length mismatch');
console.log(total,'compressed bytes');
const code=fs.readFileSync(dir+'/rig.template.js','utf8');
fs.writeFileSync(output,code.replace('/*RIG_DATA*/',()=>JSON.stringify(all)))
