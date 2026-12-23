const zlib=require('zlib'),fs=require('fs');
let all=[],size=0;
for(let i=0;i<15;i++){
 let input=fs.readFileSync('model/arm'+i+'.mesh'),o=0,shape=[],out=[],mats=[];
 for(let j=0;j<12;j++){
   let n=input.readUInt32LE(o),m=input.readUInt32LE(o+4),p=input.subarray(o+8,o+32);o+=32;
   let raw=input.subarray(o,o+n*12);o+=n*12;
   let inds=input.subarray(o,o+2*m);o+=2*m;
   let geom=[...Array(3)].map(()=>Buffer.alloc(2*n)),norms=[...Array(3)].map(()=>Buffer.alloc(n)),paints=Buffer.alloc(n),ao=Buffer.alloc(n);
   for(let k=0;k<n;k++){
    for(let a=0;a<3;a++)geom[a].writeInt16LE(raw.readInt16LE(12*k+2*a)-(k?raw.readInt16LE(12*(k-1)+2*a):0),2*k);
    for(let a=0;a<3;a++)norms[a][k]=raw[12*k+6+a];
    paints[k]=raw[12*k+10];ao[k]=raw[12*k+9];
   }
   let hi=Buffer.alloc(m*2),lo=Buffer.alloc(m);let count=0,max=-1;
   for(let k=0;k<m;k++){
     let v=inds.readUInt16LE(k*2);let dif=max+1-v;
     if(dif<0)throw Error(v);
     if(dif>=255){lo[k]=255;hi.writeUInt16LE(dif,count);count+=2}
     else lo[k]=dif;
     max=Math.max(max,v)
   }
   let pos=[];
   for(let a=0;a<3;a++)for(let q=0;q<2;q++){
    let s=Buffer.alloc(n);for(let k=0;k<n;k++)s[k]=geom[a][k*2+q];pos.push(s)
   }
   const full=Buffer.concat([...pos,...norms,ao,lo,hi.subarray(0,count)]);
   let same=j>=6&&Buffer.compare(shape[j-6],full)===0;shape.push(full);
   let hdr=Buffer.alloc(12);hdr.writeUInt32LE(n);hdr.writeUInt32LE(m,4);hdr.writeUInt32LE(same?0:full.length,8);
   out.push(hdr,p,paints);if(!same)out.push(full);
 }
 let payload=Buffer.concat(out),packed=zlib.deflateSync(payload,{level:9});
 size+=packed.length;console.log(i,payload.length,packed.length);all.push(packed.toString('base64'));
}
console.log('mesh data',size);fs.writeFileSync('model/figures.json',JSON.stringify(all))
