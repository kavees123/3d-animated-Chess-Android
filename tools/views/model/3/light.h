#pragma once
#include "design.h"
#include "palette.h"
float clamp01(float a){return sat(a);}
float noise(V p){
 int x=floorf(p.x),y=floorf(p.y),z=floorf(p.z);V q=p-V(x,y,z);U i=U(x)+U(y)*349+U(z)*12167;
 float a=ssm(q.x),b=ssm(q.y),c=ssm(q.z);
 return ler(ler(ler(rnd(i),rnd(i+1),a),ler(rnd(i+349),rnd(i+350),a),b),ler(ler(rnd(i+12167),rnd(i+12168),a),ler(rnd(i+12516),rnd(i+12517),a),b),c);
}
float marble(V p){
 p.x+=p.z*.48f+p.y*.51f;p.y*=1.32;p.z*=1.16;
 float n=noise(p*2.6f),b=noise(p*8.02f),f=noise(p*30.f);
 float v=abs(n+b*.33f+.125f*f-.697f);
 return .89f+.16f*n+.067f*b+.047f*f-.089f*sat(1-10*v)-.26f*sat(1-48*v)-.185f*sat(1-165*v);
}
V bg(V d){
 float a=atan2f(d.x,d.y),y=max(.0f,d.z);float g=sq(1.0f-abs(y-.3f));
 float x=abs(frac(a*2.65f+.36f)-.5f);
 float val=.31f-y*.12f-.12f*sq(sinf(a*5));
 float gap=(.404f-x)-.96f*pq(max(y-.20f,0.f)*2.14f);
 float roof=smooth(.0f,.031f,gap);
 float shine=max(.0f,dot(d,norm(V(.218,.88,.116))));
 float m=powf(shine,31),moon=powf(shine,926);
 V color=V(.009,.021,.027)+V(.035,.103,.143)*g;
 color+=V(.059,.192,.220)*(roof*(.33f+2.5f*m)*g);
 color+=V(.36,.84,.91)*((.38f*sq(roof)+.27f)*m+1.52f*moon+2.8f*sat((moon-.41f)*33));
 color*=.62f+.35f*smooth(-.044f,-.012f,gap);
 color+=V(.09,.17,.18)*sat(1-abs(gap+.041f)*100);
 color+=V(.104,.178,.183)*sat(1-abs(gap-.03f)*127);
 color+=V(.06,.078,.08)*sat(1-abs(gap+.079f)*360);
 float k=frac(2.65f*a+.36f);
 if(y<.29f){
   for(int i=-1;i<=1;i++){
    float da=frac(k+.5f+.043f*i)-.5f;
    float d2=sq(da*.404f)+sq(y-.052f+.02f*abs(i));
    color+=V(1,.425f,.104f)*(.00011f/(d2+.000027f)+.000008f/(d2+.000001f));
   }
 }
 color+=V(.10,.40,.49)*.085f*sat(1-abs(y-.18f)*3.8f);
 if(style==0)return color*.475f;
 V base=V(.012,.014,.028);
 if(y<.32&&abs(frac(k+.5f)-.5f)<.14f)base+=color*.102;
 float light=(.42f*roof+.28f)*(.13f+.9f*m)+1.36f*moon+.95f*sat((moon-.41f)*41);
 return base+V(.027,.028,.032)*g*.36f+tint[style]*(.035f+light)*.44f+color*V(.177,.144,.109);
}
V room(V d){
 float z=d.z;
 float tall=pq(1-abs(z)*.74f);
 float w=powf(max(0.f,dot(d,norm(V(-.57,-.45,.70)))),12.f);
 float bars=pq(pq(abs(sinf(8.f*d.x+2.53f*d.y))));
 float lamp=powf(sat(.80f*d.y-.6f*d.x),11.f);
 return V(.048f,.092f,.126f)*(.6f+z*.46f)+V(1.32,1.03,.706)*(w*2.56f+bars*tall*.67f)+V(.09,.88,1.11)*(lamp*1.89f+.19f*bars)+V(.68,.86,.91)*pq(max(0.f,z));
}
V key=norm(V(-.53,-.58,1.05)),rim=norm(V(.41,.88,.68)),fillLight=norm(V(.91,-.17,.47)),back=norm(V(-.8,.21,.28));
float flash(){return .6f*energy+5.f*impulse;}
V objectShade(Ray&r,V p,V n,bool refl){
 int m=g.mats[r.face];
 if(m==RUNE)return hot[spellId]*2.1f;
 if(m==SUN)return V(4.9,1.76,.147);
 if(m==PURE)return V(3.75,3.88,3.15);
 if(m==FLARE)return V(5.1,.31,.031);
 if(m==EMBER)return V(2,.11,.004);
 if(m==EYE)return hot[style]*1.67f;
 if(m==SEED)return V(.72,1.53,.081);
 if(m==BLUE)return CYAN*3.5f;
 if(m==FIRE)return ORANGE*1.99f;
 if(m==MAGIC)return CYAN*4.3f;
 if(m==HEAT||m==AMBER)return ORANGE*3.8f;
 bool gold=m==GOLD||m==BRONZE||m==ACCENT||m==PALE;
 bool white=m==STONE;
 V mat=ink(m,p,n,r.d);
 if(m>=81){const V paint[]={V(.62,.027,.006),V(.016,.010,.021),V(.999,.29,.009),V(.73,.66,.52),V(.043,.053,.191),V(.175,.011,.029),V(.087,.049,.404),V(.95,.718,.26),V(.918,.713,.533),V(.031,.022,.093),V(.009,.027,.061),V(.049,.42,.69),V(.002,.002,.005),V(.162,.034,.007),V(1,.678,.238),V(.043,.24,.608)};mat=paint[m-81];gold=(m==81||m==82||m==83||m==84||m==88||m==89||m==90||m==91||m==94||m==95);white=!gold;}else
 if(m>=65&&m<=80){
 const V mc[]={V(.014,.371,.356),V(.17,.019,.427),V(.995,.406,.041),V(.389,.014,.05),V(.039,.014,.086),V(.96,.837,.62),V(.074,.127,.804),V(.294,.059,.463),V(.689,.117,.032),V(.927,.079,.044),V(.268,.483,.657),V(.37,.176,.044),V(.011,.025,.054),V(.428,.062,.174),V(.939,.692,.369),V(.612,.976,.909)};
 mat=mc[m-65];white=true;
 }else if(m>=41&&m<=64){const V mc[]={V(.161,.214,.27),V(.057,.069,.109),V(.009,.214,.284),V(.008,.057,.106),V(.995,.537,.12),V(.631,.29,.133),V(.847,.382,.075),V(.073,.035,.023),V(.092,.056,.018),V(.006,.003,.012),V(.83,.441,.261),V(.264,.105,.059),V(.478,.597,.716),V(.376,.012,.036),V(.731,.712,.637),V(.316,.023,.024),V(.049,.019,.009),V(.74,.69,.612),V(.021,1.19,1.27),V(.173,.11,.451),V(.216,.081,.032),V(.061,.06,.068),V(.935,.784,.642),V(.089,.153,.514)}; mat=mc[m-41];gold=(m==41||m==42||m==45||m==53||m==55);white=!(gold||m==60||m==46||m==51||m==52); if(m==59)return hue*1.18f;}
 if(!refl &&(m==STONE||m==OBSIDIAN))mat*=marble(p*3.8f);
 float nd=sat(-dot(n,r.d));
 V rd=r.d+2*nd*n;
 float occ=.83f+.17f*n.z;V pos=p+.0031f*n;
 float F=pq(1-nd);
 float ndk=sat(dot(key,n));if(!refl&&ndk>.0f&&shadow(pos,key))ndk*=.22f;
 float rimdot=sat(dot(rim,n));
 if(!refl&&rimdot>.0f&&shadow(pos,rim))rimdot*=.24f;
 V ambient=V(.19,.214,.23)*occ+V(.158,.144,.134)*sat(-n.z);
 V c=mat*(ambient+V(1.40,1.23,.998)*ndk+V(.091,.333,.511)*rimdot+V(.359,.225,.114)*sat(dot(n,fillLight)));
 if(gold)c*=.61f;
 V hueRefl=gold?mat*(m==55?.268f:m==53?.6f:.8f):(white?V(.021f+F*.16f):V(.081f+F*.34f));
 V spec=room(rd);
 float k=sat(dot(rd,key)),r1=sat(dot(rd,rim)),s=sat(dot(rd,fillLight)),l=sat(dot(rd,back));
 spec+=V(1,.882,.65)*((5*pq(pq(k))+7*powf(k,143))*sat(ndk*9)+powf(s,87)*6+2*pq(pq(s)));
 spec+=V(.35,.838,1.0)*(11*powf(r1,42)*sat(rimdot*5)+7*powf(l,51));
 if(m==46||m==51||m==52||m==50||m==57||m==47)hueRefl*=.151f;c+=hueRefl*spec;
 if(m==FROZEN||m==CRYSTAL)c+=spec*.179f+V(.19,.693,.767)*(.075f+.52f*F);
 if(energy+flame>.001f){
   V direction=spell-p;
   float d2=len2(direction);V l=norm(direction);
   V pointCol=hue*(flash()*.154f/(.089f+d2));
   c+=pointCol*(mat*sat(dot(l,n))+hueRefl*(.18f*F+powf(sat(dot(rd,l)),11)*1.52f));
   V dp=dest+Z*.63f-p;
   c+=hue*(flame*.107f/(.062+len2(dp)))*(mat*sat(dot(norm(dp),n))+.39f*F);
 }
 return c*(.62f+.38f*smooth(0,.115f,p.z));
}

float line(float x,float w){return sat(1-fabsf(x)/w);}
float veins(V p){
 p=(p-dest)*7.7f; V c(floorf(p.x),floorf(p.y),floorf(p.z));float m=99.f,n=99.f;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)for(int k=-1;k<=1;k++){
  V a=c+V(i,j,k); Rng r{U(int(a.x)*28391+int(a.y)*317+int(a.z)*19)};
  float q=len2(a+V(.5f)+.41f*r.vec()-p);
  if(q<m){n=m;m=q;}else if(q<n)n=q;
 }
 return line(sqrtf(n)-sqrtf(m),.044f)+.23f*line(sqrtf(n)-sqrtf(m),.15f);
}
V floorColor(V p,V d){
 V q=p*V(1.f/1.5,1.f/1.5,1)+V(0,.5,0);
 bool white=(int(floorf(q.x))+int(floorf(q.y)))&1;
 V c=white?V(.434,.4,.342):V(.026,.047,.063)+.06f*tint[style];
 float edge=.5f-max(abs(frac(q.x)-.5f),abs(frac(q.y)-.5f));
 c*=marble(p*.91f);
 if(edge<.021f)c=c*(.36f+.64f*smooth(.001,.016f,edge))+V(.351,.22,.103)*line(edge-.006f,.005f);
 float sh=1;
 for(auto& pc:pieces){
   float dis=sqrtf(sq(pc.pos.x-p.x)+sq(pc.pos.y-p.y));
   sh*=1-sq(sat(1-(dis-.311f)*1.99f))*.79f*sat(1-1.22f*pc.pos.z);
 }
 if(shadow(p+Z*.002f,key,2.4f))c*=.484f;
 V rd(d.x,d.y,-d.z);Ray m(p+.0007f*Z,rd,4.f);
 float f=(.064f+.416f*pq(1+d.z));
 if(cast(m))c=ler(c,objectShade(m,m.o+m.d*m.far,g.normal(m),true)*(.851f-.377f*sat(.69f*m.far)),f);
 else c=ler(c,room(rd)*.201f+.061f*tint[style],f);
 c=c*sh;
 if(!roster){
  float r=len(p-aimPt);float w=len(p-fromPt);
  c+=hue*(.021f*energy/(.22f+w*w)+.031f*(energy+flame)/(.188f+r*r));
  c+=hue*energy*.413f*(line(w-.419,.016)+.51f*line(w-.468f,.007));
  if(spellId==4){
   float g=.584f*smooth(.889,1.614,sceneSec)*(1-smooth(2.453,2.87,sceneSec));
   if(g>.001f&&r<g+.08f){
    float t=atan2f(p.y,p.x-aimPt.x),f=sinf(t*4+r*35+sceneSec*12);
    if(r<g)c=V(.002,.002,.008)+hot[4]*(.013f+(.014f+.036f*pq(f)))*sat(r/g);
    c+=hue*(.79f*line(r-g,.016f)+.393f*line(r-g*.776f,.01f)+.304f*line(r-g*.91f,.04f)+.418f*line(r-g-.045,.012f)*pq(sinf(18*t+sceneSec*3)));
   }
  }else if(hit>=0)c+=hue*flame*(.055f/(.181f+r*r)+.553f*line(r-.27f-2.73f*freeze,.031f));
 }
 return c;
}
V trace(V d,float x,float y,float&z){
 float t=d.z<0?-cam.pos.z/d.z:300;
 Ray r(cam.pos,d,min(300.f,t));
 if(cast(r)){
   V p=r.o+r.d*r.far;V n=g.normal(r);V c=objectShade(r,p,n,false);
   z=r.far*dot(d,cam.f);
   if(r.face<isBack.size()&&isBack[r.face]==-2&&hit>-.6f&&hit<0&&spellId!=4){
    float q=smooth(-.44f,-.088f,hit+(.42f-len(p-(aimPt+.74f*Z)))*.26f);
    if(spellId==2)c=ler(c,V(.15,.54,.91)*(.7f+.31f*n.z)+V(.16,.68,.87)*pq(1+dot(n,d)),smooth(-.64f,-.13f,hit)*.88f);
    c+=hue*(veins(p)*q*1.55f);
   }
   return c;
 }
 z=t*dot(d,cam.f);
 if(t>=299)return bg(d);
 V p=cam.pos+t*d;
 return ler(floorColor(p,d),bg(d),smooth(.79f,3.6f,p.y));
}
