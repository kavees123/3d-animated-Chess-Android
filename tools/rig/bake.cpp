// Sample the analytic human and dragon rigs directly from the sprite renderer.
// We keep the same vertex IDs across keys, even when a joint becomes edge-on.
#include "mortal.h"
#include "dragon.h"
constexpr int frames[]={0,5,9,14,18,21,24,27,30,33,36,41,45,49,54};
constexpr int posesCount=sizeof(frames)/sizeof(*frames);
struct Index { U original,face; int black,white; };
vector<Index> verts;
vector<uint16_t> tris;
vector<int> black;
void build(char role,int frame,bool white){
 ob=Object();g.vs.clear();g.ns.clear();g.fs.clear();g.mats.clear();
 if(role=='r' && court==7)dragonActor(white,frame,false);
 else person(role,white,frame,false);
}
template<class T> void bytes(T const& t){ fwrite(&t,sizeof(T),1,stdout); }
void mesh(char role){
 verts.clear();tris.clear();
 build(role,0,false);black=g.mats;
 build(role,0,true);
 const U vertexCount=g.vs.size();
 if(black.size()!=g.mats.size())throw runtime_error("team mismatch");
 map<tuple<int,int,int,int>,int> memo;
 // Smooth when authored normals exist. Otherwise retain sharp edges on
 // faceted elements, with a crease split at each flat triangle.
 for(int i=0;i<g.fs.size();i++){
   auto f=g.fs[i];auto normal=cross(g.vs[f.b]-g.vs[f.a],g.vs[f.c]-g.vs[f.a]);
   if(len2(normal)<1e-13f)continue;
   for(U v:{f.a,f.b,f.c}){
    auto hard=len2(g.ns[v])<.000001f;
    auto key=make_tuple(v,black[i],g.mats[i],hard?i:-1);
    auto entry=memo.try_emplace(key,verts.size());
    if(entry.second)verts.push_back({v,(U)i,black[i],g.mats[i]});
    tris.push_back(entry.first->second);
   }
 }
 if(verts.size()>65535)throw runtime_error("index overflow");
 auto n=U(verts.size()),ni=U(tris.size());bytes(n);bytes(ni);
 fwrite(tris.data(),sizeof(uint16_t),tris.size(),stdout);
 sc=rtcNewScene(device);g.upload();rtcCommitScene(sc);
 vector<V> dirs(n);
 vector<int8_t> occlusion(n);
 for(int k=0;k<posesCount;k++){
   if(k)build(role,frames[k],true);
   if(g.vs.size()!=vertexCount||g.fs.size()!=black.size())throw runtime_error("animation topology changed");
   for(int i=0;i<n;i++){
     auto v=verts[i];
     V no=g.ns[v.original];
     if(len2(no)<.000001f){
       auto tri=g.fs[v.face];
       no=cross(g.vs[tri.b]-g.vs[tri.a],g.vs[tri.c]-g.vs[tri.a]);
     }
     if(len2(no)<1e-13f)no=k?dirs[i]:Z;
     dirs[i]=norm(no);
   }
   if(!k){
    // Ambient occlusion is computed once in the rest pose. This avoids
    // luminance noise during interpolation, and shadow rays on the phone.
    #pragma omp parallel for
    for(int i=0;i<n;i++){
     V p=g.vs[verts[i].original],n=dirs[i],t=norm(cross(n,abs(n.z)<.9?Z:X)),b=cross(n,t);
     int ao=10;for(int j=0;j<10;j++){
       float a=2.39996f*j,u=(j+.5f)*.1f;
       if(shadow(p+n*.004f,n*sqrtf(u)+(t*cosf(a)+b*sinf(a))*sqrtf(1-u),.277f))--ao;
     }
     occlusion[i]=ao;
    }
    for(auto v:verts)bytes(uint8_t(v.black));
    for(auto v:verts)bytes(uint8_t(v.white));
    fwrite(occlusion.data(),1,n,stdout);
    rtcReleaseScene(sc);
   }
   for(int j=0;j<3;j++)for(int i=0;i<n;i++){
    V p=g.vs[verts[i].original];
    // Feet rest on the playing surface. Clamp coat hems and axe tips on
    // the kneeling pose so they cannot poke through a tile from below.
    p.z=max(0.f,p.z+.011f);
    bytes(int16_t(roundf((&p.x)[j]*500.f)));
   }
   for(int j=0;j<3;j++)for(int i=0;i<n;i++){
    bytes(int8_t(roundf((&dirs[i].x)[j]*60.f)));
   }
 }
}
int main(){
 device=rtcNewDevice("threads=2");
 for(court=6;court<=8;court++)for(char role:string("pnbrqk"))mesh(role);
 rtcReleaseDevice(device);
}
