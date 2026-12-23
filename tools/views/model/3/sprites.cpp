#include "mortal.h"
#include "dusk.h"
#if __has_include("dragon.h")
#include "dragon.h"
#define WINGED 1
#endif
void renderFrame(bool human,char role,bool white,int frame,bool staticPose,bool field){
 sc=rtcNewScene(device);g.vs.clear();g.ns.clear();g.fs.clear();g.mats.clear();
 layout(.12);
 zoom=1;roster=true;energy=flame=impulse=0;hit=-10;
 ob=Object();hue=white?CYAN:ORANGE;
 if(!field){
  if(human){
   ob.look(staticPose?-1.204f:-.441f);
   if(court==7)hue=white?V(.036,1.3,.889):V(1.7,.146,1.42);
   if(court==8)hue=white?V(.143,.591,1.58):V(2.5,.71,.021);
   #ifdef WINGED
   if(court==7&&role=='r'){ob.look(staticPose?-.74f:-.441f);dragonActor(white,frame,staticPose);}
   else
   #endif
   duality(role,white);
   if(staticPose)cam.setup(Z*1.002f-X*(role=='q'?.152f:role=='k'?.122f:role=='r'?.035f:role=='n'&&court==13?-.023f:.116f),0,.164f,1.819f,8.9f);
   else cam.setup(V(.353,0,1.075),0,.109f,3.019f,9.5f);
  }else{
   ob.look(role=='n'?-.128f:0);
   chessman(role,white);cam.setup(Z*.786f,0,staticPose?.318f:.146f,1.639f,9.52f);
  }
 }else{
  float a=style==4?-.198f:.127f;
  cam.setup(V(.011,0,.828f),a,.189f,3.328f,4.61f);
  ob.pos=V(0,30,0);box(0,V(.1),0);
 }
 g.upload();rtcCommitScene(sc);
 vector<unsigned char> rgb(W*H*4);
 #pragma omp parallel for schedule(dynamic,4)
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){
  int index=(x+y*W)*4;
  V col;float count=0;
  for(int h=0;h<SS;h++){
   V d=cam.dir(x+frac(.1525f+h*.7391f),y+frac(.2897f+h*.53f));
   if(field){float t=d.z<0?-cam.pos.z/d.z:300.f; V p=cam.pos+d*t;
     V c=t<200?ler(floorColor(p,d),bg(d),smooth(.67f,3.7f,p.y)):bg(d);col+=c;count++;continue;
   }
   Ray r(cam.pos,d);if(cast(r)){V p=r.o+r.d*r.far;col+=objectShade(r,p,g.normal(r),false);count++;}
  }
  if(count>0){
   col*=.92f/count;
   auto tone=[](float a){return sat(sqrtf((a*(2.34f*a+.22f))/(a*(2.22f*a+.87f)+.37f)));};
   rgb[index]=tone(col.x)*255;rgb[index+1]=tone(col.y)*255;rgb[index+2]=tone(col.z)*255;rgb[index+3]=255*count/SS;
  }
 }
 rtcReleaseScene(sc);
 fwrite(rgb.data(),1,rgb.size(),stdout);
}
int main(int argc,char**argv){
 device=rtcNewDevice("threads=3");
 W=atoi(argv[1]);H=atoi(argv[2]);SS=atoi(argv[3]);style=atoi(argv[4]);int mode=atoi(argv[5]);
 court=style;bool isH=style>=6;if(isH)style=court==7?4:court==8?2:0;
 string list="pnbrqk";
 if(mode==3)renderFrame(false,'p',false,0,false,true);
 else if(mode==2){for(int i=0;i<=54;i++)renderFrame(true,argv[6][0],atoi(argv[7])==1,i,false,false);}
 else for(int s=0;s<2;s++)for(char role:list){
    if(mode==4){for(int i:{0,9,18,25,27,50})renderFrame(true,role,s,i,false,false);}
    else renderFrame(isH,role,s,0,mode==1,false);
 }
 rtcReleaseDevice(device);
}
