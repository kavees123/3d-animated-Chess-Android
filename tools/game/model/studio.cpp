#include "light.h"
#include "spell.h"
vector<V> pic,tmp,buf,bloom;
vector<float> depth;
void blur(vector<V>& a,int k){
 for(int pass=0;pass<2;pass++){
  int m=pass?W:H,kx=pass?W:1,ky=pass?1:W,n=pass?H:W;
  auto&src=pass?tmp:a;auto&out=pass?a:tmp;
  #pragma omp parallel for schedule(static)
  for(int y=0;y<m;y++){
    auto get=[&](int x){return src[ky*y+clamp(x,0,n-1)*kx];};
    V s=get(0)*(k+1.f);for(int j=1;j<=k;j++)s+=get(j);
    for(int x=0;x<n;x++){out[ky*y+x*kx]=s*(1.f/(2*k+1));s+=get(x+k+1)-get(x-k);}
  }
 }
}
void point(Dot item){
 V p=cam.screen(item.p);if(p.z<=0)return;
 float s=W*cam.dist/cam.width/p.z;float r=max(.52f,item.size*s),h=item.halo*s;float width=max(r*2,h*1.25f);
 int x0=max(0,int(p.x-width)),x1=min(W-1,int(p.x+width+1)),y0=max(0,int(p.y-width)),y1=min(H-1,int(p.y+width+1));
 for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){
  int i=x+y*W;float a=sq(x+.5f-p.x)+sq(y+.5f-p.y);
  if(a>sq(width))continue;
  float k=depth[i]+item.size*1.6f<p.z?.0f:1.f;
  float l=k*expf(-a/(r*r));
  if(h>0)l+=.065f*expf(-a*3.7f/(h*h))*(k>0?1.f:.21f);
  pic[i]+=item.c*l;
 }
}
float tone(float v){
 float a=max(0.f,v);
 return sat(sqrtf((a*(2.34f*a+.22f))/(a*(2.22f*a+.87f)+.37f)));
}
void post(){
 int count=W*H;
 if(zoom>.4f){
   buf=pic;int k=max(1,int(.0096f*W));blur(buf,k);blur(buf,k);
   #pragma omp parallel for
   for(int i=0;i<count;i++){
    float d=depth[i]-cam.dist;float a=max(smooth(.40,1.4,d),smooth(-.79,-1.84,d));
    pic[i]=ler(pic[i],buf[i],a*smooth(.41,1.f,zoom)*.96f);
   }
 }
 for(Dot d:dots)point(d);
 #pragma omp parallel for
 for(int i=0;i<count;i++){
   V p=pic[i];float a=max(p.x,max(p.y,p.z));
   bloom[i]=p*sat((a-.868f)/(a+.0001f));
 }
 blur(bloom,max(1,W/158));blur(bloom,max(1,W/158));
 #pragma omp parallel for
 for(int i=0;i<count;i++)pic[i]+=bloom[i]*.175f;
 blur(bloom,max(2,W/34));blur(bloom,max(2,W/34));
 #pragma omp parallel for
 for(int i=0;i<count;i++)pic[i]+=bloom[i]*.163f;
}
void savePic(string name){
 vector<unsigned char> rgb(W*H*3);
 #pragma omp parallel for
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){
  int i=y*W+x;float nx=2.f*x/W-1,ny=2.f*y/H-1;
  float vig=1-(.065f+.094f*zoom)*(nx*nx+ny*ny);
  V c=pic[i]*(vig*(.83f+.13f*zoom));
  float grain=(rnd(i)-.5f)*1.85f;
  rgb[3*i]=clamp(tone(c.x)*255.f+.5f+grain,0.f,255.f);
  rgb[3*i+1]=clamp(tone(c.y)*255.f+.5f+grain,0.f,255.f);
  rgb[3*i+2]=clamp(tone(c.z)*255.f+.5f+grain,0.f,255.f);
 }
 FILE* out=fopen(name.c_str(),"wb");
 fprintf(out,"P6\n%d %d\n255\n",W,H);fwrite(rgb.data(),1,rgb.size(),out);fclose(out);
}
void render(float t,string name){
 auto t0=omp_get_wtime();sc=rtcNewScene(device);g.vs.clear();g.ns.clear();g.fs.clear();g.mats.clear();
 layout(t);actors();if(!roster)attacks();g.upload();rtcCommitScene(sc);
 auto t1=omp_get_wtime();int count=W*H;
 pic.resize(count);depth.resize(count);tmp.resize(count);buf.resize(count);bloom.resize(count);
 #pragma omp parallel for schedule(dynamic,4)
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){
   int i=y*W+x; V col;float z=0;
   for(int h=0;h<SS;h++){
    float u=x+(SS==1?.5f:frac(.1525f+h*.7391f)),v=y+(SS==1?.5f:frac(.2897f+h*.53f));
    float dist;col+=trace(cam.dir(u,v),u,v,dist);z+=dist;
   }
   pic[i]=col*(1.f/SS);depth[i]=z/SS;
 }
 auto t2=omp_get_wtime();post();savePic(name);rtcReleaseScene(sc);
 fprintf(stderr,"%.3f s  setup %.2fs  render %.2fs total %.2fs\n",t,t1-t0,t2-t1,omp_get_wtime()-t0);
}
int main(int argc,char**argv){
 device=rtcNewDevice("threads=8");W=atoi(argv[1]);H=atoi(argv[2]);SS=atoi(argv[3]);
 int mode=atoi(argv[4]);style=atoi(argv[5]);spellId=atoi(argv[6]);char fname[190];
 if(mode==0){
  for(int i=7;i<argc;i++){sprintf(fname,"tests/%d%d_%s.ppm",style,spellId,argv[i]);render(atof(argv[i]),fname);}
 }else if(mode==1){roster=true;rosterWhite=spellId==1;sprintf(fname,"art/%d%d.ppm",style,spellId);render(.21f,fname);}
 else{int fps=atoi(argv[7]);for(int i=0;i<4*fps;i++){sprintf(fname,"work/%03d.ppm",i);render(float(i)/fps,fname);}}
 rtcReleaseDevice(device);
}
