#pragma once
#include "motion.h"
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
 float shine=max(.0f,dot(d,norm(V(.41,.88,.33))));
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
    float d2=sq(da*.404f)+sq(y-.145f+.02f*abs(i));
    color+=V(1,.425f,.104f)*(.00011f/(d2+.000027f)+.000008f/(d2+.000001f));
   }
 }
 color+=V(.10,.40,.49)*.085f*sat(1-abs(y-.18f)*3.8f);
 return color*(.245f+.285f*zoom);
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
 if(m==BLUE)return CYAN*3.5f;
 if(m==FIRE)return ORANGE*1.99f;
 if(m==MAGIC)return CYAN*4.3f;
 if(m==HEAT||m==AMBER)return ORANGE*3.8f;
 bool gold=m==GOLD||m==BRONZE;
 bool white=m==STONE;
 V mat=gold?(m==GOLD?V(.826,.477,.119):V(.483,.197,.052)):(white?V(.60,.51,.395):m==SHADOW?V(.0035f,.004,.004):V(.023,.032,.041));
 if(!refl && zoom>.21f &&!gold)mat*=marble(p*3.8f);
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
 V hueRefl=gold?mat*.85f:(white?V(.049f+F*.16f):V(.081f+F*.34f));
 V spec=room(rd);
 float k=sat(dot(rd,key)),r1=sat(dot(rd,rim)),s=sat(dot(rd,fillLight)),l=sat(dot(rd,back));
 spec+=V(1,.882,.65)*((5*pq(pq(k))+7*powf(k,143))*sat(ndk*9)+powf(s,87)*6+2*pq(pq(s)));
 spec+=V(.35,.838,1.0)*(11*powf(r1,42)*sat(rimdot*5)+7*powf(l,51));
 c+=hueRefl*spec;
 if(energy+flame>.001f){
   V direction=spell-p;
   float d2=len2(direction);V l=norm(direction);
   V pointCol=hue*(flash()*.154f/(.089f+d2));
   c+=pointCol*(mat*sat(dot(l,n))+hueRefl*(.18f*F+powf(sat(dot(rd,l)),11)*1.52f));
   V dp=dest+Z*.64f-p;
   c+=ORANGE*(flame*.107f/(.062+len2(dp)))*(mat*sat(dot(norm(dp),n))+.39f*F);
 }
 return c*(.62f+.38f*smooth(0,.115f,p.z));
}
float boundary(V p){return max(fabsf(p.x),fabsf(p.y));}
float squareDist(V p,V q){return max(abs(p.x-q.x),abs(p.y-q.y));}
float line(float x,float width){return sat(1-fabsf(x)/width);}
V ground(V p,V d,float x,float y){
 float edge=boundary(p);
 if(edge>4.185f){
   if(zoom>.74f)return bg(d)*(.43f+.57f*smooth(4.19f,15.f,edge));
   float u=(x-W*.5f)/W,v=(y-H*.5f)/W;
   float radial=expf(-2.4f*(sq(u*.88f)+sq(v)));
   float rr=sqrtf(u*u+v*v);
   float sh=1-.79f*sat(1-(edge-4.185f)*3);
   float texture=noise(V(u*6,v*5,4))+noise(V(u*14,v*14,8))*.37f;
   V base=V(.0029,.007,.009)+V(.014,.064,.079)*((.32f+texture)*radial);
   base+=V(.058,.133,.152)*(.16f*line(rr-.641f,.0019f)+.23f*line(rr-.63f,.0016f)+.1f*line(rr-.75f,.0013f));
   return ler(base*sh,bg(d)*(.43f+.57f*smooth(4.19f,15.f,edge)),smooth(.21f,.74f,zoom));
 }
 bool white=(int(floorf(p.x))+int(floorf(p.y)))&1;
 V normal=Z;
 bool border=edge>=4.f;
 float ex=abs(frac(p.x)-.5f),ey=abs(frac(p.y)-.5f);
 float e=.5f-max(ex,ey);float o=1;
 V c;
 if(border){
  float w=edge-4.f;
  bool metal=w<.031f||abs(w-.139f)<.009f||w>.166f;
  c=metal?V(.83,.47,.163):V(.031,.039,.038);
  float light=.66f+.28f*sinf(p.x*2.43f+p.y)+.56f*abs(sinf(w*154.f));
  if(metal)c*=light;else c*=.86f+.38f*noise(p*10.f);
  return c;
 }else{
   c=white?V(.493,.414,.321):V(.024,.083,.098);
   if(zoom>.18f)c*=marble(p*1.21f);else c*=.88f+.183f*noise(p*5.1f)+.06f*noise(p*22);
   c*=.77f+.281f*sat(1-.035f*(p.x*p.x+p.y*p.y));
   if(e<.023f){float d0=ex>ey?frac(p.x)-.5f:frac(p.y)-.5f;c*=.51f+.49f*smooth(.007f,.021f,e);c+=V(.28,.207,.153)*line(e-.012f,.007f)*(d0<0?1:.25f);}
 }
 V emit;
 if(current>=0){
   auto m=moves[current];V col=current%2?ORANGE:CYAN;float a=smooth(m.sel,m.sel+.14f,T);
   float b=squareDist(p,m.start),q=squareDist(p,m.end);float strength=1-.6f*smooth(m.land+.22f,m.land+.73f,T);
   if(b<.499f){c=ler(c,col*.30f,.42f*a);emit+=col*(a*(.89f*line(b-.468f,.018f)+.14f*line(b-.461f,.051f)));}
   if(q<.499f){c=ler(c,col*.38f,.45f*a);emit+=col*a*(.66f*line(q-.472f,.013f)+.23f*line(q-.451f,.074f))*strength;}
   float pulse=T-m.sel;
   if(pulse>=0&&pulse<.43f&&current%2==0){
     float dist=len(p-m.start);float x=1.12f*pulse+.17f;emit+=col*(1-smooth(.24f,.43f,pulse))*line(dist-x,.035f);
   }
   if(T<m.beg&&current%2==0){
    float dist=len(p-m.end);if(dist<.105f&&current!=6)emit+=col*a*(1.18f-.33f*dist);
    if(current==6)emit+=col*a*line(dist-.396f,.023f);
   }
 }
 float shade=1;
 for(auto &pc:pieces){
  float d2=sq(pc.pos.x-p.x)+sq(pc.pos.y-p.y);
  if(d2<.48f){float rr=pc.type=='p'?.308f:.373f;float dx=max(0.f,sqrtf(d2)-rr);shade*=1-sq(sat(1-dx*2.3f))*.727f*sat(1-1.5f*pc.pos.z);}
 }
 bool block=shadow(p+Z*.002f,key,2.2f);
 c*=V(.91,1.f,.99f)*(.375f+.621f*float(!block));
 float fres=pq(1+d.z);
 if(zoom>.135f){
  V rd=V(d.x,d.y,-d.z); Ray refl(p+Z*.0003f,rd,6.f);
  V rc;
  if(cast(refl))rc=objectShade(refl,refl.o+rd*refl.far,g.normal(refl),true)*(.87f-.52f*sat(.47f*refl.far));
  else rc=room(rd)*.31f;
  float f=(.044f+.36f*fres+(white?.015f:.076f))*smooth(.135f,.65f,zoom);
  c=c*(1-f)+rc*f;
 }
 if(energy+flame>.001f){
  V q=p-dest;float r=len(q);
  c+=hue*(.141f*energy/(.34f+len2(p-spell)));
  float a=atan2f(q.y,q.x);
  float ring0=.428f+.085f*smooth(-.79f,-.21f,hit);
  emit+=hue*(energy*(line(r-ring0,.012f)+.66f*line(r-ring0+.041f,.006f)+.74f*line(r-ring0+.02f,.02f)*pq(cosf(a*18+T*3))));
  if(hit>0)emit+=ORANGE*(flame*(.226f/(.14f+sq(r))+.592f*line(r-.27f-3.85f*freeze,.039f)));
 }
 return shade*(c+emit);
}
float veins(V p){
 p=(p-d4)*7.7f; V c(floorf(p.x),floorf(p.y),floorf(p.z));float m=99.f,n=99.f;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)for(int k=-1;k<=1;k++){
  V a=c+V(i,j,k); Rng r{U(int(a.x)*28391+int(a.y)*317+int(a.z)*19)};
  float q=len2(a+V(.5f)+.41f*r.vec()-p);
  if(q<m){n=m;m=q;}else if(q<n)n=q;
 }
 return line(sqrtf(n)-sqrtf(m),.044f)+.23f*line(sqrtf(n)-sqrtf(m),.15f);
}
V trace(V d,float x,float y,float&z){
 float t=d.z<0?-cam.pos.z/d.z:300;
 Ray r(cam.pos,d,min(300.f,t));V c,fg;
 float op=1;
 for(int step=0;step<14;step++){
  if(!cast(r)){z=t*dot(d,cam.f);c=t<299?ground(cam.pos+t*d,d,x,y):bg(d);return op*c+fg;}
  V p=r.o+r.d*r.far;V n=g.normal(r);
  float tag=r.face<isBack.size()?isBack[r.face]:-1;
  z=r.far*dot(d,cam.f);
  bool fade=(tag>=0&&tag<1);
  if(!fade||op>.999f)c=objectShade(r,p,n,false);
  if(fade){
    if(op>.999f){fg=c*tag;op=1-tag;}
    r.near=r.far+.002f;r.far=min(300.f,t);r.geom=-1;continue;
  }
  if(tag==-2&&hit>-.36&&hit<0&&zoom>.5){
   float q=smooth(-.36f,-.095f,hit+(.42f-len(p-(d4+.74f*Z)))*.26f);
   if(q>.0001f)c+=ORANGE*(veins(p)*q*1.8f);
  }
  if(zoom>.5f){
   float bgBlur=smooth(.55f,.94f,zoom);
   float fog=(1-expf(-max(.0f,z-cam.dist-.23f)*.73f))*smooth(.50f,.78f,zoom);
   if(tag>0){fog=max(fog,.47f*bgBlur);z+=bgBlur*1.22f;}
   c=ler(c,V(.017,.063,.075),fog);
  }
  return op*c+fg;
 }
 z=t*dot(d,cam.f);return op*ground(cam.pos+t*d,d,x,y)+fg;
}
