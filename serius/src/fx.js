import {T} from './mat.js';
const N=700;
export class Fx{constructor(sc){const c=document.createElement('canvas');c.width=1024;c.height=256;const g=c.getContext('2d');
  const rad=(x,a)=>{const q=g.createRadialGradient(x,128,0,x,128,126);a.forEach(([o,s])=>q.addColorStop(o,`rgba(255,255,255,${s})`));g.fillStyle=q;g.fillRect(x-128,0,256,256)};
  rad(128,[[0,1],[.18,.75],[.45,.22],[1,0]]);
  g.save();g.translate(384,128);g.fillStyle='#fff';g.shadowColor='#fff';g.shadowBlur=18;g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?20:112;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.fill();g.restore();
  g.save();g.strokeStyle='#fff';g.shadowColor='#fff';g.shadowBlur=14;g.lineWidth=11;g.beginPath();g.arc(640,128,98,0,7);g.stroke();g.restore();
  const q=g.createLinearGradient(774,0,1018,0);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(.75,'rgba(255,255,255,.8)');q.addColorStop(.96,'#fff');q.addColorStop(1,'rgba(255,255,255,0)');for(let y=0;y<256;y++){const k=Math.abs(y-128)/126;g.globalAlpha=Math.max(0,1-k)**1.7;g.fillStyle=q;g.fillRect(774,y,244,1)}
  const t=new T.CanvasTexture(c),b=new T.InstancedBufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3));b.setIndex([0,1,2,0,2,3]);this.a=new T.InstancedBufferAttribute(new Float32Array(N*4),4);this.c=new T.InstancedBufferAttribute(new Float32Array(N*4),4);this.d=new T.InstancedBufferAttribute(new Float32Array(N*3),3);[this.a,this.c,this.d].forEach(x=>x.setUsage(T.DynamicDrawUsage));b.setAttribute('iA',this.a);b.setAttribute('iC',this.c);b.setAttribute('iD',this.d);
  this.m=new T.Mesh(b,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{m:{value:t}},vertexShader:`attribute vec4 iA,iC;attribute vec3 iD;varying vec2 u;varying vec4 c;void main(){c=iC;u=vec2((uv0(position).x+iD.x)*.25,uv0(position).y);vec4 p=viewMatrix*vec4(iA.xyz,1.);vec2 q=position.xy*iA.w*vec2(iD.y,1.);float s=sin(iD.z),k=cos(iD.z);p.xy+=vec2(q.x*k-q.y*s,q.x*s+q.y*k);gl_Position=projectionMatrix*p;}`.replace('void main','vec2 uv0(vec3 p){return p.xy+.5;}\nvoid main'),fragmentShader:`uniform sampler2D m;varying vec2 u;varying vec4 c;void main(){float a=texture2D(m,u).a*c.a;vec3 k=mix(c.rgb,vec3(1.),smoothstep(.84,1.,a)*.6);gl_FragColor=vec4(k*a*.82,a*.62);
  #include <colorspace_fragment>
  }`}));this.m.frustumCulled=false;this.m.renderOrder=10;sc.add(this.m);this.b=b;this.l=[];this.q=[];this.col={}}
 k(c){return this.col[c]||(this.col[c]=new T.Color(c))}
 // cell: 0光 1星 2輪 3筋
 add(o){if(this.l.length<N-120)this.l.push({vx:0,vy:0,vz:0,z:0,g:0,dr:1,l:.4,s:.3,e:0,a:1,r:0,vr:0,st:1,cell:0,c:'#ffffff',...o,t:0})}
 now(x,y,z,s,cell,c,a=1,r=0,st=1){this.q.push([x,y,z,s,cell,c,a,r,st])}
 step(dt){let n=0;const put=(x,y,z,s,cell,c,a,r,st)=>{if(n>=N)return;this.a.setXYZW(n,x,y,z,s);const k=this.k(c);this.c.setXYZW(n,k.r,k.g,k.b,a);this.d.setXYZ(n,cell,st,r);n++};
  this.l=this.l.filter(p=>{p.t+=dt;if(p.t>=p.l)return false;p.vy-=p.g*dt;const f=Math.exp(-p.dr*dt);p.vx*=f;p.vy*=f;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.r+=p.vr*dt;const k=p.t/p.l,e=1-(1-k)**3;put(p.x,p.y,p.z,p.s+(p.e-p.s)*e,p.cell,p.c,p.a*(1-k*k),p.cell===3?Math.atan2(p.vy,p.vx):p.r,p.st);return true});
  this.q.forEach(q=>put(...q));this.q.length=0;this.b.instanceCount=n;this.a.needsUpdate=this.c.needsUpdate=this.d.needsUpdate=true}
 burst(x,y,c,n=14,sp=7,s=.5){const R=Math.random;this.add({x,y,z:.3,s:.3,e:s*3.0,l:.18,cell:0,c,a:.5});this.add({x,y,z:.35,s:s*1.1,e:s*3.1,l:.17,cell:1,c:'#fff4cf',r:R()});this.add({x,y,z:.3,s:.2,e:s*6,l:.32,cell:2,c});for(let i=0;i<n;i++){const a=R()*6.28,v=sp*(.5+R());this.add({x,y,z:R()*.6-.1,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.25+R()*.3,s:.34,e:.04,cell:3,st:3,c:R()<.4?'#ffe9a0':c,dr:3})}for(let i=0;i<n/2;i++){const a=R()*6.28,v=sp*.5*R();this.add({x,y,z:.2,vx:Math.cos(a)*v,vy:Math.sin(a)*v+2,g:9,l:.5+R()*.4,s:.2+R()*.16,e:0,cell:1,vr:6,c:'#fff0b0'})}}
 dust(x,y,d=0){for(let i=0;i<7;i++)this.add({x:x+(Math.random()-.5)*.5,y:y+.08,z:.2,vx:(Math.random()-.5)*4-d*2,vy:Math.random()*1.6,l:.4,s:.12,e:.5,a:.26,cell:0,c:'#c9b4f0',dr:4})}}
