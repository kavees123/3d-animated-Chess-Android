// Rebuild the extra 3D rig atlases. Run with Node, sharp, GCC, and Embree 4.
// Optional arguments select a particular family (1..3), then army, role and side.
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync:run}=require('child_process'),sharp=require('sharp');
const base=path.resolve(__dirname,'..'),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'duel-'));
const [group,army,kind,side]=process.argv.slice(2);
const w=288,h=320,frames=25;
const animation=`
float guardPose,loadPose,attackPose,staggerPose,kneelPose;
void combatRigPose(int frame){
 auto pulse=[&](int i){return max(0.f,1.f-abs(frame-i)*.25f);};
 guardPose=pulse(4);loadPose=pulse(8);attackPose=pulse(12);
 staggerPose=pulse(20);kneelPose=pulse(24);
}
void pivot(int start,V centre,V axis,float pitch){
 for(int i=start;i<g.vs.size();i++){
  g.vs[i]=centre+rot(g.vs[i]-centre,axis,pitch);
  g.ns[i]=rot(g.ns[i],axis,pitch);
 }
}
void arms(int j,int start,int grip,V shoulder,V wrist,bool low,bool shielded){
 float effort=shielded?.51f:1.f;
 float cut=(j<0?.92f:1.08f)*attackPose;
 float sweep=effort*(-.68f*guardPose-.92f*loadPose-1.135f*cut+.26f*staggerPose+.115f*kneelPose);
 float twist=effort*(low?(-.19f*guardPose-.474f*loadPose-.13f*cut):(.45f*guardPose+.78f*loadPose+2.29f*cut));
 pivot(grip,ob.map(wrist),ob.ey,twist);
 pivot(start,ob.map(shoulder),ob.ey,sweep);
 pivot(start,ob.map(shoulder),ob.ez,j*effort*(.57f*loadPose-.23f*attackPose+.57f*staggerPose));
}
void flap(int j,int start){
 float beat=.34f*guardPose+.52f*loadPose-.78f*attackPose+.43f*staggerPose-.37f*kneelPose;
 pivot(start,ob.map({-.17f,.106f*j,1.16f}),ob.ex,j*beat*.37f);
 pivot(start,ob.map({-.17f,.106f*j,1.16f}),ob.ez,-j*beat);
}
void torso(char role){
 float yaw=.16f*guardPose-.413f*loadPose+.37f*attackPose+.22f*staggerPose;
 if(role=='r'&&court!=12&&court!=13)yaw*=2.7f;
 const float scale=role=='p'?.85f:1.f;
 V axis=ob.ey;
 for(int i=0;i<g.vs.size();i++){
   V p=g.vs[i];float z=p.z/scale,u=smooth(.06f,.776f,z),bend=smooth(.24f,.933f,z);
   float crouch=.072f*guardPose+.127f*loadPose+.053f*attackPose+.33f*kneelPose;
   float pitch=.092f*guardPose-.209f*loadPose+.332f*attackPose-.34f*staggerPose+.55f*kneelPose;
   float step=.106f*guardPose-.058f*loadPose+.192f*attackPose-.15f*staggerPose;
   float trail=.147f*attackPose-.055f*loadPose;
   float slide=trail*(dot(p,ob.ey)>.0f?1.f:-.82f)*(1.f-u);
   V hub=Z*.629f*scale;
   p=hub+rot(p-hub,axis,bend*pitch);
   p+=ob.ex*(step*u+slide)-Z*(u*scale*crouch);
   g.vs[i]=rot(p,Z,yaw*u);
   g.ns[i]=rot(rot(g.ns[i],axis,bend*pitch),Z,yaw*u);
 }
}
void clearBase(){g.vs.clear();g.ns.clear();g.fs.clear();g.mats.clear();ob.pos=0;}
`;
async function main(){
 for(const n of [3,2,1]){
  if(group&&group!=n)continue;
  const src=path.join(base,'tools','mock','faction'+n),head=[null,'realms.h','pieces.h','dusk.h'][n];
  let cpp=fs.readFileSync(src+'/sprites.cpp','utf8'),body=fs.readFileSync(src+'/'+head,'utf8');
  const patch=(before,after)=>{if(!body.includes(before))throw Error('Source changed: '+before);body=body.replace(before,after)};
  // Connect all parts of each weapon and gauntlet before rotating its shoulder.
  if(n===3){
   patch('ob.look(-1.245);','ob.look(-.855f);');patch('ob.look(-1.213f);','ob.look(-.734f);');
   patch('if(n&&!h){hound','clearBase();if(n&&!h){hound');
   patch('float w=p?.68','int wingFirst=g.vs.size();float w=p?.68');
   patch(' }\n if(h&&(king||q||b))',' flap(j,wingFirst);}\n if(h&&(king||q||b))');
   patch('link(shoulder,elbow','int startArm=g.vs.size();link(shoulder,elbow');
   patch('ball(wrist,.079*width,a);','ball(wrist,.079*width,a);int grip=g.vs.size();');
   patch('else ember(v-Z*.12,.113,.342,FLARE);\n  }','else ember(v-Z*.12,.113,.342,FLARE);\n  } arms(j,startArm,grip,shoulder,wrist,p||king,j>0);');
   patch('dogface(c,.83,-1.331f+.39f*j);','dogface(c,.83,-.937f+.39f*j);');
   patch('dogface({.07,0,1.398},1.045,-1.209f);','dogface({.07,0,1.398},1.045,-.669f);');
   patch('ball({.227,0,-.229},V(.25,.163,.078),armor,20,12,.082);','ball({.227,0,-.229-.119f*attackPose-.053f*loadPose},V(.25,.163,.078),armor,20,12,.082+.32f*attackPose);');
  }else if(n===2){
   patch('pedestal(white,machine,p);','pedestal(white,machine,p);clearBase();ob.look(-.824f);');
   patch('link(sh,el,.115','int startArm=g.vs.size();link(sh,el,.115');
   patch('socket(hand,.082,shell);','socket(hand,.082,shell);int grip=g.vs.size();');
   body=body.trim().replace(/\}\s*\}\s*\}$/,'} arms(j,startArm,grip,sh,hand,false,(machine&&j<0&&n)||(j>0&&b));}}');
   patch('for(int l=0;l<9;l++){','int wingFirst=g.vs.size();for(int l=0;l<9;l++){');
   patch('V foot(.092,j*.145,.094);','flap(j,wingFirst);V foot(.092,j*.145,.094);');
   patch('staff(fist,1.512);','int grip=g.vs.size();staff(fist,1.512);pivot(grip,ob.map(fist),ob.ey,1.23f*attackPose-.41f*loadPose);');
   patch('wheel({.415,0,.703},.286,edge,12,true);','int wheel0=g.vs.size();wheel({.415,0,.703},.286,edge,12,true);pivot(wheel0,ob.map({.415,0,.703}),ob.ex,2*attackPose-loadPose);');
  }else{
   patch('ob.look(-1.29);','clearBase();ob.look(-.81f);');
   patch('link(arm,elbow,.097','int startArm=g.vs.size();link(arm,elbow,.097');
   patch('if(j<0){\n    if(king&&sea)','int grip=g.vs.size();if(j<0){\n    if(king&&sea)');
   patch('if(queen)crescent(gem,.174,border,.012);\n  }','if(queen)crescent(gem,.174,border,.012);\n  } arms(j,startArm,grip,arm,hand,pawn||kn,j>0);');
   patch('V c(.214,.607*j,.807+j*.047);','int claw=g.vs.size();V c(.214,.607*j,.807+j*.047);');
   patch('c+V(.023,h*.062,.398)},{.098,.081,.003},scale1,14);','c+V(.023,h*.062,.398)},{.098,.081,.003},scale1,14);pivot(claw,ob.map({.22,.276*j,.49}),ob.ey,.92f*attackPose-.47f*loadPose-.26f*guardPose);');
   patch('for(int i=0;i<8;i++)tendril({.012,0,1.386},i);','for(int i=0;i<8;i++){int a=g.vs.size();tendril({.012,0,1.386},i);pivot(a,ob.map({.012,0,1.386}),ob.ey,-.53f*attackPose+.215f*loadPose);}');
  }
  cpp=cpp.replace('#include "'+head+'"',()=>animation+'\n'+body)
    .replace('layout(.12);','layout(.12);combatRigPose(frame);').replace('else cam.setup(V(.353,0,1.075),0,.109f,3.019f,9.5f);',`else {
       torso(role);
       const bool extended=(court==11||court==14)&&(role=='n'||role=='k'||role=='b');
       cam.setup(V(extended?.342f:.185f,0,.972f),0,.084f,extended?2.99f:2.81f,9.5f);
     }`)
    .replace('i<=54','i<25').replace('threads=3','threads=2');
  const binary=tmp+'/render'+n;
  fs.writeFileSync(binary+'.cpp',cpp);
  run('g++',['-I',src,'-O3','-march=native','-ffast-math','-std=c++17','-fopenmp','-Wno-narrowing','-w','-o',binary,binary+'.cpp','-l:libembree4.so.4'],{stdio:'inherit'});
  for(let a of [null,[9,10],[11,14],[12,13]][n])for(let r of 'npkbqr')for(let s of [1,0]){
   if((army&&a!=army)||(kind&&r!=kind)||(side&&s!=side))continue;
   const start=Date.now(),name='action'+a+r+s,raw=run(binary,[w,h,process.env.COMBAT_SAMPLES||2,a,2,r,s],{maxBuffer:17000000,env:{...process.env,OMP_NUM_THREADS:'3'}});
   if(raw.length!==w*h*4*frames)throw Error('short render '+name);
   const buf=Buffer.alloc(raw.length);let edges=0;
   for(let i=0;i<frames;i++)for(let y=0;y<h;y++){
    let off=(i*h+y)*w*4;
    raw.copy(buf,4*w*((Math.floor(i/5)*h+y)*5+i%5),off,off+4*w);
    if(raw[off+3]||raw[off+4*w-1])edges++;
    if(y===0||y===h-1)for(let j=3;j<4*w;j+=4)if(raw[off+j])edges++;
   }
   const art=await sharp(buf,{raw:{width:w*5,height:h*5,channels:4}}).webp({quality:85,effort:2,alphaQuality:87}).toBuffer();
   fs.writeFileSync(path.join(base,'art',name+'.webp'),art);
   console.log(name,Date.now()-start,'ms',art.length,'bytes',edges,'edge pixels');
  }
 }
}
main().finally(()=>fs.rmSync(tmp,{recursive:true,force:true}));
