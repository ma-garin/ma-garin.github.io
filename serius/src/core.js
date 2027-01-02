import * as T from 'three';import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
export {T};
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Qe=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'));
export const U={boost:{value:0}};
// ---- 質感：正本の色をそのまま見せ、影だけ1段足す ----
const inject=(m,sh,o={})=>{const fl=o.flash||{value:0},au=o.aura||{value:0};m.onBeforeCompile=s=>{s.uniforms.uS={value:new T.Color(...sh)};s.uniforms.uB=U.boost;s.uniforms.uF=fl;s.uniforms.uA=au;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uS;uniform float uF,uA,uB;').replace('#include <opaque_fragment>',`
 vec3 dc=diffuseColor.rgb;float f=dot(reflectedLight.directDiffuse,vec3(1.))/max(dot(dc,vec3(1.)),1e-3);float k=smoothstep(.10,.34,f);
 vec3 Vv=normalize(vViewPosition);float fr=1.-max(dot(normal,Vv),0.);
 ${o.gold?`vec3 r=reflect(-Vv,normal);float b=r.y*.55+.5+.16*r.x;vec3 g=mix(vec3(.17,.065,.022),vec3(.60,.29,.065),smoothstep(.16,.40,b));g=mix(g,vec3(.95,.60,.20),smoothstep(.46,.60,b));g=mix(g,vec3(1.,.90,.58),smoothstep(.76,.84,b)*(1.-smoothstep(.94,1.,b)*.4));outgoingLight=g*mix(.72,1.06,k);`:o.gem?`outgoingLight=mix(vec3(.10,.55,.85),vec3(.80,.98,1.),smoothstep(.35,.9,normal.y*.5+.5+.25*normal.x))*(1.+uA*.9);`:
 `outgoingLight=dc*mix(uS,vec3(1.03),k)*(1.+uB*.16);outgoingLight+=vec3(.55,.66,1.)*smoothstep(.66,.80,fr)*smoothstep(-.1,.5,normal.x*.7+normal.y*.5)*(.10+.16*uB);`}
 outgoingLight+=vec3(.35,.75,1.)*uA*pow(fr,2.4)*.8;outgoingLight=mix(outgoingLight,vec3(1.25),uF);
 #include <opaque_fragment>`)};m.customProgramCacheKey=()=>'sv'+(o.gold?'g':o.gem?'e':'n');return m};
const lam=(p={})=>new T.MeshLambertMaterial(p);
const line=(w,c)=>{const m=new T.MeshBasicMaterial({side:T.BackSide,color:c});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`
 #ifdef USE_SKINNING
 vec3 oN=normalize(objectNormal);
 #else
 vec3 oN=normal;
 #endif
 vec4 mv0=modelViewMatrix*vec4(transformed,1.);transformed+=oN*${w.toFixed(5)}*clamp(-mv0.z*.17,.35,2.4);
 #include <project_vertex>`)};m.customProgramCacheKey=()=>'sl'+w;return m};
export const glowM=(c,o=1,extra={})=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,...extra});
const b64=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a.buffer};
export async function loadModel(src){const g=await new GLTFLoader().parseAsync(typeof src==='string'?b64(src):src,'');return g.scene}
export const faceTex=async url=>{const t=await new T.TextureLoader().loadAsync(url);t.colorSpace=T.SRGBColorSpace;t.flipY=false;t.anisotropy=8;return t};
const D0={L:V(.19,-.982,0).normalize(),R:V(-.19,-.982,0).normalize()},Zv=V(0,0,1);
const basis=(d,h)=>{const x=d.clone().normalize(),z=h.clone().addScaledVector(x,-h.dot(x)).normalize(),y=z.clone().cross(x);return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))};
const mapQ=(d0,h0,d1,h1)=>basis(d1,h1).multiply(basis(d0,h0).invert());
export class Serius{
 constructor(scene,faces){this.g=new T.Group();this.m=scene;this.g.add(scene);this.flash={value:0};this.aura={value:0};const e={flash:this.flash,aura:this.aura};this.b={};scene.traverse(o=>{if(o.isBone)this.b[o.name]=o});
  this.parts={};const mats={},ln=line(.0016,'#1d0f18'),lnh=line(.0015,'#33101c'),lng=line(.0011,'#3a2010');const add=[];
  scene.traverse(o=>{if(!o.isMesh)return;const n=o.material.name,top=(o.parent&&!o.parent.isBone&&o.parent.name&&o.parent!==scene&&o.parent.name!=='Serius_rig')?o.parent.name:o.name;this.parts[o.name]=o;const s=o.material;let m=mats[n];
   if(!m){if(n.startsWith('gold'))m=inject(lam({color:s.color}),[.6,.5,.6],{gold:1,...e});else if(/gem|cyan|orb/.test(n)){m=n==='orb'?inject(lam({color:'#2f56b8'}),[.8,.8,1],e):inject(lam({color:'#7fe0ff'}),[1,1,1],{gem:1,...e});if(n==='cyan'){m.transparent=true;m.opacity=.86}}else if(n==='leather')m=inject(lam({color:'#4a2f28'}),[.6,.5,.6],e);
    else{if(s.map){s.map.anisotropy=8}m=inject(lam({map:s.map,vertexColors:n==='hair'}),n==='face'?[.90,.79,.80]:n==='hair'?[.70,.56,.68]:[.66,.60,.80],e);if(n==='face')this.fm=m}mats[n]=m;m.name=n}
   if(n==='face'){const G=o.geometry,N=G.attributes.normal,Q=G.attributes.position;for(let i=0;i<N.count;i++){const v=V(Q.getX(i)/.064,(Q.getY(i)-(1.754))/.10,(Q.getZ(i)-.012)/.085);if(Q.getY(i)>1.664){v.normalize().multiplyScalar(.8).add(V(N.getX(i),N.getY(i),N.getZ(i)).multiplyScalar(.2)).normalize();N.setXYZ(i,v.x,v.y,v.z)}}}o.material=m;o.castShadow=o.receiveShadow=true;o.frustumCulled=false;if(!/cyan|orb|gem/.test(n)){const q=o.isSkinnedMesh?new T.SkinnedMesh(o.geometry,n==='hair'?lnh:n.startsWith('gold')?lng:ln):new T.Mesh(o.geometry,n.startsWith('gold')?lng:ln);if(o.isSkinnedMesh)q.bind(o.skeleton,o.bindMatrix);q.frustumCulled=false;q.name='line';add.push([o,q])}});
  add.forEach(([o,q])=>{o.parent.add(q);q.position.copy(o.position);q.quaternion.copy(o.quaternion);q.scale.copy(o.scale)});
  this.faces=faces;this.fk='';
  // 骨の初期位置
  this.off={};this.P0={};const ord=this.ord=[];const walk=(b,p)=>{this.off[b.name]=b.position.clone();this.P0[b.name]=(p?this.P0[p.name].clone():V()).add(b.position);ord.push([b.name,p&&p.name]);b.children.forEach(c=>c.isBone&&walk(c,b))};const r=Object.values(this.b).find(b=>!b.parent.isBone);walk(r,null);this.pa=Object.fromEntries(ord);
  this.L={};for(const s of ['L','R']){this.L['u'+s]=this.off['farm'+s].length();this.L['f'+s]=this.off['hand'+s].length();this.L['t'+s]=this.off['shin'+s].length();this.L['s'+s]=this.off['foot'+s].length()}
  this.G={};this.P={};
  // 弓は体と別に持ち、手の位置へ毎回合わせる
  this.bow=new T.Group();const bn=scene.getObjectByName('bow');if(bn){this.bow.add(bn);bn.position.set(0,0,0)}this.g.add(this.bow);this.bow.visible=false;this.bk=0;
  const sm=glowM('#7fe6ff',1),sg=new T.CylinderGeometry(.0028,.0028,1,6);this.str=[0,1].map(()=>{const m=new T.Mesh(sg,sm);this.g.add(m);m.visible=false;m.renderOrder=5;return m});this.strG=[0,1].map(()=>{const m=new T.Mesh(new T.CylinderGeometry(.008,.008,1,6),glowM('#2f9fff',.35));this.g.add(m);m.visible=false;return m});
  this.arrow=new T.Group();{const sh=new T.Mesh(new T.CylinderGeometry(.0042,.0042,.74,8),glowM('#d9f8ff',1));const s2=new T.Mesh(new T.CylinderGeometry(.012,.012,.74,8),glowM('#3fb4ff',.45));const hd=new T.Mesh(new T.ConeGeometry(.024,.095,4),glowM('#9becff',.95));hd.position.y=.40;this.arrow.add(sh,s2,hd);for(const a of [0,Math.PI/2]){const f=new T.Mesh(new T.PlaneGeometry(.05,.11),glowM('#4f8cff',.8));f.rotation.y=a;f.position.y=-.30;this.arrow.add(f)}}this.g.add(this.arrow);this.arrow.visible=false;
  this.springs();this.t=0;this.blink=2;this.cur=null;this.setFace('n')}
 setFace(k){if(k!==this.fk&&this.faces[k]){this.fk=k;this.fm.map=this.faces[k];this.fm.needsUpdate=!this.fm._ok;this.fm._ok=1}}
 // 揺れる布（先端を物理で動かし、骨の向きへ戻す）
 springs(){this.sp=[];const ch=(names,o)=>names.forEach((n,i)=>{const nx=names[i+1],end=nx?this.off[nx].clone():V(0,o.end,0);this.sp.push({n,d:end.clone().normalize(),l:end.length(),c:null,p:null,i,...o})});
  for(const c of 'abcd')ch([0,1,2,3].map(i=>`cape_${c}${i}`),{end:-.20,st:c==='d'?26:20,dr:.085,g:5.5,r:.030,cape:1});ch(['wine0','wine1'],{end:-.22,st:24,dr:.10,g:5,r:.02});ch(['cream0','cream1'],{end:-.22,st:26,dr:.10,g:5,r:.02});ch(['back0','back1'],{end:-.24,st:24,dr:.10,g:5,r:.02});ch(['front0','front1'],{end:-.20,st:30,dr:.10,g:5,r:.03,front:1});ch(['lap0','lap1'],{end:-.14,st:40,dr:.12,g:4,r:.02});ch(['globe'],{end:-.20,st:16,dr:.07,g:7,r:.05,front:1})}
 fk_(n){const p=this.pa[n];if(!p){this.P[n]=this.off[n].clone();return}this.P[n]=this.off[n].clone().applyQuaternion(this.G[p]).add(this.P[p])}
 set(n,q){this.fk_(n);this.G[n]=q}
 // 2本の骨で手足の先を目標へ届かせる
 ik(a,b,c,l1,l2,S,tgt,pole){const d=tgt.clone().sub(S);let L=d.length();const mx=(l1+l2)*.9985;if(L>mx){d.multiplyScalar(mx/L);L=mx}const u=d.clone().normalize(),x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x)),p=pole.clone().addScaledVector(u,-pole.dot(u)).normalize();return {E:S.clone().addScaledVector(u,x).addScaledVector(p,h),W:S.clone().add(d)}}
 apply(Q){const v=a=>V(a[0],a[1],a[2]),q=a=>Qe(a[0],a[1],a[2]);this.G.root=new T.Quaternion();this.P.root=V();
  const hp=this.off.hips.clone().add(v(Q.hip));this.P.hips=hp;this.G.hips=q(Q.hipR);this.set('spine',this.G.hips.clone().multiply(q(Q.sp)));this.set('chest',this.G.spine.clone().multiply(q(Q.ch)));
  this.set('neck',this.G.chest.clone().slerp(q(Q.he),.5));this.set('head',q(Q.he));
  for(const s of ['L','R']){const sg=s==='L'?1:-1;this.fk_('uarm'+s);const S=this.P['uarm'+s],d0=D0[s],t=v(Q['h'+s]),pole=v(Q['p'+s]);const r=this.ik(0,0,0,this.L['u'+s],this.L['f'+s],S,t,pole);const bu=this.off['farm'+s].clone().normalize(),bf=this.off['hand'+s].clone().normalize();
   const hz=Q['z'+s]?v(Q['z'+s]):Zv;const du=r.E.clone().sub(S).normalize(),df=r.W.clone().sub(r.E).normalize();
   const back=V(0,0,-1);this.G['uarm'+s]=mapQ(bu,back,du,pole);this.P['farm'+s]=r.E;const qa=mapQ(bf,back,df,pole),qb=mapQ(bf,Zv,df,hz);this.G['farm'+s]=qa.clone().slerp(qb,.55);this.P['hand'+s]=r.W;const hd=Q['d'+s]?v(Q['d'+s]):df;this.G['hand'+s]=mapQ(D0[s],Zv,hd,hz);
   const c=Q['c'+s],ax=-sg;this.set('fing'+s,this.G['hand'+s].clone().multiply(Qe(0,0,ax*c*1.25)));this.set('tip'+s,this.G['fing'+s].clone().multiply(Qe(0,0,ax*c*1.35)));this.set('thumb'+s,this.G['hand'+s].clone().multiply(Qe(c*.35,0,ax*c*.75)));
   this.fk_('thigh'+s);const H=this.P['thigh'+s],ft=v(Q['f'+s]),kp=v(Q['k'+s]);const k=this.ik(0,0,0,this.L['t'+s],this.L['s'+s],H,ft,kp);const bt=this.off['shin'+s].clone().normalize(),bs=this.off['foot'+s].clone().normalize();this.G['thigh'+s]=mapQ(bt,Zv,k.E.clone().sub(H),kp);this.P['shin'+s]=k.E;this.G['shin'+s]=mapQ(bs,Zv,k.W.clone().sub(k.E),kp);this.P['foot'+s]=k.W;this.G['foot'+s]=q(Q['r'+s]);this.set('toe'+s,this.G['foot'+s].clone().multiply(Qe(Q['t'+s]||0,0,0)))}
  for(const [n,p] of this.ord){if(!this.G[n]||!p)continue;if(/^(cape|wine|cream|back|front|lap|globe)/.test(n))continue;const b=this.b[n];b.quaternion.copy(this.G[p]).invert().multiply(this.G[n]);if(n==='hips')b.position.copy(hp)}}
 // 右手の指先を弦のつがえ位置へ、左手の握りを弓へ合わせる
 grip(){return V(0,-.040,.0).applyQuaternion(this.G.handL).add(this.P.handL).add(V(-.022,-.0,0).applyQuaternion(this.G.handL))}
 hook(){return V(0,-.016,0).applyQuaternion(this.G.fingR).add(this.P.fingR).add(V(.008,0,0).applyQuaternion(this.G.fingR))}
 update(dt,Q,o={}){dt=Math.min(dt,.034);this.t+=dt;if(!this.cur){this.cur=JSON.parse(JSON.stringify(Q))}const k=o.snap?1:1-Math.exp(-dt*(o.rate||16)),c=this.cur;for(const n in Q){if(Array.isArray(Q[n])){if(!c[n])c[n]=[...Q[n]];for(let i=0;i<3;i++)c[n][i]+=(Q[n][i]-c[n][i])*k}else if(typeof Q[n]==='number')c[n]=(c[n]??Q[n])+(Q[n]-(c[n]??Q[n]))*k}for(const n of ['zL','zR','dL','dR'])if(!Q[n]&&c[n]){const t=n[0]==='z'?[0,0,1]:null;if(t){for(let i=0;i<3;i++)c[n][i]+=(t[i]-c[n][i])*k}else delete c[n]}
  this.apply(c);const aim=o.aim||V(1,0,0);let nock=null;
  if(o.draw!=null){ // 引き具合 0〜1：右手を弦に固定して解き直す
   const gp=this.grip(),rest=gp.clone().addScaledVector(aim,-.135),full=this.P.head.clone().add(V(-.085,.018,.135));const ful=gp.clone().addScaledVector(aim,-Math.min(.80,Math.max(.3,gp.clone().sub(full).dot(aim))));nock=rest.clone().lerp(ful,o.draw);if(o.hold!==false)for(let i=0;i<3;i++){const e=nock.clone().sub(this.hook());c.hR[0]+=e.x;c.hR[1]+=e.y;c.hR[2]+=e.z;this.apply(c)}}
  this.nock=nock;
  this.bk+=((o.bow?1:0)-this.bk)*Math.min(1,dt*(o.bow?22:7));if(o.snap)this.bk=o.bow?1:0;const bv=this.bk>.03;this.bow.visible=bv;
  if(bv){const gp=this.grip();this.bow.position.copy(gp);const up=V(0,1,0).addScaledVector(aim,-aim.y).normalize();const X=up.clone().cross(aim).normalize();this.bow.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X,aim.clone().cross(X).normalize(),aim));const pull=o.draw!=null?o.draw:0;this.bow.scale.set(.3+.7*this.bk,Math.max(.05,this.bk)*(1-.055*pull),(.3+.7*this.bk)*(1+.35*pull))}
  const sv=bv&&this.bk>.5;if(sv){const tip=[V(0,.5,-.116),V(0,-.492,-.104)].map(p=>p.multiply(this.bow.scale).applyQuaternion(this.bow.quaternion).add(this.bow.position)),n=nock&&o.hold!==false?nock:tip[0].clone().lerp(tip[1],.5).addScaledVector(aim,Math.sin(this.t*90)*.012*(o.twang||0));tip.forEach((p,i)=>{for(const m of [this.str[i],this.strG[i]]){const d=n.clone().sub(p);m.position.copy(p).addScaledVector(d,.5);m.scale.set(1,d.length(),1);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())}});this.nockP=n}
  this.str.forEach(m=>m.visible=sv);this.strG.forEach(m=>m.visible=sv);this.arrow.visible=sv&&!!o.arrow;if(this.arrow.visible){this.arrow.quaternion.setFromUnitVectors(V(0,1,0),aim);this.arrow.position.copy(this.nockP).addScaledVector(aim,.37)}
  this.g.updateMatrixWorld(true);this.phys(dt,o);this.blink-=dt;if(this.blink<-.11)this.blink=2+Math.random()*3.2;this.setFace((o.face||'n')==='n'&&this.blink<0?'blink':(o.face||'n'))}
 phys(dt,o){const gp=this.g.position,ry=this.g.rotation.y;if(this.lp&&!o.reset){const k=.72,dx=(gp.x-this.lp.x)*k,dy=(gp.y-this.lp.y)*k,dz=(gp.z-this.lp.z)*k,da=Math.atan2(Math.sin(ry-this.lr),Math.cos(ry-this.lr))*.66,c=Math.cos(da),s=Math.sin(da);for(const q of this.sp)if(q.c)for(const v of [q.c,q.p]){const x=v.x-this.lp.x,z=v.z-this.lp.z;v.x=this.lp.x+x*c+z*s+dx;v.z=this.lp.z-x*s+z*c+dz;v.y+=dy}}this.lp=(this.lp||V()).copy(gp);this.lr=ry;const n=o.snap?50:1,h=o.snap?1/60:dt;for(let it=0;it<n;it++)this.phys1(h,o)}
 phys1(dt,o){const col=[['hips',0,.02,-.005,.125],['hips',0,-.05,-.012,.118],['chest',0,0,-.015,.115],['thighL',.01,-.10,0,.082],['thighR',-.01,-.10,0,.082],['thighL',.025,-.24,0,.078],['thighR',-.025,-.24,0,.078],['thighL',.035,-.38,0,.070],['thighR',-.035,-.38,0,.070],['shinL',.004,-.13,0,.064],['shinR',-.004,-.13,0,.064],['shinL',.01,-.28,0,.060],['shinR',-.01,-.28,0,.060],['uarmL',.03,-.10,0,.055],['farmL',.02,-.05,0,.058]].map(([b,x,y,z,r])=>[V(x,y,z).applyMatrix4(this.b[b].matrixWorld),r]);
  const hdc=V(0,.05,.045).applyMatrix4(this.b.head.matrixWorld),w=o.wind||V(),pq=new T.Quaternion(),hd=V(),tl=V(),rd=V(),q=new T.Quaternion();
  for(const s of this.sp){const b=this.b[s.n];b.parent.updateWorldMatrix(false,false);b.parent.getWorldQuaternion(pq);hd.copy(b.position).applyMatrix4(b.parent.matrixWorld);rd.copy(s.d).applyQuaternion(pq);tl.copy(hd).addScaledVector(rd,s.l);
   if(!s.c||o.reset){s.c=tl.clone();s.p=tl.clone()}const vx=s.c.clone().sub(s.p);if(vx.length()>.30)vx.setLength(.30);s.p.copy(s.c);const gust=Math.sin(this.t*2.3+s.i*.9+(s.cape?hd.x*5:0))*.5+Math.sin(this.t*3.7+s.i)*.25;
   s.c.addScaledVector(vx,1-s.dr).addScaledVector(rd,s.st*dt*dt*(s.cape?1:1.25)*1.0).add(V(w.x,w.y-s.g*.55,w.z).multiplyScalar(dt*dt)).addScaledVector(V(1,0,.4).applyQuaternion(pq),gust*dt*dt*1.3);
   // 元の向きへのばね
   s.c.lerp(tl,1-Math.exp(-dt*s.st*.22));
   const kl=()=>{const d=s.c.clone().sub(hd);s.c.copy(hd).addScaledVector(d.normalize(),s.l)};kl();for(const [p,r] of col){const d=s.c.clone().sub(p),L=d.length(),R=r+s.r;if(L<R){if(s.cape&&d.clone().applyQuaternion(this.g.getWorldQuaternion(q).invert()).z>0)continue;s.c.copy(p).addScaledVector(d,R/(L||1e-4))}}kl();if(s.cape||s.g){const d=s.c.clone().sub(hd),m=-.50*s.l;if(d.y>m){const h=Math.hypot(d.x,d.z)||1e-4,q=Math.sqrt(s.l*s.l-m*m)/h;s.c.set(hd.x+d.x*q,hd.y+m,hd.z+d.z*q)}}if(s.cape)for(let q=0;q<3;q++){const d=s.c.clone().sub(hdc),L=d.length();if(L<.185){s.c.copy(hdc).addScaledVector(d,.185/(L||1e-4));kl()}}
   const nd=s.c.clone().sub(hd).normalize(),dl=new T.Quaternion().setFromUnitVectors(rd.clone().normalize(),nd);b.quaternion.copy(pq).invert().multiply(dl).multiply(pq);b.updateWorldMatrix(false,false)}}
}
// 設定画と同じ立ち姿
export const BIND=S=>{const p=n=>S.P0[n].toArray();return {hip:[0,0,0],hipR:[0,0,0],sp:[0,0,0],ch:[0,0,0],he:[0,0,0],hL:p('handL'),hR:p('handR'),pL:[.25,0,-1],pR:[-.25,0,-1],cL:0,cR:0,fL:p('footL'),fR:p('footR'),kL:[.1,0,1],kR:[-.1,0,1],rL:[0,0,0],rR:[0,0,0]}};
