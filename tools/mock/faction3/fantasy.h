#pragma once
#include "forms.h"
int style=0,spellId=0;
float sceneSec=0,castTime=0,burstTime=0,wingBeat=0;
bool whiteSide=true,roster=false;
enum Extra {ACCENT=21, LINING, EMBER, EYE, FLARE, CRYSTAL, ROSEBUD, VINE, SUN, NIGHT, FEATHER, RUNE, PURE, PALE, FROZEN, PINK, SEED, COLOR1,COLOR2,GLITTER};
V hot[6]={V(.046,1.6,2.3),V(3.8,.37,.021),V(.19,1.62,3.62),V(.13,2.2,.43),V(1.23,.134,3.65),V(2.9,1.34,.13)};
V tint[6]={V(.04,.41,.46),V(.64,.091,.014),V(.04,.3,.81),V(.055,.45,.17),V(.32,.055,.71),V(.81,.35,.035)};
V primary[6]={V(.72,.63,.48),V(.71,.057,.023),V(.412,.78,.893),V(.913,.814,.542),V(.355,.139,.54),V(.892,.805,.607)};
V secondary[6]={V(.028,.038,.042),V(.071,.018,.019),V(.015,.061,.162),V(.01,.069,.041),V(.022,.012,.042),V(.078,.029,.02)};
V flareMat[6]={V(1.6,.71,.125),V(1,.454,.056),V(.305,.682,.927),V(.203,.623,.174),V(.365,.121,.81),V(1.39,.427,.024)};
V palladium(.627,.714,.875);
V horiz(float a){return V(cosf(a),sinf(a),0);}
void blade(V a,V b,V bend,float width,float thick,int m,V tangent,int count=10){
 V axis=norm(b-a),side=norm(tangent-axis*dot(axis,tangent)),up=norm(cross(side,axis));U last;
 for(int i=0;i<=count;i++){
  float t=float(i)/count;
  V pv=ler(a,b,t)+bend*4*t*(1-t);
  float r=powf(max(0.f,sinf(t*pi)),.63f)*(1.14f-.27f*t);
  U u=g.vs.size();
  for(int j=0;j<4;j++){
   V k=V(cosf(pi*.5f*j),sinf(pi*.5f*j),0);
   ob.pt(pv+(side*(k.x*width)+up*(k.y*thick))*r);
  }
  if(i)connect(last,u,4,m);last=u;
 }
}
void spike(V a,V b,float w,int m,int layers=5){
 V u=norm(b-a),v=norm(cross(u,abs(u.z)>.823f?X:Z)),d=norm(cross(u,v));U last=0;
 for(int h=0;h<4;h++){
  U id=g.vs.size();float r=h==0?.41f:h==1?1.f:h==2?.73f:0;
  for(int i=0;i<layers;i++){
   float ang=twopi*i/layers;
   ob.pt(ler(a,b,(h==0?0.f:h==1?.22f:h==2?.66f:1.f))+(v*cosf(ang)+d*sinf(ang))*r*w);
  }
  if(h)connect(last,id,layers,m);last=id;
 }
}
void crescent(V p,float radius,int m,float thick,float begin=0,float arc=twopi){
 vector<V> path;vector<float> rr;
 for(int n=0;n<=52;n++){float f=n/52.f,a=f*arc+begin;path.push_back(p+V(cosf(a),0,sinf(a))*radius);rr.push_back(thick*(arc<twopi-.01f?powf(max(.0f,sinf(f*pi)),.6f):1.f));}
 tube(path,rr,m,8,1);
}
void rose(V c,float r,int s,int m){
 for(int i=0;i<7;i++){float a=twopi*i/7;
  ball(c+V(.52f*cosf(a),-.1f*s,.52f*sinf(a))*r,V(.52f,.32f,.29f)*r,m,10,6,-a);
 }ball(c-Y*s*.36f*r,.4f*r,GOLD,10,6);
}
void dragon(){
 plinth(1.02);
 loft({{0,.25,.24,.22,0},{-.06,.345,.193,.195,.03},{-.101,.451,.193,.178,.125},{-.121,.596,.182,.162,.14},{-.124,.727,.155,.15,.18},{-.088,.862,.17,.153,.42},{-.013,.98,.176,.157,.59},{.03,1.04,.184,.162,.96},{.104,1.09,.187,.153,1.38},{.176,1.085,.14,.117,1.67},{.258,1.054,.1,.10,1.72},{.39,1.016,.081,.08,1.72},{.454,1,.097,.087,1.87},{.516,.961,.041,.053,2},{.523,.942,.003,.007,2}},body,22);
 tube({{.062,0,1.01},{.174,0,.891},{.302,0,.84},{.437,0,.866},{.479,0,.893}},{.105,.069,.053,.035,.007},body,19);
 tube({{.11,0,1.0},{.25,0,.952},{.353,0,.921},{.507,0,.917}},{.047,.032,.039,.02},EMBER,14);
 for(int s:{-1,1}){
  auto v=[&](float x,float y,float z){return V(x,s*y,z);};
  tube({v(.103,.103,1.159),v(.04,.142,1.248),v(-.119,.162,1.332),v(-.279,.173,1.418),v(-.347,.19,1.539)},{.086,.064,.049,.025,.0002},GOLD,14);
  tube({v(.126,.11,1.039),v(.19,.143,1.085),v(.294,.086,1.065)},{.057,.031,.002},LINING,12);
  ball(v(.211,.131,1.083),V(.05,.022,.015),EYE,18,12,.26);
  tube({v(.001,.157,1.215),v(.115,.164,1.157),v(.245,.134,1.11),v(.31,.061,1.091)},{.005,.048,.022,.003},trim,9);
  for(int j=0;j<4;j++){
   float z=1.171-.058*j;
   blade(v(.113,.118,z),v(-.216-.047*j,.29-.02*j,z+.129-j*.06),v(.034,.044,.018),.068,.024,j==1?GOLD:body,Z);
  }
  for(int i=0;i<6;i++){
   float w=.237+.047*i,h=.969f-.013*sinf(i*.7);
   spike(v(w,.056,h),v(w+.012,.05,h-(i==4?.076f:.049f)),i==4?.019f:.013f,PALE,7);
  }
  ball(v(.454,.079,1.038),V(.026,.015,.02),LINING,14,6);
  spike(v(.407,.023,1.062),v(.433,.017,1.143),.023,GOLD,6);
  for(int i=0;i<7;i++){
   float z=.329+i*.081;float x=.067-.06*sinf(i*.45);
   blade(v(x-.019,.103,z+.099),v(x+.035,.044,z-.026),v(.025,.019,0),.077,.01,i%2==0?GOLD:ACCENT,Y);
   blade(v(-.131,.15,z+.111),v(-.023,.189,z-.019),v(.022,.019,0),.073,.02,body,X);
  }
  for(int i=0;i<5;i++){
   float z=.42+.124*i;
   blade(v(-.21,.058,z),v(-.49+.05*i,.16,z+.144),v(-.015,0,.054),.068,.031,ACCENT,Z);
  }
 }
 for(int i=0;i<6;i++){
  float r=i/5.f;
  V b(-.267+.184*r*r,0,.475+.674*r);
  spike(b,b+V(-.16-.094*r,0,.18+.047*r),.089f,GOLD,6);
 }
}
void stag(){
 plinth(1);
 loft({{0,.25,.23,.193,0},{-.047,.333,.187,.172,0},{-.08,.567,.157,.127,.11},{-.093,.777,.14,.11,.29},{-.041,.966,.147,.13,.586},{.024,1.048,.143,.107,1.085},{.097,1.062,.109,.098,1.68},{.238,1.048,.075,.069,1.76},{.339,1.047,.061,.058,1.58},{.379,1.054,.015,.015,1.31}},body,24);
 ball({.34,0,1.074},{.037,.06,.028},LINING,20,9);
 for(int s:{-1,1}){
  auto p=[&](float x,float y,float z){return V(x,s*y,z);};
  tube({p(.02,.07,1.112),p(.015,.139,1.232),p(-.179,.17,1.308),p(-.289,.202,1.462),p(-.35,.27,1.623)},{.054,.043,.037,.022,.001},trim,10);
  for(int j=0;j<3;j++){
   V a=p(-.21f+.10f*j,.167,1.355-j*.047);
   tube({a,a+p(.012,.019,.094),a+p(.067,.051,.178),a+p(.088,.042,.227)},{.032,.024,.011,.001},j==1?CRYSTAL:trim,10);
  }
  tube({p(-.217,.18,1.352),p(-.416,.21,1.478),p(-.441,.204,1.581)},{.024,.013,.001},trim,9);
  blade(p(.013,.068,1.059),p(-.237,.226,1.144),p(-.013,.019,.018),.06,.037,CRYSTAL,Z);
  ball(p(.128,.097,1.080),{.033,.012,.018},LINING,16,10,.24);ball(p(.134,.106,1.083),{.019,.01,.012},EYE,14,9,.21);
  tube({p(.0,.118,1.153),p(.108,.113,1.119),p(.193,.073,1.09)},{.003,.018,.001},trim,9);
  for(int i=0;i<8;i++){
   V a=p(-.159+.031*cosf(i*1.04),.052,.364+.071*i);
   spike(a,a+p(-.21-.079*sinf(i*.91),.063,.241+.039*cosf(i*1.131)),.068f,i%3==1?trim:CRYSTAL,5);
  }
  for(int i=0;i<6;i++){
   V a=p(.062-.048*sin(i*.61),.032,.377+.073*i);
   spike(a,a+p(.084,.025,-.171),.059f,i%2?CRYSTAL:body,6);
  }
  tube({p(-.19,.144,.85),p(-.041,.145,.784),p(.058,.11,.702),p(.104,0,.66)},{.014},trim,8);
 }
 spike(V(.093,0,.733),V(.142,0,.499),.048,EYE,7);
}
void unicorn(){
 horse();
 spike({.188,0,1.112},{.442,0,1.562},.058,GOLD,12);
 vector<V> line;for(int i=0;i<=60;i++){
  float f=i/60.f;V pos=ler(V(.185,0,1.119),V(.441,0,1.559),f);
  line.push_back(pos+(Y*cosf(f*27)+V(.874,0,-.486)*sinf(f*27))*(.058f*powf(1-f,.62)));
 }tube(line,{.006},EYE,5,1);
 for(int s:{-1,1}){
  auto p=[&](float x,float y,float z){return V(x,s*y,z);};
  for(int i=0;i<10;i++){
   float q=i/9.f;V p0=p(-.07-.22*sin(pi*q*.7),.134,.437+.691*q);
   blade(p0,p0+p(-.193-.038*cosf(i),.045,.121+.093*cosf(i*.76)),p(.021,.018,.04),.067,.016,i%4==1?trim:VINE,Z,11);
  }
  for(int i=0;i<4;i++)rose(p(-.124-.147*sin(i*.9),.16,1.095-i*.156),.044+i*.002,s,i%2?PINK:ROSEBUD);
  tube({p(-.169,.169,.947),p(-.092,.163,.851),p(-.117,.15,.728),p(-.207,.152,.66),p(-.13,.141,.55),p(.119,.121,.438)},{.011},VINE,7);
  for(int i=0;i<5;i++) {
    float a=.061+i*.151;
    blade(p(-.084,.141,.436+a),p(.009,.19,.371+a),p(.019,.015,.006),.039,.009,VINE,Z);
  }
 }
}
void wraith(){
 plinth(1.04);
 lathe(0,{{.247,.24},{.41,.177},{.64,.192},{.823,.218},{.932,.155},{1.185,.126},{1.29,0}},body,31);
 for(int i=0;i<20;i++){
  float a=twopi*i/20;
  V v=horiz(a);V d=horiz(a+.23);
  tube({v*.206+Z*.27,d*.16+Z*.454,v*.138+Z*.694,d*.199+Z*.847,Z*.887},{.052,.03,.052,.053,.072},i%3?body:ACCENT,8);
 }
 ball({.006,0,1.038},{.236,.244,.296},body,36,20);
 V front=norm(V(.78,-.65,0)),right=norm(cross(Z,front));
 auto pp=[&](float x,float y,float z){return front*x+right*y+Z*z;};
 tube({pp(.012,0,1.242),pp(-.044,0,1.326),pp(-.161,0,1.377),pp(-.216,0,1.336)},{.15,.106,.037,.001},body,15);
 ball(pp(.169,0,1.05),{.15,.166,.197},NIGHT,26,14);
 vector<V> edge;
 for(int i=0;i<=42;i++){
  float a=twopi*i/42;
  V p=pp(.214+.026*cosf(3*a),.15f*sinf(a),1.034f+.21f*cosf(a));
  edge.push_back(p);
 }
 tube(edge,{.044},body,10,2);for(V&v:edge)v+=.041*front;tube(edge,{.007},trim,6,1);
 for(int s:{-1,1}){
  tube({pp(.316,.034*s,1.054),pp(.323,.065*s,1.068),pp(.308,.104*s,1.088)},{.005,.018,.001},EYE,9);
  V shoulder=pp(.023,.203*s,.792);ball(shoulder,{.129,.141,.127},trim,16,9);
  V wrist=pp(.273,.197*s,.617);
  tube({shoulder,pp(.038,.258*s,.605),wrist},{.119,.11,.071},LINING,14);
  ball(wrist,.066,body,15,8);
  for(int j=0;j<3;j++)spike(shoulder+pp(-.051*j,.014,.054),shoulder+pp(-.13-.057*j,.128*s,.24-.07*j),.049,trim);
  for(int j=0;j<7;j++)ball(pp(.226,.029*s*j,.772+.019*j),.016,trim,10,6);
 }
 ball(pp(.229,0,.786),.049,EYE,14,12);
 tube({{.436,-.054,.23},{.381,-.035,.71},{.329,.031,1.42}},{.026},trim,12);
 tube({{.32,.03,1.37},{.357,.03,1.49},{.19,.03,1.567},{-.093,.032,1.567},{-.376,.019,1.477},{-.537,0,1.212}},{.034,.053,.043,.04,.037,.001},trim,11,5);
 blade({.339,.028,1.483},{-.536,.01,1.211},{-.066,0,.197},.078,.023,PALE,Z,25);
 tube({{.34,.00,1.45},{.028,-.01,1.476},{-.249,0,1.42},{-.53,.019,1.21}},{.011},EYE,7);
 spike({.336,.03,1.446},{.452,.03,1.647},.062,ACCENT);
}
void phoenix(){
 plinth(1);
 loft({{0,.256,.218,.183,.0},{-.023,.404,.141,.142,.0},{.0,.518,.135,.149,.08},{.033,.64,.182,.175,.063},{.056,.752,.17,.165,.04},{.064,.824,.14,.138,.013},{.072,.96,.079,.095,.27},{.128,1.044,.121,.105,.71},{.168,1.108,.098,.091,1.122},{.211,1.127,.051,.07,1.28},{.275,1.112,.01,.033,1.82}},body);
 ball({.158,0,1.076},{.142,.127,.119},body,28,16);
 tube({{.215,0,1.061},{.311,0,1.079},{.384,0,1.054},{.398,0,.993}},{.072,.062,.034,.002},trim,13);
 for(int s:{-1,1}){
  auto p=[&](float x,float y,float z){return V(x,y*s,z);};
  ball(p(.212,.111,1.089),{.035,.023,.02},NIGHT,19,9);ball(p(.217,.129,1.089),{.018,.008,.011},EYE,14,9);
  tube({p(.023,.084,1.204),p(.156,.122,1.136),p(.259,.099,1.119)},{.002,.028,.002},trim,8);
  for(int i=0;i<4;i++)blade(p(.141,.04,1.147),p(-.119+.054*i,.038*i,1.407-i*.058),p(-.033,.012,.025),.049,.014,i%2?trim:ACCENT,X);
  for(int i=0;i<7;i++){
   float a=i*.098;
   blade(p(.176,.041,.889-a*.42),p(.209-.054*i,.092,.636-a*.534),p(.052,.072,0),.056,.024,i%2?body:trim,X);
  }
  V root=p(.037,.119,.765);
  float flap=wingBeat;
  for(int i=0;i<12;i++){
   float a=i/11.f;
   V tip=p(-.45-.249*sinf(a*3.6)+.388*a,.204+.249f*sin(pi*a),1.568-.991*a+flap*(1-a*.4f));
   V bend=p(-.13,-.005,.075+.056*sinf(a*6));
   blade(root,tip,bend,.085f-.019*a,.036f,i%3?body:trim,V(.78,0,-.69),14);
   tube({root,ler(root,tip,.5f)+bend+Y*(s*.024f),tip},{.012,.009,.001},i%3?GOLD:ACCENT,6,5);
  }
  for(int i=0;i<9;i++){
   float a=i/8.f;
   V tip=p(-.341-.135*sinf(pi*a)+.15*a,.408f,1.173f-.657f*a+flap*.5f);
   blade(root,tip,p(-.056,.067,.042),.071,.032,i%2?ACCENT:trim,X);
  }
  for(int i=0;i<5;i++){
    V from=p(-.074,.081,.548);V to=p(-.34-.037*i,.154,.27+.052*i);
    blade(from,to,p(.0,.071,-.062),.043,.027,i%2?trim:body,Z);
  }
 }
 crescent({.117,.145,1.094},.29,trim,.016);crescent({.117,.145,1.094},.316,EYE,.005);
 for(int i=0;i<17;i++){
  V v(cosf(twopi*i/17),0,sinf(twopi*i/17));V c(.117,.145,1.094);
  spike(c+v*.29,c+v*(i%2?.381:.414),.018,trim,5);
 }
}
void ornaments(char k){
 bool p=k=='p',r=k=='r',b=k=='b';
 float top=p?.599:r?.931:b?.842:k=='q'?1.019:1.111,rad=p?.133:r?.24:.163;
 float height=p?.218f:r?.304f:.257f;
 for(int j=0;j<8;j++){
  float a=j*twopi/8;V v=horiz(a),rt=cross(v,Z);V c=v*rad+Z*top;
  if(style==1){
   V v2=c+v*.109+Z*(p?.144:.251);
   tube({c,c+.08*v+Z*.077f,v2},{p?.028f:.038f,.024f,.001f},trim,7);
   blade(v*.19+Z*height,v*.132+Z*(top-.05),v*.04,.045,.019,ACCENT,rt);
  }else if(style==2){
   spike(c-Z*.012,c+v*.076+Z*((j%2?.26f:.153f)*(p?.6f:1.f)),.041,CRYSTAL);
   spike(v*.196+Z*height,v*.186+Z*(height+.19),.041,CRYSTAL);
  }else if(style==3){
   blade(c-v*.063-Z*.063,c+v*.093+Z*(p?.078:.141),v*.058,.064,.018,VINE,rt);
   if(j%2)ball(c+v*.019,.037,ROSEBUD,12,7);
   if(j%2==0)tube({v*.184+Z*height,horiz(a+.66)*.158+Z*(height+top)*.485f,horiz(a+1.22)*rad+Z*top},{.017},VINE,6);
  }else if(style==4){
   spike(c,c+v*.078+Z*(j%2?.086f:.188f),.034,trim);
   ball(c+v*.006,.025,EYE,10,6);spike(v*.202+Z*height,v*.116+Z*(top-.04f),.049,ACCENT,5);
  }else{
   blade(c-Z*.077f,c+.127f*v+.144f*Z,v*.031,.051,.017,trim,rt);
   blade(v*.172+Z*height,v*.207+Z*(height+.235),v*.078,.088,.021,j%2?ACCENT:trim,rt);
  }
 }
 if(style==4&&p){crescent({0,.014,.794},.24,trim,.013,.24*pi,1.51*pi);ball({0,-.17,.768},.043,EYE,14,6);}
 if(style==5&&p){crescent({0,.027,.79},.207,trim,.011);spike({0,0,.889},{0,0,1.04},.037,trim,5);}
 if(style==3&&p)rose({0,-.168,.613},.058,-1,PINK);
 if(style==2&&p)spike({0,0,.908},{0,0,1.035},.034,CRYSTAL);
 if(style==1&&p)for(int s:{-1,1})tube({{s*.113,0,.852},{s*.205,0,.912},{s*.248,0,1.056}},{.046,.029,.001},trim,9);
}
void chessman(char k,bool white){
 whiteSide=white;
 if(!style){makePiece(k,white,true);return;}
 closepiece=true;body=white?STONE:OBSIDIAN;
 trim=white?GOLD:BRONZE;jewel=EYE;
 if(k=='n'){
  if(style==1)dragon();else if(style==2)stag();else if(style==3)unicorn();else if(style==4)wraith();else phoenix();
 }else{
  if(k=='p')pawn();else if(k=='r')rook();else royal(k);
  ornaments(k);
 }
}
