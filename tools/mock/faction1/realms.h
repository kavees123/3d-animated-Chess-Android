#pragma once
int suit,accent,border,base,scale1,fabric,face,magic,shell;
bool sea,light;
void skull(V c,float f=1.f){
 Object root=ob;
 ob.pos=ob.map(c);ob.size*=f;
 ball({-.01,0,.043},V(.173,.172,.188),DAWN,25,18);
 ball({.082,0,-.021},V(.108,.152,.107),DAWN,22,15);
 ball({.089,0,-.133},V(.077,.102,.057),DAWN,21,14);
 box({.159,0,-.117},V(.016,.166,.061),INK);
 for(int j=-3;j<=3;j++)for(int k:{-1,1})ball({.167-.002*j*j,j*.026,-.119+.019*k},V(.014,.011,.017),IVORY,9,5);
 for(int k:{-1,1}){
  ball({.157,.077*k,.02},V(.041,.059,.048),INK,16,11,.15,.2*k);
  ball({.197,.073*k,.022},V(.013,.022,.015),magic,13,9);
  tube({{.178,.019*k,.042},{.149,.086*k,.077},{.091,.142*k,.089}},{.022,.023,.011},DAWN,9);
  ball({.108,.126*k,-.05},V(.041,.039,.031),DAWN,10,6);
  ball({.189,.012*k,-.052},V(.009,.011,.029),INK,8,6,.183,.13*k);
 }
 ob=root;
}
void forked(V top,int count=3){
 link(top-Z*1.552,top,.026,.023,border,16);
 for(int j=0;j<5;j++)cuff(top,top-Z,j*.052f,.039,j%2?border:accent);
 for(int j=-count/2;j<=count/2;j++){
  V w=top+V(0,.143*j,.129);
  tube({top-Z*.068,top+V(0,.116*j,.024),w},{.036,.023,.023},border,10);
  spike(w-Z*.036,w+Z*(j?.185:.292),.047,border,6);
 }
 ball(top+X*.036,.04,magic,16,9);
}
void tendril(V c,int k){
 float a=k*twopi/8;
 V v=horiz(a),t=horiz(a+pi*.5);
 float h=(k==0?.408f:k%2?.654f:.896f);
 vector<V>path={c,c+v*.298-Z*.153,c+v*.444-Z*.405,c+v*.526-t*.114-Z*h,c+v*.627-t*.212-Z*(h+.142),c+v*.691-t*.329-Z*h,c+v*.595-t*.348-Z*(h-.137),c+v*.573-t*.274-Z*(h-.088)};
 tube(path,{.104,.119,.102,.083,.063,.045,.026,.004},scale1,17,6);
 for(int j=2;j<7;j++){
   float s=(7-j)*.0075;
   for(int h=0;h<2;h++){
    V p=ler(path[j],path[j+1],h*.5f)+v*(s*2.24f);
    ball(p,s,DAWN,11,6);
    ball(p+v*s*.838,s*.558,WINE,10,5);
   }
 }
}
void tower(){
 lathe(0,{{0,.364},{.051,.474,border},{.11,.411},{.187,.338},{.854,.30},{.938,.385,border},{1.06,.416},{1.10,.418,border},{1.11,0}},suit,16);
 for(float z:{.126f,.231f,.825f,1.f})ring(Z*z,z==1.f?.41:z<.2?.41:.332,.018,border);
 for(int i=0;i<10;i++){
  float a=i*twopi/10;V u=horiz(a);
  box(Z*1.183+u*.336,V(.156,.131,.221),suit,a);box(Z*1.268+u*.336,V(.166,.141,.031),border,a);
  if(i%2==0)box(Z*.621+u*.30,V(.041,.073,.316),magic,a);
  else tube({u*.401,u*.36+Z*.303,u*.317+Z*.812,u*.415+Z*1.063},{.061,.041,.05,.062},border,9);
 }
 if(sea){
  ball({-.098,0,1.477},V(.329,.34,.356),scale1,30,21,-.337);
  for(int q=0;q<18;q++){float x=q*.371;V v=horiz(x);for(int t=0;t<4;t++){
      float a=.36+.245*t;
      V p(-.098,0,1.477);
      ball(p+v*.333*cosf(a)+Z*.352*sinf(a),.014f+.005f*(t%3),t%2?accent:scale1,7,4);
     }}
  for(int j:{-1,1}){
    V eye(.193,.157*j,1.416);
    ball(eye,V(.104,.106,.105),scale1,19,11);
    ball(eye+X*.046,V(.081,.087,.083),SAFFRON,17,10);
    ball(eye+X*.118,V(.025,.066,.023),INK,14,10);
    ball(eye+X*.141+Z*.014,.014,PURE,8,4);
    for(int i=0;i<7;i++)ball({.058-.046*i,.209*j,1.699+.028*sinf(i*.75)},.026,accent,8,5);
  }
  for(int i=0;i<8;i++)tendril({.012,0,1.386},i);
 }else{
  skull({.356,0,.536},1.165);
  for(int i=0;i<10;i++){V v=horiz(i*twopi/10);spike(v*.328+Z*1.242,v*.374+Z*(i%2?1.576:1.461),.066,border);}
  for(int j=0;j<13;j++){V v=horiz(j*twopi/13);tube({Z*1.079+v*.085,Z*1.363+v*.144,Z*1.529+v*.086,Z*(1.867-.306*(j%4)/3)+v*.052+X*.091},{.061,.065,.037,.001},j%3?magic:accent,8);}
 }
}
void crablet(){
 for(int i=0;i<16;i++){
   V d=horiz(i*twopi/16);
   tube({d*.261,d*.321+Z*.095,d*.278+Z*.216,d*.244+Z*.361},{.064,.091,.064,.053},i%5?fabric:accent,10);
   tube({d*.301,d*.442+Z*.022,d*.567+Z*.073,d*.673+Z*.062},{.068,.062,.042,.027},i%4==0?border:accent,9);
   ball(d*.32+Z*.137,.035,FOAM,10,6);
 }

 ball(Z*.56,V(.327,.421,.261),scale1,26,16);
 for(int i=0;i<4;i++)blade({-.238,0,.599+.038*i},{.265,0,.631+.041*i},{0,0,.132},.411-i*.025,.032,i==3?border:suit,Y);
 for(int j:{-1,1}){
  for(int i=0;i<4;i++){
   float f=i/3.f;
   V kne(-.395+.512*f,j*(.43+.10*f),.36+.07*f),ank=kne+V(.152,.142*j,-.239);
   tube({V(-.163+.104*i,.22*j,.492),kne,ank,V(ank.x+.09,ank.y-.105*j,0)},{.084,.062,.042,.004},scale1,11);
   ball(kne,.068,border,12,7);
  }
  V eye(.228,.155*j,.815);
  link(V(.121,.152*j,.53),eye,.046,.032,scale1);
  ball(eye,.101,INK,18,12);ball(eye+X*.069,.063,magic,13,8);
  V c(.214,.607*j,.807+j*.047);
  for(int n=0;n<3;n++)spike({.036,j*(.281+.042*n),.631-.049*n},{.108,j*(.478+.017*n),.836-.072*n},.047,border);
  tube({V(.22,.276*j,.49),V(.414,.454*j,.632),c},{.107,.086,.077},suit,15);
  ball(c,V(.133,.176,.215),scale1,23,14);
  for(int h:{-1,1})tube({c+Z*.03,c+V(.018,h*.112,.196),c+V(.023,h*.062,.398)},{.098,.081,.003},scale1,14);
 }
 emblem({.331,0,.566},.119,border,6);
}
void tideHorse(){
 ob.look(-.355f);
 vector<V> v={{.123,0,.199},{.106,0,.313},{.017,0,.337},{-.051,0,.246},{.02,0,.121},{.193,0,.086},{.352,0,.219},{.227,0,.448},{-.091,0,.618},{-.182,0,.902},{-.196,0,1.192},{-.171,0,1.368},{.033,0,1.429},{.218,0,1.332},{.352,0,1.171},{.553,0,1.091}};
 tube(v,{.006,.026,.043,.064,.082,.114,.131,.145,.193,.25,.204,.173,.21,.182,.104,.099},suit,22,6);
 tube({{.181,0,.408},{.11,0,.676},{.052,0,.891},{.034,0,1.131},{.071,0,1.32}},{.071,.116,.103,.061,.031},scale1,16,5);
 for(int i=0;i<8;i++){
   float t=i/7.f;
   V w(-.194-.126*sinf(t*pi),0,.687+t*.756);
   spike(w,w+V(-.268,.023,.108+.065*t),.088,i%2?border:accent,7);
   if(i<5)ring({-.121,0,.719+.091*i},.20,.024,border,22,6);
 }
 for(int j:{1,-1}){
   V c(.131,.163*j,1.391);ball(c,.085,border,14,9);ball(c+Y*j*.042,.061,INK,16,9);ball(c+Y*j*.083+X*.01,.031,magic,14,8);
   for(int i=0;i<5;i++){
    V to(-.548+.056*i,.262*j,.592+.085*i);
    blade({-.155,.167*j,.748},to,{0,.027*j,.034},.066,.015,i%2?accent:scale1,Z);
   }
 }
 ball({.546,0,1.103},V(.078,.114,.125),border,18,10);
 ball({.591,0,1.082},V(.05,.081,.091),INK,15,8);
 for(int j=-2;j<=2;j++)spike({.048+j*.071,0,1.517},{.058+j*.118,0,1.81-.048*abs(j)},.047,border,6);
}
void realmRoyal(char k){
 bool pawn=k=='p',kn=k=='n',priest=k=='b',queen=k=='q',king=k=='k';
 float w=king?1.176f:kn?1.119f:queen?.951f:1;
 if(pawn)ob.size*=.794f;
 if(!pawn){
  for(int i=0;i<31;i++){if(queen&&sea)continue;
    float f=i/30.f;
    V v=horiz((f+.156)*pi*1.49f);
    V to(-.299+v.x*.466,v.y*(kn?.51:.57),.11+.119*sin(i*6.9)+.09*(i%3));
    V origin(-.031+v.x*.122,v.y*.337,1.224);
    tube({origin,ler(origin,to,.31f)+V(-.126,0,.046),ler(origin,to,.637f)+V(-.091,0,.086),to,to+V(-.031,.09*v.y,-.146)},{.056,.066,.069,.034,.001},i==0||i==30?border:i%4?fabric:accent,8,3);
  }
 }
 if(pawn||kn||king){
  for(int j:{1,-1}){
    V leg(.037*j,.166*j,.753),knee(.072+j*.066,.212*j,.452),foot(.099*j,.244*j,.078);
    if(!sea&&!king){
     link(leg,knee,.052,.05,face,12);
     link(knee,foot,.052,.036,face,12);
     link(knee-Y*.069,foot-Y*.044,.026,.021,face,12);
    }else{
     link(leg,knee,.103,.083,suit,15);
     link(knee,foot,.101,.075,suit,15);
    }
    ball(foot+X*.047,V(.17,.097,.073),suit,20,10);
    ball(knee,V(.123,.116,.108),suit,17,11);
    spike(knee+X*.053,knee+X*.129+Z*.133,.072,border,6);
    cuff(knee,foot,.791,.083,border);
    cuff(knee,foot,.174,.118,border);
    for(int h=0;h<3;h++)blade(leg+Z*.113,leg+V(.088,j*.094,-.19+.051*h),{.086,.025*j,0},.178,.051,h==1?border:suit,Y);
   }
 }else if(sea&&queen){
  vector<V>p={V(.047,-.066,.805),V(0,.08,.606),V(.008,.094,.375),V(.103,-.076,.163),V(.23,-.327,.076),V(.232,-.52,.16),V(.24,-.55,.319)};
  tube(p,{.174,.243,.227,.172,.098,.087,.069},accent,23,4);
  for(int i=0;i<9;i++){
   float t=.125*i;
   V c(.03*t,.072+.016*sinf(t*pi),.634-.337*t);
   for(int j=-2;j<=2;j++){
    float a=j*.539+(i%2?.242:0);
    V start=c+horiz(a)*(.26f-t*.038f); 
    blade(start+Z*.053,start-Z*.097,{.013,0,0},.081,.013,(i+j)%3==0?border:light?LAGOON:RED,horiz(a+pi*.5));
   }
  }
  for(int j=-4;j<=4;j++)blade(p.back()-Z*.102,p.back()+Y*(.057*j)+Z*(.31+.147*abs(j/4.f)),V(.02,-.046,0),.053,.016,j%2?accent:j%4?fabric:border,Y);
  for(int i=0;i<17;i++){
   V d=horiz(i*twopi/17);float f=.5+.5*cosf(i*4.36);
   tube({d*.31,d*.39+Z*.05,d*.423+Z*(.067+.135*f),d*.33+Z*(.071+.187*f)},{.031,.052,.026,.003},i%3?fabric:FOAM,8);
  }
 }else{
  lathe(0,{{.007,.341},{.056,.376,border},{.136,.323},{.291,.283},{.441,.237},{.663,.187},{.812,.153}},fabric,24);
  for(int i=0;i<21;i++){
    V v=horiz(i*twopi/21);
    tube({v*.166+Z*.827,v*.214+Z*.478,v*.286+Z*.215,v*(.375+.042*sinf(i*6.73f))+Z*.023},{.031,.05,.071,.075},i%7?i%3?fabric:suit:border,9,4);
  }
  for(int j:{-1,1})blade({.105,.072*j,.768},{.321,.19*j,.053},{.031,.067*j,0},.115,.026,suit,Y);
  for(int i=1;i<5;i++)spike({.275-i*.028,0,.291+.112*i},{.278-i*.028,0,.169+.112*i},.039,border);
 }
 lathe(0,{{.59,.145},{.716,.191},{.821,.164},{.943,.181},{1.085,.233},{1.193,.265},{1.276,.207},{1.317,.134},{1.343,.089}},!sea&&pawn?INK:suit,29,1);
 ring(Z*.756,.186*w,.036,border);
 ring(Z*.831,.164*w,.02,border);
 ball({.194*w,0,.765},.064,accent,15,8);
 for(int i=0;i<6;i++)for(int j:{-1,1}){
  V rib(.16*w,0,.864+.049*i);
  float l=w*(.991+.043*i);
  tube({rib+X*(.02+.01*i),rib+V(.026*l,.107*j*l,.049),V(.032*w,.189*l*j,.913+.05*i),V(-.063,.157*j*l,.961+.046*i)},{.022,.027,.041,.018},sea?i%2?border:suit:kn?suit:face,10,3);
 }
 if(!sea&&!pawn)skull({.218*w,0,1.141},.359f);
 else emblem({.254*w,0,1.132},.131,border,8);
 V neck(0,0,1.296),head(.029,0,1.532);
 link(neck,head,.08,.073,face,16);
 for(int i=0;i<3;i++)ring(Z*(1.25+.04*i),.197*w-.021*i,.039,i==1?border:fabric);
 if(!sea){
  skull(head,kn?.92f:1);
  if(!pawn&&!kn)for(int d:{-1,1})for(int i=0;i<6;i++){
   float f=i/5.f;
   V start(-.084f+.088*f,.142*d,.113);
   tube({head+start,head+V(-.124+.057*i,.197*d,-.091),head+V(-.218+.064*i,.237*d,-.271),head+V(-.446+.042*i,.312*d,-.549+.156*f),head+V(-.652+.129*f,.499*d,-.561+.11*f)},{.051,.046,.041,.029,.001},light?SNOW:PLUME,9);
  }
 }else{
   ball(head,V(.17,.142,.198),face,23,18);
   ball(head+V(.053,0,-.076),V(.117,.114,.114),face,17,13);
   for(int j:{1,-1}){
    for(int h=0;h<4;h++){
      blade(head+V(-.051,.093*j,.017),head+V(-.213,(.311-.031*h)*j,.162-.085*h),{0,0,.047},.081,.022,h%2?border:scale1,Z);
    }
    ball(head+V(.151,.069*j,.005),V(.023,.047,.019),INK,14,9);
    ball(head+V(.173,.062*j,.005),V(.014,.022,.012),magic,12,8);
    tube({head+V(.174,.028*j,.024),head+V(.15,.083*j,.05),head+V(.125,.11*j,.05)},{.011,.024,.007},fabric,7);
    for(int i=0;i<7;i++){
     float f=i/6.f;
     tube({head+V(.047-.159*f,.12*j,.097),head+V(.052-.34*f,.143*j,-.042),head+V(.106-.412*f,.208*j,-.161),head+V(.104-.55*f,.294*j,-.41+.135*f),head+V(.106-.694*f,.441*j,-.512+.32*f)},{.059,.059,.051,.042,.002},i%3?accent:light?RAIN:WINE,9);
    }
   }
   ball(head+V(.164,0,-.033),V(.031,.023,.039),face,10,6,-.2);
   ball(head+V(.162,0,-.087),V(.012,.038,.009),LIPS,11,8);
   if(king||priest){
    for(int i=-6;i<=6;i++){
      float f=i/6.f;
      tube({head+V(.129,.103*f,-.095),head+V(.182,.106*f,-.198),head+V(.246,.114*f,-.316+.097*abs(f)),head+V(.258,.136*f,-.472+.169*abs(f))},{.032,.034,.026,.001},i%3?accent:fabric,9,3);
    }
   }
 }
 if(kn||pawn){
  ball(head+Z*.112,V(.189,.189,.142),suit,24,15);
  ring(head+Z*.096,.185,.019,border,32);
  if(kn){
   for(int j:{-1,1}){
    tube({head+Y*.148*j+Z*.106,head+Y*.274*j+Z*.203,head+Y*.308*j+Z*.352,head+Y*.311*j+Z*.467-X*.163},{.091,.059,.034,.001},border,13,5);
    blade(head+V(.016,.173*j,.084),head+V(.148,.124*j,-.153),V(.021,.047*j,0),.096,.03,suit,X);
   }
   spike(head+V(.177,0,.064),head+V(.035,0,.342),.066,border,6);
  }else spike(head+Z*.191,head+Z*.339,.046,border);
 }else if(priest){
   lathe(head,{{.078,.194},{.128,.202,border},{.174,.208},{.276,.161},{.367,.109},{.516,.009}},fabric,8);
   for(int i=0;i<8;i++)tube({head+horiz(i*pi/4)*.203+Z*.119,head+horiz(i*pi/4)*.158+Z*.275,head+Z*.516},{.016,.014,.003},border,7);
   ball(head+V(.183,0,.243),.044,magic,13,7);
 }else{
  ring(head+Z*.104,.179,.033,border,36);
  ring(head+Z*.166,.182,.019,border,36);
  ball(head+V(.191,0,.112),.049,magic,15,9);
  for(int i=0;i<12;i++){
   V v=horiz(i*twopi/12);float h=(king?.437f:.385f)-(i%2?.141:.023);
   V tip=head+v*(king?.223f:.316f)+Z*h;
   spike(head+v*.178+Z*.115,tip,.054,i%2?accent:border,7);
   if(i%2==0)ball(tip,.018,magic,10,5);
  }
  if(king){
   spike(head+Z*.19,head+Z*.58,.051,border);link(head+Z*.458+Y*.111,head+Z*.458-Y*.111,.031,.031,border);
   ball(head+Z*.201,V(.161,.161,.18),fabric,19,9);
  }
 }
 for(int j:{1,-1}){
  V arm(.021,.253*j*w,1.201),hand(.228,.517*j,j==1&&queen?1.292:j==1&&priest?1.084:j==-1&&king?1.182:.826);
  V elbow(.021,j*.428, .917);
  link(arm,elbow,.097,.061,face,13);
  link(elbow,hand,.086,.053,suit,12);
  cuff(elbow,hand,.253,.087,border);cuff(elbow,hand,.843,.081,border);
  ball(hand,.091,face);
  for(int h=0;h<4;h++)ball(hand+V(.054,.034*j,(h-1.5)*.033),V(.049,.036,.018),face,9,6);
  ball(arm,V(.156,.184,.152)*w,suit,19,11);
  for(int h=0;h<3;h++)ring(arm+Z*(.015+.043*h),(.176-.018*h)*w,.017,border,19,6);
  if(!pawn)for(int h=-1;h<=1;h++){
    V v=arm+V(.069*h,.12*j,.066);
    spike(v,v+V(.108*h,.19*j,.19-.065*h),.067,h?accent:border,6);
  }
  if(j<0){
    if(king&&sea){forked({.218,-.522,1.74});}
    else if(priest||king){
      V tip(.224,-.512,1.72);
      link(hand-Z*.703,tip,.033,.038,border,12);
      if(!sea&&priest){skull(tip,.664);for(int h:{1,-1})spike(tip+Y*.087*h+Z*.058,tip+Y*.169*h+Z*.226,.042,border);}
      else{ball(tip,.104,magic);crescent(tip,.149,border,.016);ring(tip,.146,.013,border);}
    }else if(!queen){
      link(hand+Z*.187,hand-Z*.133,.033,.033,border);
      link(hand-Z*.102+Y*.167,hand-Z*.102-Y*.167,.026,.026,border);
      spike(hand-Z*.106,hand-Z*.826,.078,SILVER);
      ball(hand+Z*.183,.042,magic);
    }else{
      for(int h=0;h<4;h++)spike(hand+X*.044+Y*h*.017,hand+V(.036+h*.038,h*.028,-.176),.016,face);
    }
  }else if(kn||pawn){
   Object o=ob;ob.pos=ob.map(hand+X*.126-Y*.086);
   for(int i:{1,-1}){
     vector<V>p={{.049,0,.343},{0,.239*i,.222},{.015,.227*i,-.051},{.055,.123*i,-.316},{.078,0,-.497}};
     tube(p,{.021},border,8,2);
     for(int h=1;h<=4;h++){U first=g.vs.size();ob.pt(p[h-1]);ob.pt(p[h]);ob.pt({.122,0,-.051});g.tri(first,first+1,first+2,suit);}
   }
   emblem({.147,0,-.029},.176,border,4);ob=o;
  }else if(queen||priest){
    V gem=hand+Z*.216;
    ball(gem,.118,magic,19,11);ring(gem,.183,.009,border);
    for(int i=0;i<10;i++)ball(gem+horiz(i*twopi/10)*.193+Z*(sinf(i*3.11+.9)*.111),.014,magic,8,6);
    if(queen)crescent(gem,.174,border,.012);
  }
 }
}
void realm(char k,bool wh){
 sea=court==10;light=wh;team=wh;boardPose=true;
 hue=sea?wh?V(.069,1.335,1.663):V(2.431,.516,.087):wh?V(.015,1.522,1.167):V(.112,1.23,1.861);
 magic=GEM;border=wh?GILT:sea?BRONZE:SILVER;
 accent=sea?wh?LAGOON:WINE:wh?PLUME:VIOLET;
 fabric=sea?wh?CLOTH:HEM:wh?RAIN:SABLE;
 face=sea?wh?LIGHTSKIN:DARKSKIN:DAWN;
 suit=wh?IVORY:sea?ONYX:PLATE;
 scale1=sea?(k=='n'?wh?LAGOON:RED:wh?VERMILLION:WINE):VIOLET;
 body=wh?STONE:OBSIDIAN;trim=border;closepiece=true;
 plinth(1.258f);
 ob.pos+=Z*.312;ob.size*=k=='n'&&sea?.903:k=='p'&&sea?.988:k=='r'?.901:k=='k'?.804:.831;
 ob.look(-1.29);
 if(k=='r')tower();
 else if(sea&&k=='p')crablet();
 else if(sea&&k=='n')tideHorse();
 else realmRoyal(k);
}
