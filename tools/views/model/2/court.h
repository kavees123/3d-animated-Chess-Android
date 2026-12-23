#pragma once
int court=6;
enum Mystics {LAGOON=65,VIOLET,SAFFRON,WINE,SABLE,DAWN,AZURE,PLUM,VERMILLION,SCARLET,RAIN,BEARD,ONYX,ORCHID,SCROLL,FOAM};
void emblem(V center,float radius,int m,int facets=8){
 for(int i=0;i<facets;i++){
   float a=i*twopi/facets;
   spike(center,center+V(0,sinf(a),cosf(a))*radius*(i%2?.65f:1),radius*.22f,m,5);
 }
 ball(center+X*.008f,radius*.24,GEM,10,6);
}
void pointed(int cloth,int trim1,int shade,bool bent,bool grand,float scale){
 Object ori=ob;
 ob.size*=scale;
 float w=grand?.36f:bent?.29f:.247f;
 lathe(0,{{.065,.115},{.057,w*.92f},{.061,w,trim1},{.08,w,trim1},{.088,w*.88f},{.105,.17},{.115,.167},{.17,.153,shade},{.179,.156,trim1},{.2,.141},{.236,.12}},cloth,38);
 tube({Z*.177,Z*.246,V(-.022,0,.34),V(bent?-.108:-.048,0,.443),V(bent?-.215:-.064,0,bent?.425:.535),V(bent?-.265:-.047,0,bent?.346:.59)},{.15,.128,.098,.061,.03,.001},cloth,24,4);
 ring(Z*.121,.168,.013,trim1,28);
 for(int i=0;i<7;i++){
  float a=i*twopi/7;
  ball(horiz(a)*.168+Z*.149,.022,i?trim1:GEM,9,7);
 }
 emblem(V(.16,0,.153),.059,trim1);
 if(grand)for(int i=0;i<5;i++){
  V c={.108f-.012f*i,.09f*sinf(i*2.f),.24f+.028f*i};ball(c,.01f,trim1,7,4);
 }
 ob=ori;
}
void book(V center, int cover, int mt){
 box(center,V(.091,.28,.346),SCROLL,-.17,.18);
 for(int i:{1,-1})box(center+X*.056*i,V(.025,.304,.369),cover,-.17,.18);
 box(center+Y*.142,V(.122,.038,.365),mt,-.17,.18);
 for(int k:{-1,1})box(center+Z*(k*.136)+X*.068,V(.023,.31,.017),mt,-.17,.18);
 emblem(center+X*.08f,.102,mt);
}
void wizStaff(V hand,V axis,V perp,char k,int mt,int hue1,bool academy,bool alt){
 bool wand=academy&&(k=='p'||k=='n'||k=='q');
 float size=wand?.548f:k=='k'?.987f:.864f;
 V last=hand+axis*size;
 link(hand-axis*(wand?.112f:.67f),last,.026,wand?.011:.034,alt?LEATHER:WOOD,11);
 cuff(hand,last,.146f,.043f,mt);
 cuff(hand,last,.841,.03,mt);
 if(wand){
  ball(last,.042,GEM,13,8);
  for(int i=0;i<4;i++)spike(last,last+(.08f*(cosf(i*pi*.5f)*axis+sinf(i*pi*.5f)*perp)),.012,mt);
 }else{
  float sz=k=='q'?.138f:.125f;
  if(k=='b'||k=='k')crescent(last,sz,mt,.023f,-.16f+pi,pi+.035);
  ball(last,sz*.72f,GEM,18,10);
  for(int j:{-1,1}){
   tube({last-axis*.19f,last+perp*j*sz*.85f-axis*.07f,last+perp*j*sz*.97f+axis*.064f,last+perp*j*sz*.53f+axis*.161f},{.036,.023,.019,.001},mt,10);
   if(k=='q'||k=='r')spike(last+perp*j*sz*.77f,last+perp*j*.21f+axis*.12f,.034,hue1,6);
  }
  if(k=='k')spike(last+axis*.06f,last+axis*.252f,.045f,mt,7);
  for(int j=0;j<5;j++)cuff(hand,last,.65f+j*.043f,.036f,j%2?mt:hue1);
 }
}
