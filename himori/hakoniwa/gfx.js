/* ハコニワギア : 描画エンジン
   HDR描画 → SSAO → ブルーム → 被写界深度 → 色調整 → FXAA。質感はすべてGPUで焼いて生成する。 */
(function (g) {
  'use strict';
  const HG = g.HG, T = g.THREE;
  const lin = c => new T.Color(c);

  const NOISE = `
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p,float per){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h21(mod(i,per)),h21(mod(i+vec2(1,0),per)),f.x),mix(h21(mod(i+vec2(0,1),per)),h21(mod(i+vec2(1,1),per)),f.x),f.y);}
float fbm(vec2 p,float per){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p,per);p*=2.;per*=2.;a*=.5;}return s/.97;}
vec2 vor(vec2 p,float per){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(float(x),float(y));vec2 d=o+h22(mod(i+o,per))-f;float l=dot(d,d);if(l<a){b=a;a=l;}else if(l<b)b=l;}return sqrt(vec2(a,b));}
float hexd(vec2 p){p=abs(p);return max(dot(p,vec2(.5,.8660254)),p.x);}
vec4 hexc(vec2 u){vec2 r=vec2(1.,1.7320508),h=r*.5;vec2 a=mod(u,r)-h,b=mod(u-h,r)-h;vec2 v=dot(a,a)<dot(b,b)?a:b;return vec4(v,u-v);}
`;
  HG.NOISE = NOISE;

  /* ---------- 全画面パス ---------- */
  const qCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), qScene = new T.Scene(), qGeo = new T.BufferGeometry();
  qGeo.setAttribute('position', new T.Float32BufferAttribute([-1, 3, 0, -1, -1, 0, 3, -1, 0], 3));
  qGeo.setAttribute('uv', new T.Float32BufferAttribute([0, 2, 0, 0, 2, 0], 2));
  const quad = new T.Mesh(qGeo); quad.frustumCulled = false; qScene.add(quad);
  function pass(gl, m, target) { quad.material = m; gl.setRenderTarget(target || null); gl.render(qScene, qCam); }
  const VS = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const fsm = (fs, uniforms, extra) => new T.ShaderMaterial(Object.assign({ vertexShader: VS, fragmentShader: 'varying vec2 vUv;\n' + fs, uniforms: uniforms || {}, depthTest: false, depthWrite: false }, extra));

  /* ---------- 質感を焼く ----------
     surf(uv, 色, 高さ, 粗さ, 金属度) を書くと、色・法線・粗さ/金属度の3枚を返す */
  function bakeRT(size, srgb) {
    const rt = new T.WebGLRenderTarget(size, size, { depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, encoding: srgb ? T.sRGBEncoding : T.LinearEncoding });
    rt.texture.anisotropy = 8;
    return rt;
  }
  function bake(gl, size, surf, bump, packed) {
    const head = NOISE + surf, out = {}, px = (1 / size).toFixed(7);
    const nrm = `float c1,c2,c3,h0,hx,hy;vec3 cc;surf(vUv,cc,h0,c1,c2);float r0=c1;surf(vUv+vec2(${px},0.),cc,hx,c1,c2);surf(vUv+vec2(0.,${px}),cc,hy,c1,c2);vec2 dn=vec2(h0-hx,h0-hy)*${(bump * size / 512).toFixed(3)};`;
    const run = (fs, srgb) => { const rt = bakeRT(size, srgb), m = fsm(head + 'void main(){' + fs + '}'); pass(gl, m, rt); m.dispose(); return rt; };
    const rts = [];
    if (packed) { rts.push(run(nrm + 'vec3 k;float a,b,c;surf(vUv,k,a,b,c);vec3 n=normalize(vec3(dn,1.));gl_FragColor=vec4(n.xy*.5+.5,k.r,r0);')); out.map = rts[0].texture; }
    else {
      rts.push(run('vec3 c;float h,r,m;surf(vUv,c,h,r,m);gl_FragColor=vec4(c,1.);', true), run(nrm + 'gl_FragColor=vec4(normalize(vec3(dn,1.))*.5+.5,1.);'), run('vec3 c;float h,r,m;surf(vUv,c,h,r,m);gl_FragColor=vec4(1.,r,m,1.);'));
      out.map = rts[0].texture; out.normalMap = rts[1].texture; out.orm = rts[2].texture;
    }
    out.dispose = () => rts.forEach(r => r.dispose());
    gl.setRenderTarget(null);
    return out;
  }
  HG.bake = bake;

  /* 装甲のパネルライン・リベット・通気口・擦れ */
  /* 機体の装甲: 大きめの板に、細い合わせ目・小さなねじ・少しの排気口 */
  const ARMOR = `
void surf(vec2 uv,out vec3 col,out float h,out float ro,out float me){
 vec2 p=uv*8.,f=fract(p),id=mod(floor(p),8.),sz=vec2(1.);
 for(int i=0;i<2;i++){float q=h21(id*7.13+float(i)*31.7+3.1),s=.3+.4*h21(id*3.1+float(i)*5.7+9.);
  if(q<.3){if(f.x<s){f.x/=s;sz.x*=s;id+=vec2(11.3,0.);}else{f.x=(f.x-s)/(1.-s);sz.x*=1.-s;id+=vec2(23.7,5.);}}
  else if(q<.62){if(f.y<s){f.y/=s;sz.y*=s;id+=vec2(0.,17.9);}else{f.y=(f.y-s)/(1.-s);sz.y*=1.-s;id+=vec2(7.,29.3);}}
  else break;}
 vec2 e=min(f,1.-f)*sz/8.;float k=h21(id+.7),k2=h21(id+4.9),k3=h21(id+9.1);
 float cut=min(e.x,e.y);if(k3>.55)cut=min(cut,(e.x+e.y-.012)*.707);
 float g=smoothstep(.0024,.0009,cut);
 vec2 rv=e-.0085;float riv=k2>.72?smoothstep(.0032,.0018,length(rv)):0.;
 float vent=0.;if(k>.84){vec2 q=abs(f-.5)*sz/8.;float in1=step(q.x,.018)*step(q.y,.014);vent=in1*smoothstep(.3,.5,abs(fract(uv.y*150.)-.5));}
 float mk=0.;if(k<.1){vec2 q=(f-vec2(.5,.3))*sz/8.;mk=step(abs(q.y),.0035)*step(abs(q.x),.02)*step(.35,h21(vec2(floor(q.x*420.),id.x)));}
 h=(1.-g)*.5+riv*.3-vent*.5;
 col=vec3((1.-g*.72)*(1.-vent*.7)*(1.-mk*.6)*(.93+.12*k));ro=.5+(k2-.5)*.25;me=0.;}`;
  const PANEL = `
void surf(vec2 uv,out vec3 col,out float h,out float ro,out float me){
 vec2 p=uv*5.,f=fract(p),id=mod(floor(p),5.),sz=vec2(1.);
 for(int i=0;i<3;i++){float q=h21(id*7.13+float(i)*31.7+3.1),s=.32+.36*h21(id*3.1+float(i)*5.7+9.);
  if(q<.36){if(f.x<s){f.x/=s;sz.x*=s;id+=vec2(11.3,0.);}else{f.x=(f.x-s)/(1.-s);sz.x*=1.-s;id+=vec2(23.7,5.);}}
  else if(q<.7){if(f.y<s){f.y/=s;sz.y*=s;id+=vec2(0.,17.9);}else{f.y=(f.y-s)/(1.-s);sz.y*=1.-s;id+=vec2(7.,29.3);}}
  else break;}
 vec2 e=min(f,1.-f)*sz/5.;float d=min(e.x,e.y),k=h21(id+.7),k2=h21(id+4.9);
 float groove=smoothstep(.0052,.0022,d);
 h=(1.-groove)*.5+smoothstep(.004,.016,d)*(k-.5)*.35;
 vec2 rv=e-.02;float riv=k2>.5?smoothstep(.0062,.0038,length(rv)):0.;h+=riv*.35;
 float vent=0.;if(k>.8&&sz.x*sz.y>.12){float a=smoothstep(.022,.03,d);vent=a*smoothstep(.25,.5,abs(fract(uv.y*46.)-.5));h-=vent*.6;}
 float sc=smoothstep(.72,.78,vn(vec2(uv.x*300.,uv.y*6.),300.))*smoothstep(.5,.7,fbm(uv*6.+3.,6.));
 float gr=fbm(uv*8.,8.);
 float tint=.94+.1*k2;
 col=vec3(tint*(1.-groove*.72)*(1.-vent*.55)*(.9+.12*gr)+sc*.05);
 ro=clamp(.5+(gr-.5)*.9+(k-.5)*.18+sc*.12,0.,1.);me=0.;h+=gr*.02;
}`;

  /* 煙の粒: R=明暗, A=形, B=崩れ方 を2x2種類 */
  const SMOKE = `
void surf(vec2 uv,out vec3 col,out float h,out float ro,out float me){
 vec2 c=floor(uv*2.),q=fract(uv*2.)*2.-1.;float sd=37.3+dot(c,vec2(13.7,29.1));
 vec2 w=vec2(fbm(q*2.+sd,64.),fbm(q*2.+sd+7.3,64.))-.5;
 float n=fbm(q*2.6+w*2.2+sd*2.,64.),r=length(q+w*.55);
 float m=smoothstep(.95,.15,r)*smoothstep(1.,.8,max(abs(q.x),abs(q.y)));
 col=vec3(m*smoothstep(.1,.6,n+m*.35));h=n;ro=clamp(n*1.25-.1,0.,1.);me=0.;
}`;

  /* ---------- 環境光 ---------- */
  function makeEnv(gl, d) {
    const s = new T.Scene();
    const dome = new T.Mesh(new T.SphereGeometry(60, 32, 20), new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, uniforms: { a: { value: lin(d.top) }, b: { value: lin(d.hor) }, c: { value: lin(d.gnd) }, k: { value: d.k || 1 } },
      vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform vec3 a,b,c;uniform float k;varying vec3 p;void main(){float y=normalize(p).y;vec3 q=y>0.?mix(b,a,pow(y,.55)):mix(b*.7,c,pow(-y,.3));gl_FragColor=vec4(q*k,1.);}'
    }));
    s.add(dome);
    const geo = new T.BoxGeometry(1, 1, 1), mats = [];
    d.lights.forEach(([hex, i, x, y, z, w, h, dd]) => {
      const m = new T.MeshBasicMaterial({ color: lin(hex).multiplyScalar(i) });
      mats.push(m);
      const b = new T.Mesh(geo, m);
      b.position.set(x, y, z); b.scale.set(w, h, dd); s.add(b);
    });
    const pm = new T.PMREMGenerator(gl), rt = pm.fromScene(s, 0.012, 0.1, 100);
    pm.dispose(); geo.dispose(); mats.forEach(m => m.dispose()); dome.geometry.dispose(); dome.material.dispose();
    return rt;
  }

  /* ---------- 共通PBRマテリアル ---------- */
  const PNORM = `vec3 pNorm(vec3 P,vec3 N,vec2 uv,vec3 m){vec3 a=dFdx(P),b=dFdy(P);vec2 u=dFdx(uv),v=dFdy(uv);vec3 bp=cross(b,N),ap=cross(N,a);vec3 X=bp*u.x+ap*v.x,Y=bp*u.y+ap*v.y;float k=inversesqrt(max(dot(X,X),dot(Y,Y))+1e-12);return normalize(X*(m.x*k)+Y*(m.y*k)+N*m.z);}`;
  const shared = { tPanel: { value: null }, tArmor: { value: null }, uTime: { value: 0 } };
  HG.shared = shared;

  function uber(coat, o) {
    const M = coat ? new T.MeshPhysicalMaterial({ vertexColors: true, clearcoat: 1, clearcoatRoughness: 0.1 }) : new T.MeshStandardMaterial({ vertexColors: true });
    const U = { tPanel: shared.tPanel, uBump: { value: 1 }, uFlash: { value: 0 }, uGlow: { value: 1 }, uWear: { value: 0.06 }, uBuild: { value: 1e4 }, uRim: { value: new T.Color(0, 0, 0) } };
    M.userData.U = U;
    M.onBeforeCompile = s => {
      Object.assign(s.uniforms, U);
      s.vertexShader = 'attribute vec4 aMat;attribute vec2 aExt;varying vec4 vMat;varying vec2 vExt,vPUv;varying vec3 vWP;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
 vMat=aMat;vExt=aExt;vPUv=uv;vec4 wp4=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 wp4=instanceMatrix*wp4;
 #endif
 vWP=(modelMatrix*wp4).xyz;`);
      s.fragmentShader = 'uniform sampler2D tPanel;uniform float uBump,uFlash,uGlow,uWear,uBuild;uniform vec3 uRim;varying vec4 vMat;varying vec2 vExt,vPUv;varying vec3 vWP;\n' + PNORM + '\n' + s.fragmentShader
        .replace('#include <color_fragment>', `#include <color_fragment>
 if(vWP.y>uBuild)discard;
 vec4 dt=texture2D(tPanel,vPUv);float wn=texture2D(tPanel,vPUv*2.3+.37).w;
 float wear=smoothstep(.86-uWear*.3,1.08-uWear*.3,vMat.w*(.35+wn*.9))*vExt.y,cav=mix(1.,dt.z,vExt.x);
 diffuseColor.rgb*=cav*(1.+vMat.w*.35);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.5,.51,.55),wear*.8);`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(vMat.y+(dt.w-.5)*.34*vExt.x,.06,1.);')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=mix(vMat.x,1.,wear);')
        .replace('#include <normal_fragment_maps>', 'normal=pNorm(-vViewPosition,normal,vPUv,vec3((dt.xy*2.-1.)*uBump*vExt.x,1.));')
        .replace('#include <clearcoat_normal_fragment_maps>', '#ifdef USE_CLEARCOAT\n clearcoatNormal=normalize(mix(clearcoatNormal,normal,.6));\n#endif')
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vColor*vMat.z*uGlow+vec3(1.,.72,.45)*uFlash+uRim*9.*smoothstep(.45,0.,uBuild-vWP.y);')
        .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\n material.clearcoat*=vExt.y*(1.-wear)*.85;\n#endif')
        .replace('#include <output_fragment>', '{float fr=1.-saturate(dot(geometry.normal,geometry.viewDir)),up=dot(geometry.normal,normalize((viewMatrix*vec4(.35,1.,-.1,0.)).xyz));outgoingLight+=uRim*pow(fr,2.6)*1.05+vec3(.78,.9,1.)*pow(fr,2.)*smoothstep(.0,.8,up)*.85;}\n#include <output_fragment>');
    };
    M.customProgramCacheKey = () => 'uber' + (coat ? 1 : 0);
    if (o) Object.assign(M, o);
    return M;
  }
  HG.uber = uber;
  HG.cut = M => {
    const old = M.onBeforeCompile, key = M.customProgramCacheKey;
    M.onBeforeCompile = (s, r) => {
      old.call(M, s, r); s.uniforms.uCutP = shared.uCutP;
      s.vertexShader = 'varying vec3 vCW;\n' + s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\n vCW=(modelMatrix*vec4(transformed,1.)).xyz;');
      s.fragmentShader = 'uniform vec4 uCutP[2];varying vec3 vCW;\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', `for(int i=0;i<2;i++){vec3 a=uCutP[i].xyz-cameraPosition,b=vCW-cameraPosition;float q=dot(b,a)/dot(a,a);if(uCutP[i].w>0.&&q>.05&&q<.955&&vCW.y>.4){float d=length(b-a*q)/q,h=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));if(d<1.35+h*1.1)discard;}}`);
    };
    M.customProgramCacheKey = () => (key ? key.call(M) : '') + 'cut';
    return M;
  };

  /* 床: 焼いた質感 + ワールド座標で描くライン(glsl) + 平面反射 */
  function floorMat(tex, tile, glsl, refl, o) {
    const M = new T.MeshStandardMaterial(Object.assign({ map: tex.map, normalMap: tex.normalMap, roughnessMap: tex.orm, metalnessMap: tex.orm, metalness: 1, roughness: 1, envMapIntensity: refl ? 0.32 : 0.75 }, o));
    const U = { tRefl: shared.tRefl, uReflM: shared.uReflM, uRefl: { value: refl }, uReflOn: shared.uReflOn, uTime: shared.uTime };
    M.onBeforeCompile = s => {
      Object.assign(s.uniforms, U);
      s.vertexShader = 'varying vec3 vWP;varying vec4 vRf;uniform mat4 uReflM;\n' + s.vertexShader.replace('#include <uv_vertex>', `vUv=(modelMatrix*vec4(position,1.)).xz/${tile.toFixed(2)};`).replace('#include <project_vertex>', '#include <project_vertex>\n vWP=(modelMatrix*vec4(transformed,1.)).xyz;vRf=uReflM*vec4(vWP,1.);');
      s.fragmentShader = 'uniform sampler2D tRefl;uniform float uRefl,uTime,uReflOn;varying vec3 vWP;varying vec4 vRf;\n' + NOISE + `
float ln(float d,float w){float a=fwidth(d);return 1.-smoothstep(w-a,w+a,abs(d));}
void deco(vec2 p,inout vec3 dc,inout float ro,inout float me,inout vec3 em){${glsl}}\n` + s.fragmentShader
        .replace('#include <emissivemap_fragment>', '')
        .replace('#include <normal_fragment_begin>', 'float mac=fbm(vWP.xz*.09+5.,512.);diffuseColor.rgb*=uRefl>.5?.92+.16*mac:.78+.44*mac;roughnessFactor=clamp(roughnessFactor*(.9+.2*mac),.04,1.);\n deco(vWP.xz,diffuseColor.rgb,roughnessFactor,metalnessFactor,totalEmissiveRadiance);\n#include <normal_fragment_begin>')
        .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.directSpecular=min(reflectedLight.directSpecular,vec3(.32));')
        .replace('#include <output_fragment>', `
 if(uReflOn>.5){vec3 wn=inverseTransformDirection(normal,viewMatrix);vec2 ru=vRf.xy/vRf.w+wn.xz*.05;float fr=.05+.95*pow(1.-saturate(dot(normal,geometry.viewDir)),4.);
 vec3 rc=texture2D(tRefl,ru,roughnessFactor*7.).rgb;outgoingLight+=min(rc,vec3(8.))*uRefl*mix(fr,1.,.28)*(1.-roughnessFactor*.75);}
#include <output_fragment>`);
    };
    M.customProgramCacheKey = () => 'floor' + glsl + ':' + tile;
    return M;
  }
  shared.tRefl = { value: null }; shared.uReflM = { value: new T.Matrix4() }; shared.uReflOn = { value: 0 };
  HG.floorMat = floorMat;

  /* ---------- 光の膜・噴射・火柱・ホログラム ---------- */
  const EV = 'varying vec3 vN,vV,vP;varying vec2 vUv;void main(){vUv=uv;vP=position;vec4 m=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vV=-m.xyz;gl_Position=projectionMatrix*m;}';
  /* 種類ごとに最初の1つは捨てずに残す。全部捨てると、次に使うたびに描画プログラムを作り直して画面が引っかかる */
  const KEPT = new Set();
  function fxMat(fs, color, o) {
    const m = new T.ShaderMaterial(Object.assign({
      transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, vertexShader: EV,
      uniforms: { c: { value: lin(color) }, a: { value: 1 }, t: shared.uTime }, fragmentShader: 'uniform vec3 c;uniform float a,t;varying vec3 vN,vV,vP;varying vec2 vUv;\n' + NOISE + 'void main(){float nv=abs(dot(normalize(vN),normalize(vV)));' + fs + '}'
    }, o)), k = fs + (o && o.side !== undefined ? o.side : ''); if (!KEPT.has(k)) { KEPT.add(k); m.dispose = () => {}; } return m;
  }
  HG.fx = {
    shell: (color, k) => fxMat(`vec4 h=hexc(vUv*vec2(${(k || 14).toFixed(1)},${((k || 14) * 0.6).toFixed(1)}));float e=smoothstep(.07,.0,.5-hexd(h.xy));float f=pow(1.-nv,2.2);float s=h21(h.zw*3.1+floor(t*5.));gl_FragColor=vec4(c*(f*1.6+e*(.35+f)+s*s*s*.35)*a,1.);`, color),
    /* 爆風: 武器の色がうずまく、厚みのある球 */
    burst: color => fxMat('float n=fbm(vec2(vUv.x*9.+vUv.y*2.,vUv.y*5.-t*1.7),64.),r=pow(1.-nv,1.5),h=smoothstep(.34,.7,n);vec3 q=mix(c*.75,c*1.7+vec3(.05),h);q=mix(q,c*1.6+vec3(1.1,1.,.8),smoothstep(.74,.98,n+r*.22));float al=clamp(.42+.4*h+r*.45,0.,1.);gl_FragColor=vec4(q*al*a,al*a*.72);', color, { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendEquation: T.AddEquation, premultipliedAlpha: true }),
    plate: color => fxMat('vec2 q=abs(vUv-.5)*2.;float b=max(smoothstep(.93,.99,q.x),smoothstep(.94,.99,q.y));vec4 h=hexc(vUv*vec2(9.,11.));float e=smoothstep(.07,.0,.5-hexd(h.xy));gl_FragColor=vec4(c*(b*1.3+e*.32+.07+.5*smoothstep(.08,0.,abs(fract(vUv.y-t*.8)-.5)))*a,1.);', color),
    plume: color => fxMat('float v=1.-vUv.y;float n=vn(vec2(vUv.x*8.,vUv.y*3.-t*16.),64.);float k=pow(v,1.6)*(.55+.75*n)*smoothstep(0.,.55,nv);gl_FragColor=vec4(mix(c*3.,vec3(5.),pow(v,5.))*k*a,1.);', color),
    pillar: color => fxMat('float n=fbm(vec2(vUv.x*7.,vUv.y*2.4-t*2.6),64.),v=vUv.y;float k=smoothstep(v*.75,v*.75+.35,n)*smoothstep(0.,.5,nv);vec3 q=mix(c*2.2,vec3(5.,3.4,1.6),smoothstep(.45,.9,n*(1.25-v)));gl_FragColor=vec4(q*k*a*(1.-v*.6),1.);', color),
    well: color => fxMat('vec2 q=vUv*2.-1.;float r=length(q),an=atan(q.y,q.x);float s=.5+.5*sin(an*3.+r*16.+t*14.);float k=smoothstep(1.,.2,r)*(.25+s*s)+smoothstep(.06,0.,abs(r-fract(1.-t*1.4)))*1.6;gl_FragColor=vec4(c*k*2.*a*smoothstep(1.,.9,r),1.);', color),
    holo: color => fxMat('float f=pow(1.-nv,1.6),l=.5+.5*sin(gl_FragCoord.y*1.1+t*18.),j=step(.93,h21(vec2(floor(t*18.),floor(vP.y*9.))));gl_FragColor=vec4(c*(.18+f*1.7)*(.55+.45*l)*(1.+j*1.5)*a,1.);', color, { side: T.FrontSide }),
    cone: color => fxMat('float v=1.-vUv.y;float n=fbm(vec2(vUv.x*5.+t*.05,vUv.y*1.5-t*.04),64.);gl_FragColor=vec4(c*pow(nv,2.2)*(1.-v)*(.35+.65*n)*a*smoothstep(0.,.15,v),1.);', color)
  };
  HG.fxMat = fxMat;

  /* ---------- 粒子 ---------- */
  const PV = `attribute vec4 a0,a1,a2,a3,a4;uniform float uTime;varying vec2 vQ;varying vec4 vC;varying float vK,vTy,vY,vSd;
void main(){float t=uTime-a0.w,k=t/max(a1.w,.001);vTy=a4.x;vSd=fract(a0.w*7.3+a0.x*3.1);
 if(k<0.||k>=1.){gl_Position=vec4(2.,2.,2.,1.);vQ=vec2(0.);vC=vec4(0.);vK=1.;vY=1.;return;}
 float dr=max(a4.z,.001);vec3 p=a0.xyz+a1.xyz*(1.-exp(-dr*t))/dr;p.y-=.5*a4.y*t*t;vec3 v=a1.xyz*exp(-dr*t)-vec3(0.,a4.y*t,0.);
 if(a4.y>1.&&p.y<.05){p.y=.05+abs(p.y)*.25;v.y=abs(v.y)*.3;}
 float s=mix(a3.x,a3.y,1.-pow(1.-k,2.5));vQ=position.xy*2.;vC=a2;vK=k;
 vec4 m=viewMatrix*vec4(p,1.);vec2 o;
 if(a4.w>0.){vec2 e=(viewMatrix*vec4(v,0.)).xy;float l=length(e);vec2 d=l>.001?e/l:vec2(0.,1.);o=d*position.y*2.*(s+l*a4.w)+vec2(d.y,-d.x)*position.x*2.*s;}
 else{float r=a3.z+a3.w*t,c=cos(r),n=sin(r);o=mat2(c,n,-n,c)*position.xy*2.*s;}
 m.xy+=o;vY=p.y+dot(vec2(viewMatrix[1][0],viewMatrix[1][1]),o);gl_Position=projectionMatrix*m;}`;
  /* 種類: 0=光 1=火花 2=煙 3=炎(冷えて煙になる) 4=十字光 5=破片 6=輪 */
  const PF = `uniform sampler2D tSmoke;uniform vec3 uSun,uAmb;varying vec2 vQ;varying vec4 vC;varying float vK,vTy,vY,vSd;
void main(){float r=length(vQ),f=1.-vK;vec4 o=vec4(0.);
 if(vTy<.5){float g=exp(-r*r*5.)*smoothstep(1.,.7,r);o=vec4(vC.rgb*g*vC.a*f*f,0.);}
 else if(vTy<1.5){float w=smoothstep(1.,0.,abs(vQ.x)),l=smoothstep(1.,.2,abs(vQ.y));o=vec4(mix(vC.rgb,vec3(6.),w*w*.4)*w*w*l*vC.a*min(1.,f*2.),0.);}
 else if(vTy<3.5){vec2 u=(vQ*.5+.5)*.5+vec2(step(.5,vSd),step(.5,fract(vSd*2.)))*.5;vec4 x=texture2D(tSmoke,u);
  vec3 n=normalize(vec3(vQ+(x.b-.5),.7));float li=.45+.55*max(0.,dot(n,normalize(vec3(-.4,.7,.5))));float er=smoothstep(vK*.85-.14,vK*.85+.46,x.a*(.45+x.b*1.05));
  float al=er*smoothstep(0.,.3,x.a)*smoothstep(0.,.45,vY);
  if(vTy<2.5)o=vec4(vC.rgb*(uAmb+uSun*li)*al*vC.a,al*vC.a);
  else{float h=clamp(x.b*1.15+x.a*.45-vK*1.9+.02,0.,1.);vec3 q=mix(vec3(.05,.046,.043)*(uAmb*2.+uSun*li),vC.rgb*.85,smoothstep(.04,.42,h));q=mix(q,vC.rgb*2.1+vec3(.16,.09,.0),smoothstep(.36,.74,h));q=mix(q,vec3(3.6,2.5,1.25)+vC.rgb,smoothstep(.76,1.,h));al*=vC.a*(1.-vK*vK);o=vec4(q*al,al*(1.-h*.35));}}
 else if(vTy<4.5){float g=exp(-r*r*9.)+.55*exp(-abs(vQ.x)*34.)*exp(-abs(vQ.y)*3.2)+.55*exp(-abs(vQ.y)*34.)*exp(-abs(vQ.x)*3.2);o=vec4(vC.rgb*g*vC.a*f*smoothstep(1.,.6,r),0.);}
 else if(vTy<5.5){float a=step(max(abs(vQ.x),abs(vQ.y)),.7);o=vec4(vC.rgb*(uAmb+uSun*(.4+.6*vQ.y))*a,a)*min(1.,f*4.);}
 else{float w=.05+.2*f;float g=smoothstep(w,0.,abs(r-.9+w));o=vec4(vC.rgb*g*vC.a*f,0.);}
 if(max(o.r,max(o.g,o.b))+o.a<.002)discard;gl_FragColor=o;}`;
  const premul = { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendEquation: T.AddEquation, premultipliedAlpha: true };

  function instGeo(names, max) {
    const G = new T.InstancedBufferGeometry();
    G.setAttribute('position', new T.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3));
    G.setIndex([0, 1, 2, 0, 2, 3]);
    const A = names.map(n => { const a = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4); a.setUsage(T.DynamicDrawUsage); G.setAttribute(n, a); return a; });
    G.instanceCount = 0;
    return [G, A];
  }

  class Particles {
    constructor(max, smoke) {
      this.max = max; this.i = 0; this.n = 0; this.dirty = false; this.time = 0;
      [this.geo, this.A] = instGeo(['a0', 'a1', 'a2', 'a3', 'a4'], max);
      this.U = { uTime: { value: 0 }, tSmoke: { value: smoke }, uSun: { value: lin(0xffffff) }, uAmb: { value: lin(0x444444) } };
      this.mesh = new T.Mesh(this.geo, new T.ShaderMaterial(Object.assign({ vertexShader: PV, fragmentShader: PF, uniforms: this.U }, premul)));
      this.mesh.frustumCulled = false; this.mesh.renderOrder = 20;
    }
    emit(ty, x, y, z, vx, vy, vz, life, s0, s1, c, a, o) {
      const i = this.i * 4, A = this.A;
      o = o || {};
      A[0].array.set([x, y, z, this.time + (o.delay || 0)], i);
      A[1].array.set([vx, vy, vz, life], i);
      A[2].array.set([c.r, c.g, c.b, a], i);
      A[3].array.set([s0, s1, o.rot === undefined ? Math.random() * 6.28 : o.rot, o.rv || 0], i);
      A[4].array.set([ty, o.grav || 0, o.drag || 0, o.st || 0], i);
      this.i = (this.i + 1) % this.max; this.n = Math.min(this.max, this.n + 1); this.dirty = true;
    }
    update(dt) {
      this.time += dt; this.U.uTime.value = this.time;
      if (this.dirty) { this.A.forEach(a => { a.needsUpdate = true; }); this.geo.instanceCount = this.n; this.dirty = false; }
    }
    clear() { this.A[1].array.fill(0); this.n = 0; this.i = 0; this.geo.instanceCount = 0; this.dirty = true; }
  }

  /* 毎フレーム積み直す帯状の光(弾・光線) */
  class Beams {
    constructor(max) {
      this.max = max; this.n = 0;
      [this.geo, this.A] = instGeo(['b0', 'b1', 'b2'], max);
      this.mesh = new T.Mesh(this.geo, new T.ShaderMaterial(Object.assign({}, premul, {
        vertexShader: `attribute vec4 b0,b1,b2;varying vec2 vQ;varying vec4 vC;varying float vL;void main(){vec3 d=b1.xyz-b0.xyz;float l=length(d);d=l>1e-4?d/l:vec3(0.,1.,0.);vec3 c=normalize(cameraPosition-(b0.xyz+b1.xyz)*.5),s=normalize(cross(d,c)+1e-5);float w=b0.w;
 vec3 p=mix(b0.xyz,b1.xyz,position.y+.5)+d*position.y*2.*w+s*position.x*2.*w;vQ=vec2(position.x*2.,position.y*(l+2.*w)/w);vL=l*.5/w;vC=vec4(b2.rgb,b1.w);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
        fragmentShader: 'varying vec2 vQ;varying vec4 vC;varying float vL;void main(){float y=max(0.,abs(vQ.y)-vL),r=length(vec2(vQ.x,y));float tail=smoothstep(-vL-1.,vL,vQ.y);float g=exp(-r*r*5.)*smoothstep(1.,.7,r),k=smoothstep(.2,.04,r)*tail;float tt=mix(.06,1.,tail*tail);gl_FragColor=vec4((vC.rgb*g*2.+(vC.rgb*1.6+vec3(1.1))*k)*vC.a*tt,clamp(g*1.1*vC.a*tt,0.,.85));}'
      })));
      this.mesh.frustumCulled = false; this.mesh.renderOrder = 21;
    }
    begin() { this.n = 0; }
    add(ax, ay, az, bx, by, bz, w, c, a) {
      if (this.n >= this.max) return;
      const i = this.n++ * 4;
      this.A[0].array.set([ax, ay, az, w], i); this.A[1].array.set([bx, by, bz, a], i); this.A[2].array.set([c.r, c.g, c.b, 0], i);
    }
    end() { this.A.forEach(a => { a.needsUpdate = true; }); this.geo.instanceCount = this.n; }
  }

  /* 床に貼る印: 0=焦げ 1=足元リング 2=警告円 3=衝撃波 4=接地影 */
  class Flats {
    constructor(max) {
      this.max = max; this.n = 0; this.keep = [];
      [this.geo, this.A] = instGeo(['f0', 'f1', 'f2'], max);
      this.mesh = new T.Mesh(this.geo, new T.ShaderMaterial(Object.assign({}, premul, {
        side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { t: shared.uTime },
        vertexShader: 'attribute vec4 f0,f1,f2;varying vec2 vQ;varying vec4 vC;varying float vT;void main(){float c=cos(f1.x),s=sin(f1.x);vec2 q=position.xy*2.;vQ=q;vC=f2;vT=f1.y;vec2 o=mat2(c,-s,s,c)*q*f0.w;gl_Position=projectionMatrix*viewMatrix*vec4(f0.xyz+vec3(o.x,0.,o.y),1.);}',
        fragmentShader: 'uniform float t;varying vec2 vQ;varying vec4 vC;varying float vT;' + NOISE + `void main(){float r=length(vQ),an=atan(vQ.y,vQ.x);vec4 o=vec4(0.);if(r>1.)discard;
 if(vT<.5){float n=fbm(vQ*3.+vC.r*40.,64.),m=smoothstep(.95,.25,r+(n-.5)*.7);o=vec4(vec3(.012),1.)*m*vC.a*.85;}
 else if(vT<1.5){float a=smoothstep(.035,.0,abs(r-.86)),d=smoothstep(.05,0.,abs(r-.7))*step(.0,sin(an*3.+t*2.))*.8,k=smoothstep(.06,.0,abs(vQ.y-.98+abs(vQ.x)*.9)-.05)*step(abs(vQ.x),.2);o=vec4(vC.rgb*(a*1.6+d+k*2.+smoothstep(.95,.2,r)*.1)*vC.a,0.);}
 else if(vT<2.5){float a=smoothstep(.05,0.,abs(r-.93)),d=step(0.,sin(an*12.+t*6.))*smoothstep(.06,0.,abs(r-.78)),p=smoothstep(.25,0.,abs(r-fract(t*1.6)));o=vec4(vC.rgb*(a*2.4+d*1.4+p*.5+.18)*vC.a,0.);}
 else if(vT<3.5){float g=smoothstep(.3,0.,abs(r-.8))*smoothstep(1.,.85,r);o=vec4(vC.rgb*g*vC.a,0.);}
 else o=vec4(0.,0.,0.,smoothstep(1.,.1,r)*vC.a);gl_FragColor=o;}`
      })));
      this.mesh.frustumCulled = false; this.mesh.renderOrder = 5;
    }
    begin() { this.n = 0; }
    add(ty, x, y, z, s, rot, c, a) {
      if (this.n >= this.max) return;
      const i = this.n++ * 4;
      this.A[0].array.set([x, y, z, s], i); this.A[1].array.set([rot, ty, 0, 0], i); this.A[2].array.set([c.r, c.g, c.b, a], i);
    }
    end() { this.A.forEach(a => { a.needsUpdate = true; }); this.geo.instanceCount = this.n; }
  }
  Object.assign(HG, { Particles, Beams, Flats, makeEnv, fsm });

  /* ---------- 画質 ---------- */
  HG.QUALITY = {
    high: { px: 2.6e6, dpr: 2.2, msaa: 4, ao: 1, refl: 0.5, dof: 1, shadow: 2048 },
    mid: { px: 1.7e6, dpr: 2, msaa: 0, ao: 1, refl: 0.4, dof: 1, shadow: 1536 },
    low: { px: 0.8e6, dpr: 1.3, msaa: 0, ao: 0, refl: 0, dof: 0, shadow: 1024 }
  };

  class Gfx {
    constructor(canvas) {
      this.canvas = canvas;
      const gl = this.gl = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false, depth: false });
      gl.outputEncoding = T.LinearEncoding; gl.toneMapping = T.NoToneMapping; gl.autoClear = false;
      gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
      gl.info.autoReset = false;
      this.scale = 1; this.key = ''; this.q = HG.QUALITY.mid; this.waves = [];
      this.panel = bake(gl, 1024, PANEL, 2.6, true);
      shared.tPanel.value = this.panel.map; shared.tArmor.value = (this.armor = bake(gl, 1024, ARMOR, 1.6, true)).map;
      this.smoke = bake(gl, 512, SMOKE, 1, false);
      this.smokeTex = this.packSmoke();
      this.build();
    }
    /* 煙は R=明暗 / B=崩れ / A=形 の1枚にまとめ直す */
    packSmoke() {
      const rt = bakeRT(512, false), m = fsm(NOISE + SMOKE + 'void main(){vec3 c;float h,r,k;surf(vUv,c,h,r,k);float n=clamp((h-.3)*2.6,0.,1.);gl_FragColor=vec4(h,n,n,c.r*(.3+.7*n));}');
      pass(this.gl, m, rt); m.dispose(); this.gl.setRenderTarget(null); this.smoke.dispose();
      return rt.texture;
    }
    build() {
      const U = v => ({ value: v }), V2 = () => new T.Vector2();
      this.mAO = fsm(`uniform sampler2D tD;uniform mat4 uP,uI;uniform vec2 uR;
vec3 vp(vec2 u){vec4 c=uI*vec4(vec3(u,texture2D(tD,u).x)*2.-1.,1.);return c.xyz/c.w;}
void main(){vec3 p=vp(vUv);if(-p.z>120.){gl_FragColor=vec4(1.);return;}vec2 e=1./uR;
 vec3 r=vp(vUv+vec2(e.x,0.))-p,l=p-vp(vUv-vec2(e.x,0.)),u=vp(vUv+vec2(0.,e.y))-p,d=p-vp(vUv-vec2(0.,e.y));
 vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(u.z)<abs(d.z)?u:d));
 float ig=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),R=1.5,s=min(R*uP[1][1]*.5/-p.z,.14),o=0.;
 for(int i=0;i<10;i++){float a=(float(i)+ig)*.1,g=a*13.+ig*6.283;vec3 v=vp(vUv+vec2(cos(g)*uR.y/uR.x,sin(g))*a*s)-p;float vv=dot(v,v);o+=max(0.,dot(v,n)-.03-.0012*-p.z)/(vv+.12)*max(0.,1.-vv/(R*R));}
 gl_FragColor=vec4(pow(clamp(1.-o*.17,0.,1.),1.35));}`, { tD: U(null), uP: U(new T.Matrix4()), uI: U(new T.Matrix4()), uR: U(V2()) });
      this.mBlur = fsm('uniform sampler2D t;uniform vec2 px;void main(){float s=0.;for(int y=0;y<4;y++)for(int x=0;x<4;x++)s+=texture2D(t,vUv+(vec2(float(x),float(y))-1.5)*px).r;gl_FragColor=vec4(s/16.);}', { t: U(null), px: U(V2()) });
      this.mDown = fsm('uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 a=texture2D(t,vUv).rgb*4.,b=texture2D(t,vUv+px).rgb,c=texture2D(t,vUv-px).rgb,d=texture2D(t,vUv+vec2(px.x,-px.y)).rgb,e=texture2D(t,vUv-vec2(px.x,-px.y)).rgb;vec3 s=min((a+b+c+d+e)/8.,vec3(th>0.?9.:30.));if(th>0.){float l=max(s.r,max(s.g,s.b));s*=max(0.,l-th)/max(l,1e-4);}gl_FragColor=vec4(s,1.);}', { t: U(null), px: U(V2()), th: U(0) });
      this.mUp = fsm('uniform sampler2D t;uniform vec2 px;uniform float k;void main(){vec3 s=texture2D(t,vUv+vec2(-px.x*2.,0.)).rgb+texture2D(t,vUv+vec2(px.x*2.,0.)).rgb+texture2D(t,vUv+vec2(0.,px.y*2.)).rgb+texture2D(t,vUv-vec2(0.,px.y*2.)).rgb+2.*(texture2D(t,vUv+px).rgb+texture2D(t,vUv-px).rgb+texture2D(t,vUv+vec2(px.x,-px.y)).rgb+texture2D(t,vUv+vec2(-px.x,px.y)).rgb);gl_FragColor=vec4(s/12.*k,1.);}', { t: U(null), px: U(V2()), k: U(1) }, { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendEquation: T.AddEquation, transparent: true });
      this.mComp = fsm(NOISE + `uniform sampler2D tC,tB,tA,tQ,tE,tD;uniform vec4 uW[3];uniform float uT,uAO,uExpo,uBloom,uSat,uCon,uVig,uCA,uDof,uAs,uN,uF,uFade;uniform vec4 uFo;uniform vec3 uLo,uHi;
vec3 aces(vec3 c){c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;vec3 a=c*(c+.0245786)-.000090537,b=c*(.983729*c+.432951)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.);}
void main(){vec2 u=vUv;
 for(int i=0;i<3;i++){vec4 w=uW[i];if(w.w>0.){vec2 d=(vUv-w.xy)*vec2(uAs,1.);float l=length(d),k=(l-w.z)/(.03+w.z*.18);u-=d/max(l,1e-3)*exp(-k*k)*w.w*.02/vec2(uAs,1.);}}
 float d=texture2D(tD,u).x,z=2.*uN*uF/(uF+uN-(d*2.-1.)*(uF-uN));vec2 q=vUv-.5,ca=q*dot(q,q)*uCA;
 vec3 c=vec3(texture2D(tC,u-ca).r,texture2D(tC,u).g,texture2D(tC,u+ca).b);
 if(uAO>0.){float a=texture2D(tA,u).r,l=dot(c,vec3(.3,.6,.1));c*=mix(1.,a,uAO*(1.-smoothstep(.9,2.6,l)));}
 if(uDof>0.){float k=z>uFo.x?smoothstep(uFo.x+uFo.y,uFo.x+uFo.z,z):1.-smoothstep(uFo.x*.12,uFo.x*.12+uFo.w*.35,z);k*=uDof;vec3 a=texture2D(tQ,u).rgb,b=texture2D(tE,u).rgb;c=k<.5?mix(c,a,smoothstep(0.,1.,k*2.)):mix(a,b,k*2.-1.);}
 c+=texture2D(tB,u).rgb*uBloom;c*=uExpo;{float m=max(c.r,max(c.g,c.b));if(m>.85){float n=.85+.62*log(1.+(m-.85)/.62);c*=n/m;c=mix(c,vec3(n),clamp((m-3.)*.05,0.,.5));}}c=aces(c*1.35);
 c=pow(c,vec3(.4545));float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,uSat);c=mix(vec3(.46),c,uCon);c+=uLo*(1.-l)*(1.-l);c*=mix(vec3(1.),uHi,l);
 c*=1.-uVig*smoothstep(.25,1.05,length(q*vec2(1.,.92))*1.35);c+=(h21(gl_FragCoord.xy)-.5)*.006;
 gl_FragColor=vec4(clamp(c*uFade,0.,1.),1.);}`, { tC: U(null), tB: U(null), tA: U(null), tQ: U(null), tE: U(null), tD: U(null), uW: U([new T.Vector4(), new T.Vector4(), new T.Vector4()]), uT: U(0), uAO: U(1), uExpo: U(1), uBloom: U(1), uSat: U(1), uCon: U(1), uVig: U(0.4), uCA: U(0), uDof: U(0), uAs: U(1), uN: U(0.5), uF: U(400), uFade: U(1), uFo: U(new T.Vector4(20, 10, 60, 10)), uLo: U(lin(0)), uHi: U(new T.Color(1, 1, 1)) });
      this.mFx = fsm(`uniform sampler2D t;uniform vec2 px;float lu(vec3 c){return dot(c,vec3(.299,.587,.114));}
void main(){vec3 m=texture2D(t,vUv).rgb,a=texture2D(t,vUv+vec2(-1.,-1.)*px).rgb,b=texture2D(t,vUv+vec2(1.,-1.)*px).rgb,c=texture2D(t,vUv+vec2(-1.,1.)*px).rgb,d=texture2D(t,vUv+px).rgb;
 float M=lu(m),A=lu(a),B=lu(b),C=lu(c),D=lu(d),lo=min(M,min(min(A,B),min(C,D))),hi=max(M,max(max(A,B),max(C,D)));vec2 q=vec2(-((A+B)-(C+D)),(A+C)-(B+D));
 float rd=max((A+B+C+D)*.03125,.0078),k=1./(min(abs(q.x),abs(q.y))+rd);q=clamp(q*k,-8.,8.)*px;
 vec3 e=.5*(texture2D(t,vUv+q*(1./3.-.5)).rgb+texture2D(t,vUv+q*(2./3.-.5)).rgb),f=e*.5+.25*(texture2D(t,vUv-q*.5).rgb+texture2D(t,vUv+q*.5).rgb);float F=lu(f);vec3 r=(F<lo||F>hi)?e:f;
 if(hi-lo<max(.03,hi*.09))r=clamp(m+(m-(a+b+c+d)*.25)*.1,0.,1.);gl_FragColor=vec4(r,1.);}`, { t: U(null), px: U(V2()) });
    }
    quality(name) { this.q = HG.QUALITY[name]; this.level = name; this.key = ''; }
    size() {
      const w = this.canvas.clientWidth || 300, h = this.canvas.clientHeight || 300;
      const pr = Math.min(g.devicePixelRatio || 1, this.q.dpr, Math.sqrt(this.q.px / (w * h))) * this.scale;
      const W = Math.max(64, Math.round(w * pr)), H = Math.max(64, Math.round(h * pr)), key = [W, H, this.level].join();
      this.w = w; this.h = h;
      if (key === this.key) return;
      this.key = key; this.W = W; this.H = H;
      this.gl.setPixelRatio(1); this.gl.setSize(W, H, false);
      (this.rts || []).forEach(r => r.dispose());
      const rt = (k, o) => new T.WebGLRenderTarget(Math.max(2, Math.ceil(W * k)), Math.max(2, Math.ceil(H * k)), Object.assign({ type: T.HalfFloatType, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter }, o));
      const depth = new T.DepthTexture(W, H, T.UnsignedIntType);
      depth.minFilter = depth.magFilter = T.NearestFilter;
      const R = this.R = {
        main: rt(1, { depthBuffer: true, depthTexture: depth, samples: this.q.msaa }), ao: rt(0.5, { type: T.UnsignedByteType }), ao2: rt(0.5, { type: T.UnsignedByteType }),
        d1: rt(0.5), d2: rt(0.25), d3: rt(0.125), b2: rt(0.25), b3: rt(0.125), b4: rt(0.0625), b5: rt(0.03125), b6: rt(0.0156), ldr: rt(1, { type: T.UnsignedByteType })
      };
      this.rts = Object.values(R);
      if (this.q.refl) { R.refl = rt(this.q.refl, { depthBuffer: true, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }); this.rts.push(R.refl); }
    }
    /* 床に映り込む像 */
    reflect(scene, cam) {
      const on = this.q.refl && this.useRefl;
      shared.uReflOn.value = on ? 1 : 0;
      if (!on) return;
      const v = this.rc || (this.rc = new T.PerspectiveCamera(), this.rc.layers.enable(2), this.rc), p = new T.Vector3().setFromMatrixPosition(cam.matrixWorld), m = new T.Matrix4().extractRotation(cam.matrixWorld);
      const look = new T.Vector3(0, 0, -1).applyMatrix4(m).add(p), up = new T.Vector3(0, 1, 0).applyMatrix4(m);
      v.position.set(p.x, -p.y, p.z); v.up.set(up.x, -up.y, up.z); v.lookAt(look.x, -look.y, look.z);
      v.near = cam.near; v.far = cam.far; v.updateMatrixWorld(); v.projectionMatrix.copy(cam.projectionMatrix); v.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
      shared.uReflM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);
      const pl = new T.Plane(new T.Vector3(0, 1, 0), 0.02).applyMatrix4(v.matrixWorldInverse), k = new T.Vector4(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant), E = v.projectionMatrix.elements;
      k.multiplyScalar(2 / k.dot(new T.Vector4((Math.sign(k.x) + E[8]) / E[0], (Math.sign(k.y) + E[9]) / E[5], -1, (1 + E[10]) / E[14])));
      E[2] = k.x; E[6] = k.y; E[10] = k.z + 1; E[14] = k.w;
      const gl = this.gl;
      shared.tRefl.value = null;
      gl.shadowMap.autoUpdate = false;
      gl.setRenderTarget(this.R.refl); gl.clear(); gl.render(scene, v);
      gl.shadowMap.autoUpdate = true;
      shared.tRefl.value = this.R.refl.texture;
    }
    wave(x, y, r, k) { this.waves.push({ x, y, r, k, t: 0 }); if (this.waves.length > 3) this.waves.shift(); }
    render(scene, cam, G, dt) {
      this.size();
      const gl = this.gl, R = this.R, q = this.q, C = this.mComp.uniforms;
      gl.info.reset();
      this.reflect(scene, cam);
      gl.setRenderTarget(R.main); gl.setClearColor(0x000000, 1); gl.clear(); gl.render(scene, cam);
      const ao = q.ao && G.ao !== 0;
      if (ao) {
        const u = this.mAO.uniforms;
        u.tD.value = R.main.depthTexture; u.uP.value.copy(cam.projectionMatrix); u.uI.value.copy(cam.projectionMatrixInverse); u.uR.value.set(R.ao.width, R.ao.height);
        pass(gl, this.mAO, R.ao);
        this.mBlur.uniforms.t.value = R.ao.texture; this.mBlur.uniforms.px.value.set(1 / R.ao.width, 1 / R.ao.height);
        pass(gl, this.mBlur, R.ao2);
      }
      const down = (a, b, th) => { const u = this.mDown.uniforms; u.t.value = a.texture; u.px.value.set(1 / a.width, 1 / a.height); u.th.value = th || 0; pass(gl, this.mDown, b); };
      const up = (a, b, k) => { const u = this.mUp.uniforms; u.t.value = a.texture; u.px.value.set(1 / a.width, 1 / a.height); u.k.value = k; pass(gl, this.mUp, b); };
      down(R.main, R.d1); down(R.d1, R.d2); if (q.dof) down(R.d2, R.d3);
      down(R.d1, R.b2, G.th || 1.25); down(R.b2, R.b3); down(R.b3, R.b4); down(R.b4, R.b5); down(R.b5, R.b6);
      up(R.b6, R.b5, 1); up(R.b5, R.b4, 1); up(R.b4, R.b3, 0.9); up(R.b3, R.b2, 0.8);
      this.waves = this.waves.filter(w => (w.t += dt) < 0.45);
      for (let i = 0; i < 3; i++) { const w = this.waves[i]; if (w) C.uW.value[i].set(w.x, w.y, w.r * (0.15 + (w.t / 0.45) * 1.1), w.k * (1 - w.t / 0.45)); else C.uW.value[i].w = 0; }
      C.tC.value = R.main.texture; C.tB.value = R.b2.texture; C.tA.value = R.ao2.texture; C.tQ.value = R.d2.texture; C.tE.value = R.d3.texture; C.tD.value = R.main.depthTexture;
      C.uT.value += dt; C.uAO.value = ao ? 1 : 0; C.uAs.value = this.W / this.H; C.uN.value = cam.near; C.uF.value = cam.far;
      C.uExpo.value = G.expo; C.uBloom.value = G.bloom; C.uSat.value = G.sat; C.uCon.value = G.con; C.uVig.value = G.vig; C.uCA.value = (G.ca || 0); C.uDof.value = q.dof ? G.dof || 0 : 0;
      C.uFo.value.set(G.focus || 20, G.far0 || 14, G.far1 || 70, G.near0 || 8); C.uLo.value.copy(G.lo); C.uHi.value.copy(G.hi); C.uFade.value = G.fade === undefined ? 1 : G.fade;
      pass(gl, this.mComp, R.ldr);
      this.mFx.uniforms.t.value = R.ldr.texture; this.mFx.uniforms.px.value.set(1 / this.W, 1 / this.H);
      pass(gl, this.mFx, null);
    }
  }
  HG.Gfx = Gfx;
})(window);
