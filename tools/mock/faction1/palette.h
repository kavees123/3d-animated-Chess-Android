V ink(int m,V p,V n,V d){
 if(m==ACCENT)return flareMat[style]*.55f;
 if(m==LINING)return secondary[style]*.28f;
 if(m==NIGHT)return {.003,.002,.008};
 if(m==CRYSTAL||m==FROZEN)return V(.05,.44,.792)+V(.21,.29,.57)*sat(n.z)+V(.054,.184,.228)*abs(n.x);
 if(m==VINE)return V(.051,.339,.084);
 if(m==PALE)return V(.774,.775,.662);
 if(m==ROSEBUD)return V(1.28,.038,.088);
 if(m==PINK)return V(1.37,.105,.541);
 if(m==FEATHER)return V(1.0,.806,.43);
 if(m==SHADOW)return V(.006,.008,.008);
 if(m==GOLD)return style==4?palladium*.72f:style==2?V(.58,.748,.77):V(.826,.477,.119);
 if(m==BRONZE)return style==2?V(.23,.364,.483):style==4?V(.41,.367,.458):V(.493,.216,.054);
 return m==STONE?primary[style]:secondary[style];
}
