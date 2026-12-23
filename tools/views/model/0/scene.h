#pragma once
#include "forms.h"
int W=540,H=960,SS=1;
V tile(char file,int rank){return V(file-'a'-3.5,rank-4.5,0);}
V e2=tile('e',2),e4=tile('e',4),c7=tile('c',7),c5=tile('c',5),g1=tile('g',1),f3=tile('f',3),d7=tile('d',7),d6=tile('d',6),d2=tile('d',2),d4=tile('d',4);
struct Move{V start,end;float sel,beg,land;};
Move moves[]={{e2,e4,.39f,.95f,1.55f},{c7,c5,1.84f,2.01f,2.58f},{g1,f3,2.94f,3.29f,4.05f},{d7,d6,4.36f,4.54f,5.08f},{d2,d4,5.47f,5.87f,6.52f},{c5,d4,6.99f,8.06f,9.12f},{f3,d4,10.7f,12.10f,14.05f}};
struct Camera{
 V focus,pos,r,u,f;float width,dist;
 void setup(V aim,float azim,float elev,float w,float dist_){
   focus=aim;dist=dist_;width=w;r=V(cosf(azim),sinf(azim),0);f=V(-sinf(azim)*cosf(elev),cosf(azim)*cosf(elev),-sinf(elev));u=cross(r,f);pos=focus-f*dist;
 }
 V dir(float x,float y){return norm(f*dist+(r*(x-W*.5f)+u*(H*.5f-y))*(width/W));}
 V screen(V p){V d=p-pos;float t=dot(d,f);float pix=W*dist/(width*t);return V(W*.5f+dot(d,r)*pix,H*.5f-dot(d,u)*pix,t);}
}cam;
struct Piece{V pos;float s;bool white;char type;};
vector<Piece> pieces;
float T,zoom,attack,impulse,hit,energy,freeze,landt,flame;
V src,dest,axis,hue,lightcol,spell,knpos;
bool knight;
int current;
const V CYAN(.07f,1.42f,1.76f),ORANGE(2.6f,.68f,.085f);
float bell(float v){return expf(-v*v);}
float progress(int i,float t){Move m=moves[i];return sat((t-m.beg)/(m.land-m.beg));}
V travel(int i,float t){
 auto m=moves[i];float u=progress(i,t),v=ssm(u),z=0;
 if(i==2){z=.89f*4*u*(1-u);}
 else if(i==5){v=.485f*smooth(8.06,8.69,t)+.515f*smooth(8.63,9.12,t);z=.13f*4*u*(1-u);}
 else if(i==6){
  v=.18f*smooth(12.10,12.98,t)+.41f*smooth(12.8,13.47,t)+.41f*smooth(13.43,14.05,t);
  z=.68f*smooth(12.1,12.98,t)*(1-smooth(13.12,14.05,t));if(t>14.05&&t<14.23)z=.028f*sinf(pi*(t-14.05f)/.18f);
 }else z=.085f*4*u*(1-u);
 return ler(m.start,m.end,v)+z*Z;
}
void update(float time){
 T=time;current=-1;for(int i=0;i<7;i++)if(T>=moves[i].sel)current=i;
 knight=time>10.55;int j=knight?6:5;
 attack=(knight?13.38f:8.65f);landt=moves[j].land;
 hit=T-attack;
 freeze=hit<0?hit:hit*.57f+.43f*max(0.f,hit-.49f);
 zoom=knight?smooth(11.15f,12.19f,T)*(1-smooth(14.52f,15.82f,T)):smooth(7.0f,7.98f,T)*(1-smooth(9.44f,10.46f,T));
 impulse=bell(hit/.108f);energy=smooth(knight?11.94f:7.8f,attack-.09f,T)*(1-smooth(attack-.04f,attack+.38f,T));
 flame=smooth(-.35f,.025f,hit)*(1-smooth(.04f,.93f,hit));
 hue=knight?CYAN:ORANGE;src=moves[j].start;dest=d4;axis=norm(dest-src);
 knpos=travel(j,T);
 spell=ler(knpos+Z*(knight?1.005:.72),dest+.62*Z,smooth(-.73,.00,hit));
 float follow=knight?.5f+.49f*smooth(12.61,14.21,T):.5f+.5f*smooth(8.04,9.38,T);
 V target=ler(src,dest,follow);target.z=knight?.695f+.255f*bell((T-13.00f)/.57f):.564f;
 float a=knight?-.465f+.119f*sinf((T-13.23f)*1.52f):-.785f+.19f*sinf((T-8.8f)*1.92f);
 float el=knight?.18f+.061f*cosf((T-12.f)*2.64f):.255f-.070f*bell((T-8.74f)/.47f);
 float scale=knight?3.66f-1.34f*smooth(12.08,13.46,T)+.25f*smooth(13.64,14.6,T):2.48f-.55f*smooth(7.79,8.70,T)+.33f*smooth(8.8,9.5,T);
 V shake=V(sinf(hit*95),cosf(hit*81),-cosf(hit*92))*(hit>=0?.025f*expf(-hit*10):0);
 V ctr=ler(.29f*Z,target,zoom)+shake;
 float dist=1.f/ler(1.f/45.f,1.f/3.65f,zoom*zoom);
 cam.setup(ctr,zoom*a,ler(1.112f,el,zoom),expf(ler(logf(9.23f),logf(scale),zoom)),dist);
}
vector<float> isBack;
void army(){isBack.clear();
 pieces.clear();
 auto add=[&](char k,bool white,V p,int id=-1,float angle=0,float pitch=0){
  float vis=(id<0&&dot(p-cam.focus,cam.f)<-1.f)?1-smooth(.673f,.825f,zoom):1;
  if(vis<.002f)return;
  float size=k=='p'?1.f:1.016f;
  if(id==5&&T>=8.65)return;
  if(id==6&&T>=13.38f)return;
  ob=Object();ob.pos=p;ob.look(angle,pitch);ob.size=size;
  pieces.push_back({p,size,white,k});
  makePiece(k,white,(id>=0&&zoom>.08f));
  isBack.resize(g.fs.size(),id<0?vis:(id==5||id==6)?-2:-1);
 };
 for(int side=0;side<2;side++)for(int i=0;i<8;i++){
  bool wh=side==0;char file='a'+i;int rank=wh?1:8;char k="rnbqkbnr"[i];V p=tile(file,rank);
  if(wh&&i==6){
   float angle=pi-.29f+.29f*smooth(2.86,3.5,T)-.48f*smooth(10.8,12.09,T);
   float pitch=-.17f*sinf(progress(2,T)*twopi)-.305f*bell((T-12.91f)/.36f)+.275f*bell((T-13.44f)/.175f);
   add(k,true,T<10.5?travel(2,T):travel(6,T),knight?1:-1,angle,pitch);
  }else add(k,wh,p,-1,k=='n'?(i==1?(wh?.29f:-.29f):pi+(wh?-.29f:.29f)):0);
  p=tile(file,wh?2:7);
  if(wh&&i==4)add('p',true,travel(0,T));
  else if(!wh&&i==2)add('p',false,T<6.6?travel(1,T):travel(5,T),knight?6:1,-pi/4,.12f*bell((T-8.62f)/.14f));
  else if(!wh&&i==3)add('p',false,travel(3,T));
  else if(wh&&i==3)add('p',true,travel(4,T),5);
  else add('p',wh,p);
 }
 ob=Object();
}
void shatter(){
 if(hit<0||hit>1.4)return;
 Rng r{4629};float t=freeze;
 for(int i=0;i<192;i++){
  float a=r.r()*twopi,h=r.r(),z=(i%2==0?.73f+.15f*r.s():.058f+.47f*r.r());
  V edge=V(cosf(a),sinf(a),0);float radius=z>.57f?.135f:z<.2f?.258f:.106f;
  V start=dest+Z*z+edge*(radius*sqrtf(h));float f=r.r();
  V speed=edge*(.56f+2.82f*f)+axis*(1.56f*r.r())+Z*(.3f+3.5f*r.r());
  float size=(.023f+.093f*pq(1-f))*(i%5==1?.4:1);
  float die=.38f+.75f*r.r();
  float impact=(speed.z+sqrtf(speed.z*speed.z+2*11.f*max(.00f,z-size*.65f)))/11.f;
  V pos=start+t*speed-Z*(5.5f*t*t);
  if(t>impact){float dt=t-impact;pos.z=size*.5f+max(0.f,(11*impact-speed.z)*.33f*dt-5.5f*dt*dt);pos+=V(speed.x,speed.y,0)*(-.6f*dt);}
  ob=Object();ob.pos=pos;ob.look(a+5*t,r.r()*7+t*r.s()*12,r.r()*5+t*r.s()*13);
  int m=knight?OBSIDIAN:STONE;if(i%14==0)m=GOLD;
  ob.size=size*(1-smooth(die*.41f,die,t));
  U first=g.vs.size();
  for(int j=0;j<6;j++)ob.pt(V((j==0)-(j==1),(j==2)-(j==3),(j==4)-(j==5))*V(1.18,.9,.84)+r.vec()*.37f);
  if(ob.size>.0003f)for(int h=0;h<8;h++)g.tri(first+(h&1),first+2+((h>>1)&1),first+4+(h>>2),h%4==i%4&&t<.18?AMBER:m);
 }
 ob=Object();
}
