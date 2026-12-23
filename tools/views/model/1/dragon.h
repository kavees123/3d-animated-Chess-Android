#pragma once
// The drake's neck, wing fingers, claws, jaws and tail follow the same
// guard, wind-up, lunge and defeat keys as the humanoid combatants.
void dragonActor(bool white,int frame,bool onBase){
 Object world=ob;
 team=white;boardPose=onBase;
 auto s=pose(frame);
 int scale=white?IVORY:PLATE, flank=white?CLOTH:RED, border=white?GILT:GOLD,
     membrane=white?CLOTH:RED,plate=white?SILVER:STEEL,belly=white?GILT:BRONZE;
 if(onBase){
   body=white?STONE:OBSIDIAN;trim=border;closepiece=true;
   plinth(1.19f);lathe(0,{{.217,.285},{.29,.322},{.304,.392},{.315,.416,trim},{.338,.416},{.34,0}},body,36);
   ob.pos+=Z*.334f;ob.size*=.806f;
 }
 Object root=ob;
 const float wind=bell((frame-18)/5.f),dash=bell((frame-26)/4.4f),
   recoil=bell((frame-44)/3.9f),fall=s.fall,block=bell((frame-9)/5.3f);
 const float push=.215*dash-.064*wind-.128*block-.158*recoil;
 const float wing=.183*wind+.109*block-.229*dash-.619*fall+.071*recoil;
 const float sink=.306*fall+.054*dash+.041*block;
 V hip(-.209+s.hip*.4,0,.531-sink*.74);
 V chest(.003+push*.68,0,.852-sink+.128*wind);
 V chin(.203+push*1.48,0,1.197+.119*wind-.161*dash-.026*block-.643*fall);
 V head(.364+push*1.77+.23*fall,-.033+s.turn*.142,1.422+.128*wind-.235*dash-.057*block-.990*fall);
 const V thigh(0,.181,.048);
 ball(hip,V(.377,.267,.29),scale,24,14,-.32);
 tube({hip-X*.079,hip+X*.143,chest+.021*Z,chin,head},{.217,.29,.275,.164,.144},scale,23,5);
 ball(chest,V(.287,.263,.316),scale,26,17,-.32);
 // Belly scutes follow the throat as it extends.
 for(int i=0;i<8;i++){
   float f=i/7.f;
   V a=ler(chest-.221f*Z,chin+.132f*Z,f);
   V center=a+X*(.207f-.103f*f+.039f*sinf(pi*f)-.099f*fall);
   ball(center,V(.103,.214-.107*f,.095),belly,14,8,.443+dash*.526+fall*.763);
 }
 for(int i=0;i<6;i++){
   float t=i*.174f;V from=ler(chest,head,t)+V(-.227+.147*t,0,.069);
   tube({from,from+V(-.102,0,.127),from+V(-.128,0,.195)},{.086,.044,.001},i%2?flank:border,8);
 }
 // Curled tail ending in a barbed spade.
 float swing=.16*wing+.11*wind-.093*dash;
 vector<V> tail={hip,hip+V(-.237,.048,-.034),V(-.733,.11,.373-sink*.48),
 V(-.917,.126,.182),V(-.892,-.134,.128),V(-.716,-.338,.162),
 V(-.545,-.426,.272+swing),V(-.51,-.49,.46+swing)};
 tube(tail,{.205,.192,.134,.091,.076,.061,.038,.012},scale,13,5);
 for(int i=1;i<=6;i++){
   V p=tail[i]+V(0,0,.196-i*.026);
   spike(p-.041*Z,p+.084*Z-X*.067,.042,i%2?border:flank);
 }
 blade(tail[6],tail[7]+Z*.124-X*.03,.027*X,.085,.028,flank,X,10);
 spike(tail[7]+.039*Z,tail[7]+.183*Z-.044*X,.032,border);
 for(int j:{1,-1}){
   auto v=[&](float x,float y,float z){return V(x,j*y,z);};
   // Fan-shaped webbing stretches between six articulated spars.
   V shoulder=chest+v(-.093,.115,.097);
   V hingePt=shoulder+v(-.22,.192,.249+wing*.22);
   V wrist=shoulder+v(-.066,.379+.065*dash,.719+wing*.63);
   V midJoint=ler(hingePt,wrist,.58f)+v(.023,.009,.059);
   vector<V> tips={wrist+v(-.581,.202,-.077+wing*.53),
    wrist+v(-.624,.162,-.489+wing*.71),wrist+v(-.603,.11,-.87+wing*.68),
    wrist+v(-.397,-.019,-1.014+wing*.58),hingePt+v(-.018,-.066,-.61)};
   for(auto &tp:tips)tp.z=max(.1f,tp.z);
   auto point=[&](int k,float t){
    return ler(wrist,tips[k],t)+v(-.071,.018,.121)*(4*t*(1-t));
   };
   for(int k=0;k<4;k++){
     const int m=9;
     V normal=norm(cross(tips[k]-wrist,tips[k+1]-wrist));
     U base=g.vs.size();
     for(int a=0;a<=10;a++){
       float t=a*.1f;
       for(int b=0;b<=m;b++){
         float u=b/float(m);
         float curve=4*u*(1-u);
         float d=t-.173*t*t*curve;
         V q=ler(point(k,d),point(k+1,d),u)+v(-.005,.041,0)*(curve*t);
         ob.pt(q,normal+v(.123,.134,.07)*((u-.5)*2));
         if(a&&b){int l=base+a*(m+1)+b;g.quad(l-m-2,l-m-1,l,l-1,membrane);}
       }
     }
     vector<V> lip;
     for(int z=0;z<=12;z++){
       float u=z/12.f,curve=4*u*(1-u),d=1-.173f*curve;
       lip.push_back(ler(point(k,d),point(k+1,d),u)+v(-.005,.041,0)*curve);
     }
     tube(lip,{.008f},border,6,1);
   }
   for(int i=0;i<5;i++){
    tube({wrist,point(i,.34),point(i,.66),tips[i]},{.043,.03,.019,.004},i==0?scale:plate,9);
    spike(ler(wrist,tips[i],.964f),tips[i]+norm(tips[i]-wrist)*.057,.015,border);
   }
   tube({shoulder,hingePt,midJoint,wrist},{.093,.078,.056,.048},scale,13);
   ball(wrist,.071,border,12,9);
   tube({wrist,wrist+v(.016,.046,.085),wrist+v(-.038,.079,.175)},{.043,.03,.0001},border,11);
   // Rear legs tuck beneath the torso as the dragon falls.
   float stride=.058f*j;
   V haunch=hip+thigh*V(1,j,1),knee=v(-.006+stride,.244,.377-.156*fall),
     ankle=v(-.242+stride,.247,.147),pad=v(-.063+stride,.254,.069);
   ball(haunch,V(.225,.156,.24),scale,18,11,.11);
   link(haunch,knee,.169,.135,scale);
   ball(knee,V(.149,.117,.131),flank,14,8);
   link(knee,ankle,.114,.079,plate);
   cuff(knee,ankle,.65,.097,border);
   link(ankle,pad,.094,.074,scale);
   ball(pad,V(.168,.128,.07),scale,16,10);
   for(int d=-1;d<=1;d++){
     V toe=pad+v(.076,d*.075,.001);
     tube({toe,toe+X*.069,toe+v(.156,d*.013,-.059)},{.05,.041,.0004},border,8);
   }
   // A leading claw extends on the striking frame.
   V joint=chest+v(.027,.192,.005);
   V paw=v(.336+.097*block+dash*(j<0?.57:.28)-.144*wind+.047*fall,.322+s.turn*.068,
     .616+.441*block+.187*wind+dash*(j<0?.357:.194)-.46*fall);
   V elbow=ler(joint,paw,.49f)+v(-.131*(1-dash),.07,-.073-.06*dash);
   ball(joint,V(.144,.142,.158),flank,14,9);
   link(joint,elbow,.116,.085,scale);
   ball(elbow,.091,border,15,10);
   link(elbow,paw,.097,.061,scale);
   cuff(elbow,paw,.83,.082,border);
   ball(paw,V(.088,.069,.098),flank,14,8);
   for(int i=-1;i<=1;i++){
     V claw=paw+v(.022,.031*i,i*.047);
     tube({claw,claw+v(.091,i*.033,.016),claw+v(.164,i*.039,-.038),
       claw+v(.176,i*.041,-.104)},{.042,.035,.018,.001},border,9);
   }
 }
 // Local head axes allow the jaw to open without moving the brow and horns.
 float pitch=.067+.147*block-.315*wind+.187*dash+.268*fall-.125*recoil;
 float yaw=-.105-.128*s.turn;
 ob.pos=root.map(head);ob.ex=root.dir(rot(rot(X,Y,pitch),Z,yaw));
 ob.ey=root.dir(rot(Y,Z,yaw));ob.ez=cross(ob.ex,ob.ey);
 Object skull=ob;
 ball(0,V(.242,.213,.206),scale,27,17);
 ball({.197,0,.015},V(.243,.161,.124),scale,23,13,.15);
 ball({.377,0,.006},V(.122,.152,.083),scale,20,12);
 ball({.303,0,-.064},V(.183,.115,.033),INK,16,9);
 float open=.167+.435*wind+.117*dash+.158*recoil-.135*fall;
 ob.pos=skull.map({.059,0,-.093});
 ob.ex=skull.dir(rot(X,Y,open));ob.ez=skull.dir(rot(Z,Y,open));
 ball({.197,0,-.024},V(.218,.132,.066),scale,23,12,-.093);
 ball({.2,0,.017},V(.193,.113,.033),LIPS,17,9,-.083);
 for(int i=0;i<4;i++)for(int j:{1,-1}){
   V t(.15+i*.065,j*(.118-i*.006),.024);
   spike(t,t+V(-.01,0,i==3?.081:.049),.016,SNOW);
 }
 ob=skull;
 for(int j:{-1,1}){
   auto v=[&](float x,float y,float z){return V(x,j*y,z);};
   // Long swept horns and ear frills.
   tube({v(-.022,.107,.129),v(-.103,.171,.21),v(-.255,.201,.25),v(-.361,.219,.335),v(-.4,.212,.452)},{.089,.081,.048,.032,.001},border,15);
   for(int i=0;i<3;i++){
      V a=v(.025,.125,.123-.086*i),b=v(-.293-.035*i,.31-i*.023,.151-.167*i);
      blade(a,b,v(.0,.078,.028),.09,.031,i==1?border:flank,Z,12);
   }
   ball(v(.115,.168,.048),V(.095,.046,.057),INK,18,10,.208);
   ball(v(.122,.197,.047),V(.069,.021,.035),white?MAGIC:HEAT,18,10,.25);
   ball(v(.142,.215,.046),V(.009,.008,.033),INK,12,8,.051);
   tube({v(-.095,.205,.143),v(.062,.216,.119),v(.18,.169,.078),v(.232,.104,.076)},{.003,.042,.035,.001},border,10);
   ball(v(.398,.112,.052),V(.045,.036,.027),flank,13,8,-.105);
   ball(v(.414,.132,.069),V(.026,.019,.012),INK,13,8,-.105);
   for(int i=0;i<5;i++){
      V rootFang=v(.187+.063*i,.126-i*.005,-.055);
      spike(rootFang,rootFang+V(.008,0,i==3?-.115:-.069),i==3?.025:.017,SNOW,8);
   }
 }
 spike({.256,0,.086},{.241,0,.234},.044,border,9);
 ball({.102,0,.185},V(.074,.062,.037),border,16,9,.324);
 ball({.114,0,.205},V(.045,.036,.029),GEM,15,9,.324);
 ob=world;
}
