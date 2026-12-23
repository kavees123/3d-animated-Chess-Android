struct Pos { int16_t x,y,z;int8_t nx,ny,nz;uint8_t ao,paint,pad;};
void writeModel(bool white,char role1){
 g.upload();rtcCommitScene(sc);
 map<pair<U,int>,int> memo;
 vector<Pos> rows;
 vector<U> indexes;
 vector<V> norms;
 vector<V> coords;
 float ceiling=0,spread=0,rbase=0;
 auto append=[&](U t,int m,V sn){
    V p=g.vs[t],n=g.ns[t];
    bool hard=len2(n)<.00001f;
    if(hard)n=sn;else n=norm(n);
    auto k=make_pair(t,m);
    if(!hard&&memo.count(k)){indexes.push_back(memo[k]);return;}
    if(!hard)memo[k]=rows.size();
    indexes.push_back(rows.size());
    Pos pt;
    pt.x=lround(p.x*540);pt.y=lround(p.y*540);pt.z=lround(p.z*540);
    pt.nx=lround(n.x*65);pt.ny=lround(n.y*65);pt.nz=lround(n.z*65);
    pt.paint=m;pt.ao=0;pt.pad=0;
    rows.push_back(pt);norms.push_back(n);coords.push_back(p);
    ceiling=max(ceiling,p.z);spread=max(spread,max(abs(p.x),abs(p.y)));
    if(p.z<.159)rbase=max(rbase,len(p-Z*p.z));
 };
 for(size_t i=0;i<g.fs.size();i++){
  auto f=g.fs[i]; V p=g.vs[f.a],q=g.vs[f.b],r=g.vs[f.c],n=cross(q-p,r-p);
  if(len2(n)<1e-12)continue;
  int m=g.mats[i];n=norm(n);append(f.a,m,n);append(f.b,m,n);append(f.c,m,n);
 }
 #pragma omp parallel for
 for(int i=0;i<(int)rows.size();i++){
  V p=coords[i],n=norms[i],a=norm(cross(n,abs(n.z)<.83?Z:X)),b=cross(n,a);
  int sum=0;
  for(int j=0;j<10;++j){
   float t=(j+.4)/10.f,cosine=sqrtf(t),angle=j*2.39996f;
   V ray=cosine*n+sqrtf(1-t)*(a*cosf(angle)+b*sinf(angle));
   if(shadow(p+n*.003f,ray,.32f))sum++;
  }
  rows[i].ao=10-sum;
 }
 cerr<<court<<' '<<white<<role1<<' '<<rows.size()<<" verts, "<<indexes.size()/3<<" tris, "<<ceiling<<" high "<<spread<<" half-width, base "<<rbase<<'\n';
 if(rows.size()>=65535){cerr<<"TOO MANY VERTICES!";exit(2);}
 auto put=[&](U x){fwrite(&x,4,1,stdout);};
 put(rows.size());put(indexes.size());
 float hdr[]={hue.x,hue.y,hue.z,ceiling,spread,rbase};
 fwrite(hdr,4,6,stdout);
 fwrite(rows.data(),sizeof(Pos),rows.size(),stdout);
 for(auto idx:indexes){uint16_t v=idx;fwrite(&v,2,1,stdout);}
 rtcReleaseScene(sc);
}
