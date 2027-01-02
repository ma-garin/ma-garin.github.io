import * as T from 'three';
import {BW,HS} from './skel.js';
export {T};
const fx4=v=>(+v).toFixed(5),v3=a=>a.map(fx4).join(',');
const PG=`
#ifdef PAINT
varying vec2 vD;varying vec3 vC2;varying float vO;varying vec3 vP;
float s2(vec2 q,float R){float a=atan(q.x,q.y),r=length(q),m=abs(fract(a/.7853982)-.5)*2.;return (r-R*(.24+.76*m*m*m))*.6;}
vec2 RsG(float a,float y){float u=clamp((.05-y)/.66,0.,1.);return vec2(.124+.030*smoothstep(.06,-.10,y)+.088*pow(u,1.35)+u*(.020*sin(a*5.+.9)+.013*sin(a*9.+2.2)+.006*sin(a*3.)),u);}
float hemG(float a){return -.60+.055*cos(a)-.03*abs(sin(a*1.5));}
// x=金 y=紫 z=細い線
vec3 paintG(vec3 p){vec3 h=p-vec3(HIPS),c=p-vec3(CHEST);float g=.05,v=.05,k=.05;float s=p.x>0.?1.:-1.;
 {vec2 q=vec2(p.x*s,p.y)-vec2(FORE);vec3 f=vec3(q.x*CA+q.y*SA,-q.x*SA+q.y*CA,p.z-(FZ));if(length(f.xz)<.085&&f.y<.24&&abs(p.x)>.17){float cu=-.150+.020*cos(atan(f.x*s,f.z)*1.);g=min(g,min(abs(f.y-cu)-.0042,abs(f.y+.218)-.0045));v=f.y-cu;k=min(k,abs(f.y-cu-.013)-.0011);float an=atan(f.x*s,f.z);g=min(g,s2(vec2(an*.055,f.y+.184),.0135));return vec3(g,v,k);}
  if(f.y>=.24&&abs(p.x)>.215)return vec3(g,v,k);}
 float x=h.x,z=(h.z+.002)/.83,r=length(vec2(x,z)),a=atan(x,z);
 if(h.y<.035){vec2 Q=RsG(a,h.y);float e=(abs(a)-(.05+.42*pow(Q.y,.85)))*r,hm=h.y-hemG(a);
  if(r<Q.x-.001){v=-1.;g=min(g,min(max(e-.005,-(e+.010)),hm-.006));}
  else{v=min(v,max(-1.,min(e-.030,hm-.050)));g=min(g,min(min(abs(e-.0305)-.0032,abs(hm-.0505)-.0034),min(e-.0048,hm-.0062)));if(e<.029)g=max(g,-(e-.0048)>0.?-1.:.05);if((e<.0048&&e>-.010)||hm<.0062)g=-.01;else if(e<=-.010){g=.05;v=-1.;}
   k=min(k,min(max(abs(e-.042)-.0010,.042-hm),max(abs(hm-.063)-.0010,.042-e)));
   float w=.31,b=fract(a/w)-.5;vec2 sq=vec2(b*w*r,hm-.027);if(e>.05)g=min(g,min(s2(sq,.0165),s2(vec2((fract(a/w+.5)-.5)*w*r,hm-.027),.0075)));
   // 裾に広がる星座
   float n=.62,ci=floor(a/n),bx=(fract(a/n)-.5)*n*r;vec2 A=vec2(-.045,.115),B=vec2(-.012,.160),C=vec2(.022,.135),D=vec2(.050,.190);vec2 q=vec2(bx,hm);float ln=9.;
   #define SG(a1,b1) {vec2 pa=q-a1,ba=b1-a1;float t=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);ln=min(ln,length(pa-ba*t));}
   SG(A,B) SG(B,C) SG(C,D) if(e>.09){k=min(k,ln-.0008);g=min(g,min(min(s2(q-A,.012),s2(q-B,.016)),min(s2(q-C,.010),s2(q-D,.020))));}}}
 if(abs(p.x)<.20){float bl=h.y-.062-.010*cos(a);v=min(v,abs(bl)-.0185);g=min(g,abs(abs(bl)-.0185)-.0026);if(h.z>0.)g=min(g,s2(vec2(h.x,bl),.030));}
 if(c.z>0.&&c.y>-.030&&c.y<.356){float t=clamp((c.y+.030)/.36,0.,1.),w=.016+.062*pow(t,1.2)*smoothstep(1.06,.78,t),q=abs(c.x)-w;v=min(v,q);g=min(g,abs(q)-.0034);k=min(k,abs(q-.0115)-.0011);g=min(g,s2(c.xy-vec2(0.,.205),.022));k=min(k,abs(length(c.xy-vec2(0.,.205))-.029)-.0010);g=min(g,s2(c.xy-vec2(.098,.232),.0170));g=min(g,s2(c.xy-vec2(0.,.115),.0100));g=min(g,s2(c.xy-vec2(0.,.055),.0075));}
 if(c.y>.330&&abs(p.x)<.11){float zc=c.z+.010,ac=abs(atan(c.x,zc)),rc=length(vec2(c.x,zc)),u=(c.y-.34)/.105,top=.432+.014*(1.-cos(ac))*.5,R=.066+.016*u+.010*clamp(u-.5,0.,1.)*2.*smoothstep(1.2,.3,ac),lm=.30+.20*clamp(u,0.,1.);
  if(c.y>.352){float e=(ac-lm)*rc;if(e<0.||rc<R)v=-1.;else{g=min(g,min(top-c.y-.0062,e-.0050));k=min(k,min(abs(top-c.y-.0145)-.0010,abs(e-.0125)-.0010));}if(rc<R)g=min(g,top-c.y-.0045);}}
 return vec3(g,v,k);}
#endif`.replace('HIPS',v3(BW.hips.o)).replace('CHEST',v3(BW.chest.o)).replace('FORE',v3([BW.fL.o[0],BW.fL.o[1]])).replace('FZ',fx4(BW.fL.o[2])).replace(/\bCA\b/g,fx4(Math.cos(BW.fL.a))).replace(/\bSA\b/g,fx4(Math.sin(BW.fL.a)));
const ramp=(()=>{const w=128,d=new Uint8Array(w);for(let i=0;i<w;i++){const x=i/(w-1),s=(a,b)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};d[i]=Math.round(255*(.0+.72*s(.50,.545)+.28*s(.80,.86)))}const t=new T.DataTexture(d,w,1,T.RedFormat);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t})();
export const U={rim:{value:new T.Color('#9fb6ff')},rl:{value:new T.Vector3(.75,.45,-.5).normalize()},flash:{value:0},aura:{value:0}};
export const toon=(o={},u={})=>{const pa=o.paint;delete o.paint;const m=new T.MeshToonMaterial({gradientMap:ramp,vertexColors:true,...o});if(pa)m.defines={...(m.defines||{}),PAINT:1};const fl=u.flash||{value:0},au=u.aura||{value:0};m.userData={fl,au};
 m.onBeforeCompile=s=>{s.uniforms.uRim=U.rim;s.uniforms.uRL=U.rl;s.uniforms.uF=fl;s.uniforms.uA=au;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aM;varying float vM;\n#ifdef PAINT\nattribute vec2 aD;attribute vec3 aC2;attribute float aO;varying vec2 vD;varying vec3 vC2;varying float vO;varying vec3 vP;\n#endif').replace('#include <begin_vertex>','#include <begin_vertex>\nvM=aM;\n#ifdef PAINT\nvD=aD;vC2=aC2;vO=aO;vP=position;\n#endif');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vM;uniform vec3 uRim,uRL;uniform float uF,uA;\nfloat gM=0.;\n'+PG).replace('#include <color_fragment>',`#include <color_fragment>
  #ifdef PAINT
  {float px=length(fwidth(vP))*.62+1e-6;vec3 b=diffuseColor.rgb,oc=mix(vec3(.50,.36,.66),vec3(1.),vO);
  if(vD.x>.5/127.&&vD.x<1.5/127.){vec3 d=paintG(vP);float g=1.-smoothstep(-px,px,d.x),v=1.-smoothstep(-px,px,d.y),k=1.-smoothstep(-px,px,d.z);float ink=(1.-smoothstep(0.,.0016+px,d.x))*(1.-g);
   b=mix(b,vC2,v);b=mix(b,mix(vec3(.86,.60,.30),vec3(.95,.66,.25),v),k*.85);b=mix(b,b*vec3(.34,.22,.44),ink*.8);b=mix(b,vec3(.90,.47,.07),g);gM=g;}
  else if(vD.x>1.5/127.){float s=vP.x>0.?1.:-1.;vec3 f=vP-vec3(SHIN);float bt=f.y+.052-.022*smoothstep(-.02,.05,f.z);float v=1.-smoothstep(-px,px,bt),g=1.-smoothstep(-px,px,min(abs(bt+.005)-.0040,abs(bt+.019)-.0016));b=mix(b,vC2,v);b=mix(b,vec3(.90,.47,.07),g);gM=g;float so=1.-smoothstep(-px,px,vP.y-.015);b=mix(b,vec3(.014,.010,.03),so);}
  if(vD.y>.5/127.){vec3 q=(vP-vec3(HEAD))/HSC;vec3 w=q-vec3(.03,.0,-.01);float th=atan(w.x,w.z),y=q.y;float st=sin(th*46.+sin(y*26.+th*3.)*1.6)*.5+.5,s3=sin(th*19.+y*9.)*.5+.5;b*=mix(vec3(1.),vec3(.80,.66,.62),smoothstep(.80,.98,st)*.55);float rg=y-.352-.018*sin(th*17.)-.010*sin(th*41.);float hl=smoothstep(.026,.010,abs(rg))*smoothstep(.15,.6,s3+.25);b=mix(b,vec3(1.,.985,.93),hl*.6);}
  diffuseColor.rgb=b*oc;}
  #endif`.replace('HEAD',v3(BW.head.o)).replace('HSC',fx4(HS)).replace('SHIN',v3([0,BW.sL.o[1],BW.sL.o[2]]))).replace('#include <opaque_fragment>',`
  vec3 VV=normalize(vViewPosition);float fr=1.-max(dot(normal,VV),0.);vec3 dc=diffuseColor.rgb;
  float mt=max(gM,step(.9,vM)*step(vM,1.5));if(mt>.5){vec3 r=reflect(-VV,normal);float b=r.y*.5+.5+.12*r.x;float g=.5+.42*smoothstep(.50,.56,b)-.24*smoothstep(.36,.30,b)+.9*smoothstep(.80,.84,b)*smoothstep(.95,.9,b);outgoingLight=mix(outgoingLight,dc*g*1.35+vec3(.12,.07,.0)*g,.72);}
  
  if(vM>1.5)outgoingLight=vColor.rgb*1.25+vec3(.25)*pow(1.-fr,3.);
  float rm=smoothstep(.60,.70,fr)*smoothstep(-.15,.5,dot(normal,uRL));outgoingLight+=uRim*rm*.42;
  outgoingLight+=vec3(1.,.82,.45)*uA*(pow(fr,2.2)*1.15);
  outgoingLight=mix(outgoingLight,vec3(1.3),uF);
  #include <opaque_fragment>`)};m.customProgramCacheKey=()=>'tn'+(pa?'P':'')+(o.map?1:0)+(o.transparent?1:0);return m};
export const line=(w=.0075,k=.24)=>{const m=new T.MeshBasicMaterial({side:T.BackSide,vertexColors:true});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`
  #ifdef USE_SKINNING
  vec3 oN=normalize(objectNormal);
  #else
  vec3 oN=normal;
  #endif
  vec4 mv0=modelViewMatrix*vec4(transformed,1.);transformed+=oN*${w.toFixed(5)}*clamp(-mv0.z*.16,.55,2.2);
  #include <project_vertex>`);s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`outgoingLight=diffuseColor.rgb*${k.toFixed(3)}*vec3(.85,.7,1.1)+vec3(.006,.004,.018);\n#include <opaque_fragment>`)};m.customProgramCacheKey=()=>'ln'+w+k;return m};
// 固い部品をまとめる
const key=(p,i)=>[p.getX(i),p.getY(i),p.getZ(i)].map(a=>Math.round(a*4e3)).join();
export class Bld{constructor(){this.g=[]}
 add(g,c,o={}){g=g.index?g.toNonIndexed():g.clone();const q=new T.Quaternion();if(o.d)q.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...o.d).normalize());if(o.r)q.multiply(new T.Quaternion().setFromEuler(new T.Euler(...o.r)));const s=o.s==null?[1,1,1]:typeof o.s==='number'?[o.s,o.s,o.s]:o.s;
  g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(...(o.p||[0,0,0])),q,new T.Vector3(...s)));const n=g.attributes.position.count,col=new T.Color(c),c2=o.c2?new T.Color(o.c2):null,ca=new Float32Array(n*3),ma=new Float32Array(n).fill(o.m||0);g.computeBoundingBox();const y0=g.boundingBox.min.y,y1=g.boundingBox.max.y,t=new T.Color();
  for(let i=0;i<n;i++){t.copy(col);if(c2)t.lerp(c2,1-(g.attributes.position.getY(i)-y0)/(y1-y0||1));ca.set([t.r,t.g,t.b],i*3)}
  const P=g.attributes.position,N=g.attributes.normal,mp=new Map();for(let i=0;i<n;i++){const k=key(P,i),a=mp.get(k)||[0,0,0,new Set()],v=[N.getX(i),N.getY(i),N.getZ(i)],h=v.map(x=>Math.round(x*40)).join();if(!a[3].has(h)){a[3].add(h);v.forEach((x,j)=>a[j]+=x)}mp.set(k,a)}const sn=new Float32Array(n*3);for(let i=0;i<n;i++){const a=mp.get(key(P,i)),l=Math.hypot(a[0],a[1],a[2])||1;sn.set([a[0]/l,a[1]/l,a[2]/l],i*3)}
  this.g.push({P:P.array,N:N.array,C:ca,M:ma,S:sn,nl:o.nl});return this}
 mesh(mat,lm,sh=true){const cat=(k,w,l)=>{let c=0;l.forEach(x=>c+=x[k].length);const f=new Float32Array(c);let i=0;l.forEach(x=>{f.set(x[k],i);i+=x[k].length});return new T.BufferAttribute(f,w)};const mk=(l,nk)=>{const g=new T.BufferGeometry();g.setAttribute('position',cat('P',3,l));g.setAttribute('normal',cat(nk,3,l));g.setAttribute('color',cat('C',3,l));g.setAttribute('aM',cat('M',1,l));return g};
  const r=new T.Group(),m=new T.Mesh(mk(this.g,'N'),mat);m.castShadow=m.receiveShadow=sh;r.add(m);const l=this.g.filter(x=>!x.nl);if(lm&&l.length)r.add(new T.Mesh(mk(l,'S'),lm));return r}}
export const lathe=(p,n=28)=>new T.LatheGeometry(p.map(q=>new T.Vector2(q[0],q[1])),n);
export const sph=(r,a=20,b=14)=>new T.SphereGeometry(r,a,b),cyl=(a,b,h,n=24)=>new T.CylinderGeometry(a,b,h,n),tor=(R,r,a=Math.PI*2,n=48)=>new T.TorusGeometry(R,r,10,n,a),box=(a,b,c)=>new T.BoxGeometry(a,b,c);
