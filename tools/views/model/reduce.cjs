const fs=require('fs');
for(let i=0;i<4;i++){
 const d='model/'+i+'/';let base=i?'../mock/faction'+i:'../game/model';
 let s=fs.readFileSync(base+'/forms.h','utf8').replace('scale=1){','scale=1){n=min(n,22);')
 .replace('float roll=0){\n U prev;',`float roll=0){
 float size=max(radius.x,max(radius.y,radius.z))*ob.size;
 if(size<.010f)return;
 n=min(n,size<.04?5:size<.10?7:size<.16?9:13);steps=min(steps,size<.04?3:size<.10?4:size<.16?6:8);
 U prev;`)
 .replace('int segments=3){','int segments=3){if(*max_element(radii.begin(),radii.end())*ob.size<.006f)return;n=min(n,n>16?10:6);segments=min(segments,2);')
 .replace('int sides=8){','int sides=8){if(thick*ob.size<.006f)return;n=min(n,radius<.11f?10:17);sides=min(sides,5);')
 .replace('if(closepiece){','if(false){').replace('int n=36){','int n=36){n=min(n,18);');
 fs.writeFileSync(d+'forms.h',s);
 let src=fs.readFileSync(d+'sprites.cpp','utf8');
 src=src.slice(0,src.indexOf(' g.upload();'))+' writeModel(white,role);\n}\n'+src.slice(src.indexOf('int main('));
 src=src.replace('void renderFrame(', '#include "../pack.cpp"\nvoid renderFrame(').replace('rtcNewDevice("threads=6")','rtcNewDevice("threads=2")');
 fs.writeFileSync(d+'export.cpp',src)
}
