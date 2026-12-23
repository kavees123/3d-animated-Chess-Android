#pragma once
#include "light.h"
enum WarriorMaterial {STEEL=41, PLATE, CLOTH,HEM, GILT, SKIN, HAIR, LEATHER, EYES, INK,LIGHTSKIN,DARKSKIN,SILVER,RED, IVORY, LIPS,DARKHAIR, SNOW, GEM, PLUME, WOOD, CHAIN, SCLERA, SASH};
V metal(V p,V q,float a){return p*(1.f-a)+q*a;}
bool team=true,boardPose=false;
char role;
struct Key{float hip,knee,lean,reach,hand,blade,def,dy,turn,fall;};
const Key poses[]={
 {0,0,.012,.36,.966,1.21,.31,.90,0,0},
 {-.047,.061,-.085,.51,1.06,1.024,.47,1.1,.18,0},
 {-.114,.09,-.22,.025,1.571,2.27,.19,1.07,-.27,0},
 {.158,.142,.311,.754,1.058,.057,.37,.9,.26,0},
 {0,0,.012,.36,.966,1.21,.31,.90,0,0},
 {-.046,.036,-.156,.322,.85,.921,.232,.83,-.082,0},
 {-.09,.358,.534,.27,.123,-.14,.295,.184,.227,1}
};
Key pose(int frame){
 int j=min(frame/9,5);float t=(frame-9*j)/9.f;
 Key k;
 auto q=(float*)&k;auto f=(const float*)&poses[j],e=(const float*)&poses[j+1];
 for(int i=0;i<10;i++)q[i]=ler(f[i],e[i],t);
 if(frame==0&&boardPose){k.blade=1.768;k.reach=.329f;k.hand=.804f;k.def=.286f;k.dy=.814f;}
 return k;
}
void link(V a,V b,float r,float end,int mat,int n=13){
 V d=b-a;tube({a,a+d*.07f,b-d*.12f,b},{r*.70f,r,end,end*.85f},mat,n,1);
}
void cuff(V a,V b,float fraction,float rad,int m){
 V c=ler(a,b,fraction),v=.017f*norm(b-a);
 link(c-v,c+v,rad,rad,m,15);
}
V hinge(V a,V b,V dir,float length){
 V c=norm(b-a),d=norm(dir-c*dot(dir,c));return .5f*(a+b)+d*sqrtf(max(.0005f,length*length-.25f*len2(a-b)));
}
#include "court.h"
void person(char k,bool white,int frame,bool onBase=false){
 role=k;team=white;boardPose=onBase;Key pose0=pose(frame);Key &s=pose0;
 bool p=k=='p',r=k=='r',n=k=='n',b=k=='b',q=k=='q',king=k=='k',robe=b||q;
 bool magic=court==7, school=court==8,mage=(magic&&(b||q||king||p))||school;
 if(mage)robe=true;
 float scaleW=q?.87f:r?1.24f:p?.93f:1;
 int armor=white?IVORY:PLATE,mt=white?GILT:SILVER,cloth=white?CLOTH:RED;
 int hair=king?(white?SNOW:DARKHAIR):b?SNOW:q?(white?HAIR:DARKHAIR):DARKHAIR;
 int flesh=k=='r'||(white&&k=='b')?DARKSKIN:(k=='n'||k=='k')?SKIN:LIGHTSKIN;
 if(mage){
  cloth=magic?(white?(q?AZURE:LAGOON):(q?WINE:VIOLET)):(white?(king?AZURE:SAFFRON):(king?PLUM:WINE));
  armor=magic?(white?DAWN:SABLE):white?RAIN:ONYX;
  mt=white?GILT:school?GILT:SILVER;
  if(school)hair=p?(white?VERMILLION:BEARD):n?(white?DARKHAIR:SNOW):r?SKIN:q?(white?HAIR:ORCHID):king?(white?SNOW:BEARD):white?DARKHAIR:HAIR;
  else hair=q?(white?SNOW:ORCHID):p?(white?BEARD:VERMILLION):SNOW;
 }else if(magic){cloth=white?LAGOON:VIOLET;armor=white?SILVER:PLATE;}
 Object root=ob;
 if(onBase){
  body=white?STONE:OBSIDIAN;trim=white?GOLD:BRONZE;closepiece=true;
  plinth(.96f);ob.pos+=Z*.249;ob.size*=mage?(p?.722f:.772f):.846f;root=ob;
 }
 V pelvis(s.hip,0,.81f-s.knee);
 V spine=rot(Z,Y,s.lean);
 V side=rot(Y,Z,s.turn);
 V forward=norm(cross(side,spine));
 V shoulder=pelvis+.511f*spine;
 V collar=shoulder+.056f*spine;
 V neck=collar+.086f*spine;
 for(int j:{-1,1}){
  float leg=j;bool f=j==1;
  V hip=pelvis+Y*(.093*leg);
  V heel=V(leg*(.165f+.085f*ssm(s.knee*7))+(f?.036f:-.023f),.131*leg,.078f);
  V knee=hinge(hip,heel,V(.8f,.32f*leg,.09),.396f);
  if(s.fall>0&&!f)knee=ler(knee,V(-.048,-.143,.109),s.fall);
  link(hip,knee,.102*scaleW,.075*scaleW,CHAIN);
  link(knee,heel,.089,.058,LEATHER);
  link(ler(heel,knee,.173f),ler(heel,knee,.813f),.068,.097,armor);
  cuff(heel,knee,.218,.073,mt);cuff(heel,knee,.796,.092,mt);
  ball(knee+X*.03,V(.085,.095,.102),STEEL,12,8);
  ball(knee+.092*X,V(.041,.07,.084),mt,10,7);
  ball(heel+X*.043-Z*.017,V(.131,.079,.072),LEATHER,16,8);
  ball(heel+X*.098-Z*.025,V(.113,.077,.048),armor,18,8,.08);
  box(heel+X*.057-Z*.061,V(.226,.132,.028),INK);
 }
 float h=pelvis.z;
 for(int j=0;j<14;j++){
   float a=1.18+j*3.96f/13.f;
   V top=shoulder+horiz(a)*.172,bot=V(-.204f+.365f*cosf(a)-.156*s.knee,.381f*sinf(a),max(.05f,h-(p?.400f:.668f)));
   V mid=(top+bot)*.5f-X*.073;
   tube({top,mid,bot},{.04f,.044f+.003f*(j%2),.054f},j==0||j==13?mt:school?armor:cloth,7,2);
 }
 if(robe){
  for(int i=0;i<16;i++){
   float a=i*twopi/16;
   V v=horiz(a);V foot=V(s.hip,0,max(.106f,pelvis.z-.678f))+v*V(.332,.258,0);
   tube({pelvis+.155*v,ler(pelvis,foot,.44f)+v*.074f,foot},{.061,.074,.075},i%8==0?mt:i%4==0?cloth:school?armor:cloth,9);
  }
 }else{
  for(int i=0;i<12;i++){
   V v=horiz(i*twopi/12);V tangent=cross(v,Z);
   blade(pelvis+.117f*v+Z*.11f,pelvis+.234f*v-.186*Z,v*.028,.087,.041,i%3==0?mt:armor,tangent);
  }
 }
 ob=root;ob.pos=root.map(pelvis);ob.ex=root.dir(forward);ob.ey=root.dir(side);ob.ez=root.dir(spine);
 lathe(0,{{-.025,0},{-.008,.165},{.098,.159},{.183,.154},{.27,.168},{.395,.214},{.469,.226},{.531,.182},{.567,.096},{.58,0}},mage?armor:b?cloth:armor,24,1);
 ring(Z*.067,.167,.039,LEATHER,26);ring(Z*.09,.17,.014,mt);ring(Z*.03,.179,.01,mt);
 box({.187,0,.064},{.056,.108,.086},mt);
 for(float t:{.144f,.21f,.269f})ring(Z*t,.165+.006*(t>.214f),.009f,STEEL,24);
 for(int j:{-1,1}){
  V u(.227,0,.321);
  tube({{.095,j*.163,.50},{.189,j*.092,.431},u},{.03,.018,.004},mt,9);
  for(int i=0;i<3;i++)blade({.207f,.004f,.405f-i*.023f},{.103f,j*.164f,.55f-i*.031f},{.038,0,.005},.02,.012,mt,Z);
 }
 if(mage){
   for(int j=0;j<3;j++)ring(Z*(.461f+j*.039f),.224f-.013f*j,.038f,(school&&j%2)?mt:cloth,32,7);
   if(school){
    tube({{.182,-.132,.485},{.164,-.136,.258},{.18,-.116,.013},{.183,-.168,-.224}},{.054,.049,.051,.045},cloth,8);
    for(float h:{.2f,.056f,-.106f})box({.212,-.13,h},V(.041,.095,.034),mt,0,.136);
    emblem({.237,.068,.371},.084f,mt);
   }else for(int j:{-1,1})spike({-.11,j*.156,.406},{-.179,j*.304,.715},.088f,cloth,6);
 }
 ball({.222,0,.407},V(.03,.042,.056),mt,14,10);ball({.248,0,.406},V(.018,.028,.036),GEM,11,8);
 ob=root;
 link(collar-Z*.06,neck+Z*.06,.081,.064,flesh);
 V head=neck+.099f*Z;
 ob.pos=root.map(head);float yaw=(onBase?.031f:-.125f)-s.turn*.218f;
 ob.ex=root.dir(rot(rot(X,Y,s.fall*.6f-.028f),Z,yaw));ob.ey=root.dir(rot(Y,Z,yaw));ob.ez=cross(ob.ex,ob.ey);
 ball({0,0,.011},V(.139,.121,.165),flesh,24,15);
 ball({.039,0,-.05},V(.108,.104,.106),flesh,19,12);
 for(int j:{-1,1}){
  ball({.132,.052*j,.018},V(.012,.029,.012),SCLERA,12,8);
  ball({.142,.047*j,.018},V(.009,.009,.012),INK,10,8);
  tube({{.141,.017*j,.034},{.127,.06*j,.047},{.108,.084*j,.038}},{.01,.012,.002},DARKHAIR,7);
  ball({0,.119*j,-.018},V(.027,.024,.044),flesh,12,7);
 }
 ball({.143,0,-.013},V(.028,.019,.036),flesh,12,9,-.3);
 tube({{.138,-.039,-.058},{.147,0,-.054},{.138,.039,-.058}},{.002,.006,.002},LIPS,6);
 ball({-.034,0,.075},V(.13,.132,.142),hair,18,12);
 if(q||b||king||(school&&(p||n)))for(int j:{1,-1}){
  for(int i=0;i<5;i++){
   float a=i/4.f;
   V m(-.107+a*.116,j*(.11+.037*a),.084f);
   tube({m,m+V(-.02,.002,-.129),m+V(-.083,.014*j,-.269),m+V(-.161,.022*j,q?-.566f:-.283f)},{.045,.043,.03,.005},hair,8);
  }
 }
 if(king||(b&&!school)){
   for(int i=-4;i<=4;i++){
    float f=i/4.f;
    tube({{.112,.071*f,-.076},{.133,.068*f,-.14},{.126,.04*f,-.231},{.101,.012*f,-.266+.058*abs(f)}},{.026,.029,.023,.004},hair,8);
   }
   for(int j:{-1,1})tube({{.149,0,-.046},{.153,.047*j,-.058},{.126,.091*j,-.103}},{.014,.021,.003},hair,7);
 }
 if(mage&&king){
    for(int j=0;j<10;j++){V v=horiz(j*twopi/10);spike(v*.166+Z*.131,v*.193+Z*(j%2?.305:.415),.061,mt,7);ball(v*.191+Z*(j%2?.304:.417),.018,GEM,9,6);}
    ring(Z*.111,.163,.03,mt);ring(Z*.171,.163,.021,mt);ball({.173,0,.094},.042,GEM,12,7);
    ball({-.023,0,.154},V(.164,.164,.143),cloth,20,14);
    spike({.012,0,.23},{.012,0,.512},.034,mt);link({.012,-.108,.438},{.012,.108,.438},.025,.025,mt);
 }else if(mage&&(p||b||(school&&q))){
   pointed(q?cloth:armor,mt,cloth,p||q,q,k=='p'?.835f:1.f);
   if(q)for(int i=0;i<9;i++){V v=horiz(i*twopi/9);spike(v*.161+Z*.134,v*.166+Z*(i%2?.242:.295),.037,mt,6);}
   if(school&&b){
    for(int j:{-1,1})tube({{-.131,.102*j,.09},{-.201,.132*j,.28},{-.233,.141*j,.43}},{.046,.047,.003},cloth,9);
   }
 }else if(magic&&q){
    for(int j:{-1,1}){tube({{-.012,.136*j,.068},{.017,.192*j,.225},{-.035,.266*j,.312},{-.126,.236*j,.391}},{.056,.047,.03,.001},GILT,11);
     for(int i=0;i<3;i++)spike({-.013,.123*j,.078},{.04,(.1+i*.058)*j,.369-i*.056},.048,mt,7);}
    ball({.145,0,.113},.035,GEM,11,5);ring(Z*.105,.144,.022,mt);
 }else if(school&&n){
   ball({-.062,0,.115},V(.167,.171,.171),hair,19,12);
   for(int j:{-1,1}){
    ball({.132,.073*j,.051},V(.021,.063,.055),mt,14,9);
    ball({.145,.073*j,.051},V(.019,.052,.043),HEM,14,9);
    ball({.167,.06*j,.061},.011,FOAM,9,4);
   }
   tube({{-.13,0,.114},{-.31,0,.21},{-.381,0,.13},{-.453,0,-.067}},{.068,.086,.058,.002},hair,10);
 }else if(school&&r){
    lathe(0,{{.019,.147},{.066,.177,mt},{.183,.203},{.267,.176,cloth},{.249,.125},{.195,.082},{.177,0}},armor,10);
    for(int j=0;j<8;j++)box(horiz(j*twopi/8)*.162+Z*.274,V(.086,.066,.105),mt,j*twopi/8);
    box({.15,0,.014},V(.043,.193,.087),armor);
    box({.176,0,.016},V(.019,.133,.023),GEM);
 }else if(q||king){
  for(int j=0;j<9;j++){
    V v=horiz(j*twopi/9);float height=q?.287f:.313f;
    spike(v*.136+Z*.135,v*.161+Z*(height-(j%2?.052:0)),.046,mt,6);
    if(j%2==0)ball(v*.161+Z*height,.017,GEM,8,5);
  }
  ring(Z*.123,.142,.028,mt);ring(Z*.166,.14,.013,mt);ball(V(.159,0,.143),V(.031,.035,.057),GEM,12,9);
 }else if(b){
   lathe(0,{{.043,.153},{.08,.159,mt},{.173,.146},{.239,.091},{.329,.014},{.344,0}},armor,19);
   tube({{.168,0,.068},{.148,0,.161},{.066,0,.293}},{.022,.015,.008},mt,8);
 }else{
  ball({-.003,0,.098},V(.164,.148,.14),armor,23,13);
  ring(Z*.065,.158,.013,mt,30);
  for(int j:{-1,1})box({.002,.127*j,-.003},{.129,.034,.174},armor,.054*j,.16);
  if(p){
    lathe(0,{{.06,.13},{.063,.185},{.074,.188,mt},{.093,.141},{.21,.069},{.24,0}},armor,24);
  }else if(n){
    if(magic){
     box({.141,0,-.002},V(.042,.214,.127),armor);
     box({.168,0,.015},V(.023,.145,.021),GEM);
     for(int j:{-1,1})for(int w=0;w<4;w++)blade({0,.119*j,.052},{-.321+w*.05,j*(.232+.018*w),.163+w*.066},{-.032,0,.021},.074,.023,w%2?mt:armor,Z);
    }
    tube({{.019,0,.182},{.008,0,.293},{-.154,0,.327},{-.293,0,.234},{-.375,0,.071}},{.049,.069,.065,.041,.002},cloth,13);
    tube({{.079,0,.197},{.064,0,.278},{-.102,0,.29},{-.268,0,.18}},{.017,.019,.014,.002},mt,8);
    box({.146,0,.022},V(.023,.028,.146),mt);
  }else{
    for(int j:{-1,1})tube({{-.052,.106*j,.133},{-.116,.218*j,.229},{-.123,.226*j,.37}},{.061,.043,.001},mt,11);
  }
 }
 ob=root;
 V fist=V(s.hand==0?0:s.reach,-.211f+.096f*s.turn,s.hand);
 V guard(s.def,.183f,s.dy);
 if(onBase){fist.x=.27f;fist.y=-.295;guard={.268,.188,.887};}
 for(int j:{-1,1}){
  V joint=shoulder+side*(j*.211*scaleW)-Z*.03;
  V wrist=j==-1?fist:guard;
  V elbow=hinge(joint,wrist,V(-.139,j*.316f,-1),.346f);
  link(joint,elbow,(mage?.124f:.092f)*scaleW,.08f,mage?armor:CHAIN);
  link(elbow,wrist,mage?.115f:.087f,mage?.119f:.062f,armor);
  ball(elbow,.083,STEEL,12,7);ball(joint,V(.131,.132,.121)*scaleW,armor,16,10);
  for(int l=0;l<(r?4:2);l++){
    V a=ler(joint,elbow,l*.149f);
    cuff(a,elbow,.035f,.126f*scaleW-.009*l,mt);
  }
  cuff(elbow,wrist,.17,.087,mt);cuff(elbow,wrist,.83,.077,mt);
  ball(wrist,V(.072,.063,.077),LEATHER,14,8);
  for(int l=0;l<3;l++)ball(wrist+V(.028f,j*.045f,(l-1)*.03f),V(.044,.024,.021),STEEL,9,5);
 }
 if(mage){
  if(school&&(b||p||r))book(guard+X*.024,cloth,mt);
  else{V gem=guard+Z*.15;ball(gem,.099,GEM,17,11);crescent(gem,.141,mt,.012);ring(gem,.145,.011,mt,27);}
 }else if(!b&&!q){
  V anchor=guard+X*.064;float radius=p?.197f:r?.283f:.227f;
  ob.pos=root.map(anchor);ob.ex=root.dir(Y);ob.ey=root.dir(Z);ob.ez=root.dir(X);
  lathe(0,{{-.036,0},{-.03,radius},{.013,radius,mt},{.026,.95f*radius,mt},{.068,.14f*radius},{.068,0}},cloth,r?8:18);
  ring(Z*.044,radius*.74,.012,mt,28);ball(Z*.067,.051,mt,14,8);
  for(int i=0;i<4;i++)spike(Z*.073,Z*.042+horiz(i*pi/2)*radius*.88f,.024,mt);
  ob=root;
 }
 V axis=V(cosf(s.blade),0,sinf(s.blade)),perp=V(-axis.z,0,axis.x);
 if(mage){wizStaff(fist,axis,perp,k,mt,cloth,school,white);ob=root;return;}
 float base=b?.676f:p?.564f:.161f;
 float length=p?.936f:r?.794f:b?.85f:q?.888f:king?.967f:.863f;
 V end=fist+axis*length;
 link(fist-axis*base,fist+axis*(p||b||r?length:.184f),.021,b?.031:.024,LEATHER);
 ball(fist-axis*base,.035,mt,10,7);
 if(b){
   ball(end,.082,GEM,16,9);crescent(end,.119,mt,.015);
   spike(end+Z*.106,end+Z*.223,.037,mt);
 }else if(r){
   blade(end+perp*.24f,end-perp*.23f,-axis*.05,.101,.046,SILVER,axis,14);
   blade(end+perp*.22f,end+perp*.09-axis*.269,-perp*.036f,.089,.032,STEEL,perp);
   blade(end-perp*.22f,end-perp*.09-axis*.269,perp*.036f,.089,.032,STEEL,perp);
   ball(end-Y*.042,.05,mt,10,5);
 }else if(p){
   spike(end-axis*.233,end+axis*.085,.057,SILVER,6);
   cuff(fist,end,.764f,.039,mt);
 }else{
   V c=fist+axis*.16;
   link(c-perp*.146,c+perp*.146,.024,.023,mt);
   for(int j:{1,-1})ball(c+j*.14*perp,.028,mt,9,6);
   V last=c;
   for(int i=1;i<=6;i++){
    float t=i/6.f;
    V next=ler(c,end,t)+(q?.11f*sq(t):0)*perp;
    float w=q?.035f:king?.063f:.045f;
    U j=g.vs.size();
    for(V v:{last,next}){float k=v.x==next.x&&v.z==next.z&&i==6?0.f:1.f;
     for(V u:{perp*w,-Y*.017f,-perp*w,Y*.017f})ob.pt(v+u*k);}
    connect(j,j+4,4,SILVER);last=next;
   }
 }
 ob=root;
}
