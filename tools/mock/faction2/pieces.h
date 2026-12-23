#pragma once
int shell,edge,cloth,inner,glow0;
bool ivory;
V plane(float a){return V(0,sinf(a),cosf(a));}
void wheel(V c,float size,int m,int cnt=14,bool clockface=false){
 Object p=ob;
 ob.pos=p.map(c);ob.ex=p.ey;ob.ey=p.ez;ob.ez=p.ex;ob.size*=size;
 ring(Z*.025, .836, .126,m,44,9);
 ring(Z*.031,.726,.029,inner,44,7);
 if(clockface)ball(0,V(.85,.85,.12),ivory?DAWN:BRONZE,36,12);
 for(int i=0;i<cnt;i++){
  float a=i*twopi/cnt;
  V v=horiz(a);
  box(v*.955+Z*.033,V(.274,2.83f/cnt,.209),m,a);
  if(clockface){
    box(v*.594+Z*.135,V(i%3?.133:.231,.066,.04),i%3?inner:ivory?m:GILT,a);
  }else if(i%2==0){
    link(Z*.024+.145*v,Z*.031+.761*v,.044,.065,m,7);
  }
 }
 if(clockface){
  link(.183*Z,.187*Z+.633*horiz(.71),.070,.039,ivory?inner:DAWN);
  link(.184*Z,.188*Z+.434*horiz(2.58),.083,.037,ivory?inner:DAWN);
 }
 ball(Z*.12,.195,m,16,9);
 ball(Z*.271,.111,glow0,12,8);
 ob=p;
}
void kilt(V c,float top,float wide,float length,int m,int count){
 for(int i=0;i<count;i++){
   float t=i*twopi/count;
   V v=horiz(t)*V(.872,1,1),side=cross(v,Z);
   V f=c+v*top, b=c-Z*length+wide*v-Z*.027f*cosf(t*4);
   V mid=ler(f,b,.49)+v*.053;
   tube({f,mid,b},{top*3.31f/count,(wide+top)*1.78f/count,wide*3.26f/count},i%4?m:inner,10);
   if(i%2==0)tube({f+v*.036,mid+v*.064,b+v*(wide*3.28f/count)},{.011,.034,.005},edge,7);
 }
}
void windSword(V v,V tip,bool kat=false){
 V dir=norm(tip-v);V front=norm(cross(X,dir)),gd=v+dir*.14f;
 link(v-dir*.18,gd,.036,.037,inner);
 for(int i=0;i<5;i++)cuff(v-dir*.195,gd,.062+i*.188,.034,i%2?inner:edge);
 link(gd-.136*front,gd+.136*front,.027,.027,edge);
 if(!kat)wheel(gd+.026*X,.104,edge,12);
 else ball(gd,V(.082,.09,.028),edge);
 V prev=gd;
 for(int j=1;j<=14;j++){
   float u=j/14.f;
   V h=ler(gd,tip,u)+front*(kat?.128*u*u:0);
   V v=front*(kat?.041f:.068f);
   U idx=g.vs.size();
   for(V anchor:{prev,h}){
    float f=(j==14&&anchor.z==h.z)?0:1.f;
    for(V t:{v,.019*X,-v,-.019*X})ob.pt(anchor+t*f);
   }
   connect(idx,idx+4,4,SILVER);
   if(!kat&&j<14)link(prev+X*.022,h+X*.022,.011,.011,glow0,5);
   prev=h;
 }
}
void staff(V fist,float h,bool monk=false){
 V end(fist.x,fist.y,h);link(V(fist.x,fist.y,.025),end+Z*.042,.021,.023,edge);
 for(int j=0;j<4;j++)cuff(fist,end,.076+j*.207,.035,j%2?edge:inner);
 if(monk){
  wheel(end,.115,edge,12);
  for(int i:{-1,1})wheel(end+Y*.101*i-Z*.077,.059,edge,8);
  spike(end+Z*.127,end+Z*.218,.034,edge);
 }else{
  wheel(end,.142,edge,12);
  ring(end,.194,.016,edge,29);
  ball(end,.070,glow0,19,12);link(end+Z*.13,end+Z*.222,.023,.012,edge);
  ball(end+Z*.217,.025,glow0,10,7);
 }
}
void plume(V start,V end,V bend,int mat,float width=.063){
 blade(start,end,bend,width,.031,mat,Z);
 blade(start+X*.022,end+X*.015,bend,.009,.007,edge,Z);
}
void fan(V h,int s,float size){
 for(int i=0;i<=14;i++){
   float a=s*(.042+i*.108f);
   V v=plane(a);
   if(i>0){
    U pos=g.vs.size();
    for(V d:{plane(a-s*.108),v}){
      ob.pt(h+d*size*.205f);
      ob.pt(h+d*size);
    }
    g.quad(pos,pos+1,pos+3,pos+2,i%2==0?cloth:ivory?IVORY:ORCHID);
    link(h+size*plane(a-s*.108),h+v*size,.012,.012,edge,8);
   }
   link(h+X*.008,h+X*.008+v*size,.006,.008,edge,6);
 }
 ball(h,.043,edge,12,7);
}
void socket(V h,float r,int m){
 ball(h,r,inner,18,13);
 ball(h+.51*r*X,V(.63,.9,.9)*r,m,21,13);
}
void pedestal(bool white, bool machine, bool pawn){
 body=white?STONE:OBSIDIAN;trim=white?GOLD:BRONZE;closepiece=true;
 ivory=white;shell=white?IVORY:PLATE;edge=white?GILT:BRONZE;
 cloth=machine?(white?WINE:HEM):(white?RED:PLUM);
 inner=machine?(white?LEATHER:INK):(white?WINE:ONYX);
 glow0=machine?(white?SUN:FLARE):(white?EMBER:MAGIC);
 plinth(pawn?.916f:1.15f);ob.pos+=Z*(pawn?.235f:.295f);
 if(machine){
   for(int i=0;i<24;i++){float a=i*twopi/24;box(horiz(a)*(pawn?.295:.359)-Z*.118,V(.073,.046,.087),edge,a);}
 }
}
void tower(bool machine){
 if(machine){
   lathe(0,{{0,0},{0,.364},{.178,.332},{.244,.278,edge},{.858,.21},{.928,.274,edge},{1.081,.319},{1.169,.333,edge},{1.272,.316},{1.272,0}},shell,12);
   for(int i=0;i<8;i++){
    float a=i*twopi/8;
    V v=horiz(a);
    link(v*.289+Z*.198,v*.235+Z*.89,.041,.039,edge,9);
    box(v*.266+Z*1.316,V(.145,.139,.203),shell,a);
    box(v*.266+Z*1.416,V(.155,.157,.044),edge,a);
   }
   for(int j:{-1,1}){
    V c(-.123,j*.319,.448);
    lathe(c,{{0,0},{0,.079},{.112,.123},{.185,.129,edge},{.291,.083},{.871,.083},{.929,.118,edge},{.992,.119,edge},{.992,.085},{.891,.063},{.882,0}},inner,12);
    for(int h=0;h<3;h++)ring(c+Z*(.71f-h*.085),.086,.016,edge);
    wheel(c+X*.13,.139,edge,13);
   }
   box({.296,0,.685},V(.142,.483,.514),inner);wheel({.415,0,.703},.286,edge,12,true);
   ring(Z*.26,.291,.026,edge,32);ring(Z*.292,.284,.016,edge,32);
   for(int i=0;i<5;i++)box({.328,(i-2)*.082,.381},V(.117,.04,.098),glow0);
   ball(Z*1.339,.174,inner);ball(Z*1.462,.095,glow0);
 }else{
   ob.look(-1.046);
   
   box(Z*.145,{.601,.601,.271},shell);
   box(Z*.034,{.651,.651,.068},edge);
   for(int s:{-1,1})for(int t:{1,-1}){
     box(V(.282*s,.282*t,.165),{.052,.052,.241},edge);
     box(V(.301*s,.124*t,.147),{.024,.042,.142},cloth);
     box(V(.124*t,.301*s,.147),{.042,.024,.142},cloth);
   }
   box(V(.304,0,.127),{.044,.167,.184},inner);
   for(int j=-1;j<=1;j++){
      box(V(.327,j*.063,.134),{.022,.017,.168},edge);
      box(V(.327,0,.207),{.023,.195,.015},edge);
   }
   for(int j=0;j<3;j++)box(V(.369-.024*j,0,.026+.033*j),{.046,.211,.052},j%2==0?edge:shell);

   for(int i=0;i<3;i++){
      float sz=.536-.072*i,h=.209f+i*.422f;
      box(Z*(h+.082f),V(sz*.72f,sz*.72f,.344),shell);
      for(int s:{-1,1})for(int t:{-1,1}){
        box(V(s*sz*.377,t*sz*.377,h+.059),V(.035,.035,.364),edge);
        box(V(s*sz*.364,t*sz*.116,h+.076),V(.029,.083,.158),inner);
        box(V(s*sz*.369,t*sz*.113,h+.082),V(.033,.038,.115),SUN);
        box(V(s*sz*.113,t*sz*.364,h+.062),V(.086,.031,.143),inner);
      }
      box(Z*(h-.047),V(sz*.927,sz*.927,.061),cloth);
      for(int s=0;s<4;s++){
       V d=horiz(s*pi*.5),o=horiz((s+1)*pi*.5);
       V prev;
       for(int j=0;j<=22;j++){
        float t=(j-11)/11.f;
        V hi=Z*(h+.421+.049*t*t)+sz*.218*(d+o*t), lo=Z*(h+.19+.106*t*t)+sz*(d+o*t);
        V mid=ler(hi,lo,.54)-Z*.043f;
        tube({hi,mid,lo},{.018f,.026f,.035f},j==0||j==22?edge:j%2?inner:cloth,10);
        if(j)link(prev,lo,.023,.024,edge);
        prev=lo;
       }
      }
   }
   lathe(Z*1.428,{{0,.137},{.041,.127},{.161,.044,edge},{.215,.02},{.227,.069,edge},{.325,0}},edge,13);
 }
}
void oracle(){
 V head(.016,0,1.373);
 ball(Z*.862,V(.248,.269,.485),inner,24,19);
 kilt(Z*1.012,.172,.326,.818,shell,18);
 for(int j:{1,-1}){
   for(int l=0;l<9;l++){
    float f=l/8.f;
    V a(-.069,.223*j,1.14-.23*f),b(-.202,.736*j-.276*j*f,1.284-.977*f);
    blade(a,b,V(-.113,.033*j,.092),.101,.046,l%3?shell:edge,Y,11);
    blade(a+X*.039,b+X*.023,V(-.113,.033*j,.092),.014,.011,edge,Y,11);
   }
   tube({V(-.087,.199*j,1.06),V(-.15,.416*j,1.452),V(-.21,.713*j,1.334)},{.052,.068,.005},edge);
   for(int i=0;i<5;i++)blade({-.156,.422*j,1.39},{-.181,(.712-i*.048)*j,1.331-.094*i},{.06,.034*j,.066},.065,.033,i%2?shell:edge,Y);
   V foot(.092,j*.145,.094);ball(foot,{.186,.098,.083},edge);
   for(int l=-1;l<=1;l++)spike(foot+X*.125+Y*l*.047,foot+X*.251+Y*l*.08-Z*.05,.029,edge);
 }
 ball(head,{.221,.252,.243},shell,23,14);
 for(int j:{1,-1}){
  V e=head+V(.174,j*.113,.034);
  ball(e,V(.064,.119,.113),edge,16,10);
  ball(e+X*.037,V(.056,.105,.094),inner,20,14);
  ball(e+X*.081,V(.033,.063,.064),glow0,17,11);
  ball(e+X*.109,V(.012,.024,.044),INK,13,9);
  for(int i=0;i<4;i++){
    plume(head+V(.24,0,.066+.009*i),head+V(.01,.356*j,.277-.061*i),V(.061,.017*j,-.016),i%2?edge:shell);
    plume(head+V(.092,.185*j,.029),head+V(.08,.213*j,-.193-.09*i),V(.033,.027*j,-.018),i%2?edge:shell);
  }
 }
 spike(head+X*.183,head+X*.262-Z*.136,.063,edge,6);
 wheel(V(.239,0,.947),.128,edge);
 V fist(.287,-.466,.886);link({.072,-.204,1.091},fist,.102,.074,edge);ball(fist,.075,shell);
 staff(fist,1.512);
}
void robotHead(V h,char k){
 bool q=k=='q',king=k=='k',p=k=='p',n=k=='n';
 int color=ivory?IVORY:PLATE;
 if(p) {
  h+=Z*.034;
  ball(h,V(.239,.258,.245),shell);
  ring(h,.257,.021,edge);
  lathe(h,{{.04,.204},{.111,.245},{.182,.217},{.214,.161,edge},{.249,.064},{.266,0}},shell,24);
  wheel(h+X*.224,.156,edge,14);
  ball(h+X*.281,.071f,glow0);
  tube({h+Z*.216,h+Z*.341,h+Z*.391-Y*.098},{.015},edge);
  ball(h+Z*.391-Y*.098,.055,edge);
  for(int j:{-1,1})ball(h+Y*j*.255,.062,edge);
  return;
 }
 ball(h,V(.159,.188,.213),shell,28,15);
 box(h+X*.11,V(.126,.231,.17),inner,.0,-.083);
 for(int j:{-1,1}){
   spike(h+X*.17+Y*j*.01+Z*.014,h+X*.166+Y*j*.132+Z*.051,.021,glow0);
   ball(h+V(.127,.118*j,-.08),V(.061,.047,.113),shell);
   tube({h+X*.18+Z*.023,h+X*.164+Y*.114*j+Z*.064,h+X*.103+Y*.15*j+Z*.095},{.014},edge,9);
   wheel(h+V(.026,j*.183,0),.072,edge,10);
   if(n||q){
     for(int u=0;u<4;u++){
       plume(h+V(.033,j*.131,.043),h+V(-.231,j*(.41-u*.035),.367-u*.091),V(0,0,-.042),u%2?shell:edge);
     }
   }
 }
 if(n){
  spike(h+V(.173,0,.031),h+V(.146,0,.35),.039,edge);
  for(int t=0;t<3;t++)link(h+V(.184,t*.043-.043,-.051),h+V(.142,t*.034-.034,-.199),.013,.007,edge);
 }
 if(king||q){
  ring(h+Z*.136,.192,.036,edge);ring(h+Z*.206,.201,.024,shell);
  for(int j=0;j<10;j++){
   float a=j*twopi/10;
   V v=horiz(a);
   spike(h+Z*.139+.151*v,h+v*.223+Z*(.329+j%2*.08),.052,edge,6);
   ball(h+v*.209+Z*.197,.023,glow0,8,5);
  }
  if(king){
    ball(h+Z*.259,V(.178,.178,.136),cloth);
    box(h+Z*.457,V(.044,.055,.202),edge);box(h+Z*.486,V(.044,.165,.055),edge);
  }else{
    wheel(h-X*.245+Z*.062,.399,edge,22);
    ring(h+Z*.418,.124,.009,edge);for(int j:{-1,1})for(int i=0;i<5;i++)plume(h+V(-.171,.202*j,.192),h+V(-.215,(.588-.018*i)*j,.437-.106*i),V(.003,.028*j,-.028),i%2?edge:cloth,.085);
    ball(h+Z*.408,.044,glow0);
  }
 }
}
void japaneseHead(V h,char k){
 bool q=k=='q',king=k=='k',p=k=='p',n=k=='n',b=k=='b';
 int flesh=b?SKIN:LIGHTSKIN;
 if(p){
   ball(h,V(.203,.191,.222),shell);
   ball(h+X*.083-Z*.05,V(.154,.163,.151),shell);
   ball(h+X*.163+Z*.021,V(.062,.151,.059),inner);
   for(int j:{-1,1}){
     spike(h+V(.236,.027*j,.02),h+V(.214,.112*j,.035),.018,ivory?SCLERA:EMBER);
     tube({h-X*.103+Z*.114,h+V(-.21,-.207,.081),h+V(-.142,-.356,.161),h+V(-.278,-.626,.168+j*.076)},{.032,.046,.054,.001},cloth,12,3);
   }
   ring(h+Z*.098,.187,.024,cloth);ball(h+V(.187,0,.097),.029,edge,11,7);
   return;
 }
 ball(h,{.143,.147,.181},flesh);
 ball(h+V(.139,0,-.017),V(.032,.021,.037),flesh,14,9);
 for(int j:{-1,1}){
  ball(h+V(.132,.053*j,.009),V(.014,.03,.013),INK,12,6);
  tube({h+V(.142,.026*j,.033),h+V(.122,.077*j,.04),h+V(.103,.1*j,.033)},{.009,.012,.001},INK,8);
 }
 ball(h+V(.129,0,-.063),V(.011,.044,.009),LIPS,9,5);
 if(b){
  for(int j=-3;j<=3;j++)tube({h+V(.119,.024*j,-.076),h+V(.247,.02*j,-.164),h+V(.266,.003*j,-.396+abs(j)*.062)},{.03,.032,.003},SNOW,8);
  lathe(h,{{.049,.101},{.078,.404},{.107,.431,edge},{.145,.346},{.296,.109},{.331,.061},{.364,0}},ivory?SCROLL:HEM,28);
  for(int s=0;s<28;s++)link(h+horiz(s*.2244)*.416+Z*.103,h+Z*.33,.006,.005,edge);
  ring(h+Z*.276,.148,.017,cloth);return;
 }
 if(q){
   ball(h+V(.14,0,-.057),V(.008,.035,.01),WINE,14,8);
   ball(h+V(-.091,0,.112),V(.198,.216,.183),INK);ball(h+V(-.094,0,.271),V(.164,.162,.131),INK);
   for(int j:{-1,1}){
     ball(h+V(.011,j*.176,.098),V(.101,.099,.128),INK);
     for(int n=0;n<4;n++)spike(h+V(.04,.117*j,.184),h+V(-.014,j*(.283+.033*n),.235-.044*n),.019,edge);
     rose(h+V(.103,.193*j,.137),.092,j,cloth);
     ball(h+V(.12,j*.204,.135),.033,edge);
     link(h+V(.103,.221*j,.117),h+V(.103,.221*j,-.075),.007,.006,edge);ball(h+V(.103,.221*j,-.079),.031,cloth);
     for(int i=0;i<5;i++){V m=h+V(-.012,j*(.119+.019*i),.046);tube({m,m+V(-.06,0,-.182),m+V(-.152,.057*j,-.45),m+V(-.27,.112*j,-.771)},{.043,.044,.041,.001},INK,8);}
   }
   ring(h+Z*.244,.156,.026,GILT);
   for(int i=0;i<7;i++)spike(h+horiz(i*.897)*.12+Z*.258,h+horiz(i*.897)*.161+Z*.399,.034,edge,6);
   ball(h+V(.13,0,.235),.055,RED);
   return;
 }
 lathe(h,{{.025,.162},{.059,.242},{.087,.245,edge},{.124,.193},{.226,.138},{.274,.05,edge},{.28,0}},shell,24);
 for(int j:{-1,1}){
   for(int l=0;l<3;l++)box(h+V(-.043,(.195+.032*l)*j,-.051*l),V(.267,.046,.081),l==1?cloth:shell,0);
   tube({h+V(.172,0,.15),h+V(.158,j*.148,.174),h+V(.113,(king?.33:.215)*j,.264),h+V(.051,(king?.421:.244)*j,king?.51:.389)},{.036,.046,.038,.001},edge,13,5);
   if(king)for(int i=0;i<5;i++)spike(h+V(.092,.121*j,.182),h+V(.092,(.112+.059*i)*j,.561-.06*i),.047,edge,7);
 }
 ball(h+V(.15,0,-.097),V(.069,.148,.106),king?cloth:inner);
 for(int j:{-1,1}){
  spike(h+V(.193,.027*j,-.003),h+V(.168,.127*j,.027),.016,ivory?SUN:EMBER);
  spike(h+V(.194,.092*j,-.129),h+V(.205,.104*j,-.052),.022,SCROLL,7);
  tube({h+V(.223,0,-.073),h+V(.217,.072*j,-.096),h+V(.209,.157*j,-.034)},{.011,.014,.001},edge,7);
 }
 ball(h+V(.211,0,.137),V(.046,.108,.108),edge);ball(h+V(.24,0,.137),V(.029,.086,.086),RED);
 if(king)emblem(h+V(.28,0,.137),.085,edge); 
}
void newMan(char k,bool white){
 bool machine=court==11,q=k=='q',king=k=='k',n=k=='n',b=k=='b',p=k=='p';
 pedestal(white,machine,p);
 if(k=='r'){tower(machine);return;}
 if(machine&&b){oracle();return;}
 ob.size*=p?(machine?.794:.861):king?.931:q?.92:.97;
 V hips=Z*.754,head=Z*1.393;
 for(int s:{-1,1}){
   V foot(.082*s,.206*s,.075),knee(.142,.185*s,.419),hip(.0,.127*s,.774);
   link(hip,knee,.108,.093,inner);socket(knee,.102,edge);
   link(knee,foot,.113,.07,shell);cuff(foot,knee,.111,.088,edge);cuff(foot,knee,.797,.108,edge);
   ball(foot+X*.061,V(.164,.098,.082),shell);
   box(foot+V(.065,0,-.062),V(.234,.158,.03),inner);
   if(machine)wheel(knee+X*.089,.076,edge,8);
 }
 if(q||b||king){
  kilt(hips,.182,q?.454:.374,.667,shell,22);
  for(int l:{-1,1})for(int j=0;j<6;j++){
    V a=hips+V(-.058,l*.161,.294),z=V(-.039-.075*j,l*(.396+.028*j),.088+.024*j);
    blade(a,z,V(-.056,l*.133,.056),.113,.052,j==0?edge:j%2?shell:cloth,Y);
  }
  box({.26,0,.467},V(.054,.226,.481),cloth,0,-.188);
  if(machine)wheel(V(.303,0,.476),.098,edge,14);
 }else kilt(hips+Z*.071,.168,.273,.304,shell,14);
 lathe(hips,{{-.011,.178},{.096,.165,inner},{.113,.182,edge},{.179,.151},{.33,.244},{.418,.226},{.461,.218,edge},{.473,.101},{.552,.084},{.575,0}},shell,32);
 ring(hips+Z*.074,.18,.033,cloth);ring(hips+Z*.059,.185,.012,edge);
 if(machine){
  wheel({.242,0,1.098},p?.128:.154,edge,14,king);
  if(!king)ball({.278,0,1.098},.064,glow0);wheel({.195,0,.83},.073,edge,12);
 }else{
  if(b||q){
   for(int s:{-1,1})link({.072,.176*s,1.217},{.191,-.061*s,.89},.056,.037,cloth);
   ball({.191,0,.83},.067,edge);
   if(b)for(int i=0;i<16;i++){float a=pi*i/15.f;ball({.159+.103*sinf(a),.201*cosf(a),1.197-.214*sinf(a)},.035,WOOD);}
  }else{
   for(int j=0;j<4;j++){
    box(V(.187,0,.97+j*.067),V(.088,.382,.062),j==3?cloth:shell);
    for(int s:{-1,1})ball(V(.242,s*.137,.973+j*.067),.022,edge,7,5);
   }
   ball(V(.232,0,1.063),V(.039,.086,.086),cloth);emblem(V(.27,0,1.063),.068,edge);
  }
  if(p)for(int l=0;l<3;l++)ring(Z*(1.219+.047*l),.198-.021*l,.041,cloth);
 }
 if(machine)robotHead(head,k);else japaneseHead(head,k);
 for(int j:{-1,1}){
   V sh(-.008,.234*j,1.13),el(.044,.354*j,.906),hand(.269,.361*j,.757);
   if(q)hand={.314,(machine?.469:.372)*j,.96};
   if(king)hand={.268,(machine?.511:.441)*j,.879};
   if(b&&j==1)hand={.334,.103,1.04};
   if(p&&!machine)hand={.289,.442*j,.814};
   link(sh,el,.115,.087,inner);link(el,hand,q||b?.17:.112,q||b?.151:.068,shell);cuff(el,hand,.828,q||b?.174:.082,edge);
   if(machine){
      for(int l=0;l<3;l++){
       V h=sh+Y*.044*j*l-Z*l*.062;
       ball(h,V(.192-.013*l,.168,.151-.013*l),l%2?edge:shell);
      }
      wheel(sh+V(.169,.072*j,-.017),.077,edge,11);
   }else if(n||king){
     for(int l=0;l<4;l++){
       V h=sh+Y*(.065+.041*l)*j-Z*l*.065;
       box(h,V(.297,.111,.073),l==0?cloth:shell);
       box(h-Z*.026,V(.305,.129,.018),edge);
       for(int r:{-1,1})ball(h+V(.148,r*.03,.007),.014,cloth,8,5);
     }
   }else ball(sh,.116,shell);
   socket(hand,.082,shell);
   if(machine&&p){
     V keyf=hand+V(.013,.084*j,.19);
     link(hand,keyf,.032,.031,edge);
     if(j<0)wheel(keyf,.111,edge,12);
     else for(int n:{-1,1})tube({keyf,keyf+Y*.082*n+Z*.066,keyf+Y*.082*n+Z*.151},{.034,.039,.024},edge);
   }else if((n||king)&&j==1){
     windSword(hand,hand+V(-.034,.329,.944),!machine);
   }else if(machine&&(king||q)&&j<0){
     staff(hand,1.482);
   }else if(machine&&q){
     wheel(hand+Z*.129,.163,edge,12,true);
   }else if(machine&&n){
     wheel(hand+X*.134,.21,edge,18);
   }else if(!machine){
     if(p)windSword(hand,hand+V(.076,.315*j,.578),true);
     if(b&&j<0)staff(hand,1.521,true);
     if(n&&j<0)windSword(hand,hand+V(-.074,-.366,.709),true);
     if(q)fan(hand+Y*j*.014,j,.445);
     if(king&&j<0){
       link(hand,hand+Z*.59,.029,.018,edge);
       V u=hand+Z*.391;
       ball(u,{.047,.166,.219},cloth);ball(u+X*.03,V(.031,.136,.186),edge);ball(u+X*.051,V(.025,.106,.146),cloth);emblem(u+X*.071,.083,edge);
     }
   }
 }
}
