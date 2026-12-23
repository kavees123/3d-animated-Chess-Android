#pragma once
#include <bits/stdc++.h>
#include <omp.h>
using namespace std;
using U=unsigned; using ptr=void*;
extern "C" {
ptr rtcNewDevice(const char*); ptr rtcNewScene(ptr);ptr rtcNewGeometry(ptr,int);
ptr rtcSetNewGeometryBuffer(ptr,int,U,int,size_t,size_t);
void rtcCommitGeometry(ptr); U rtcAttachGeometry(ptr,ptr); void rtcCommitScene(ptr);void rtcReleaseScene(ptr);void rtcReleaseGeometry(ptr);void rtcReleaseDevice(ptr);int rtcGetDeviceError(ptr);
void rtcIntersect1(ptr,ptr,ptr);void rtcOccluded1(ptr,ptr,ptr);
}
constexpr float pi=M_PI,twopi=M_PI*2;
struct V{
 float x,y,z;
 V(float a=0):x(a),y(a),z(a){} V(float a,float b,float c):x(a),y(b),z(c){}
 V operator+(V o)const{return {x+o.x,y+o.y,z+o.z};} V operator-(V o)const{return {x-o.x,y-o.y,z-o.z};}
 V operator*(V o)const{return {x*o.x,y*o.y,z*o.z};} V operator/(V o)const{return {x/o.x,y/o.y,z/o.z};}
 V operator-()const{return {-x,-y,-z};} V&operator+=(V o){return *this=*this+o;} V&operator*=(V o){return *this=*this*o;}
};
V operator*(float a,V v){return v*a;}float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}V cross(V a,V b){return V(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}
float len2(V a){return dot(a,a);}float len(V a){return sqrtf(len2(a));}V norm(V a){return a*(1.f/sqrtf(len2(a)+1.e-24f));}
V X(1,0,0),Y(0,1,0),Z(0,0,1);
V rot(V v,V k,float a){float c=cosf(a); return v*c+cross(k,v)*sinf(a)+k*(dot(k,v)*(1-c));}
float sat(float a){return clamp(a,0.f,1.f);}float ssm(float a){a=sat(a);return a*a*(3-2*a);}float smooth(float a,float b,float x){return ssm((x-a)/(b-a));}
template<class T> T ler(T a,T b,float u){return a+(b-a)*u;}
float sq(float a){return a*a;}float pq(float a){return sq(sq(a));}
float frac(float a){return a-floorf(a);}
U hash1(U a){a^=a>>16;a*=0x7feb352d;a^=a>>15;a*=0x846ca68b;a^=a>>16;return a;}
float rnd(U i){return (hash1(i)>>8)*(1.f/(1<<24));}
struct Rng{U i;float r(){return rnd(i++);} float s(){return 2*r()-1;}V vec(){return V(s(),s(),s());}};
struct alignas(16) Ray{
 V o;float near;V d;float time;float far;U mask,id,flags;
 V ng;float u,v;U face,geom,inst[30];
 Ray(V orig,V dir,float maxd=400):o(orig),near(.00019),d(dir),time(0),far(maxd),mask(-1),id(0),flags(0),geom(-1){}
};
struct I{U a,b,c;};
ptr device,sc;
struct Geom {
 vector<V> vs,ns;vector<I> fs;vector<int> mats;
 void vert(V p,V n=0){vs.push_back(p);ns.push_back(n);}
 void tri(U a,U b,U c,int m){fs.push_back({a,b,c});mats.push_back(m);}
 void quad(U a,U b,U c,U d,int m){tri(a,b,c,m);tri(a,c,d,m);}
 void upload(){
 ptr g=rtcNewGeometry(device,0);
 auto v=rtcSetNewGeometryBuffer(g,1,0,0x9003,12,vs.size());
 auto f=rtcSetNewGeometryBuffer(g,0,0,0x5003,12,fs.size());
 if(!f||!v) {cerr<<"buffer error "<<rtcGetDeviceError(device)<<endl;exit(1);}
 memcpy(v,vs.data(),vs.size()*12);memcpy(f,fs.data(),fs.size()*12);
 rtcCommitGeometry(g); rtcAttachGeometry(sc,g);rtcReleaseGeometry(g);
 }
 V normal(Ray&r){I f=fs[r.face];V n=ns[f.a]*(1-r.u-r.v)+ns[f.b]*r.u+ns[f.c]*r.v;if(len2(n)<.001)n=r.ng;return norm(n)*(dot(n,r.d)>0?-1:1);}
}g;
bool cast(Ray&r){rtcIntersect1(sc,&r,nullptr);return r.geom!=U(-1);}
bool shadow(V p,V l,float dist=100){Ray r(p,l,dist);rtcOccluded1(sc,&r,nullptr);return r.far<0;}
