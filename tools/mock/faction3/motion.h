#pragma once
#include "scene.h"
struct Dot{V p,c;float size,halo;};
vector<Dot> dots;
void effects(){
 dots.clear();Rng r{26703};
 auto add=[](V p,V c,float size,float halo=.3f){dots.push_back({p,c,size,halo});};
 float cs=.68f*smooth(-1.49f,-.61f,hit)*(1-smooth(.13f,.58f,hit));
 if(cs>.001f){
  for(int k=0;k<3;k++){
   vector<V> path;vector<float> rr;
   for(int i=0;i<=68;i++){
    float w=i/68.f;float a=(w*5.41f+(T-attack)*6.3f+k*twopi/3);
    float rad=knight?.52f-.162f*w:.43f-.112f*w;
    V p=knpos+V(cosf(a)*rad,sinf(a)*rad,.082f+w*(knight?1.23:.85)+.14*sin(a*1.24));
    path.push_back(p);rr.push_back(.009f*cs*sinf(pi*w));
    if(i%3==0)add(p,hue*cs*.94f,.009f,.22f);
   }
   tube(path,rr,knight?MAGIC:HEAT,5,1);
  }
  for(int i=0;i<150;i++){
   float h=frac(r.r()+T*.99f),a=r.r()*twopi+T*5.5f;
   float radius=.28f+.33f*r.r();
   add(knpos+V(cosf(a)*radius,sinf(a)*radius,h*1.49),hue*(cs*4*sinf(h*pi)),.002f+.011f*r.r(),.091f);
  }
 }
 if(hit>-.41f&&hit<.14f){
  float extent=smooth(-.41f,-.065f,hit);float s=smooth(-.41f,-.27f,hit)*(1-smooth(.025f,.14f,hit));
  V n=cross(axis,Z);
  for(int i=0;i<6;i++){
    vector<V> path;vector<float> rr;
    for(int j=0;j<=33;j++){
     float u=j/33.f,w=u*extent;
     V d=ler(knpos+Z*(knight?1.f:.65f)+.20f*axis,dest+.634f*Z,w);
     float rad=sin(pi*w)*(.092+.11*r.r());
     float a=w*8-.65f*i+T*10;
     V p=d+(n*cosf(a)+Z*sinf(a))*rad;
     path.push_back(p);rr.push_back((i==0?.013f:.004f)*s);
     if(j%4==0)add(p,hue*s*.64f,.016f,.076f);
    }
    tube(path,rr,knight?MAGIC:HEAT,4,1);
  }
 }
 if(hit>-.7f&&hit<1.28f){
  add(spell,hue*(.71f*energy),.032f,.31f);
  add(dest+Z*.628f,V(5.f,3.f,1.4f)*impulse,.124f,.61f);
  if(hit>=0){
   for(int i=0;i<405;i++){
    float a=r.r()*twopi,v=.46f+4.41f*r.r(),z=.08f+4.98f*r.r();
    V vel=V(v*cosf(a),v*sinf(a),z)+axis*(r.r()*1.37f);
    float lifetime=.11f+.92f*r.r();
    V start=dest+Z*(.4f+r.r()*.39f);
    float power=(1-smooth(lifetime*.42,lifetime,freeze))*(.6+3.13*r.r());
    float rad=.002f+.010f*sq(r.r());V color=(i%5!=0?ORANGE:hue)*power;
    for(int h=0;h<5;h++){
     float t=max(0.f,freeze-.0043f*h);
     V p=start+vel*t-Z*(.5f*t*t*9.1f);
     if(p.z>0&&power>.001f)add(p,color*(1-h*.18f),rad*(1-h*.10f),h==0?.045f:0);
    }
   }
  }
 }
}
