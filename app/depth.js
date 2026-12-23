// Compact meshes. Geometry shared by both sides is decoded once per army.
const courtCache=new Map();
function loadCourt(id){
 if(courtCache.has(id))return courtCache.get(id);
 const raw=inflateShape(Uint8Array.from(atob(figureSource[id]),c=>c.charCodeAt(0))),d=new DataView(raw.buffer,raw.byteOffset,raw.length);
 let o=0,parts=[];
 for(let j=0;j<12;j++){
   const n=d.getUint32(o,true),m=d.getUint32(o+4,true),size=d.getUint32(o+8,true);
   const hdr=Array.from({length:6},(_,k)=>d.getFloat32(o+12+4*k,true));o+=36;
   const materials=raw.slice(o,o+n);o+=n;
   if(!size){parts.push({...parts[j-6],hdr,materials});continue}
   let pos=new Float32Array(n*3),norm=new Float32Array(n*3),ind=new Uint16Array(m);
   for(let q=0;q<3;q++){
    let z=0;
    for(let k=0;k<n;k++){
     z+=((raw[o+k]|(raw[o+k+n]<<8))<<16)>>16;pos[3*k+q]=z/540
    }
    o+=2*n
   }
   for(let q=0;q<3;q++)for(let k=0;k<n;k++)norm[3*k+q]=d.getInt8(o++)/65;
   const ao=raw.slice(o,o+n);o+=n;let hi=o+m,code=0;
   for(let k=0;k<m;k++){
    let dif=raw[o++];if(dif===255){dif=d.getUint16(hi,true);hi+=2}
    ind[k]=code-dif;if(dif===0)code++
   }
   o=hi;parts.push({pos,norm,ind,materials,ao,hdr})
 }
 if(o!==raw.length)throw new Error('Unexpected model size');
 if(courtCache.size>=4)courtCache.delete(courtCache.keys().next().value);
 courtCache.set(id,parts);return parts
}
function courtPalette(id,hdr){
 const j=id<6?id:id===7?4:id===8?2:0,{p,s,hot,acc,all}=courtColors;
 const colors={1:p[j],2:s[j],3:j===4?[.45,.514,.63]:j===2?[.58,.748,.77]:[.91,.505,.123],4:j===2?[.23,.364,.483]:j===4?[.41,.367,.458]:[.493,.216,.054],5:[.052,1.6,2.6],6:[3,.55,.08],7:[.006,.008,.008],14:[.09,1.8,3],15:[3,.88,.12],17:[3,.84,.12],21:acc[j],22:s[j].map(v=>.28*v),23:[2,.11,.004],24:hot[j],25:[5.1,.31,.031],26:[.18,.69,1.08],27:[1.28,.038,.088],28:[.051,.339,.084],29:[4.9,1.76,.147],30:[.003,.002,.008],31:[1,.806,.43],32:hot[j],33:[3.75,3.88,3.15],34:[.774,.775,.662],35:[.15,.72,1.04],36:[1.37,.105,.541],37:[.72,1.53,.081],59:hdr.slice(0,3)};
 const lut=new Float32Array(105*4);
 for(let m=0;m<105;m++){
   let rgb=colors[m]||all[m-41]||s[j];
   let shine=[5,6,14,15,17,23,24,25,29,32,33,37,59].includes(m)?-1:[3,4,21,34,41,42,45,53,55,81,82,83,84,88,89,90,91,94,95].includes(m)?.82:m===2||m===26||m===35?.33:m===1?.115:.052;
   lut.set([rgb[0],rgb[1],rgb[2],shine],m*4)
 }
 return lut
}
function tiltLens(angle,flip,w=1024){
 const a=[41,54,66][angle]*Math.PI/180,sn=Math.sin(a),cs=Math.cos(a),dir=flip?-1:1;
 const dist=14.1,edge=4.38;
 const height=w*.91;
 const lens=(dist-cs*edge)*w*.491/edge;
 const mid=height*.52-.5*lens*sn*edge*(1/(dist-edge*cs)-1/(dist+edge*cs))+w*.008;
 function screenPoint(x,y,z=0){
   let v=y*dir,f=lens/(dist+cs*v-sn*z);
   return [w*.5+dir*x*f,mid-(v*sn+z*cs)*f,f]
 }
 return {w,h:Math.round(height),dir,sn,cs,dist,lens,mid,pt:screenPoint,
 square(i){return screenPoint((i%8)-3.5,3.5-(i>>3))}}
}
function rgbCurve(x){
 if(x<=0)return 0;
 return Math.min(255,Math.sqrt((x*(2.41*x+.187))/(x*(2.28*x+.913)+.368))*255)
}
// Depth-tested, perspective-correct 3D projection and vertex lighting, also available without a GPU.
function drawSculpture(fr,mesh,id,kind,white,xx,yy,move=null){
 const {lens:L,w:width,h:height,sn,cs,dist,mid,dir,rgba,depth,shades,shW}=fr;
 const {pos,norm,ao,materials,ind,hdr}=mesh;
 const n=materials.length,lut=courtPalette(id,hdr);
 let goal=(id<6?[.96,1.30,1.31,1.16,1.46,1.60]:[1,1.32,1.38,1.27,1.48,1.58])[kind];
 let scl=Math.min(id<6?1.05:.865,goal/hdr[3]),sx=id<6?Math.min(.996,.50/hdr[4]):Math.min(.93,.512/hdr[4],(kind===0?.62:.756)/(2*hdr[5]));
 if(id===10&&kind===0)sx=.65;
 let rot=(id<6&&kind===1? (white ? .27:Math.PI+.27) :0);
 if(id>=6)rot=white?.13:-.34;
 const baseZ=move?.height||0;
 if(move){
  rot=move.angle??rot;
  if(move.scale){scl=move.scale;sx=move.scale}
 }
 const offsetX=fr.originX??width*.5;
 let co=Math.cos(rot),si=Math.sin(rot),c=co*dir,e=si*dir;
 let q=new Float32Array(n*9);
 for(let j=0,b=0,a=0;j<n;++j,b+=9,a+=3){
   const x=xx*dir+sx*(pos[a]*c-pos[a+1]*e),y=yy*dir+sx*(pos[a]*e+pos[a+1]*c),z=pos[a+2]*scl+baseZ;
   const layer=dist+y*cs-z*sn,f=L/layer;
   q[b]=offsetX+f*x;q[b+1]=mid-(y*sn+z*cs)*f;q[b+2]=f;
   q[b+3]=shW*(.5+(x+.375*z)/10);q[b+4]=shW*(.5-(y+.474*z)/10);
   let nx=norm[a]*c-norm[a+1]*e,ny=norm[a]*e+norm[a+1]*c,nz=norm[a+2]*sx/scl;
   const len=1/Math.sqrt(.000001+nx*nx+ny*ny+nz*nz);nx*=len;ny*=len;nz*=len;
   let vx=-x,vy=-dist*cs-y,vz=dist*sn-z;
   const mlen=1/Math.sqrt(vx*vx+vy*vy+vz*vz);vx*=mlen;vy*=mlen;vz*=mlen;
   let d=nx*vx+ny*vy+nz*vz;
   if(d<0){nx=-nx;ny=-ny;nz=-nz;d=-d}
   const rx=2*d*nx-vx,ry=2*d*ny-vy,rz=2*d*nz-vz;
   const k=Math.max(0,-.402*nx-.442*ny+.80*nz),rim=Math.max(0,.35*nx+.74*ny+.573*nz),fill=Math.max(0,.873*nx-.166*ny+.447*nz);
   let hi=Math.max(0,-.402*rx-.442*ry+.8*rz),side=Math.max(0,.35*rx+.74*ry+.573*rz),top=Math.max(0,.873*rx-.166*ry+.447*rz);
   let glint;
   if(move){
    const h2=hi*hi,h4=h2*h2,h8=h4*h4,h16=h8*h8,h32=h16*h16,h64=h32*h32;
    const t2=top*top,t4=t2*t2,t8=t4*t4,t16=t8*t8;
    glint=3.7*h16*h2+3.8*h64*h64*h2+3.3*t16*t16*t16+.44*Math.max(0,rz)
   }else glint=3.7*Math.pow(hi,18)+3.8*Math.pow(hi,130)+3.3*Math.pow(top,48)+.44*Math.max(0,rz);
   const side2=side*side,side4=side2*side2,side8=side4*side4,side16=side8*side8,grazing=1-d;
   const frost=6.8*side16*side16*side8+.57*grazing*grazing*grazing;
   const sky=.058+.35*Math.max(0,rz)+.47*Math.max(0,1-12*Math.abs(rz-.3))+.107*Math.sin(ry*17);
   const m=materials[j]*4,metal=lut[m+3],am=(materials[j]===2?.59:1)*Math.min(1,.185+.084*ao[j])*(z<.09?.57+4.5*z:1);
   const tint=metal>.5?.71:1,bodyLight=(.162+.052*nz+1.02*k+.14*rim+.22*fill);
   for(let h=0;h<3;h++){
    let pigment=lut[m+h];
    let out=metal<0?pigment*1.27:am*(tint*pigment*(bodyLight+(h===0?.22*k+.13*fill:h===1?.17*rim:.37*rim-.13*k))+
     metal*(metal>.5?pigment:1)*(sky+(1-.13*h)*glint+(.44+h*.31)*frost));
    q[b+5+h]=rgbCurve(out)
   }
 }
 // Rasterize into a supersampled depth buffer and a separate light-space shadow mask.
 for(let idx=0;idx<ind.length;idx+=3){
   const i=ind[idx]*9,j=ind[idx+1]*9,k=ind[idx+2]*9;
   for(let proj=0;proj<(move?1:2);proj++){
    const t=3*proj,ax=q[i+t],ay=q[i+t+1],dx=q[j+t]-ax,dy=q[j+t+1]-ay,ex=q[k+t]-ax,ey=q[k+t+1]-ay;
    const det=dx*ey-dy*ex;if(det<.004&&det>-.004)continue;
    const width1=proj?shW:width;
    const minX=Math.max(0,Math.ceil(ax+Math.min(0,dx,ex)-.5)),maxX=Math.min(width1-1,Math.floor(ax+Math.max(0,dx,ex)-.5));
    const minY=Math.max(0,Math.ceil(ay+Math.min(0,dy,ey)-.5)),maxY=Math.min((proj?shW:height)-1,Math.floor(ay+Math.max(0,dy,ey)-.5));
    if(minX>maxX||minY>maxY)continue;
    const ux=ey/det,uy=-ex/det,vx=-dy/det,vy=dx/det;
    for(let y=minY;y<=maxY;y++){
     let p=y*width1+minX,u=(minX+.5-ax)*ux+(y+.5-ay)*uy,v=(minX+.5-ax)*vx+(y+.5-ay)*vy;
     for(let x=minX;x<=maxX;x++,u+=ux,v+=vx,p++){
      if(u<-.000001||v<-.000001||u+v>1.000001)continue;
      if(proj){if(!shades[p])fr.shadowed.push(p);shades[p]=1;continue}
      const l=1-u-v,z=l*q[i+2]+u*q[j+2]+v*q[k+2];
      if(z<depth[p])continue;
      if(!depth[p])fr.touched.push(p);if(move&&fr.owner)fr.owner[p]=move.side;depth[p]=z;const o=p*4;
      rgba[o]=l*q[i+5]+u*q[j+5]+v*q[k+5];rgba[o+1]=l*q[i+6]+u*q[j+6]+v*q[k+6];rgba[o+2]=l*q[i+7]+u*q[j+7]+v*q[k+7];rgba[o+3]=255;
     }
    }
   }
 }
}
function flatShadow(mask,w,radius){
 const scratch=new Float32Array(w*w);
 for(let y=0;y<w;y++){
  let sum=0,a=y*w;
  for(let i=0;i<radius;i++)sum+=mask[a+i];
  for(let x=0;x<w;x++){if(x+radius<w)sum+=mask[a+x+radius];if(x>radius)sum-=mask[a+x-radius-1];scratch[x*w+y]=sum/(2*radius+1)}
 }
 for(let x=0;x<w;x++){
  let sum=0,a=x*w;
  for(let i=0;i<radius;i++)sum+=scratch[a+i];
  for(let y=0;y<w;y++){if(y+radius<w)sum+=scratch[a+y+radius];if(y>radius)sum-=scratch[a+y-radius-1];mask[y*w+x]=sum/(2*radius+1)}
 }
}
const depthCache=new Map();
function tableView(options,texture){
 const {armies,angle,flip,position,theme,high,letters,coords,hints,makeCanvas}=options;
 const key=JSON.stringify([armies,angle,flip,position,theme,letters,coords,options.quality,!!options.stage]);
 if(depthCache.has(key))return depthCache.get(key);
 const w=[540,688,864,1152][options.quality??2],shW=w/2,cam=tiltLens(angle,flip,w),{h,pt,dir,mid,dist,lens,sn,cs}=cam;
 const canvas=makeCanvas(w,h),g=canvas.getContext('2d'),field=g.createImageData(w,h);
 const fr={...cam,rgba:field.data,depth:new Float32Array(w*h),shades:new Float32Array(shW*shW),shW};
 const rgb=field.data,[name,light,dark,trim,pattern]=themes[theme];
 
 const shade=fr.shades;
 const stones=[];
 if(position){
   for(let i=0;i<64;i++){
    let pc=position[i];if(!pc)continue;
    let white=pc>0,kind=Math.abs(pc)-1,id=armies[white?0:1],x=(i%8)-3.5,y=3.5-(i>>3);
    const mesh=loadCourt(id)[kind+(white?6:0)];
    stamp(fr,mesh,id,kind,white,x,y,angle);
    stones.push([x,y,white,kind,i])
   }
   flatShadow(shade,shW,2);flatShadow(shade,shW,2)
 }
 const p=(x,y,z=0)=>pt(x*dir,y*dir,z),square=(r,z=0)=>[p(-r,r,z),p(r,r,z),p(r,-r,z),p(-r,-r,z)];
 const path=(points,fill,stroke,lw=1)=>{g.beginPath();for(const a of points)g.lineTo(a[0],a[1]);g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.lineWidth=lw;g.strokeStyle=stroke;g.stroke()}};
 let glow=g.createLinearGradient(0,0,w,0);['#714023','#eed09c','#9a6736','#e5bf82','#694123','#ffdb98','#784728'].forEach((v,i)=>glow.addColorStop(i/6,v));
 let casing=g.createLinearGradient(0,0,w,0);['#271c19','#5d3a2d','#291915','#492918','#341e18','#734732','#211412'].forEach((v,i)=>casing.addColorStop(i/6,v));
 g.save();g.shadowColor='#000e';g.shadowBlur=35;g.shadowOffsetY=26;
 path(square(4.32,-.285),'#0b080b');g.restore();
 for(let [r,z,c,edge] of [[4.30,-.303,'#160f10','#311d14'],[4.34,-.268,glow,'#ecd094'],[4.34,-.233,'#261d19','#462e24'],[4.31,-.183,casing,'#60432c'],[4.34,-.112,'#3e2921','#0f0904'],[4.38,-.063,glow,'#a47743'],[4.38,-.02,'#39261b','#fff0c3'],[4.34,.009,casing,trim],[4.292,.012,pattern==='wood'?casing:'#15202c','#906737'],[4.055,.01,glow,'#150d09'],[4.023,.006,'#21150d','#f1d19b']]){
   path(square(r,z),c,edge,2)
 }
 for(let x of [-4.17,4.17])for(let y of [-4.17,4.17]){
  path([[0,.14],[.14,0],[0,-.14],[-.14,0]].map(([a,b])=>p(x+a,y+b,.014)),glow,'#533117',1.2);
  path([[0,.066],[.066,0],[0,-.066],[-.066,0]].map(([a,b])=>p(x+a,y+b,.015)),trim);
 }
 if(coords){
  for(let i=0;i<8;i++){
    let col=flip?7-i:i,rk=flip?i+1:8-i;
    for(let [x,y,symbol] of [[i-3.5,-4.171,'abcdefgh'[col]],[i-3.5,4.171,'abcdefgh'[col]],[-4.168,3.5-i,rk],[4.168,3.5-i,rk]]){
     const [xx,yy,fac]=p(x,y,.02);g.fillStyle='#f3d5a0';g.textAlign='center';g.textBaseline='middle';g.font=(fac*.196)+'px BodyB';g.fillText(symbol,xx,yy)
    }
  }
 }
 // Place the same board material used by the flat view on the playing surface.
 if(materialID!==theme){
 const buff=makeCanvas(1040,1040),ink=buff.getContext('2d');texture(ink);
 material=ink.getImageData(8,8,1024,1024).data; materialID=theme;
 }
 const tex=material;
 for(let v=0;v<h;v++){
   const t=(mid-v-.5)/lens,by=t*dist/(sn-t*cs);
   if(Math.abs(by)>4)continue;
   const f=(dist+cs*by)/lens,row=Math.min(1023,Math.max(0,Math.floor((4-by*dir)*128)))*1024;
   let left=Math.max(0,Math.ceil(w/2-4/f-.5)),right=Math.min(w-1,Math.floor(w/2+4/f-.5));
   for(let x=left;x<=right;x++){
    const o=4*(v*w+x);if(rgb[o+3])continue;
    const bx=(x+.5-w*.5)*f,ix=Math.min(1023,Math.max(0,Math.floor((4+bx*dir)*128))),src=(row+ix)*4;
    const sh=shade[Math.floor((5-by)*shW*.1)*shW+Math.floor((bx+5)*shW*.1)];
    let u=bx*dir+4,tt=4-by*dir,dx=u%1-.5,dy=tt%1-.5,r=dx*dx+dy*dy;
    let pc=position&&position[Math.floor(u)+8*Math.floor(tt)];
    let contact=pc?.64*Math.max(0,1-4.58*r)**2:0;
    let normal=(1-.45*sh-contact)*(1.008-.005*bx*bx-.024*bx+.012*by);
    let line=Math.max(Math.abs(dx),Math.abs(dy));normal*=line>.483?line>.493?.68:dy>0||dx>0?.96:1.09:1;
    let spec=(1.8+Math.max(0,1.6-.25*(bx+2.6)**2)*4.1)*(1+by*.18);
    for(let ch=0;ch<3;ch++)rgb[o+ch]=tex[src+ch]*normal+spec;
    rgb[o+3]=255
   }
 }
 let layer=makeCanvas(w,h);layer.getContext('2d').putImageData(field,0,0);g.drawImage(layer,0,0);
 for(let [x,y,white,kind,index] of stones){
  if(letters&&kind!==0){
    const [a,b,f]=pt(x-dir*.266,y-dir*.24,.015);
    const radius=Math.max(w*.014,f*.145);
    g.beginPath();g.arc(a,b,radius,0,Math.PI*2);
    g.fillStyle=white?'#fff7df':'#0b1a28';g.fill();g.strokeStyle=white?'#4d3721':'#ffe7ae';g.lineWidth=2;g.stroke();
    g.font=radius*1.43+'px BodyB';g.fillStyle=white?'#111927':'#fff4d5';g.textAlign='center';g.textBaseline='middle';g.fillText('PNBRQK'[kind],a,b+1)
  }
 }
 const res={canvas,cam,depth:options.stage?fr.depth:null};
 if(depthCache.size>=3)depthCache.delete(depthCache.keys().next().value);depthCache.set(key,res);return res
}

// Project each mesh once at a given square and angle. Retaining depth and
// light-space indices keeps occlusion and shadows correct after every move.
const stamps=new Map()
let scratch,material,materialID
function stamp(frame,mesh,id,kind,white,x,y,angle){
 const {w,h,shW,dir}=frame, key=[w,dir,angle,id,kind,white,x,y].join('/')
 let item=stamps.get(key)
 if(!item){
  if(scratch?.w!==w) scratch={w,rgba:new Uint8ClampedArray(4*w*h),depth:new Float32Array(w*h),shades:new Uint8Array(shW*shW)}
  const touched=[],shadowed=[];
  drawSculpture({...frame,...scratch,touched,shadowed},mesh,id,kind,white,x,y)
  const rgb=new Uint32Array(scratch.rgba.buffer)
  item={index:Uint32Array.from(touched),color:Uint32Array.from(touched,i=>rgb[i]),z:Float32Array.from(touched,i=>scratch.depth[i]),shadow:Uint32Array.from(shadowed)}
  for(let i of touched)scratch.depth[i]=0
  for(let i of shadowed)scratch.shades[i]=0
 }else stamps.delete(key)
 if(stamps.size>=80)stamps.delete(stamps.keys().next().value)
 stamps.set(key,item)
 const dst=new Uint32Array(frame.rgba.buffer),{index,z,color,shadow}=item
 for(let i=0;i<index.length;i++){
  const p=index[i];if(z[i]>=frame.depth[p]){dst[p]=color[i];frame.depth[p]=z[i]}
 }
 for(let p of shadow)frame.shades[p]=1
}
