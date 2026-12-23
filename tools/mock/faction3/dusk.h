#pragma once
enum MetalCode { HOTRED=81, COAL, FIERY, BONE, DAZZLE, BLOOD, INDIGO, RAYGOLD, FAWN, MIDNIGHT, NAVY, BLUECLOAK, SOOT, MAHOGANY, MARIGOLD, LAPIS };
struct Shades{int armor,edging,cloth,skin,magic,blade,gem,wing,under;};
Shades color;
void corona(V a,float r,int main,int side,bool bright){
 V v;
 vector<V> chain;
 for(int i=0;i<=48;i++)chain.push_back(a+r*V(0,cosf(i*twopi/48),sinf(i*twopi/48)));
 tube(chain,{.014},side,8,1);
 for(int i=0;i<16;i++){float th=i*twopi/16;
  V v(0,cosf(th),sinf(th));
  float h=i%4==0?.146f:(i%2==0?.089f:.045f);
  spike(a+r*v,a+(r+h)*v,.015f,main,6);
  ball(a+r*v,.019,(i%2==0)?SUN:main,8,4);
 }
}
void ember(V c,float r,float h,int mat){
 for(int i=0;i<8;i++){
   V v=horiz(twopi*i/8);
   V a=c+r*v*.77f;
   float n=.51f+.44f*rnd(i+867);
   tube({a,a+V(-.22f*r,0,.22*h),a+V(.47f*r,.1f*r,.52*h),a+V(-.62*r,0,n*h)},{.326f*r,.43f*r,.21f*r,.001f},i%2?mat:FIERY,9,4);
 }
 tube({c,c+V(.45*r,0,.5*h),c+V(-.68*r,0,h)},{.88f*r,.5f*r,.001f},SUN,10,4);
}
void feathered(int j,float w,float h,float baseH,int bright,int dark,int flare){
 V anchor(-.17,j*.083f,baseH);
 auto L=[&](float x,float y,float z){return anchor+V(x,y*w*j,z*h);};
 for (int i=0;i<15;i++){
   float t=i/14.f;
   V a=L(-.06f,.38f-.25f*t,.19f-.23f*t);
   V b=L(.019f*t-.19f,.99f-.37f*t+.065f*sinf(t*pi),.99f-1.91f*t);
   V bend=V(-.073,.085f*j*w,.03f-.077f*t);
   V tangent=norm(cross(b-a,X));
   blade(a,b,bend,.109f,.037f,i%4==1?dark:bright,tangent,12);
   V off=X*.034;
   tube({a+off*.6f,ler(a,b,.5f)+bend+off,b+off*.03f},{.012f,.008f,.001f},i%3==0?flare:dark,6,6);
 }
 for (int i=0;i<10;i++){
  float t=i/9.f;
  V a=L(.011f,.01f,-.057f);
  V b=L(.044,.82f-.37f*t,.69f-1.27f*t);
  V bend=V(.024,.048f*j,.084);
  blade(a,b,bend,.101f,.033f,i%3?bright:dark,cross(b-a,X),12);
  tube({a+X*.045f,ler(a,b,.5f)+bend+X*.034f,b+X*.003f},{.009f,.007f,.001f},dark,5,5);
 }
 tube({anchor,L(.03,.292,.26),L(-.047,.55,.564),L(-.146,.99,.992)},{.113,.072,.035,.001},dark,14,4);
 for(int i=0;i<5;i++){
  V a=L(.04,.15f+.137f*i,.166f+.136f*i);
  ball(a,.054-.008*i,dark,10,5);
  ball(a+X*(.032-.004*i),.025-.003*i,flare,8,6);
 }
}
void membrane(int j,float w,float h,float baseH){
 auto L=[&](float x,float y,float z){return V(-.166f+x,j*(.14f+y*w),baseH+z*h);};
 V elbow=L(-.186,.301,.327),hook=L(-.109,.609,.861),hub=L(-.207,.723,.788);
 tube({L(0,0,0),elbow,hook,hub,L(-.493,1,.11)},{.096,.063,.054,.056,.002},color.edging,14);
 spike(hook,hook+V(.063,-.021*j,.144),.041,color.blade,6);
 V P[6]={L(-.443f,1,.121),L(-.449f,.924f,-.169),L(-.417f,.827f,-.37),L(-.391f,.699f,-.667),L(-.319,.47f,-.911),L(-.122,.044,-.553)};
 for(int i=0;i<5;i++){
  U first=g.vs.size();
  for(int l=0;l<=16;l++){
   float t=l/16.f;
   V p=ler(P[i],P[i+1],t)+V(.039,-.067*j,.157)*sinf(pi*t);
   for(int k=0;k<=7;k++){
    float z=k/7.f;V a=ler(hub,p,z)+V(-.079f,.068f*j,.033f)*sinf(pi*z)+V(.047,0,0)*sinf(pi*t)*sinf(pi*z);
    U index=g.vs.size();ob.pt(a);
    if(k&&l)g.quad(index-9,index-8,index,index-1,color.wing);
   }
  }
  tube({hub,ler(hub,P[i],.53f)+V(-.059,.058*j,.031),P[i]},{.035,.024,.001},color.edging,9,4);
  spike(P[i]+Z*.11,P[i]-Z*.061,.021,color.blade);
 }
}
void helmet(V c,char role,bool holy,bool white){
 int a=color.armor,u=color.under,m=color.edging,b=color.blade;
 bool royal=role=='q'||role=='k',boss=role=='r';
 ball(c,V(.162,.16,.19),a,28,18);
 ball(c+V(.098,0,-.048),V(.091,.138,.144),u,20,13);
 for(int j:{-1,1}){
  V eye=c+V(.182,.058*j,.004);
  tube({eye+V(.006,-.047*j,-.016),eye,eye+V(-.027,.058*j,.024)},{.003,.017,.004},color.magic,10);
  blade(c+V(.197,0,.019),c+V(.053,j*.176,.11),V(.017,.012*j,.003),.035,.029,m,Z);
  blade(c+V(.179,j*.032,-.19),c+V(.106,j*.16,.058),V(.009,.014*j,.026),.064,.037,a,Y,11);
  if(holy){
   for(int i=0;i<(boss?3:5);i++){
     V v=c+V(.034,j*.128,.036);
     V out=v+V(-.195f+.042f*i,j*(.131f-.016f*i),.068f+.057f*i);
     blade(v,out,V(.025,.033*j,.019),.046,.021,i%2?b:m,Y);
   }
  }else{
   float k=royal?.96:boss?.86:role=='p'?.64:1;
   V p=c+V(-.012,j*.116,.068);
   V q=p+k*V(.048f,j*.215f,.035f),e=q+k*V(-.094f,j*.086f,.17f),tip=e+k*V(-.034f,-j*.098f,.215f);
   tube({p,q,e,tip},{.092f*k,.075f*k,.047f*k,.001f},b,14,5);
   for(int i=0;i<4;i++)cuff(p,q,.36f+i*.161f,k*(.086f-.004f*i),i%2?u:m);
  }
 }
 if(holy){
  spike(c+V(.184,0,-.145),c+V(.195,0,.177),.038,m,8);
  ball(c+V(.192,0,.089),.027,color.magic);
  if(!royal)ring(c+V(0,0,.315),.197f,.017,role=='p'?m:SUN,34);
 }else{
  for(int i=0;i<7;i++){
   float f=(i-3)/3.f;
   V p=c+V(.19-.024*f*f,.077*f,-.085);
   spike(p,p-Z*(.045f+.048f*abs(f)),.018,b);
  }
  ember(c+V(-.037,0,.126),role=='p'?.07:.098,role=='p'?.163:.298,FLARE);
 }
 if(royal){
  int n=role=='k'?8:10;
  for(int i=0;i<n;i++){
   V v=horiz(i*twopi/n);V p=c+v*.176+Z*.109;
   spike(p,p+v*.035+Z*(i%2?.165:.253),.057,m,7);
   ball(p+X*.004+Z*.041,.018,color.magic,8,5);
  }
  ring(c+Z*.121,.177,.031,m);
  if(role=='k'){
   link(c+Z*.246,c+Z*.458,.031,.031,m);
   link(c+Z*.382-Y*.099,c+Z*.382+Y*.099,.025,.025,m);
  }
 }
}
void dogface(V c,float sz,float angle){
 Object saved=ob;ob.pos=saved.map(c);ob.look(angle);ob.size*=sz;
 int armor=color.armor,flame=color.magic,ed=color.edging;
 ball(0,V(.304,.271,.323),armor,28,17);
 ball({.279,0,-.048},V(.261,.196,.132),armor,24,16,-.054);
 ball({.436,0,-.012},V(.107,.147,.098),COAL,20,11);
 ball({.202,0,-.173},V(.27,.187,.104),INK,20,12,.069);
 ball({.227,0,-.229},V(.25,.163,.078),armor,20,12,.082);
 for(int j:{1,-1}){
   V a(-.099,j*.158,.173);
   spike(a,a+V(-.186,j*.196,.34),.127,armor,6);
   spike(a+X*.043,a+V(-.109,j*.196,.325),.091,BLOOD);
   tube({{-.023,j*.149,.182},{-.082,j*.247,.344},{-.338,j*.292,.448}},{.104,.059,.003},ed,12);
   V eye(.224,j*.141,.087);
   ball(eye,V(.068,.047,.027),flame,15,11,-.31);
   blade(eye+V(.056,-.065*j,.009),eye+V(-.176,j*.153,.134),V(.048,.015*j,-.005),.081,.036,ed,Z);
   for(int i=0;i<5;i++){
     V p(.217f+.058f*i,(.169-.004*i)*j,-.127);
     spike(p,p+V(-.019,0,i==3?-.13:-.068),i==3?.037:.027,IVORY,7);
   }
   for(int i=0;i<4;i++){
    float f=i/3.f;
    V v(-.137-.071*f,j*(.204-.062*f),.094f-.27f*f);
    blade(v,v+V(-.231,j*.18,-.16),V(-.021,.047*j,.021),.121,.064,i%2?color.under:ed,Z);
   }
 }
 spike({.244,0,.079},{-.047,0,.306},.076,ed,6);
 ball({.172,0,.21},.045,flame,13,10);
 ob=saved;
}
void hound(bool white){
 Object saved=ob;ob.look(-1.213f);
 ball({-.072,0,.771},V(.532,.322,.502),color.armor,26,17,-.12);
 ball({-.35,0,.467},V(.265,.342,.353),color.under,25,16);
 for(int j:{1,-1}){
  for(int i:{1,-1}){
    V shoulder(.057,j*.195,.876),joint(.028,j*.257,.448),paw(.269,j*.208,.099);
    if(i<0){shoulder={-.336,j*.206,.588};joint={-.219,j*.367,.28};paw={-.116,j*.324,.115};}
    link(shoulder,joint,.184,.113,color.armor);
    link(joint,paw,.123,.086,color.armor);
    ball(joint,.116,color.edging);
    cuff(joint,paw,.68,.109,color.edging);
    ball(paw,V(.16,.128,.097),color.under);
    for(int l=-1;l<=1;l++){
      V z=paw+V(.076,.064*l,-.019);
      spike(z,z+V(.166,.023*l,-.068),.044,color.blade);
    }
  }
  V c(.008,j*.446,1.109);
  link({-.137,.051*j,.745},c,.248,.176,color.under);
  dogface(c,.83,-1.331f+.39f*j);
 }
 dogface({.07,0,1.398},1.045,-1.209f);
 for(int i=-2;i<=2;i++)ember({-.237f,.144f*i,1.29f-.081f*abs(i)},.121f,.73-.092f*abs(i),color.magic);
 ring({.009,0,.929},.33,.063,color.edging);
 ball({.334,0,.904},.085,color.magic);
 ob=saved;
}
void bannerBlade(V hand,bool holy,bool royal,bool lancer){
 int m=color.edging, t=color.blade;
 V vec=lancer?norm(V(.28,-.368,.93)):norm(V(.202,-.187,-1));
 float height=lancer?1.066f:.885f;
 V base=hand+vec*.15f,tip=hand+vec*height;
 link(hand-vec*(lancer?.789:.146),base,.032,.028,m);ball(hand-vec*(lancer?.8:.152),.045,m);
 link(base-Y*.181,base+Y*.181,.036,.037,m);
 for(int j:{1,-1})for(int i=0;i<3;i++){
  V v=base+Y*j*.055f;
  blade(v,base+V(0,j*(.206-i*.036),.041f*i+.126),V(0,.029*j,-.039),.026,.017,t,Z);
 }
 float wide=lancer?.067f:royal?.102f:.086f;
 for(int i=0;i<9;i++){
   float u=i/9.f;V v=ler(base,tip,u),e=ler(base,tip,(i+1)/9.f);
   U l=g.vs.size();
   for(V p:{v,e})for(V k:{X*.043f,Y*wide,-X*.043f,-Y*wide})ob.pt(p+k*(i==8&&p.z==e.z?.003f:1.f-.62f*u));
   connect(l,l+4,4,t);
 }
 ball(base+X*.038,.037,color.magic);
 link(base+X*.042,ler(base,tip,.812f)+X*.023,.012,.005,color.magic);
}
void colossal(V hand,bool holy){
 V v=hand+Z*.534-Y*.09;
 link(hand-Z*.665+Y*.113,v,.043,.042,color.edging);
 box(v,{.238,.292,.25},color.armor);
 for(int j:{-1,1}){
  box(v+Y*(.162*j),{.289,.122,.286},color.edging);
  box(v+Y*(.202*j),{.259,.039,.263},color.under);
 }
 emblem(v+X*.136,.141,color.magic);
 if(!holy)ember(v+Z*.151,.129,.281,FLARE);
}
void shield(V hand,bool holy,float radius){
 Object saved=ob;
 ob.pos=saved.map(hand+X*.052);ob.ex=saved.ey;ob.ey=saved.ez;ob.ez=saved.ex;
 lathe(0,{{0,.03},{0,radius},{.037,radius,color.edging},{.073,radius*.8f,color.edging},{.101,radius*.39f},{.118,0}},color.armor,holy?16:8);
 ring(Z*.079,radius*.74f,.012,color.edging);
 for(int i=0;i<12;i++){
  V a=horiz(twopi*i/12);
  spike(Z*.112f,Z*.061f+a*radius*(i%2?.67f:.858f),.035f,color.edging);
 }
 ball(Z*.112,.055,color.magic);ob=saved;
}
void duality(char k,bool white){
 bool h=court==12,p=k=='p',n=k=='n',r=k=='r',b=k=='b',q=k=='q',king=k=='k',fancy=q||king,robe=b||q;
 if(h){
  color=white?Shades{IVORY,GILT,DAWN,LIGHTSKIN,GEM,RAYGOLD,BLUE,IVORY,SILVER}:Shades{NAVY,RAYGOLD,INDIGO,DARKSKIN,BLUE,SILVER,GEM,DAZZLE,COAL};
 }else{
  color=white?Shades{BONE,MAHOGANY,HOTRED,FAWN,SUN,FIERY,FLARE,HOTRED,FAWN}:Shades{COAL,HOTRED,BLOOD,RED,FLARE,MAHOGANY,FIRE,BLOOD,SOOT};
 }
 int a=color.armor,m=color.edging,c=color.cloth,s=color.skin,t=color.blade,f=color.magic;
 if(!h)hue=white?V(5,.5,.023):V(2.5,.06,.016);else hue=white?V(.06,1.42,2.93):V(.44,.272,1.94);
 if(!h&&robe)s=white?LIGHTSKIN:VERMILLION;
 else if(h&&robe)s=white?LIGHTSKIN:SKIN;
 body=white?IVORY:PLATE;trim=h?GILT:FIERY;closepiece=true;
 ob.look(-1.245);
 float size=p?.892f:n?1.03f:r?1.17f:b?.994f:1.14f;
 plinth(size);
 for(int i=0;i<20;i++){
  V v=horiz(i*twopi/20);
  ball((v*.343+Z*.113)*size,.013,h?MARIGOLD:FLARE,7,4);
 }
 ob.pos+=Z*.254f*size;ob.size*=p?.718f:n?.85f:r?.879f:b?.797f:.839f;
 if(n&&!h){hound(white);return;}
 float width=r?1.33f:q?.884f:p?.918f:1;
 // Wing silhouettes rise above each shoulder, opening in different directions for each role.
 for(int j:{1,-1}){
  float w=p?.68:n?.79:b?.81f:r?.748f:q?.936f:.859f;
  float ht=p?.582f:n?.883f:b?.72f:r?.60f:q?.871f:.781f;
  if(h){
   if(king||q)feathered(j,.816f,.56f,.781f,color.wing,m,f);
   if(r){
    for(int i=0;i<5;i++){
     V v(-.228,j*(.137+.092*i),1.275);
     spike(v,v+V(-.131,j*.271,.694-.066*i),.091,i%2?m:a,7);
    }
   }else feathered(j,w,ht,1.162f,color.wing,m,f);
  }else{
   if(!r)membrane(j,w*.919f,ht,1.226);
   if(r||king)for(int i=0;i<4;i++)ember({-.193,j*(.236+.104*i),1.236f},.109f,.687f-.064f*i,FLARE);
  }
 }
 if(h&&(king||q||b))corona({-.195,0,1.54},b?.257f:q?.358f:.427f,m,white?SUN:GEM,true);
 for(int j:{1,-1}){
  V hip(0,j*.11,.839),knee(j==1?.128f:.013f,j*.185f*width,.461f),foot(j==1?.084f:-.14f,j*.193f*width,.081);
  link(hip,knee,.127f*width,.103f*width,a);
  link(knee,foot,.106f*width,.074f*width,a);
  ball(knee+X*.068,V(.086,.098,.101)*width,m);
  ball(foot+X*.074,V(.181,.097,.082)*width,a);
  cuff(knee,foot,.153f,.113f*width,m);cuff(knee,foot,.77f,.094f*width,m);
 }
 if(robe||king){
  int n=24;
  for(int i=0;i<n;i++){
   V v=horiz(twopi*i/n);
   V end=V(-.063,0,.106)+v*V(.417,.341,0);
   tube({v*.165f+Z*.93f,v*.231f+Z*.565f,end},{.05,.06,.081},i%6==2?m:i%3?c:a,8,4);
  }
 }else for(int i=0;i<16;i++){
  V v=horiz(i*twopi/16);
  blade(v*.161+Z*.899,v*.309+Z*.528,v*.035,.075,.022,i%4?a:c,cross(v,Z));
 }
 V collar(0,0,1.39),head(0,0,1.584);
 lathe(0,{{.762,0},{.777,.198f*width},{.902,.169f*width},{1.01,.173f*width},{1.27,.259f*width},{1.35,.218f*width},{1.42,.105f},{1.488,.077f},{1.51,0}},a,28);
 ring(Z*.874,.185*width,.036,m);
 for(int j:{-1,1}){
   for(int i=0;i<3;i++){
    V root(0,.162*j,.844f);
    V end(-.199+i*.133f,j*(.375f+.016*i),.198f+.071*i);
    blade(root,end,V(-.057f,.05f*j,-.008f),.138,.045,i==1?m:c,X);
   }
 }
 ring(Z*1.369,.196f*width,.037f,m);
 for(int i=0;i<3;i++) ring(Z*(.977+.063*i),(.179+.018*i)*width,.012f,m);
 for(int j:{1,-1})for(int i=0;i<3;i++)blade({.239f*width,.001f,1.163f-.027f*i},{.119f,j*.196f*width,1.36f-.04f*i},X*.024,.043,.022,i%2?a:m,Z);
 emblem({.265f*width,0,1.254},.109,m);
 ball({.297f*width,0,1.254},.044,f,14,10);
 if(!robe)helmet(head,k,h,white);else{
  ball(head,V(.144,.129,.173),s,24,18);
  for(int j:{-1,1}){
   ball(head+V(.133,.05*j,.006),V(.014,.024,.011),h?INK:FLARE);
   tube({head+V(.141,.01*j,.024),head+V(.127,.051*j,.034),head+V(.108,.077*j,.026)},{.004,.009,.002},INK);
   ball(head+X*.145f-Z*.014f,V(.021,.016,.027),s,10,7);
   if(!h){
    tube({head+V(0,.116*j,.052),head+V(.034,.22*j,.111),head+V(-.12,.206*j,.349),head+V(.011,.148*j,.514)},{.066,.056,.035,.002},t,12,5);
   }
   if(q){
    for(int i=0;i<6;i++){
     V v=head+V(-.104+i*.03,.12*j,.1);
     tube({v,v+V(-.013,.027*j,-.162),v+V(-.083,.052*j,-.286),v+V(-.153,.098*j,-.457),v+V(-.136,.142*j,-.638)},{.044,.043,.034,.023,.002},h?(white?HAIR:INDIGO):(white?FAWN:HOTRED),8,4);
    }
   }
  }
  tube({head+V(.134,-.033,-.047),head+V(.143,0,-.059),head+V(.134,.033,-.047)},{.002,.008,.002},BLOOD,7);
  if(q){
    ball(head+V(-.036,0,.108),V(.155,.144,.12),h?(white?HAIR:INDIGO):white?FAWN:HOTRED);
    for(int i=0;i<9;i++){
     V v=horiz(twopi*i/9);spike(head+v*.149+Z*.078,head+v*.208+Z*(.351-.06f*(i%2)),.047,m,7);
    }
    ring(head+Z*.086,.16,.025,m);
    ball(head+V(.16,0,.089),.032,f);
  }else{
    lathe(head,{{-.015,.154},{.059,.182,m},{.226,.164},{.409,.079},{.49,.014},{.506,0}},a,18);
    tube({head+V(.179,0,.016),head+V(.152,0,.208),head+V(.008,0,.49)},{.018,.016,.009},m,9,4);
    for(int j:{-1,1})spike(head+V(.038,j*.146,.027),head+V(-.093,.24*j,.324),.071,m,7);
    ball(head+V(.152,0,.194),.043,f);
    if(!h)ember(head+Z*.36,.063,.193,FLARE);
  }
 }
 for(int j:{-1,1}){
  V shoulder(.029,j*.235f*width,1.317),elbow(.028,j*.331f*width,1.021f),wrist(.258,j*.324f*width,1.006f);
  if(j<0&&(b||q))wrist.z=1.116f;
  if(j>0&&fancy)wrist.z=1.239f;
  link(shoulder,elbow,.128*width,.084*width,color.under);
  link(elbow,wrist,.112f*width,.063f*width,a);
  cuff(elbow,wrist,.19,.118f*width,m);cuff(elbow,wrist,.79,.088f*width,m);
  ball(shoulder,V(.152,.146,.143)*width,a);
  ring(shoulder,.15*width,.026,m);
  for(int i=0;i<(r?5:3);i++){
   V v=shoulder+Y*j*(.018f+.045*i);
   spike(v,v+V(-.028f,.109f*j,.245f-.02*i),.057f,i%2?m:t);
  }
  ball(wrist,.079*width,a);
  if(j<0){
   if(b||q)wizStaff(wrist,norm(V(.002,-.128,.994)),Y,k,m,c,false,white);
   else if(r)colossal(wrist,h);
   else bannerBlade(wrist,h,king,n);
  }else if(!fancy&&!b)shield(wrist,h,r?.287:.215);
  else{
   V v=wrist+Z*.211;
   if(h){ball(v,.082,f,17,10);corona(v,.131,m,m,false);}
   else ember(v-Z*.12,.113,.342,FLARE);
  }
 }
}
