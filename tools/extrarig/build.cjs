// Reproduce the skeletons from the mesh source used for the board. Record
// compressed vertex intervals at each sculpted joint, never duplicate meshes.
const fs=require('fs'),path=require('path'),cp=require('child_process');
const base=path.resolve(__dirname,'../..'),read=p=>fs.readFileSync(p,'utf8');
const work=base+'/work/extrarig';fs.mkdirSync(work,{recursive:true});
const load=new Function(read(base+'/app/models.js')+'\n'+read(base+'/app/depth.js')+'\nreturn loadCourt')();
const skeletons=[];
const joint=`
struct RigMark {size_t start; string name;V centre;int side;};
vector<RigMark> marks;
void mark(string name,V center=V(0),int side=0){marks.push_back({g.vs.size(),name,center,side});}
`;
const code=`
struct B {int at;string name;V c;int side;};
void writeModel(bool white,char kind){
   map<pair<U,int>,int> memo;
   vector<B> bands;
   int count=0,idx=-1;
   auto add=[&](U a,int m){
     auto key=make_pair(a,m);bool hard=len2(g.ns[a])<.00001f;
     if(!hard&&memo.count(key))return;
     if(!hard)memo[key]=count;
     while(idx+1<(int)marks.size()&&marks[idx+1].start<=a){
       auto &item=marks[++idx];
       bands.push_back({count,item.name,item.centre,item.side});
     }
     if(idx>=0&&a<marks[idx].start){cerr<<"non-monotonic";exit(3);}
     count++;
   };
   for(size_t i=0;i<g.fs.size();i++){
      auto f=g.fs[i];V p=g.vs[f.a],q=g.vs[f.b],r=g.vs[f.c];
      if(len2(cross(q-p,r-p))<1e-12)continue;
      int mat=g.mats[i];add(f.a,mat);add(f.b,mat);add(f.c,mat);
   }
   cout<<"["<<count<<","<<ob.pos.z<<","<<ob.size<<","<<atan2(ob.ex.y,ob.ex.x);
   for(auto &b:bands)cout<<",["<<b.at<<",\\""<<b.name<<"\\","<<b.side<<","<<b.c.x<<","<<b.c.y<<","<<b.c.z<<"]";
   cout<<"]"<<endl;marks.clear();rtcReleaseScene(sc);
}
`;
for(const group of [1,2,3]){
 const dir=base+'/tools/views/model/'+group,head=['','realms.h','pieces.h','dusk.h'][group];
 let body=read(dir+'/'+head),cpp=read(dir+'/export.cpp');
 function mark(p,text){if(!body.includes(p))throw Error(p);body=body.replace(p,text+p)}
 if(group===1){
   mark('if(k==\'r\')tower();','mark("torso");');
   mark('skull({.356,0,.536}', 'mark("skull",{.356,0,.536});');
   mark('for(int i=0;i<10;i++){V v=horiz(i*twopi/10);spike','mark("flame");');
   mark('ball({-.098,0,1.477}', 'mark("kraken",{0,0,1.22});');
   mark('float a=k*twopi/8;', 'mark("tentacle",c,k);');
   mark('V c(.214,.607*j,.807+j*.047);','mark("claw",{.22,.276*j,.49},j);');
   mark('for(int i=0;i<4;i++){\n   float f=i/3.f;', 'mark("torso");');
   mark('emblem({.331,0,.566}', 'mark("torso");');
   mark('V leg(.037*j', 'mark("leg",{.072f+j*.066f,.212f*j,.452f},j);');
   mark('lathe(0,{{.59,.145}', 'mark("torso");');
   mark('V neck(0,0,1.296)', 'mark("head",{0,0,1.30});');
   mark('link(arm,elbow,.097','mark("arm",arm,j);');
   mark('link(elbow,hand,.086','mark("fore",elbow,j);');
   mark('ball(arm,V(.156','mark("pad",arm,j);');
   mark('if(j<0){\n    if(king&&sea)','mark("grip",hand,j);');
 }else if(group===2){
   mark("if(k=='r'){tower(machine);return;}","mark(\"torso\");");
   mark('V c(-.123,j*.319,.448);','mark("cannon",{-.123f,j*.319f,.493f},j);');
   mark('box({.296,0,.685}', 'mark("torso");');
   mark('wheel({.415,0,.703}', 'mark("wheel",{.415,0,.703});');
   mark('ring(Z*.26,.291', 'mark("torso");');
   mark('float sz=.536-.072*i','mark("tier",{0,0,0},i);');
   mark('for(int l=0;l<9;l++){','mark("wing",{-.17,.106f*j,1.16},j);');
   mark('V foot(.092,j*.145,.094);','mark("torso");');
   mark('ball(head,{.221,.252,.243}', 'mark("head",{0,0,1.21});');
   mark('wheel(V(.239,0,.947)', 'mark("torso");');
   mark('V fist(.287,-.466,.886);','mark("arm",{.072,-.204,1.091},-1);');
   mark('staff(fist,1.512);','mark("grip",fist,-1);');
   mark('link(hip,knee,.108','mark("leg",knee,s);');
   mark('if(q||b||king){\n  kilt','mark("torso");');
   mark('if(machine)robotHead(head,k);','mark("head",{0,0,1.219});');
   mark('link(sh,el,.115', 'mark("arm",sh,j);');
   mark('link(el,hand,q||b?', 'mark("fore",el,j);');
   mark('if(machine){\n      for(int l=0;l<3;l++){', 'mark("pad",sh,j);');
   mark('socket(hand,.082,shell);','mark("grip",hand,j);');
 }else{
   mark('if(n&&!h){hound', 'mark("torso");');
   mark('float w=p?.68', 'mark("wing",{-.17,.106f*j,1.16},j);');
   mark('if(h&&(king||q||b))', 'mark("torso");');
   mark('link(hip,knee,.127', 'mark("leg",knee,j);');
   mark('if(robe||king){\n  int n=24;', 'mark("torso");');
   mark('if(!robe)helmet(head,k,h,white);','mark("head",{0,0,1.39});');
   mark('link(shoulder,elbow,.128', 'mark("arm",shoulder,j);');
   mark('link(elbow,wrist,.112f', 'mark("fore",elbow,j);');
   mark('ball(shoulder,V(.152', 'mark("pad",shoulder,j);');
   mark('ball(wrist,.079','mark("grip",wrist,j);');
   mark('ball(0,V(.304,.271,.323)','mark("dog",c,c.y>0?1:c.y<0?-1:0);');
   mark('ball({.227,0,-.229}', 'mark("jaw",c,c.y>0?1:c.y<0?-1:0);');
   mark('for(int j:{1,-1}){\n   V a(-.099','mark("dog",c,c.y>0?1:c.y<0?-1:0);');
   mark('for(int i:{1,-1}){\n    V shoulder', 'mark("torso");');
   mark('for(int i=-2;i<=2;i++)ember', 'mark("torso");');
 }
 cpp=cpp.replace('#include "'+head+'"',()=>joint+body).replace('#include "../pack.cpp"',()=>code);
 const f=work+'/bones'+group;
 fs.writeFileSync(f+'.cpp',cpp);
 cp.execFileSync('g++',['-I',dir,'-O2','-ffast-math','-march=native','-fopenmp','-w','-std=c++17','-o',f,f+'.cpp','-l:libembree4.so.4'],{stdio:'inherit'});
 for(const id of [null,[9,10],[11,14],[12,13]][group]){
   let rows=cp.execFileSync(f,['256','310','1',id,1],{encoding:'utf8'}).trim().split('\n').map(a=>JSON.parse(a));
   const parts=load(id);
   for(const [i,row] of rows.entries()){
     if(parts[i].materials.length!==row[0])throw new Error('Inconsistent rig '+id+' '+i+' mesh '+parts[i].materials.length+' rig '+row[0]);
     if(i>=6&&JSON.stringify(row)!==JSON.stringify(rows[i-6]))throw Error('Side mismatch '+id+' '+i);
   }
   if(id===13)rows[1][3]=-1.213;
   skeletons[id-9]=rows.slice(0,6);
   console.log('Army',id,'validated all 12 meshes')
 }
}
const output='const extraJoints='+JSON.stringify(skeletons)+';\n';
fs.writeFileSync(base+'/app/extrarig.js',output+read(__dirname+'/deform.js'));
