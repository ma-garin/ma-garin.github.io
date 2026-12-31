// ---- 3D版：写実寄りの陰影 ----
var LIN = `vec3 li(vec3 c){return pow(max(c,0.),vec3(2.2));}
`;
var FOL_VS = NOISE + `
layout(location=0) in vec3 aP;layout(location=1) in vec4 aN;layout(location=2) in vec4 aC;layout(location=3) in vec2 aU;
layout(location=4) in vec4 iA;layout(location=5) in vec4 iB;
uniform mat4 uVP;uniform float uT,uWind,uRange,uGrass;uniform vec3 uOff,uHero,uEyeP;uniform vec4 uHole;uniform vec3 uPal[24];uniform vec3 uCamP;out float vNear;
out vec3 vN;out vec4 vC;out float vAO;out vec2 vU;out vec3 vL;out float vTop;
void main(){
 float c=cos(iA.w),s=sin(iA.w);vec3 p=aP*vec3(iB.x,iB.y,iB.x);p=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);
 vec3 n=vec3(aN.x*c+aN.z*s,aN.y,-aN.x*s+aN.z*c),b=iA.xyz+uOff;float fx=aC.a;
 float gu=vn(b.xz*.16+vec2(uT*.55,uT*.2)),ph=b.x*.7+b.z*.5;
 float bend=(sin(uT*1.6+ph)*.5+gu*1.5-.35)*uWind;
 if(uGrass>.5){
  float d=length(b.xz-uEyeP.xz),k=1.-smoothstep(uRange*.7,uRange,d);p*=k;p.y*=1.-.62*step(.8,uPal[1].b);
  p.x+=bend*fx*.09*(.4+aP.y*3.);p.z+=sin(uT*2.3+ph*1.7)*fx*.02;
  vec2 h=(b.xz+p.xz)-uHero.xz;float r=length(h),q=smoothstep(.62,.08,r)*step(abs(uHero.y-b.y),1.);p.xz+=normalize(h+1e-4)*q*fx*.3;p.y*=1.-q*.62;
 }else{p.x+=(bend*.035*p.y+sin(uT*3.1+aP.x*9.+ph)*.012)*fx*min(uWind,2.);p.y+=sin(uT*2.7+aP.z*8.+ph)*.008*fx;}
 vec3 w=p+b;
 if(uHole.z>0.){vec2 e=abs(b.xz-uHole.xy)-uHole.zw;float m=uGrass>.5?0.:.75;if(e.x<m&&e.y<(uGrass>.5&&b.z>uHole.y?1.05:m)||(uGrass<.5&&e.x<m&&b.z>uHole.y&&e.y<3.4))w=vec3(0.,-99.,0.);}
 vL=aP;vU=aU;vAO=max(aN.w,0.);vN=n;vTop=iB.w;
 vec3 col=aC.rgb;
 if(aU.x<-5.5)col=mix(uPal[0]*vec3(.2,.3,.27),uPal[1]*vec3(.5,.8,.5),aU.y*(.5+.6*aC.g))*(.85+.3*vn(b.xz*.9));
 else if(aU.x<-3.5){if(aU.x>-4.5){float q=fract(iB.w*5.3);col*=q<.3?vec3(.96,.93,.88):q<.52?vec3(.93,.3,.12):q<.74?vec3(.55,.42,.88):q<.88?vec3(.95,.74,.18):vec3(.93,.5,.62);}}
 else if(aU.x<-2.5){vec3 g0=uPal[0]*vec3(.36,.36,.3),g1=mix(uPal[1]*vec3(.98,.92,.72),uPal[1],step(.8,uPal[1].b));float dr=smoothstep(.5,.62,aC.r);col=mix(mix(g0,g1,aU.y*(.55+.6*aC.g)),vec3(.66,.58,.34),dr*.55)*(.78+.5*vn(b.xz*.6));}
 vC=vec4(col*(1.+(iB.w-.5)*.26),fx);
 if(aU.x<-2.5)vC.rgb*=.9+.34*gu*aU.y;vNear=uGrass>.5?9.:distance(w,uCamP);
 gl_Position=uVP*vec4(w,1.);
}`;
var FOL_FS = NOISE + `
in vec3 vN;in vec4 vC;in float vAO;in vec2 vU;in vec3 vL;in float vTop;
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;uniform sampler2D uLeaf;uniform vec4 uCut;uniform vec3 uTint;in float vNear;uniform float uFr;
void main(){
 ivec2 dq=ivec2(gl_FragCoord.xy)+ivec2(int(uFr)*3,int(uFr)*5);if(vNear<3.4&&bay(dq)>smoothstep(2.1,3.4,vNear))discard;
 if(uCut.z>0.){vec2 d=gl_FragCoord.xy-uCut.xy;d.y*=.8;float r=length(d)/uCut.z;if(gl_FragCoord.z<uCut.w&&r<1.&&bay(dq)>r*r*r*.95+.03)discard;}
 vec3 c=vC.rgb,n=normalize(vN);float mat=.75;
 if(vU.x>-.5){vec4 t=texture(uLeaf,vU);if((t.a-.42)/max(fwidth(t.a),.0001)+.5<.5)discard;vec3 q=t.rgb/max(t.a,.5);if(vC.r>.88&&min(q.r,min(q.g,q.b))>.72)q*=fract(vTop*7.)<.4?vec3(1.,.96,.9):fract(vTop*7.)<.7?vec3(1.,.62,.7):vec3(.72,.66,1.);c*=vC.r>.88?q:q*1.42;}
 else if(vU.x>-2.5){float a=vU.x*18.85;float r=vn(vec2(a*2.6+vn(vL.xz*9.),vL.y*5.))*.6+vn(vec2(a*6.,vL.y*16.))*.4;c*=.45+1.*r;n=normalize(n+vec3(0.,0.,(r-.5)*.8));mat=.1;c=mix(c,vec3(.2,.27,.1),smoothstep(.55,.75,vn(vL.xy*5.+3.))*.5*step(vL.y,.7));}
 if(!gl_FrontFacing&&vU.x<-2.5)n.xz=-n.xz;
 o0=vec4(c*uTint*mix(.3,1.,vAO),0.);o1=vec4(n*.5+.5,mat);
}`;
var FOLD_FS = `in vec2 vU;uniform sampler2D uLeaf;void main(){if(vU.x>-.5&&texture(uLeaf,vU).a<.42)discard;}`;
// 地面：素材ごとに色と高さを出し、高さから細かな凹凸を起こす。隣どうしは高さで混ぜる
var TERR3_VS = `
layout(location=0) in vec3 aP;layout(location=1) in vec4 aN;layout(location=2) in vec4 aC;
uniform mat4 uVP;uniform vec3 uOff;out vec3 vN;out vec3 vW;out float vAO;flat out float vM;out vec3 vG;
void main(){vW=aP;vG=aP+uOff;vN=aN.xyz;vAO=max(aN.w,0.);vM=aC.x*255.;gl_Position=uVP*vec4(vG,1.);}`;
function terr3(src) {
  // もとの塗り分けは、書きかえていない素材のために残す
  const a = src.indexOf("void main(){"), b = src.indexOf(" if(t==1||t==2||t==6||t==21){ // 草"), e = src.indexOf(" if((t==30||t==33");
  const head = src.slice(0, a).replace("flat in float vM;", "flat in float vM;in vec3 vG;uniform float uDim;uniform vec4 uHole;uniform vec4 uClip;"), old = src.slice(b, e);
  return head.replace('t==4||t==5','t==5') + `
float f5(vec2 p){float a=0.,w=.516;for(int i=0;i<4;i++){a+=vn(p)*w;p=p*2.03+17.1;w*=.5;}return a;}
float NR=1.;float GL=0.,MT=0.;
vec4 oldS(int t,vec2 p,vec3 n){float gl=0.,mat=0.;vec3 c=vec3(0.);float r1=.5+(vn(p*46.)-.5)*.5,r2=h21(floor(p*90.)+3.1);
#define SMOOTH
${old}
 GL=gl;MT=mat;return vec4(c,vn(p*21.)*.3+dot(c,vec3(.3))*.7);}
vec4 S(int t,vec2 p,vec3 n){
 float a=f5(p*.55),b=f5(p*3.1+4.),d=vn(p*31.),e=vn(p*73.);
 if(t==40){float q=f5(p*.9),z=f5(p*3.7);vec3 g=mix(uPal[0]*vec3(.2,.24,.18),uPal[1]*vec3(.42,.5,.34),q*.55+z*.45);return vec4(g*(.7+.5*d),z);}
 if(t==1||t==2||t==6){vec3 g=mix(uPal[0]*vec3(.4,.38,.32),uPal[1]*vec3(.55,.52,.4),smoothstep(.3,.62,a*.6+b*.45));float sn=step(.8,uPal[1].b);g=mix(g,uPal[1]*(.72+.16*b),sn);
  g=mix(g,uPal[3]*vec3(.62,.58,.5),smoothstep(.6,.76,f5(p*1.2+9.))*.16*(1.-sn));g*=.72+.42*d*(.5+e);return vec4(g,.45+.3*b+.25*d);}
 if(t==3){vec3 c=mix(uPal[3]*vec3(.8,.76,.7),uPal[4]*vec3(.88,.85,.8),.62+.38*smoothstep(.3,.66,a*.5+b*.55));float h=.35+.4*b+.12*d;
  vec2 v=vor(p*6.3);float s=h21(floor(p*2.1)+2.),k=smoothstep(.34,.18,v.x)*step(.66,vn(p*2.7+8.));c=mix(c,mix(uPal[7],uPal[8],s)*vec3(.8,.74,.66)*(.72+.35*e),k*.7);h+=k*.3;
  float g1=.5,g2=.5,g3=.5;if(NR>.0){g1=mix(.5,f5(p*17.),NR);g2=mix(.5,vn(p*140.),NR);g3=mix(.5,vn(p*260.),NR);}c*=(.8+.3*d*(.6+.6*e))*(.72+.5*g1)*(.86+.18*g2+.1*g3);h+=.32*g1+.1*g2;c*=1.-.22*smoothstep(.45,.3,b);return vec4(c,h);}
 if(t==4||t==20){vec2 v=vor(p*2.5+vec2(f5(p*2.)*.2));float j=smoothstep(.03,.13,v.y);float id=h21(floor(p*1.75*3.)*0.+vec2(floor(v.x*0.)));vec2 g=floor(p*1.75+.5);
  vec3 c=mix(uPal[7],uPal[8],.25+.6*vn(p*1.3+g*.0))*vec3(.92,.9,.87);c*=.74+.3*b+.2*d*e;vec3 mo=mix(uPal[3]*.45,uPal[0]*.42,smoothstep(.4,.6,a));c=mix(mo,c,j);
  return vec4(c,j*(.75+.2*b)+.08*d);}
 if(t==5||t==18){float k=t==18?4.:3.,u=p.y*k,i=floor(u),f=fract(u),o=h21(vec2(i,2.))*3.,x=p.x*.45+o,s=h21(vec2(i,floor(x)));
  float w=f5(vec2(p.x*1.1+s*30.,u*4.+s*9.)),gr=sin((w*9.+u*3.+s*6.)*4.)*.5+.5,fi=vn(vec2(p.x*9.,p.y*150.));vec3 c=mix(uPal[9],uPal[10],.15+s*.6)*vec3(.9,.8,.68);c*=.66+.26*gr+.3*fi;
  float ed=smoothstep(0.,.045,f)*smoothstep(1.,.955,f)*smoothstep(0.,.006,min(fract(x),1.-fract(x)));c*=mix(.25,1.,ed);MT=t==18?.2:.05;return vec4(c,ed*.8+fi*.07+gr*.05);}
 if(t==7||t==12){float r=sin(p.y*15.+p.x*3.+f5(p*1.1)*9.)*.5+.5;vec3 c=mix(uPal[5]*vec3(.74,.68,.58),uPal[6]*vec3(.78,.73,.65),smoothstep(.25,.7,a));c*=.82+.12*r+.18*d*e;vec2 v=vor(p*9.);c=mix(c,c*vec3(1.12,1.05,.95)*h21(floor(p*9.))+.08,smoothstep(.15,.08,v.x)*.6*step(.6,vn(p*3.)));float g2=.5,g3=.5;if(NR>.0){g2=mix(.5,vn(p*150.),NR);g3=mix(.5,vn(p*290.),NR);}c*=.86+.16*g2+.12*g3;return vec4(c,.3+.24*r+.1*d+.07*g2);}
 if(t==8){float h=f5(p*1.4);vec3 c=mix(uPal[5],uPal[6],.4+.6*h)*vec3(.8,.83,.87);c*=.93+.09*d;if(e>.93&&d>.6)GL=.06;return vec4(c,h*.8+.08*d);}
 if(t==10){vec3 c=mix(uPal[3]*.42,uPal[0]*.45,smoothstep(.4,.62,a));float w=smoothstep(.46,.38,b);c=mix(c*(.7+.5*d),uPal[18]*.2,w);MT=mix(.05,.25,w);return vec4(c,mix(.4+.4*b,.3,w));}
 if(t==14||t==15){vec3 c=mix(uPal[15],uPal[16],smoothstep(.25,.7,a*.6+b*.4))*.92;float cr=smoothstep(0.,.05,abs(f5(p*1.3+5.)-.47));c*=mix(.8,1.,cr)*(.8+.28*d+.1*e);float h=cr*.2+.4*b;
  if(t==15){vec2 v=vor(p*4.6);float k=smoothstep(.36,.2,v.x)*step(.4,vn(p*2.+3.));c=mix(c,mix(uPal[11],uPal[12],d)*.95,k);h+=k*.4;}return vec4(c,h);}
 if(t==16||t==17){vec2 i=floor(p),f=fract(p);float s=h21(i),ed=min(min(f.x,f.y),min(1.-f.x,1.-f.y)),j=smoothstep(.012,.05,ed);vec3 c=mix(uPal[15],uPal[16],.25+s*.45);float v=abs(f5(p*1.7+s*20.)-.5);c*=.8+.24*b;c=mix(c*1.16,c,smoothstep(0.,.05,v));c*=mix(.36,1.,j);MT=.2;float h=j;
  if(t==17){float q=smoothstep(0.,.035,abs(f5(p*2.1)-.5));c*=mix(.4,1.,q);h*=.5+.5*q;MT=.05;}return vec4(c,h*.8+.06*d);}
 return oldS(t,p,n);}
vec4 wallS(int t,vec3 n,out vec2 uv){
 float a=abs(n.x)>abs(n.z)?vW.z:vW.x;vec2 p=vec2(a,vW.y);uv=p;float b=f5(p*3.),d=vn(p*37.),e=vn(p*81.);
 if(t==32){vec3 c=mix(uPal[13],uPal[14],.35+.4*b)*vec3(.93,.9,.85);c*=.9+.1*d+.05*e;float h=.5+.2*b+.05*d;
  if(vW.y<.5){float f=fract(a*4.),ed=smoothstep(0.,.05,f)*smoothstep(1.,.95,f),g=vn(vec2(a*60.,vW.y*4.));c=mix(uPal[9],uPal[10],.2+.3*h21(vec2(floor(a*4.),1.)))*(.62+.4*g)*mix(.3,1.,ed)*vec3(.92,.82,.7);h=ed*.8+.1*g;MT=.15;}
  if(vW.y>.5&&vW.y<.57||vW.y>1.58){c=uPal[10]*vec3(.78,.66,.52)*(.75+.3*vn(vec2(a*5.,vW.y*70.)));h=1.;MT=.15;}if(vW.y<.09){c=uPal[9]*.55*(.8+.3*d);h=1.;}return vec4(c,h);}
 if(t==31||t==36){vec2 u=vec2(a*(t==31?2.2:1.5),vW.y*(t==31?4.4:2.9));u.x+=step(1.,mod(floor(u.y),2.))*.5;u+=(vec2(vn(p*6.),vn(p*6.+9.))-.5)*.16;vec2 i=floor(u),f=fract(u);float s=h21(i),j=smoothstep(0.,.1,f.x)*smoothstep(1.,.92,f.x)*smoothstep(0.,.14,f.y)*smoothstep(1.,.88,f.y);
  vec3 c=mix(uPal[13],uPal[14],.1+s*.7)*(.66+.4*b+.2*d*e);c=mix(uPal[13]*.38,c,j);c=mix(c,uPal[0]*vec3(.5,.5,.35),smoothstep(.5,.68,f5(p*2.+7.))*smoothstep(.9,.1,vW.y)*.7);return vec4(c,j*(.7+.3*b));}
 if(t==38){float u=a*4.,i=floor(u),f=fract(u);float g=vn(vec2(u*9.,vW.y*3.+i*7.)),ed=smoothstep(0.,.07,f)*smoothstep(1.,.93,f);return vec4(mix(uPal[9],uPal[10],h21(vec2(i,3.)))*(.6+.45*g)*mix(.35,1.,ed)*vec3(.95,.86,.74),ed+.15*g);}
 return vec4(-1.);}
void main(){
 if(uHole.z>0.){vec2 h=abs(vG.xz-uHole.xy)-uHole.zw;if(max(h.x,h.y)<0.)discard;}
 if(uClip.z>0.){vec2 h=abs(vG.xz-uClip.xy)-uClip.zw;if(max(h.x,h.y)>0.)discard;}
 vec3 n=normalize(vN);vec2 p=vW.xz;vec4 s;NR=clamp(1.3-length(fwidth(vG))*28.,0.,1.);float bk=.055;
 if(vM>.5){int t=int(vM+.5);vec2 uv;
  if(t==13||t==30||t==41){ // 岩肌：三方向から貼る
   vec3 w=pow(abs(n),vec3(4.));w/=w.x+w.y+w.z;vec3 q=vW*vec3(1.,1.6,1.);float h=f5(q.zy*1.7)*w.x+f5(q.xz*1.7)*w.y+f5(q.xy*1.7)*w.z,g=f5(q.zy*7.)*w.x+f5(q.xz*7.)*w.y+f5(q.xy*7.)*w.z;
   float st=sin(vW.y*13.+h*11.)*.5+.5;vec3 c=mix(uPal[11],uPal[12],smoothstep(.25,.72,h*.6+st*.22+g*.25))*vec3(.94,.91,.87);c*=.58+.72*g;float cr=smoothstep(0.,.06,abs(h-.5));c*=mix(.62,1.,cr);
   if(t==41){vec2 v=vor(vec2((vW.x+vW.z)*3.1,vW.y*4.2));float k=smoothstep(.42,.3,v.x);c=mix(vec3(.45,.33,.22),vec3(.68,.54,.38),smoothstep(.25,.75,g*.7+h*.3))*(.66+.5*g);c=mix(c,vec3(.66,.63,.57)*(.7+.45*g),k*.85);h+=k*.5;}
   if(t==13){float top=smoothstep(.62,.86,n.y+g*.2-.1);c=mix(c,mix(uPal[0]*.5,uPal[1]*.66,g),top*(1.-step(.5,uPal[22].r)));if(uPal[22].r>.5)c=mix(c,uPal[23],smoothstep(.45,.7,n.y+g*.3-.1));}
   s=vec4(c,h*.9+g*.7+cr*.2);bk=.1;}
  else if(abs(n.y)<.5&&(s=wallS(t,n,uv)).r>=0.)bk=.03;
  else if(t==37){s=vec4(mix(uPal[9],uPal[10],.3)*vec3(.7,.58,.46)*(.7+.4*vn(p*vec2(6.,60.))),.5);}
  else if(t==32||t==38||t==31||t==36)s=S(t==32||t==38?5:4,p,n);
  else s=t<24||t==40?S(t,p,n):oldS(t,p,n);
 }else{
  int t=tt(p);
  if(built(t)){s=S(t,p,n);bk=t==4||t==20?.045:.02;}
  else{vec2 q=p-.5+(vec2(f5(p*2.3),f5(p*2.3+40.))-.5)*.75,i=floor(q),f=smoothstep(.22,.78,fract(q));int T[4];T[0]=tt(i+.5);T[1]=tt(i+vec2(1.5,.5));T[2]=tt(i+vec2(.5,1.5));T[3]=tt(i+1.5);float W[4];W[0]=(1.-f.x)*(1.-f.y);W[1]=f.x*(1.-f.y);W[2]=(1.-f.x)*f.y;W[3]=f.x*f.y;
   for(int k=0;k<4;k++)if(built(T[k]))T[k]=t;
   for(int k=0;k<4;k++)for(int j=0;j<k;j++)if(T[k]==T[j]||(T[k]<3&&T[j]<3)){W[j]+=W[k];W[k]=0.;break;}
   float sum=0.;s=vec4(0.);for(int k=0;k<4;k++)if(W[k]>.02){vec4 z=S(T[k],p,n);float w=pow(W[k]*(.35+z.w),3.);s+=z*w;sum+=w;}s/=max(sum,1e-6);}
 }
 { int wt=int(vM+.5);if(wt==30||wt==33||wt==34||wt==35)s.rgb*=mix(.92,.3,smoothstep(.45,.85,n.y)*smoothstep(.35,.9,vW.y)); }
 // 高さから法線を起こす。遠くでは弱める
 vec3 dx=dFdx(vG),dy=dFdy(vG);float px=length(dx)+length(dy);float hx=dFdx(s.w)*bk,hy=dFdy(s.w)*bk;vec3 r1=cross(dy,n),r2=cross(n,dx);float det=dot(dx,r1);vec3 g=sign(det)*(hx*r1+hy*r2);n=normalize(mix(n,normalize(abs(det)*n-g+n*1e-9),clamp(1.25-px*9.,0.,1.)));
 vec3 c=s.rgb*mix(.4,1.,vAO)*uDim;
 o0=vec4(c,GL);o1=vec4(n*.5+.5,MT);
}`.replace("#define SMOOTH\n", "");
}
// 人物・生きもの・建物：骨で動く前の形にそって、布・毛・木・瓦の細かなむらを足す
function model3(vs, fs) {
  vs = vs.replace("out vec3 vW;\nvoid main(){\n vec3 p=aP,n=aN.xyz;", "out vec3 vW;out vec3 vR;out vec3 vRn;uniform vec3 uOff;uniform vec4 uHole;\nvoid main(){\n vec3 p=aP,n=aN.xyz;vR=aP;vRn=aN.xyz;")
    .replace("vec4 w=vec4(p+iA.xyz,1.);", "vec4 w=vec4(p+iA.xyz+uOff,1.);if(uHole.z>0.){vec2 e=abs(iA.xz+uOff.xz-uHole.xy)-uHole.zw;if(e.x<.6&&e.y<.6||e.x<.6&&iA.z+uOff.z>uHole.y&&e.y<3.)w.y=-99.;}");
  fs = fs.replace("uniform vec4 uCut", "uniform float uFr;uniform vec4 uCut").replace('if(uCut.z>0.){','if(uCut.z>0.&&vW.y>.4){').replace("in vec3 vW;", "in vec3 vW;in vec3 vR;in vec3 vRn;uniform float uKind;uniform float uLift;uniform vec4 uClip;\nfloat t3(vec3 p,vec3 w){return vn(p.zy)*w.x+vn(p.xz)*w.y+vn(p.xy)*w.z;}")
    .replace("float b=bay(ivec2(gl_FragCoord.xy));", `float b=bay(ivec2(gl_FragCoord.xy)+ivec2(int(uFr)*3,int(uFr)*5));if(vW.y>uLift)discard;
 if(uClip.z>0.){vec2 h=abs(vW.xz-uClip.xy)-uClip.zw;if(max(h.x,h.y)>.15)discard;}`)
    .replace(" o0=vec4(c,", ` vec3 N=normalize(vN),rn=normalize(vRn),w3=pow(abs(rn),vec3(4.));w3/=w3.x+w3.y+w3.z;float hg=0.,bk=.012;
 if(uKind>.5&&rn.y>.3&&vR.y>.95&&abs(rn.x)<.5){ // 屋根瓦
  float sl=vR.y*1.3/max(.35,length(vec2(rn.y,rn.z)))*1.2,row=floor(sl*6.),fy=fract(sl*6.),fx=fract(vR.x*5.+mod(row,2.)*.5),id=h21(vec2(row,floor(vR.x*5.+mod(row,2.)*.5)));hg=(1.-fy)*.7+smoothstep(0.,.1,fx)*smoothstep(1.,.9,fx)*.35;c*=(.62+.5*id)*mix(.5,1.,smoothstep(0.,.09,min(fx,1.-fx)))*mix(1.05,.72,smoothstep(.75,1.,fy))*(.85+.3*vn(vR.xz*40.));bk=.035;}
 else if(uMat<.3){float g=t3(vR*13.,w3),k=t3(vR*47.,w3);c*=.8+.2*g+.2*k;hg=g*.5+k*.5;bk=uKind>.5?.016:.008;c=mix(c,c*vec3(.8,.76,.66),smoothstep(.45,0.,vR.y)*.45);}
 else{float g=t3(vR*vec3(38.,15.,38.),w3),k=t3(vR*90.,w3);c*=.95+.07*g+.03*k;hg=g*.6+k*.4;bk=.0022;}
 vec3 dx=dFdx(vW),dy=dFdy(vW);float px=length(dx)+length(dy);vec3 r1=cross(dy,N),r2=cross(N,dx);float det=dot(dx,r1);vec3 gg=sign(det)*(dFdx(hg)*r1+dFdy(hg)*r2)*bk;N=normalize(mix(N,normalize(abs(det)*N-gg+N*1e-9),clamp(1.2-px*14.,0.,1.)));
 o0=vec4(c,`).replace("normalize(vN)*.5+.5,uMat", "N*.5+.5,uMat");
  return [vs, fs];
}
// 光：線形の明るさで計算する。葉は光を透かし、肌や毛はやわらかく回りこむ
var LIGHT3_FS = LIGHT_FINE_FS.replace("for(int i=0;i<10;i++){float t=(float(i)+.5)/10.", "for(int i=0;i<6;i++){float t=(float(i)+.5)/6.").replace("return a/10.;", "vec2 ed=smoothstep(vec2(0.),vec2(.08),min(q.xy,1.-q.xy));return mix(1.,a/6.,ed.x*ed.y);").replace("for(int i=0;i<9;i++)", "for(int i=0;i<6;i++)").replace("(float(i)+.5)/9.", "(float(i)+.5)/6.").replace("1.-oc/9.", "1.-oc/6.").replace("float ign(", LIN + "uniform float uFr;float ign(").replace(/void main\(\)\{[\s\S]*$/, `void main(){
 ivec2 ip=ivec2(gl_FragCoord.xy);float d=texelFetch(tD,ip,0).r;
 if(d>=.99999){o=vec4(0.);return;}
 vec4 c=texelFetch(tC,ip,0),nn=texelFetch(tN,ip,0);vec3 n=normalize(nn.xyz*2.-1.);float mat=nn.w;bool ch=mat>.4&&mat<.6,lf=mat>.7;
 vec3 P=wpos(vU,d),V=normalize(uEye-P),A=li(c.rgb);float j=ign(gl_FragCoord.xy+5.588238*uFr);
 float ao=uAO>0.?ssao(P,n,j):1.;if(lf)ao=mix(1.,ao,.6);
 vec3 up=li(uAmbU)*1.62,dn=li(uAmbD)*vec3(1.2,1.2,1.02),L=mix(dn,up,n.y*.5+.5)*ao*mix(.72,1.,ao);
 vec3 sc=li(uSunC)*3.1;float ndl=dot(n,uSun.xyz),wr=ch?.22:lf?.3:0.,dif=clamp((ndl+wr)/((1.+wr)*(1.+wr)),0.,1.);
 float sh=(ndl>-wr||lf)?shadow(P,n,j):0.;vec3 D=sc*dif*sh;
 float ro=ch?.52:lf?.5:mat>.12?.32:.8;float sp0=ch?.045:lf?.05:mat>.12?.05:.025;
 vec3 H=normalize(uSun.xyz+V);float nh=max(dot(n,H),0.),nv=max(dot(n,V),.02),a2=ro*ro;a2*=a2;float dg=a2/(3.1416*pow(nh*nh*(a2-1.)+1.,2.)),fr=sp0+(1.-sp0)*pow(1.-max(dot(V,H),0.),5.);
 vec3 SP=sc*dg*fr*.3*max(ndl,0.)*sh;
 vec3 S=vec3(0.);
 for(int i=0;i<uNL;i++){vec3 v=uL[i].xyz-P;float r=uL[i].w,dd=dot(v,v);if(dd>r*r)continue;float a=1.-dd/(r*r);a*=a;a*=1.6/(1.+dd*.6);v=normalize(v);float q=dot(n,v),nl=clamp((q+wr+.1)/(1.1+wr),0.,1.);vec3 lc=li(uLC[i].rgb)*2.4;S+=lc*(a*nl);SP+=lc*a*pow(max(dot(n,normalize(v+V)),0.),mix(40.,10.,ro))*sp0*4.*step(0.,q);}
 L+=D+S*(.5+.5*ao);
 vec3 col=A*L+SP*uSpec*2.2;
 if(lf){float bt=pow(clamp(dot(-V,uSun.xyz)*.5+.5,0.,1.),2.);col+=A*vec3(.95,.95,.5)*sc*sh*(.16+.5*bt)*clamp(.5-ndl*.5,0.,1.);}
 float f5=pow(1.-nv,4.);col+=li(uAmbU)*f5*(ch?.16:mat>.12&&!lf?.3:.05)*ao;
 if(ch){float tr=smoothstep(-.35,.05,ndl)*(1.-smoothstep(.05,.45,ndl));col+=A*vec3(1.,.45,.3)*sc*sh*tr*.1;}
 col+=A*c.a*5.;
 o=vec4(col,c.a);
}`);
var COMP3_FS = NOISE + VIEW + LIGHTS + LIN + `
in vec2 vU;out vec4 o;uniform sampler2D tL;uniform float uT;
uniform vec4 uWater;uniform vec3 uWA,uWB,uFoam;uniform vec4 uFog;uniform vec3 uFogC;uniform vec3 uSkyA,uSkyB,uSunC;uniform vec4 uSun;uniform vec4 uStar;uniform vec3 uVoid;uniform vec4 uMist;
float f5(vec2 p){float a=0.,w=.5;for(int i=0;i<5;i++){a+=vn(p)*w;p=mat2(1.6,1.2,-1.2,1.6)*p+7.7;w*=.5;}return a;}
vec3 sky(vec3 v){
 float h=max(v.y,0.),md=max(dot(v,uSun.xyz),0.);vec3 A=li(uSkyA),B=li(uSkyB);vec3 c=mix(B,A,1.-exp(-h*5.2));c=mix(c,B*1.05,exp(-h*16.)*.6);
 if(uStar.z>1.5){vec3 sc=li(uSunC)*3.;c+=sc*(pow(md,7.)*.06+pow(md,48.)*.16+pow(md,420.)*.6);c+=sc*14.*smoothstep(.99955,.99975,md);
  if(v.y>-.01){vec2 q=v.xz/(h+.13);vec2 m=q*.62+vec2(uT*.008+uStar.w,uT*.003);float d=f5(m),cv=smoothstep(.5,.72,d);float s=f5(m+uSun.xz*.16);float lit=clamp(.5+(d-s)*3.4,0.,1.);
   vec3 cc=mix(B*.52+A*.18,sc*.46+B*.5,lit)*mix(1.,.72,cv);cc+=sc*pow(md,10.)*.5*(1.-cv);c=mix(c,cc,cv*smoothstep(.015,.2,h)*.95);}
 }
 return c;}
float wh(vec2 q,float t){float a=0.,w=.5;mat2 m=mat2(.8,.6,-.6,.8);for(int i=0;i<4;i++){a+=(1.-abs(vn(q+vec2(t,t*.4))*2.-1.))*w;q=m*q*1.93+3.1;t*=-1.13;w*=.47;}return a;}
float cau(vec2 p,float t){float a=vn(p*2.6+vec2(t*.5,t*.3)),b=vn(p*2.9+vec2(-t*.4,t*.45)+a);return pow(1.-abs(b*2.-1.),7.)+.5*pow(1.-abs(vn(p*5.3-t*.4+a)*2.-1.),8.);}
void main(){
 ivec2 ip=ivec2(gl_FragCoord.xy);float d=texelFetch(tD,ip,0).r;bool bg=d>=.99999;
 vec3 P=wpos(vU,min(d,.9999)),V=uCam.x>.5?uDir:normalize(P-uEye);
 bool key=uStar.x==0.&&uStar.z==0.;
 vec3 c=bg?(uStar.z>1.5?sky(V):uCam.x>.5||uFog.x>0.||uMist.w>0.?li(uVoid):sky(V)):texelFetch(tL,ip,0).rgb;
 float wl=uWater.y;bool wet=false;vec3 W=P;
 if(uWater.x>.5&&V.y<-.001&&(P.y<wl||bg)){
  W=uEye+V*((wl-uEye.y)/V.y);wet=true;float dist=length(W-uEye),lod=clamp(16./dist,.06,1.);vec2 q=W.xz;float t=uT;
  vec2 e=vec2(.05+dist*.002,0.);float h0=wh(q*.85,t*.33),hx=wh((q+e.xy)*.85,t*.33),hz=wh((q+e.yx)*.85,t*.33);vec3 n=normalize(vec3((h0-hx)*.42*lod,e.x*3.1,(h0-hz)*.42*lod));
  vec2 ru=vU+n.xz*vec2(.07,.09)*lod;float rd=texture(tD,ru).r;vec3 RP=wpos(ru,rd);bool ok=rd<.99999&&RP.y<wl;if(!ok){RP=P;ru=vU;}
  float th=bg&&!ok?9.:length(RP-W)*.62+max(wl-RP.y,0.)*.6;vec3 und=bg&&!ok?vec3(0.):texture(tL,ru).rgb;
  vec3 sc=li(uSunC)*3.;und*=1.+cau(RP.xz*1.15+n.xz,t)*1.5*exp(-max(wl-RP.y,0.)*.9)*lod;
  vec3 ab=mix(vec3(1.75,.36,.24),vec3(1.1,.4,.34),.3);vec3 deep=li(uWB)*(.42+.3*max(uSun.y,0.));
  vec3 T=exp(-ab*th);vec3 body=mix(li(uWA)*.62,deep,1.-exp(-th*.62));vec3 wc=und*T+body*(1.-exp(-th*.95));
  vec3 R=reflect(V,n);R.y=abs(R.y)+.01;R=normalize(R);vec3 rc=sky(R);if(uStar.z<1.5)rc=li(uFogC)*.6;
  float st=.2+dist*.012;vec3 s=W;for(int i=0;i<20;i++){s+=R*st;st*=1.11;vec4 h=uVP*vec4(s,1.);vec3 z=h.xyz/h.w*.5+.5;if(z.x<0.||z.x>1.||z.y<0.||z.y>1.)break;float sd=texture(tD,z.xy).r,df=lin(z.z)-lin(sd);if(df>0.&&df<st*3.+.25){vec3 HP=wpos(z.xy,sd);if(HP.y>wl+.02&&sd<.99999){vec2 ed=smoothstep(vec2(0.),vec2(.08),z.xy)*smoothstep(vec2(1.),vec2(.92),z.xy);rc=mix(rc,texture(tL,z.xy).rgb,ed.x*ed.y);}break;}}
  float fr=.02+.98*pow(1.-max(dot(-V,n),0.),5.);wc=mix(wc,rc,clamp(fr,0.,1.));
  vec3 H=normalize(uSun.xyz-V);wc+=sc*pow(max(dot(n,H),0.),mix(160.,520.,lod))*3.2;
  for(int i=0;i<uNL;i++){vec3 v=uL[i].xyz-W;float r=uL[i].w*1.8,dd=dot(v,v);if(dd>r*r)continue;float a=1.-dd/(r*r);wc+=li(uLC[i].rgb)*(pow(max(dot(R,normalize(v)),0.),40.)*4.*a);}
  // 寄せては返す泡
  if(!bg){float dp=wl-P.y,sw=sin(t*.7+vn(q*.35)*6.)*.5+.5,f=f5(q*3.3+n.xz*2.+t*.08);float l1=smoothstep(.05+.08*sw,.0,dp)*smoothstep(.32,.6,f+.18),l2=smoothstep(.07,.0,abs(dp-.2-.22*sw))*smoothstep(.45,.66,f);wc=mix(wc,(sc*max(uSun.y,0.)*.62+li(uSkyB)*.35+.05),clamp(l1*.95+l2*.6,0.,1.)*.9);}
  c=wc;
 }
 vec3 F=wet?W:P;float z=bg&&!wet?400.:length(F-uEye);
 if(uFog.x>0.&&!bg&&uFog.y<30.){float nz=f5(F.xz*uFog.z+uT*uFog.w*.6),a=clamp(uFog.x*exp(-max(F.y,0.)*uFog.y)*(.3+1.2*smoothstep(.3,.75,nz)),0.,.85);c=mix(c,li(uFogC)*.8,a);}
 // 空気遠近
 if(uMist.w>0.&&(!bg||wet)){float a=1.-exp(-max(z-uMist.w,0.)*.0085);vec3 mc=uStar.z>1.5?sky(normalize(vec3(V.x,.03,V.z)))*.86:li(uMist.rgb);c=mix(c,mc,clamp(a,0.,.97));}
 o=vec4(c,1.);
}`;
var toLin = (s, a, b) => { if (!s.includes(a)) throw new Error("shader patch: " + a); return s.replace(a, b); };
var PART3_FS = toLin(PART_FS, "void main(){", LIN + "void main(){vec4 vC2=vec4(li(vC.rgb)*1.5,vC.a);").replace(/vC\.(rgb\*vC\.a|rgb\*a)/g, "vC2.$1").replace("vC2.rgb*vC.a", "vC2.rgb*vC2.a");
var BEAM3_FS = toLin(BEAM_FS, "vC.rgb*vC.a*n", "pow(max(vC.rgb,0.),vec3(2.2))*1.6*vC.a*n");
var FINAL3_FS = FINAL_FS.replace(/ c\*=uGrade;[\s\S]*? vec2 v=gl_FragCoord/, `
 c*=uGrade*uExpo;vec3 x=c;c=clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);c=pow(c,vec3(1./2.2));
 float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,uSat);c=clamp(c+(h21(gl_FragCoord.xy+fract(uT)*61.)-.5)*.018*(1.-g),0.,1.);
 vec2 v=gl_FragCoord`).replace("uniform float uWarp", "uniform float uExpo;uniform float uWarp").replace("*.92);}}else", "*.92);}\n vec2 e=.75/uRes;vec3 b4=(texture(tL,u+vec2(e.x,0.)).rgb+texture(tL,u-vec2(e.x,0.)).rgb+texture(tL,u+vec2(0.,e.y)).rgb+texture(tL,u-vec2(0.,e.y)).rgb)*.25;c=max(c+clamp(c-b4,-.06,.06)*.55,0.);}else");

// 時間方向のアンチエイリアス：毎フレーム画素の中で位置をずらし、前の絵と重ねて細い線のちらつきを消す
var TAA_FS = `
in vec2 vU;out vec4 o;uniform sampler2D tL,tD,tH;uniform mat4 uIVP,uPVP;uniform vec2 uRes;uniform float uReset;
vec3 tm(vec3 c){c=max(c,0.);return c/(1.+max(c.r,max(c.g,c.b)));}vec3 im(vec3 c){return c/max(1.-max(c.r,max(c.g,c.b)),.004);}
vec3 yc(vec3 c){return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0.,-.5)),dot(c,vec3(-.25,.5,-.25)));}vec3 cy(vec3 c){float t=c.x-c.z;return vec3(t+c.y,c.x+c.z,t-c.y);}
void main(){
 ivec2 ip=ivec2(gl_FragCoord.xy),mx=ivec2(uRes)-1;vec3 c=tm(texelFetch(tL,ip,0).rgb);
 vec3 m1=vec3(0.),m2=vec3(0.);float dm=1.;ivec2 bp=ip;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 q=clamp(ip+ivec2(x,y),ivec2(0),mx);vec3 s=yc(tm(texelFetch(tL,q,0).rgb));m1+=s;m2+=s*s;float d=texelFetch(tD,q,0).r;if(d<dm){dm=d;bp=q;}}
 vec4 w=uIVP*vec4((vec2(bp)+.5)/uRes*2.-1.,min(dm,.99999)*2.-1.,1.);w/=w.w;vec4 h=uPVP*w;vec2 pu=h.xy/h.w*.5+.5+(vec2(ip-bp))/uRes;
 if(uReset>.5||h.w<=0.||pu.x<0.||pu.y<0.||pu.x>1.||pu.y>1.){o=vec4(im(c),1.);return;}
 // Catmull-Rom（5点）で前の絵を読む
 vec2 sp=pu*uRes,t1=floor(sp-.5)+.5,f=sp-t1,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w12=w1+w2,t0=(t1-1.)/uRes,t3=(t1+2.)/uRes,t12=(t1+w2/w12)/uRes;
 vec4 r=vec4(tm(texture(tH,vec2(t12.x,t0.y)).rgb),1.)*(w12.x*w0.y)+vec4(tm(texture(tH,vec2(t0.x,t12.y)).rgb),1.)*(w0.x*w12.y)+vec4(tm(texture(tH,t12).rgb),1.)*(w12.x*w12.y)+vec4(tm(texture(tH,vec2(t3.x,t12.y)).rgb),1.)*(w3.x*w12.y)+vec4(tm(texture(tH,vec2(t12.x,t3.y)).rgb),1.)*(w12.x*w3.y);
 vec3 H=yc(clamp(r.rgb/r.a,0.,1.));m1/=9.;vec3 sg=sqrt(max(m2/9.-m1*m1,0.))*1.15+.001;vec3 e=H-m1,u=abs(e/sg);float k=max(u.x,max(u.y,u.z));if(k>1.)H=m1+e/k;
 float mv=length((pu-vU)*uRes);o=vec4(im(clamp(mix(cy(H),c,mix(.07,.16,clamp(mv*.12,0.,1.))),0.,.996)),1.);
}`;
