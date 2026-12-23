#pragma once
#include "ray.h"
enum M {STONE=1,OBSIDIAN,GOLD,BRONZE,BLUE,FIRE,SHADOW,BASE,TILE,EDGE,FRAME,FRAMEGOLD,GLYPH,MAGIC,HEAT,SHARD,AMBER,ICE,ROSE,STRIPE};
struct Object {
 V pos,ex=X,ey=Y,ez=Z;float size=1;
 V map(V p)const{return pos+dir(p)*size;}
 V dir(V p)const{return ex*p.x+ey*p.y+ez*p.z;}
 void look(float angle,float pitch=0,float roll=0){ex=V(cosf(angle),sinf(angle),0);ey=V(-ex.y,ex.x,0);ez=Z;ex=rot(ex,ey,pitch);ez=rot(ez,ey,pitch);ey=rot(ey,ex,roll);ez=rot(ez,ex,roll);}
 void pt(V p,V n=0)const{g.vert(map(p),dir(n));}
};
Object ob;
void connect(U from,U to,int n,int m){for(int i=0;i<n;i++){int j=(i+1)%n;g.quad(from+i,from+j,to+j,to+i,m);}}
struct Band{float z,r;int m=0;};
void lathe(V c,vector<Band> b,int m,int n=40,float scale=1){n=min(n,22);
 U past=0;
 for(int j=0;j<b.size();j++){
  U first=g.vs.size();auto [z,r,mat]=b[j];auto a=b[max(0,j-1)],e=b[min((int)b.size()-1,j+1)];
  V no=norm(V(e.z-a.z,0,a.r-e.r));
  for(int i=0;i<n;i++){
   float t=twopi*i/n;V v(cosf(t),sinf(t),0);ob.pt(c+(v*r+Z*z)*scale,v*no.x+Z*no.z);
  }
  if(j>0)connect(past,first,n,mat==0?m:mat);
  past=first;
 }
}
void ball(V c,V radius,int m,int n=24,int steps=14,float pitch=0,float roll=0){
 float size=max(radius.x,max(radius.y,radius.z))*ob.size;
 if(size<.010f)return;
 n=min(n,size<.04?5:size<.10?7:size<.16?9:13);steps=min(steps,size<.04?3:size<.10?4:size<.16?6:8);
 U prev;
 for(int j=0;j<=steps;j++){
  U cur=g.vs.size();float p=pi*(float(j)/steps-.5f);
  for(int i=0;i<n;i++){float a=twopi*i/n;
    V v(cosf(p)*cosf(a),cosf(p)*sinf(a),sinf(p));
    ob.pt(c+rot(rot(v*radius,Y,pitch),X,roll),rot(rot(norm(v/radius),Y,pitch),X,roll));
  } if(j)connect(prev,cur,n,m);prev=cur;
 }
}
void box(V c,V sz,int mat,float yaw=0,float pitch=0){
 U a=g.vs.size();
 for(int i=0;i<8;i++)ob.pt(c+rot(rot(sz*V((i&1)?.5:-.5,(i&2)?.5:-.5,(i&4)?.5:-.5),Y,pitch),Z,yaw));
 g.quad(a,a+1,a+3,a+2,mat);g.quad(a+4,a+5,a+7,a+6,mat);g.quad(a,a+1,a+5,a+4,mat);g.quad(a+2,a+3,a+7,a+6,mat);g.quad(a,a+2,a+6,a+4,mat);g.quad(a+1,a+3,a+7,a+5,mat);
}
void tube(const vector<V>& path,const vector<float>& radii,int m,int n=8,int segments=3){if(*max_element(radii.begin(),radii.end())*ob.size<.006f)return;n=min(n,n>16?10:6);segments=min(segments,2);
 U prev=0;V u;
 int last=(path.size()-1)*segments;
 auto eval=[&](float t){
  float f=clamp(t/segments,0.f,float(path.size()-1)-.00001f);int j=int(f);float x=f-j;
  V a=path[max(j-1,0)],b=path[j],c=path[j+1],d=path[min(int(path.size()-1),j+2)];
  return b+0.5f*x*(c-a+x*(2*b*-2.5f+a*2+c*4-d+x*(3*(b-c)+d-a)));
 };
 for(int i=0;i<=last;i++){
  int j=min(int(path.size()-2),i/segments);
  float radius=radii.size()==1?radii[0]:ler(radii[j],radii[j+1],float(i)/segments-j);
  V c=eval(i),v=norm(eval(i+.05)-eval(i-.05));
  if(!i)u=fabsf(v.z)<.88?Z:Y;
  V w=norm(cross(u,v));u=norm(cross(v,w));U cur=g.vs.size();
  for(int h=0;h<n;h++){float a=twopi*h/n;V no=u*cosf(a)+w*sinf(a);ob.pt(c+radius*no,no);}
  if(i)connect(prev,cur,n,m);prev=cur;
 }
}
void ring(V c,float radius,float thick,int m,int n=46,int sides=8){if(thick*ob.size<.006f)return;n=min(n,radius<.11f?10:17);sides=min(sides,5);
 U prev;
 for(int i=0;i<=n;i++){
  float a=twopi*i/n;V v(cosf(a),sinf(a),0);U cur=g.vs.size();
  for(int h=0;h<sides;h++){float t=twopi*h/sides;V no=v*cosf(t)+Z*sinf(t);ob.pt(c+v*radius+no*thick,no);}
  if(i)connect(prev,cur,sides,m);prev=cur;
 }
}
int body,trim,jewel;bool closepiece=false;
void plinth(float rad){
 lathe(0,{{0,0},{0,.32},{.012,.362},{.031,.37},{.049,.37},{.052,.366},{.054,.365,trim},{.071,.365,trim},{.079,.365,trim},{.084,.366},{.115,.358},{.132,.343},{.149,.321},{.157,.312},{.158,.302},{.165,.301,trim},{.179,.309,trim},{.187,.305,trim},{.198,.285},{.241,.25},{.252,.242},{.253,.24,trim},{.266,.237,trim},{.267,0}},body,closepiece?80:32,rad);
 if(false){
  ring(Z*(.041*rad),.369*rad,.004,trim);ring(Z*(.156*rad),.317*rad,.005,trim);
  vector<V> band;
  for(int i=0;i<=160;i++){
    float t=twopi*i/160,z=.22+.025*cosf(14*t);V v(cosf(t),sinf(t),0);band.push_back((v*(.269f-(z-.22f)*.8f)+Z*z)*rad);
  }
  tube(band,{.0045f},trim,5,1);
  for(int i=0;i<14;i++){float t=twopi*i/14;ball(V(.264*cosf(t),.264*sinf(t),.216)*rad,.010*rad,trim,8,5);}
 }
}
void pawn(){
 plinth(.84f);
 lathe(0,{{.17,0},{.209,.209},{.226,.197},{.247,.168},{.286,.133},{.338,.11},{.40,.093},{.46,.086},{.51,.094},{.535,.108},{.54,.128},{.56,.182,trim},{.565,.19,trim},{.58,.184},{.591,.16},{.602,.135},{.604,.104,trim},{.622,.107,trim},{.625,0}},body,closepiece?80:32);
 ball(Z*.757,V(.176,.176,.18),body,closepiece?72:32,closepiece?44:20);
 ring(Z*.556,.176,.008,trim,closepiece?80:32);
 if(closepiece)ring(Z*.5,.092,.0065,trim);
}
void rook(){
 plinth(1);
 lathe(0,{{.2,0},{.248,.245},{.29,.23},{.31,.21},{.8,.166},{.83,.17},{.84,.198,trim},{.88,.223,trim},{.92,.243},{.965,.25},{.98,.246,trim},{.98,.14},{.92,.13},{.92,0}},body);
 for(int i=0;i<8;i++){float a=twopi*i/8;box(V(.197*cosf(a),.197*sinf(a),1.043),V(.113,.106,.15),body,a);box(V(.197*cosf(a),.197*sinf(a),1.109),V(.117,.108,.016),trim,a);}
 ring(.33*Z,.208,.015,trim,28);
}
void royal(char k){
 bool b=k=='b',q=k=='q';float h=b?.785:q?.922:1.012;
 plinth(b?.97:1.05);
 lathe(0,{{.245,0},{.26,.239},{.3,.218},{.323,.194},{.41,.155},{.55,.122},{h-.16f,.095},{h-.095f,.099},{h-.05f,.115},{h-.025f,.151},{h-.008f,.198},{h,.213,trim},{h+.017f,.219,trim},{h+.04f,.192},{h+.058f,.15},{h+.076f,.14,trim},{h+.092f,.153,trim},{h+.10f,.15},{h+.105f,0}},body,36);
 if(b){
  lathe(Z*h,{{.06,0},{.07,.122},{.11,.153},{.16,.167},{.193,.17},{.24,.158},{.309,.117},{.38,.054},{.429,.02},{.433,0}},body);
  ball((h+.437)*Z,.049,trim,20,12);
  for(int s:{-1,1})tube({{-.088f,.122f*s,h+.265f},{-.04f,.144f*s,h+.295f},{.01f,.10f*s,h+.335f},{.10f,.033f*s,h+.361f}},{.016f},SHADOW,6,2);
 } else if(q){
  lathe(Z*h,{{.088,0},{.093,.148},{.162,.136},{.24,.175},{.30,.202},{.305,.19,trim},{.285,0}},body);
  for(int i=0;i<9;i++){V v(cosf(twopi*i/9),sinf(twopi*i/9),0);tube({Z*(h+.19)+v*.126,Z*(h+.282)+v*.19,Z*(h+.387)+v*.231},{.043,.049,.008},trim,7,2);ball(Z*(h+.387)+v*.231,.035,trim,12,6);}
  ball(Z*(h+.276),.125,body,22,12);ball(Z*(h+.433),.056,jewel,14,8);
 } else {
  lathe(Z*h,{{.087,0},{.091,.131},{.126,.138},{.147,.145},{.271,.208},{.286,.208,trim},{.30,.21,trim},{.32,.2},{.34,.122},{.355,.088,trim},{.36,0}},body);
  box(Z*(h+.46),V(.078,.077,.298),trim);box(Z*(h+.49),V(.26,.078,.073),trim);
  ball(Z*(h+.495),.06,jewel,12,8);
 }
}
struct Rib{float x,z,rad,w,angle;};
void loft(vector<Rib> ribs,int m,int n=36){n=min(n,18);
 U start=g.vs.size();
 for(auto &r:ribs){
   U cur=g.vs.size();for(int i=0;i<n;i++){
    float a=i*twopi/n;
    ob.pt(V(r.x,0,r.z)+rot(V(cosf(a)*r.rad,sinf(a)*r.w,0),Y,r.angle));
   }
   if(cur!=start)connect(cur-n,cur,n,m);
 }
 for(int j=0;j<ribs.size();j++)for(int i=0;i<n;i++){
   int a=start+j*n+i,b=start+j*n;
   g.ns[a]=norm(cross(g.vs[b+(i+1)%n]-g.vs[b+(i+n-1)%n],g.vs[j+1==ribs.size()?a:a+n]-g.vs[j==0?a:a-n]));
 }
}
void horse(){
 int N=closepiece?52:22;
 plinth(1.04);
 lathe(0,{{.225,0},{.248,.228},{.291,.223},{.302,.256,trim},{.326,.262,trim},{.341,.25},{.35,.235},{.35,0}},body,N);
 loft({{0,.316,.221,.209,0},{.00,.35,.246,.208,0},{-.016,.39,.219,.18,0},{-.052,.46,.197,.144,.00},{-.09,.53,.194,.138,.02},{-.119,.634,.183,.139,.092},{-.13,.729,.179,.138,.13},{-.125,.826,.179,.143,.27},{-.097,.92,.177,.143,.49},{-.053,.985,.17,.137,.70},{.015,1.036,.15,.135,1.0},{.072,1.035,.141,.136,1.24},{.126,1.019,.104,.108,1.6},{.144,1,.00,.00,1.7}},body,N);
 loft({{-.018,1.034,.008,.01,1.64},{.027,1.035,.112,.112,1.87},{.065,1.012,.155,.135,2.03},{.112,.995,.171,.144,2.12},{.143,.985,.156,.137,2.17},{.175,.958,.133,.115,2.18},{.208,.926,.098,.098,2.18},{.242,.894,.092,.087,2.25},{.278,.851,.089,.08,2.24},{.305,.822,.09,.084,2.23},{.338,.783,.094,.086,2.23},{.359,.744,.083,.079,2.21},{.371,.721,.061,.061,2.2},{.374,.71,.005,.005,2.20}},body,N);
 for(int s:{-1,1}){
  auto p=[&](double x,double y,double z){return V(x,s*y,z);};
  ball(p(.043,.047,.945),{.133,.109,.139},body,N,16,-.38);
  tube({p(.008,.071,1.107),p(.023,.086,1.19),p(.052,.098,1.252),p(.063,.094,1.306)},{.058,.051,.032,.001},body,closepiece?24:10);
  tube({p(.054,.09,1.153),p(.072,.103,1.205),p(.072,.109,1.253),p(.066,.10,1.295)},{.011,.017,.008,.0005},trim,10);
  ball(p(.186,.119,1.021),{.045,.017,.022},SHADOW,N,12,.35);
  ball(p(.19,.131,1.021),{.028,.009,.011},jewel,14,9,.35);
  tube({p(.119,.141,1.058),p(.164,.14,1.056),p(.199,.125,1.042),p(.228,.097,1.010)},{.006,.016,.012,.001},body,8);
  ball(p(.36,.068,.798),{.035,.017,.020},body,N,12,1.0);
  ball(p(.368,.081,.793),{.019,.008,.009},SHADOW,14,9,1.02);
  tube({p(.293,.053,.727),p(.326,.065,.713),p(.359,.06,.702),p(.395,.027,.695)},{.001,.005,.004,.001},SHADOW,6);
  tube({p(.064,0,1.182),p(.076,.095,1.147),p(.063,.15,1.05),p(.05,.16,.958),p(.06,.137,.866),p(.083,.08,.839)},{.014},trim,closepiece?10:6);
  tube({p(.05,.16,.965),p(.134,.149,.929),p(.184,.106,.891),p(.289,.088,.823)},{.011},trim,8);
  tube({p(.371,0,.883),p(.346,.055,.868),p(.291,.092,.825),p(.231,.054,.777),p(.218,.0,.754)},{.014},trim,8);
  for(V v:{p(.052,.157,.99),p(.291,.093,.824)}){
   ball(v,{.033,.016,.033},trim,16,10);ball(v+p(0,.015,0),{.016,.008,.016},SHADOW,14,8);ball(v+p(0,.022,0),{.01,.005,.01},trim,10,7);
  }
  tube({p(.292,.097,.82),p(.210,.145,.729),p(.064,.17,.71),p(-.13,.142,.798),p(-.282,.073,.891)},{.008,.011,.011,.012,.005},trim,7,4);
  tube({p(-.233,.097,.58),p(-.098,.156,.497),p(.075,.15,.429),p(.21,.042,.373),p(.23,0,.368)},{.017,.018,.015,.016,.006},trim,8);
  for(int k=0;k<7;k++){
   float a=k*.069f;float b=.94f-a*.88f;
   V from=p(-.038-.15*sin(k*.31),.045,1.123-a*.66);
   vector<V> hair={from,p(-.157-.119*sin(k*.29),.09,1.151-a*.81),p(-.24-.105*sin(k*.29),.126,b+.141),p(-.31-.07*sin(k*.44),.109,b+.082),p(-.377-.032*sin(k*1.63),.059,b+.035),p(-.411-.038*sin(k*1.19),.024,b+.073-.081*sin(k*.747))};
   tube(hair,{.041,.062,.049,.038,.02,.001},body,closepiece?14:7,3);
   if(closepiece){for(int l=0;l<hair.size();l++)hair[l]+=p(0,(1.f-l*.13)*.06,.009);tube(hair,{.002,.004,.004,.002,.001,.0001},k%2?body:trim,6,3);}
  }
  tube({p(-.046,.048,1.154),p(.043,.058,1.196),p(.114,.073,1.166),p(.166,.084,1.135),p(.231,.07,1.108)},{.03,.026,.033,.019,.001},body,11,4);
 }
}
void makePiece(char k,bool white,bool detail){
 body=white?STONE:OBSIDIAN;trim=white?GOLD:BRONZE;jewel=white?BLUE:FIRE;closepiece=detail;
 if(k=='p')pawn();else if(k=='n')horse();else if(k=='r')rook();else royal(k);
}
