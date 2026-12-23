#pragma once
void spark(V p,V c,float radius,float halo=.0f){if(radius>.0001f)dots.push_back({p,c,radius,halo});}
V tip(V p){return attacker+rot(rot(p,Y,attackPitch),Z,-.126f+.068f*sinf(2.27f*T));}
V mouth(){
 if(style==1)return tip({.468,-.014,.916});
 if(style==4)return tip({.382,-.029,1.39});
 if(style==5)return tip({.384,0,1.025});
 return tip({.321,-.021,style==2?1.042f:.802f});
}
void fiery(){
 if(hit< -1.09f||hit>.27f)return;
 Rng rng{7811};
 float amount=smooth(-1.03f,-.697f,hit)*(1-smooth(.04f,.25f,hit));
 float grow=smooth(-.93f,-.49f,hit);V start=mouth();
 spark(start,hue*(.51f*amount),.063,.267);
 V to=aimPt+Z*.598f;
 for(int k=0;k<17;k++){
  vector<V>path;vector<float>rr;
  float a=rng.r()*twopi;float a2=rng.r()*3.5f;float r=.26*rng.r();
  for(int i=0;i<=27;i++){
    float u=i/27.f,t=grow*u;float v=a+t*(a2+3.83f)-T*(8.16f+1.3f*a2);
    float R=(.015+t*r)*(.641+.46*sinf(t*16-T*14+a));V bend=V(0,cosf(v),sinf(v))*R;
    V p=ler(start,to,t)+bend+Z*(.103f*sinf(t*pi)+.19f*t*t*sin(T*8+a));
    path.push_back(p);rr.push_back(amount*(.016+.042f*t+.008f*rng.s())*(1-sq(u)));
  }
  tube(path,rr,k%5==0?SUN:k%3==0?FLARE:EMBER,5,1);
 }
 for(int i=0;i<350;i++){
   float t=frac(T*1.883+rng.r())*grow;
   V p=ler(start,to,t)+rng.vec()*t*.147f+Z*(.081f*sinf(t*pi)+sq(t)*rng.r()*.59f);float r=rng.r();
   spark(p,V(3.76,.517,.017)*amount*(.47+rng.r()),.006f+.019*r,r<.14f?.119f:.0f);
 }
 for(int j=0;j<46;j++){
  float f=frac(rng.r()+T*1.46f);V v=horiz(f*4+j*7);
  V p=aimPt+Z*.069f+v*.29;
  float a=amount*smooth(-.66,-.33,hit);
  if(a>.003f){
   V q=p+Z*(.14f+.634f*rng.r())*a+v*.116f*ssm(f)+X*.083f*sinf(f*8.8);
   blade(p,q,v*.052,.041f*a,.022f*a,j%5==1?SUN:FLARE,X,6);
  }
 }
}
void frost(){
 if(hit<-1.4f||hit>.667f)return;
 Rng rng{2445};float f=smooth(-1.33,-.29,hit)*(1-smooth(.025,.477,hit));
 for(int j=0;j<22;j++){
  float a=j*2.4f;
  V v=horiz(a);float rad=.19f+rng.r()*.27f;
  V p=aimPt+rad*v;
  float grow=smooth(-1.2+.037*j,-.53+.031*j,hit)*(1-smooth(.05,.361,hit));
  float height=(.446+.67*rng.r())*(v.y<-.154?.48:1.15);
  if(grow>.0001f){
    V top=p+(Z*height+v*(.17+.174*rng.r()))*grow;
    spike(p,top,(.075+.055*rng.r())*grow,CRYSTAL,6);
    spike(p+Z*.018,ler(p,top,.81f),.021f*grow,RUNE,4);
    spark(top,hue*grow,.021,.079);
  }
 }
 for(int i=0;i<120;i++){
   float a=T*2.95f+rng.r()*twopi;
   V p=aimPt+horiz(a)*(.351f+.354f*rng.r())+Z*frac(-T*.81f+rng.r())*1.39f;
   float s=f*rng.r();
   if(i%8==0&&s>.02f){for(int k=0;k<3;k++){
    V v=V(cosf(pi*k/3),0,sinf(pi*k/3))*s*.077;
    tube({p-v,p+v},{.006},PURE,4,1);
   }}
   spark(p,hue*f*1.16,.004+s*.009,i%5==0?.064:0);
 }
 if(hit<0){
  for(int j=0;j<2;j++){
   vector<V> path;vector<float> rr;
   V origin=mouth();
   float end=smooth(-1.25f,-.633f,hit);
   for(int i=0;i<=32;i++){float t=i/32.f*end;
    float a=t*10+j*pi+T*3.88f;
    V p=ler(origin,aimPt+.073f*Z,t)+V(.016,cosf(a)*.066f,sinf(a)*.076f)*sinf(t*pi);
    path.push_back(p);rr.push_back(.012f*f);
   }tube(path,rr,RUNE,5,1);
  }
 }
}
void thorn(){
 if(hit< -1.445f||hit>.68f)return;
 Rng rng{3871};
 float f=smooth(-1.42,-.44,hit)*(1-smooth(.014,.523,hit));
 for(int j=0;j<3;j++){
  vector<V>path;vector<float>rr;
  float grow=smooth(-1.42+.093*j,-.21+.044*j,hit);
  if(grow<.001)continue;
  for(int i=0;i<=100;i++){
   float u=i/100.f,t=grow*u;
   float a=t*twopi*1.69f+j*twopi/3+T*.314f;
   V v=horiz(a);float r=(.255+.052*cos(t*twopi))*(1+.46f*smooth(0,.4,hit));
   V p=aimPt+Z*(t*(1.11-.096*j)+.063f)+r*v;
   path.push_back(p);
   rr.push_back((.043f-.016f*t)*sat((1-u)*9)*f);
   if(i%7==0&&i<99){
    V dir=horiz(a-.82);
    blade(p,p+f*(dir*.176+Z*.138),v*.044,f*.054,f*.019,i%3?VINE:SEED,Z,6);
    spike(p,p+v*(.089f*f)+Z*.043,.018*f,BRONZE);
   }
   if(i%22==0&&i>0&&f>.02f)rose(p+v*.028f,.064f*f,v.y<0?-1:1,(i+j)%3?PINK:ROSEBUD);
   if(i%4==0)spark(p+v*.068f,hue*f,.009,.046);
  }tube(path,rr,j==0?GOLD:VINE,9,1);
 }
 for(int i=0;i<93;i++){
  float u=frac(rng.r()+T*.886f);V v=horiz(T*3+i*2.36f);
  V p=aimPt+v*(.36+.283f*rng.r())+Z*(u*1.546f);
  spark(p,(i%5==0?V(2.2,.073,.517):hue)*f,.005+.012f*rng.r(),.024f);
 }
 if(hit>0){
   for(int i=0;i<85;i++){
    float t=freeze;V v=horiz(2.142f*i+1.4f*t);float d=rng.r();
    V p=aimPt+v*(.14+t*(.31+1.64*d))+Z*(.103+.813*rng.r()+t*(.56+2.61*rng.r())-2.23*t*t);
    V r=norm(rng.vec()+Z*.75)*(.051f+.032f*d);
    blade(p-r,p+r,v*.019f,.046f*(1-smooth(.37,.67,hit)),.012f,i%3?PINK:VINE,Y);
   }
 }
}
void voidRift(){
 if(hit<-1.27f||hit>.897f)return;
 float f=smooth(-1.22,-.575,hit)*(1-smooth(.29,.81,hit));
 for(int j=0;j<4;j++){
  vector<V> pp;vector<float> rr;
  for(int i=0;i<=49;i++){
   float u=i/49.f;float a=twopi*(j/4.f+u*1.16f)+T*7.078f;
   V v=horiz(a);float r=.61f-.39f*u;float z=(.072f+sq(u)*1.313f)*f;
   V p=aimPt+v*r*f+Z*z;
   pp.push_back(p);rr.push_back(f*.016f*(1-u));
   if(i%3==0)spark(p,hue*(1-u)*f*.57f,.014f,.081f);
  }
  tube(pp,rr,RUNE,6,1);
 }
 Rng rng{2003};
 for(int j=0;j<210;j++){
  float u=frac(rng.r()-T*.885);float a=u*twopi+T*4+j*2.3f;
  V p=aimPt+horiz(a)*(.145f+.54f*u)+Z*(u*1.38f*rng.r());
  spark(p,hue*f*1.46,(.004f+.011f*rng.r())*f,.035f);
 }
 for(int j=0;j<2;j++){
  vector<V>path;
  for(int i=0;i<=35;i++){
   float u=i/35.f;float w=smooth(-1.06,-.697,hit)*u;
   float a=w*11+T*5.4f+j*pi;
   V p=ler(mouth(),aimPt+.133*Z,w)+V(0,cosf(a)*.17f,.38f+.09f*sinf(a))*sinf(pi*w);
   path.push_back(p);
  }
  if(hit<.32)tube(path,{.009f*f},RUNE,5,1);
 }
}
void lightfall(){
 if(hit< -1.34f||hit>.61f)return;
 float f=smooth(-1.29,-.597,hit)*(1-smooth(.096,.566,hit));
 for(int i=0;i<3;i++){
  int k=i-1;float q=smooth(-1.02f+.143f*i,-.46f+.183f*i,hit);
  V dir=norm(Z+X*k*.128);
  V p=aimPt+V(.212f*k,.0,1.64f-q*.921f-sq(smooth(-.222,.035,hit))*.759f);
  V side=norm(cross(Y,dir));if(f<.009f)continue;
  blade(p,p+dir*.91f,X*.001f,.061f*f,.022f,i==1?PURE:SUN,side);
  tube({p,p+dir*1.03},{.01f*f},RUNE,5);
  tube({p+dir*.9f,p+dir*1.28},{.023f*f},GOLD,7);
  blade(p+dir*.878f-side*.201f,p+dir*.878f+side*.201f,dir*.057f,.036f*f,.044f,SUN,dir);
  ball(p+dir*1.26f,.05f*f,SUN,10,8);
  spark(p,hue*f,.037f,.241f);
  spark(p+dir*.94f,hue*f,.025,.127f);
  if(hit>=-.18f){
    V m=p+dir*1.3f;
    tube({m,m+2*dir},{.032f*f},PURE,6);
  }
 }
 for(int j=0;j<2;j++)ring(aimPt+Z*(.109f+j*.098f+.38f*smooth(-1.08,.015,hit)),f*(.455f+.104f*j),.009f*f,SUN);
 Rng rng{128};
 for(int i=0;i<95;i++){
  V p=aimPt+horiz(rng.r()*twopi)*(.59*rng.r())+Z*(frac(rng.r()-T*1.13f)*2.11);
  spark(p,hue*f,.005f+.011f*rng.r(),.056f);
 }
}
void attacks(){
  Rng rg{22241};
  for(int i=0;i<58;i++){
    V p=V(rg.s()*2.2f,1.51+rg.r()*1.465,frac(rg.r()+T*.088f)*2.927);
    spark(p,ler(V(.912,.636,.361),hot[style],rg.r())*(.14f+.18f*sin(T*1.46f+i)),.003f+.008f*rg.r(),.031);
  }
  if(spellId==0){effects();shatter();return;}
  if(spellId==1)fiery();if(spellId==2)frost();if(spellId==3)thorn();
  if(spellId==4)voidRift();if(spellId==5)lightfall();
  if(hit>-.26f&&hit<.91f){
    V center=aimPt+Z*(spellId==4?.083f:.526f);
    spark(center,hue*impulse*1.34f,.125,.8);
    if(hit>=0){
      for(int i=0;i<259;i++){
       V v=horiz(i*2.73f);
       V vel=v*(.37f+2.54f*rg.r())+Z*(.76f+3.29f*rg.r());
       if(spellId==4)vel=vel*V(.47,.47,.65);
       float life=.16f+.81f*rg.r();float radius=.002f+.015f*sq(rg.r());
       V origin=center+Z*rg.s()*.207f;
       for(int j=0;j<4;j++){
        float t=max(0.f,freeze-.004f*j);V p=origin+t*vel-Z*sq(t)*3.95f;
        if(p.z<.0f||t>life)continue;
        spark(p,(i%4==0?V(1.6,1.26,.53):hue)*(2.4f*sat(1-t/life)*(1-j*.22f)),radius,.019f);
       }
      }
    }
  }
  if(spellId!=4){
    size_t f=g.mats.size();
    shatter();
    for(int i=f;i<g.mats.size();i++){
      int &m=g.mats[i];if(m==AMBER)m=RUNE;
      if(m==OBSIDIAN&&spellId==2)m=FROZEN;
      if(m==OBSIDIAN&&spellId==3&&i%3==0)m=VINE;
      if(m==OBSIDIAN&&spellId==5&&i%3==0)m=GOLD;
    }
  }
}
