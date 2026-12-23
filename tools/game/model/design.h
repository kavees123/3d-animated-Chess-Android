#pragma once
#include "fantasy.h"
#include "motion.h"
bool rosterWhite=true;
V fromPt,aimPt,attacker,target;
float rollAngle,attackPitch,rel;
float out,floatTime;
const float strike=2.02f;
void layout(float t){
 sceneSec=t;T=t; zoom=1;current=-1;
 rel=t-strike;attack=strike; hit=rel;
 freeze=hit<0?hit:hit*.65+.35*max(0.f,hit-.52f);
 castTime=smooth(.45,1.31,t)*(1-smooth(1.955,2.38,t));
 burstTime=smooth(1.78,2.01,t)*(1-smooth(2.15,2.96,t));
 energy=castTime;flame=burstTime; impulse=bell((t-strike)/.093f);
 hue=hot[spellId];
 wingBeat=-.072f+.097f*cosf(t*3.91);
 fromPt=V(-.74,.02,0);aimPt=V(.75,.02,0);
 float z=(spellId==4?.154f:(spellId==5?.34f:.174f))*smooth(.46f,1.38f,t)*(1-smooth(2.07f,2.926f,t))+.231*bell((t-2.61)/.323);
 float move=.158f*smooth(.84f,1.99f,t)+.842f*smooth(2.281f,3.26f,t);
 if(t>3.26)z=max(0.f,.023f*sinf((t-3.26)*25))*sat(1-(t-3.26f)*6);
 attacker=ler(fromPt,aimPt,move)+Z*z;
 attackPitch=-.147f*bell((t-1.39f)/.276f)+.184f*bell((t-2.01f)/.164f)-.108f*bell((t-2.62f)/.34f);
 if(spellId==4)attackPitch=-.06f*bell((t-1.24f)/.25f)+.084f*bell((t-1.91f)/.176f);
 float w=smooth(1.46,2.32,t);
 target=aimPt;
 if(spellId==4){target.z=-.998f*powf(w,1.8f);target.x+=.038f*sinf(w*11.f)*w;}
 if(spellId==3)target.z=.133*smooth(1.08,1.95,t);
 dest=aimPt;knpos=attacker;axis=X;src=fromPt;
 knight=true;spell=ler(attacker+V(.18,0,1.05),target+Z*.596,smooth(.99f,1.9f,t));
 float track=smooth(2.318,3.65,t);
 float x=-.077+.115f*smooth(.96,2.074,t)+.638*track;
 float y=.827f+.067f*bell((t-1.39)/.66f)-.042f*track;
 float elevate=.198f+.050f*cosf(1.68f*t);
 float scale=3.297-.427f*smooth(.19,1.95,t)+.177f*bell((t-2.38)/.22f)-.665f*track;
 V shake=V(sinf(hit*92),cosf(hit*102),-cosf(hit*103))*(hit>=0?.029f*expf(-hit*10):0);
 cam.setup(V(x,0,y)+shake,.117f*sinf((t-1.27f)*1.48f),elevate,scale,4.62);
 if(roster){cam.setup(V(0,0,.719),0,.171,7.06,14.6);energy=0;flame=0;impulse=0;hit=-7;wingBeat=0;}
}
void actors(){
 isBack.clear();dots.clear();pieces.clear();
 auto put=[](char k,bool side,V pos,float angle,float pitch,float sz,float tag){
  ob=Object();ob.pos=pos;ob.size=sz;ob.look(angle,pitch);
  chessman(k,side);isBack.resize(g.fs.size(),tag);
  pieces.push_back({pos,sz,side,k});
 };
 if(roster){
  int i=0;
  for(char piece:string("prnbqk")){float xx=-2.86f+1.109f*i+(i>=2?.15f:0)+(i>=3?.16f:0);
   put(piece,rosterWhite,V(xx,0,0),piece=='n'?-.148f:.038f,0,1,-1);i++;
  }
 }else{
  put('n',true,attacker,-.126f+.068f*sinf(2.27f*sceneSec),attackPitch,1,-1);
  if(hit<0||(spellId==4&&sceneSec<2.32)){
   float tilt=spellId==4?.31f*smooth(1.8f,2.24f,sceneSec):.043f*sinf(sceneSec*38)*smooth(1.57,2,sceneSec);
   put('p',false,target,spellId==4?sceneSec*9*smooth(1.41,2.43,sceneSec):-.093f,tilt,1,-2);
  }
 }
 ob=Object();
}
