/* ハコニワギア : ステージ5か所と格納庫。機体は手のひらサイズなので、まわりの物は巨大に見える */
(function (g) {
  'use strict';
  const HG = g.HG, T = g.THREE, PI = Math.PI;
  const col = c => new T.Color(c);

  /* ---------- 床と素材の質感(GLSL) ---------- */
  const V2N = `
float vn(vec2 p,vec2 per){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(mod(i,per)),h21(mod(i+vec2(1,0),per)),f.x),mix(h21(mod(i+vec2(0,1),per)),h21(mod(i+vec2(1,1),per)),f.x),f.y);}
float fbm(vec2 p,vec2 per){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p,per);p*=2.;per*=2.;a*=.5;}return s/.97;}
#define SURF void surf(vec2 uv,out vec3 c,out float h,out float ro,out float me)
#define EDGE(q) min(min(q.x,1.-q.x),min(q.y,1.-q.y))
`;
  const TEX = {
    mat: ['SURF{float n=vn(uv*300.,300.),m=fbm(uv*5.,5.);float ct=smoothstep(.93,.97,vn(vec2(uv.x*2.+uv.y*40.,uv.y*3.-uv.x*3.),vec2(512.)))*smoothstep(.5,.8,m);c=vec3(.012,.105,.075)*(.75+.5*m)*(.92+.16*n)+ct*.03;h=n*.12-ct*.35;ro=.55+.2*n+.1*m;me=0.;}', 1.6],
    wood: ['SURF{float r=floor(uv.y*4.),k=h21(vec2(r,3.)),y=fract(uv.y*4.);float gr=fbm(vec2(uv.x*6.+k*5.,uv.y*110.),vec2(6.,110.)),rg=sin((uv.y*22.+fbm(vec2(uv.x*3.,uv.y*9.),vec2(3.,9.))*4.)*6.283)*.5+.5;float g=smoothstep(.02,.006,min(y,1.-y));c=mix(vec3(.13,.058,.022),vec3(.36,.19,.085),gr*.7+rg*.25+k*.15-.1)*(1.-g*.75);h=gr*.3+(1.-g)*.5;ro=.42+gr*.25;me=0.;}', 1.6],
    stone: ['SURF{vec2 p=uv*4.;p.x+=.5*mod(floor(p.y),2.);vec2 id=floor(p),f=fract(p);id.x=mod(id.x,4.);float n=fbm(uv*14.,14.),n2=fbm(uv*50.,50.);float e=EDGE(f)+(n2-.5)*.02,g=smoothstep(.04,.014,e),k=h21(id+2.),ms=smoothstep(.55,.75,fbm(uv*5.+3.,5.));c=mix(vec3(.3,.275,.24),vec3(.47,.44,.39),k)*(.6+.6*n)*(.85+.3*n2);c=mix(c,vec3(.05,.075,.022),max(g*.9,ms*.35));h=(1.-g)*.7+n*.3+n2*.16+(k-.5)*.12;ro=.74+.2*n;me=0.;}', 2.4],
    court: ['SURF{float n=fbm(uv*9.,9.);vec2 q=fract(uv*2.);float g=smoothstep(.007,.002,EDGE(q)),k=h21(floor(uv*2.)+4.);c=vec3(.014,.04,.115)*(.88+.14*n+.12*k)*(1.-.7*g);h=(1.-g)*.4;ro=.15+.09*n+.04*k;me=.25;}', 1],
    plate: ['SURF{vec2 q=fract(uv*2.);float g=smoothstep(.012,.004,EDGE(q)),r=smoothstep(.5,.78,fbm(uv*6.+1.,6.)),n=fbm(uv*26.,26.);vec2 t=uv*44.,ti=floor(t),f=fract(t)-.5;f=mod(ti.x+ti.y,2.)>.5?vec2(f.x+f.y,f.y-f.x)*.707:vec2(f.x-f.y,f.x+f.y)*.707;float z=smoothstep(.46,.3,length(vec2(f.x*3.4,f.y*1.15)));vec2 rv=EDGE(q)<.06?abs(fract(q*8.)-.5):vec2(1.);float b=smoothstep(.14,.08,length(rv))*step(EDGE(q),.055)*step(.02,EDGE(q));c=mix(vec3(.15,.148,.15),vec3(.17,.06,.022),r*.75)*(.7+.5*n)*(1.-g*.8)*(1.+z*.35);h=z*.32+(1.-g)*.5+b*.4;ro=mix(.34,.8,r)-z*.1+.1*n;me=mix(.92,.25,r);}', 2],
    glass: ['SURF{float n=fbm(uv*7.,7.);c=vec3(.007,.006,.016)*(.7+.6*n);h=n*.02;ro=.05+.1*n;me=.35;}', 0.4],
    soil: ['SURF{float n=fbm(uv*9.,9.),m=fbm(uv*40.,40.);c=mix(vec3(.035,.075,.012),vec3(.1,.16,.03),n)*(.6+.7*m);h=m;ro=.95;me=0.;}', 1.5],
    concrete: ['SURF{float n=fbm(uv*8.,8.),m=fbm(uv*60.,60.);vec2 v=vor(uv*7.,7.);float k=smoothstep(.05,.0,v.y-v.x)*smoothstep(.55,.7,fbm(uv*4.+9.,4.));c=vec3(.3,.29,.28)*(.62+.6*n)*(.85+.3*m)*(1.-k*.6);h=n*.3+m*.2-k*.5;ro=.8+.15*m;me=0.;}', 1.6],
    bark: ['SURF{float n=fbm(vec2(uv.x*26.,uv.y*5.),vec2(26.,5.)),m=fbm(vec2(uv.x*60.,uv.y*20.),vec2(60.,20.));float k=smoothstep(.3,.6,n);c=mix(vec3(.05,.032,.02),vec3(.25,.18,.12),k)*(.7+.5*m);h=k*1.4+m*.4;ro=.92;me=0.;}', 3]
  };

  /* ---------- 作業用コンテキスト ---------- */
  class Ctx {
    constructor(gfx, A) {
      this.gfx = gfx; this.gl = gfx.gl; this.A = A; this.H = A.half; this.group = new T.Group(); this.ticks = []; this.trash = []; this.parts = [];
      let s = 7919; this.rnd = () => ((s = (s * 48271) % 2147483647) / 2147483647);
      this.rr = (a, b) => a + (b - a) * this.rnd();
    }
    keep(o) { this.trash.push(o); return o; }
    tex(name, size) { const [src, bump] = TEX[name]; return this.keep(HG.bake(this.gl, size || 1024, V2N + src, bump)); }
    part(pal, mat, o) { const P = new HG.Part(pal); this.parts.push([P, mat, o || {}]); return P; }
    texMat(t, rep, o) { t.map.repeat.set(rep, rep); return this.keep(new T.MeshStandardMaterial(Object.assign({ vertexColors: true, map: t.map, normalMap: t.normalMap, roughnessMap: t.orm, metalnessMap: t.orm, metalness: 1, roughness: 1 }, o))); }
    mesh(geo, mat, x, y, z, layer) { const m = new T.Mesh(this.keep(geo), this.keep(mat)); m.position.set(x || 0, y || 0, z || 0); if (layer) m.layers.set(layer); this.group.add(m); return m; }
    floor(t, tile, deco, refl, o) {
      const m = this.mesh(new T.PlaneGeometry(this.H * 2, this.H * 2), HG.floorMat(t, tile, 'const float H=' + this.H.toFixed(1) + ';' + deco, refl, o), 0, 0, 0, 3);
      m.rotation.x = -PI / 2; m.receiveShadow = true; return m;
    }
    ground(t, tile, size, y, deco, refl) { const m = this.mesh(new T.PlaneGeometry(size * 2, size * 2), HG.floorMat(t, tile, deco || '', refl || 0), 0, y, 0, 3); m.rotation.x = -PI / 2; m.receiveShadow = true; return m; }
    sky(fs, uniforms) {
      const m = this.mesh(new T.SphereGeometry(300, 32, 24), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: Object.assign({ t: HG.shared.uTime }, uniforms), vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float t;varying vec3 d;' + HG.NOISE + 'void main(){vec3 r=normalize(d);vec3 c=vec3(0.);' + fs + 'gl_FragColor=vec4(max(c,vec3(0.)),1.);}' }));
      m.renderOrder = -10; m.frustumCulled = false; return m;
    }
    /* 箱庭を囲む光の壁 */
    walls(color, h) {
      const H = this.H, U = { c: { value: col(color) }, p0: { value: new T.Vector3() }, p1: { value: new T.Vector3() }, t: HG.shared.uTime, hi: { value: h || 5 } };
      const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: U, vertexShader: 'varying vec3 w;varying vec2 u;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;u=uv;gl_Position=projectionMatrix*viewMatrix*p;}',
        fragmentShader: 'uniform vec3 c,p0,p1;uniform float t,hi;varying vec3 w;varying vec2 u;' + HG.NOISE + 'void main(){float y=w.y/hi;vec2 q=vec2(w.x+w.z,w.y)*1.15;vec4 h=hexc(q);float e=smoothstep(.055,.01,.5-hexd(h.xy)),f=pow(1.-y,2.5);float a=exp(-pow(distance(w,p0)/3.6,2.))+exp(-pow(distance(w,p1)/3.6,2.));float s=h21(h.zw*1.7+floor(t*2.));float k=exp(-w.y*2.6)*.55+e*f*(.10+a*1.5)+a*.10*f+step(.965,s)*f*.22+smoothstep(.12,0.,abs(fract(w.y*.14-t*.22)-.5))*.0;gl_FragColor=vec4(c*k,1.);}' });
      this.keep(mat); const geo = this.keep(new T.PlaneGeometry(H * 2, h || 5));
      [[0, -H, 0], [0, H, 0], [-H, 0, PI / 2], [H, 0, PI / 2]].forEach(q => { const m = new T.Mesh(geo, mat); m.position.set(q[0], (h || 5) / 2, q[1]); m.rotation.y = q[2]; m.renderOrder = 12; this.group.add(m); });
      this.ticks.push((dt, t, R) => { if (R) { U.p0.value.set(R[0].x, R[0].y + 1.2, R[0].z); U.p1.value.set(R[1].x, R[1].y + 1.2, R[1].z); } });
    }
    /* 外周のレールと四隅の発生器 */
    rim(P, y) {
      const H = this.H;
      [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(([x, z]) => { const w = x ? 0.7 : H * 2 + 1.4, d = x ? H * 2 : 0.7; P.box('F', w, 0.5, d, x * (H + 0.35), (y || 0) - 0.12, z * (H + 0.35), { b: 0.06 }); P.box('G', x ? 0.08 : H * 2, 0.05, x ? H * 2 : 0.08, x * (H + 0.2), (y || 0) + 0.14, z * (H + 0.2), { b: 0, g: 5 }); });
      [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([x, z]) => P.at([x * (H + 0.4), 0, z * (H + 0.4)], [0, PI / 4, 0], q => { q.box('A', 1.7, 1.1, 1.7, 0, 0.35, 0, { t: [0.72, 0.72], b: 0.12 }); q.box('F', 0.8, 1.6, 0.8, 0, 1.5, 0, { t: [0.6, 0.6], b: 0.08 }); q.cyl('G', 0.2, 0.2, 0.5, 0, 2.5, 0, { g: 7 }); q.cyl('F', 0.32, 0.26, 0.14, 0, 2.8, 0, {}); q.cyl('F', 0.32, 0.32, 0.12, 0, 2.24, 0, {}); }));
    }
    /* 漂う粒(ほこり・花粉・火の粉・データ片) */
    motes(n, color, size, box, vel, glow) {
      const p = new Float32Array(n * 3), s = new Float32Array(n); for (let i = 0; i < n; i++) { p.set([this.rr(-1, 1) * box[0], this.rnd() * box[1], this.rr(-1, 1) * box[2]], i * 3); s[i] = this.rnd(); }
      const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(p, 3)); G.setAttribute('s', new T.BufferAttribute(s, 1));
      const m = new T.Points(this.keep(G), this.keep(new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: HG.shared.uTime, c: { value: col(color).multiplyScalar(glow || 1) }, v: { value: new T.Vector3(...vel) }, b: { value: new T.Vector3(...box) }, z: { value: size }, px: HG.shared.uPx },
        vertexShader: 'attribute float s;uniform float t,z,px;uniform vec3 v,b;varying float k;void main(){vec3 p=position+v*t*(.5+s)+vec3(sin(t*.7+s*40.),sin(t*.5+s*70.)*.5,cos(t*.6+s*90.))*.9;p.xz=mod(p.xz+b.xz,b.xz*2.)-b.xz;p.y=mod(p.y,b.y);k=(.4+.6*sin(t*(1.+s*2.)+s*50.))*smoothstep(0.,.1,p.y/b.y)*smoothstep(1.,.8,p.y/b.y);vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=clamp(z*(.5+s)*px/-m.z,1.,40.);gl_Position=projectionMatrix*m;}',
        fragmentShader: 'uniform vec3 c;varying float k;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*exp(-r*r*4.)*max(k,0.),1.);}' })));
      m.frustumCulled = false; m.renderOrder = 15; m.layers.set(2); this.group.add(m); return m;
    }
    label(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = this.keep(new T.CanvasTexture(c)); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; }
    finish() {
      this.obs = this.A.obstacles.map(() => []); this.parts.forEach(([P, mat, o, cuts]) => { if (P.empty) return; const mm = mat || this.keep(HG.uber(false, o.m)); if (!o.far && !mm.isCut && this.A.obstacles.length) { HG.cut(mm); mm.isCut = true; } const full = this.keep(P.build());
        if (cuts) { const src = full.index.array, rest = []; let p = 0; cuts.forEach(([i, s, e]) => { for (; p < s; p++) rest.push(src[p]); p = e; const G = new T.BufferGeometry(); Object.keys(full.attributes).forEach(k => G.setAttribute(k, full.attributes[k])); G.setIndex(new T.BufferAttribute(src.slice(s, e), 1)); G.computeBoundingSphere(); const q = new T.Mesh(this.keep(G), mm); q.castShadow = q.receiveShadow = true; this.group.add(q); this.obs[i].push(q); }); for (; p < src.length; p++) rest.push(src[p]); full.setIndex(rest); }
        const m = new T.Mesh(full, mm); m.castShadow = !o.far; m.receiveShadow = true; if (o.far) m.layers.set(2); this.group.add(m); if (!mat && o.wear !== undefined) m.material.userData.U.uWear.value = o.wear; this.lastMesh = m; });
      return this;
    }
  }

  const crateBox = (C, o) => {
    if (!C.cr) return; const P = C.cr, k = o.w;
    P.box('L', k - 0.1, k - 0.1, k - 0.1, o.x, k / 2, o.z, { b: 0.04 });
    [-1, 1].forEach(s => { [-1, 1].forEach(q => { P.box('N', 0.26, k, 0.26, o.x + s * (k / 2 - 0.13), k / 2, o.z + q * (k / 2 - 0.13), { b: 0.03 }); P.box('N', k, 0.24, 0.2, o.x, k / 2 + s * (k / 2 - 0.12), o.z + q * (k / 2 - 0.1), { b: 0.03 }); P.box('N', 0.2, 0.24, k, o.x + q * (k / 2 - 0.1), k / 2 + s * (k / 2 - 0.12), o.z, { b: 0.03 }); }); P.box('N', k * 1.18, 0.2, 0.1, o.x, k / 2, o.z + s * (k / 2 - 0.04), { r: [0, 0, 0.78], b: 0.02 }); P.box('N', 0.1, 0.2, k * 1.18, o.x + s * (k / 2 - 0.04), k / 2, o.z, { r: [0.78, 0, 0], b: 0.02 }); });
  };
  const obs = (C, fn) => C.A.obstacles.forEach((o, i) => { const at = C.parts.map(q => q[0].I.length); o.crate ? crateBox(C, o) : fn(o, i); C.parts.forEach((q, k) => { if (q[0].I.length > at[k]) (q[3] = q[3] || []).push([i, at[k], q[0].I.length]); }); });
  const cone = (C, x, y, z, r, h, color, a, tilt) => { const G = new T.ConeGeometry(r, h, 28, 1, true); G.translate(0, -h / 2, 0); const m = C.mesh(G, HG.fx.cone(color), x, y, z, 2); m.material.uniforms.a.value = a; if (tilt) m.rotation.set(tilt[0], 0, tilt[1]); m.renderOrder = 14; return m; };

  const BUILD = {
    /* ===== 源工房: 作業机のカッティングマットの上 ===== */
    workshop(C) {
      const { H, rr } = C;
      C.floor(C.tex('mat'), 7, `vec2 g=abs(fract(p*.5-.5)-.5)*2.,G=abs(fract(p*.1-.5)-.5)*10.;float a=max(ln(g.x,.018),ln(g.y,.018))*.3;a=max(a,max(ln(G.x,.05),ln(G.y,.05))*.75);float r=length(p),b=max(abs(p.x),abs(p.y));a=max(a,ln(r-6.,.06)*.9);a=max(a,ln(b-(H-1.),.08));a=max(a,ln(p.x-p.y,.03)*.35);a=max(a,ln(p.x+p.y,.03)*.35);a*=step(b,H-.9);dc=mix(dc,vec3(.42,.55,.3),a*.8);`, 0.35);
      const wood = C.texMat(C.tex('wood'), 0.085), W = C.part({ L: { c: 0xffffff, f: 'wood' }, N: { c: 0xb98d63, f: 'wood' }, S: { c: 0x8a6a4a, f: 'wood' } }, wood);
      W.box('L', 104, 3, 88, 0, -1.95, 0, { b: 0.5 });
      const P = C.part({ A: { c: 0x9c1c22, f: 'paint' }, F: { c: 0x4a4f58, f: 'frame' }, G: { c: 0xffa94d, f: 'glow' }, R: { c: 0xb5202a, f: 'paint' }, B: { c: 0x1f4f9e, f: 'paint' }, Y: { c: 0xe0a21a, f: 'paint' }, M: { c: 0xc2c7cf, f: 'metal' }, K: { c: 0x17181b, f: 'rubber' }, W: { c: 0xe8e4da, f: 'plastic' }, O: { c: 0xe06a1c, f: 'plastic' }, V: { c: 0x2c7a56, f: 'plastic' }, C: { c: 0x2a1408, f: 'glass' }, D: { c: 0x26292f, f: 'satin' } }, null, { wear: 0.6 });
      C.rim(P);
      obs(C, (o, i) => {
        if (i < 2) { P.box('R', o.w - 0.1, o.h - 0.5, o.d - 0.1, o.x, (o.h - 0.5) / 2, o.z, { b: 0.1 }); P.box('F', o.w, 0.14, o.d, o.x, o.h - 0.55, o.z, { b: 0.03 }); P.box('R', o.w - 0.06, 0.44, o.d - 0.06, o.x, o.h - 0.24, o.z, { b: 0.1 }); [-1, 1].forEach(s => { P.box('M', 0.4, 0.42, 0.1, o.x + s * 0.8, o.h - 0.6, o.z + o.d / 2, { b: 0.03 }); P.box('M', 0.4, 0.42, 0.1, o.x + s * 0.8, o.h - 0.6, o.z - o.d / 2, { b: 0.03 }); }); P.box('K', 1.3, 0.05, 0.3, o.x, o.h - 0.01, o.z, { b: 0.01 }); P.box('W', 0.9, 0.34, 0.04, o.x, 0.75, o.z + o.d / 2 - 0.02, { b: 0.01 }); }
        else { const c = ['B', 'O', 'V']; let y = 0; [0.44, 0.38, 0.38].forEach((h, k) => { const w = o.w - k * 0.1, d = o.d - (k === 1 ? 0.12 : 0); P.box(c[k], w, 0.05, d, o.x, y + 0.025, o.z, { b: 0.015 }); P.box('W', w - 0.1, h - 0.1, d - 0.12, o.x + 0.03, y + h / 2, o.z, { b: 0.01, d: 0 }); P.box(c[k], w, 0.05, d, o.x, y + h - 0.025, o.z, { b: 0.015 }); P.box(c[k], 0.06, h, d, o.x - w / 2, y + h / 2, o.z, { b: 0.02 }); y += h; }); }
      });
      /* 机の上の巨大な道具 */
      const can = (x, z, c, h) => { P.lathe(c, [[0, -0.45], [1.5, -0.45], [1.5, h], [1.25, h + 0.4], [0.8, h + 0.55], [0, h + 0.55]], x, 0, z, { s: 28, b: 0.08, d: 0 }); P.lathe('M', [[1.48, h - 0.05], [1.58, h - 0.05], [1.58, h + 0.08], [1.4, h + 0.12]], x, 0, z, { s: 28 }); P.cyl(c, 0.95, 0.9, 1.3, x, h + 1.15, z, { s: 24, d: 0 }); P.lathe('W', [[1.505, h * 0.3], [1.51, h * 0.3], [1.51, h * 0.72], [1.505, h * 0.72]], x, 0, z, { s: 28, b: 0 }); };
      can(-14, -25, 'R', 6); can(-10.4, -27, 'B', 6); can(-7, -24.6, 'Y', 6); can(27, 9, 'V', 6); can(30, 5.6, 'W', 6);
      const driver = (x, z, a, c, l) => P.at([x, 0.35, z], [0, a, 0], q => { q.lathe(c, [[0, -2.6], [0.55, -2.6], [0.8, -2.1], [0.62, -0.6], [0.8, 1], [0.5, 1.8], [0, 1.8]], 0, 0, 0, { ax: 'x', s: 8, b: 0.12, d: 0 }); q.cyl('M', 0.22, 0.2, l, 1.6 + l / 2, 0, 0, { ax: 'x' }); q.box('M', 0.9, 0.1, 0.55, 1.6 + l, 0, 0, { b: 0.02 }); });
      driver(24, -8, 1.1, 'O', 8); driver(28, -11, 1.3, 'B', 6); driver(-10, 26, 0.2, 'Y', 9);
      P.at([-27, -0.4, 12], [0, 0.6, 0], q => { q.lathe('W', [[0, 0], [2.1, 0], [2.3, 0.4], [2.35, 5], [2.15, 5], [2.1, 0.5], [0, 0.5]], 0, 0, 0, { s: 32, b: 0.06, d: 0, ro: 0.2 }); q.cyl('C', 2.1, 2.1, 0.1, 0, 4.2, 0, { s: 28 }); q.tor('W', 1.35, 0.3, 2.9, 2.7, 0, { d: 0, ro: 0.2 }); });
      P.at([14, -0.45, 27], [0, -0.2, 0], q => { q.box('M', 34, 0.12, 2.6, 0, 0.1, 0, { b: 0.02, d: 0 }); for (let i = 0; i < 33; i++) q.box('K', 0.06, 0.02, i % 5 ? 0.6 : 1.1, -16 + i, 0.17, 1.0 - (i % 5 ? 0 : 0.25), { b: 0 }); });
      P.at([26, -0.4, 22], [0, 0, 0], q => { q.lathe('K', [[1.5, 0], [3, 0], [3, 1.5], [1.5, 1.5]], 0, 0, 0, { s: 32, b: 0.1 }); q.lathe('Y', [[1.52, 0.1], [2.8, 0.1], [2.8, 1.6], [1.52, 1.6]], 0, 0.05, 0, { s: 32, b: 0.05, d: 0 }); });
      for (let i = 0; i < 16; i++) { const a = rr(0, 6.28), r = rr(H + 4, 34); const x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.max(Math.abs(x), Math.abs(z)) < H + 2.4) continue; i % 2 ? P.lathe('M', [[0.32, 0], [0.7, 0], [0.7, 0.5], [0.32, 0.5]], x, -0.42, z, { s: 6, b: 0.05, r: [0, a, 0] }) : P.at([x, -0.1, z], [0, a, 0], q => { q.cyl('M', 0.62, 0.62, 0.42, 0, 0, 0, { ax: 'x', s: 6 }); q.cyl('M', 0.3, 0.3, 2, 1.1, 0, 0, { ax: 'x', s: 12 }); }); }
      P.at([-25, -0.45, -8], [0, 0.3, 0], q => { q.lathe('D', [[0, 0], [2.6, 0], [2.6, 6], [2.35, 6], [2.35, 0.4], [0, 0.4]], 0, 0, 0, { s: 28 }); ['R', 'Y', 'B', 'V', 'O', 'W'].forEach((c, i) => { const a = i * 1.05; q.cyl(c, 0.26, 0.26, 10, Math.cos(a) * 1.1, 6.2, Math.sin(a) * 1.1, { r: [Math.sin(a) * 0.16, 0, -Math.cos(a) * 0.16], s: 6, d: 0 }); q.cyl('W', 0.26, 0.05, 0.9, Math.cos(a) * 1.97, 11.5, Math.sin(a) * 1.97, { r: [Math.sin(a) * 0.16, 0, -Math.cos(a) * 0.16], s: 6, d: 0 }); }); });
      /* 電気スタンド */
      P.lathe('D', [[0, -0.45], [4.4, -0.45], [4.4, 0.3], [1, 0.9], [0, 0.9]], 20, 0, -28, { s: 32, b: 0.1 }); P.tube('M', [[20, 0.6, -28], [24, 12, -30], [23, 20, -28]], 0.42, { n: 16 }); P.tube('M', [[23, 20, -28], [16, 25, -20], [8, 26, -12]], 0.4, { n: 16 }); P.sph('D', 0.9, 0.9, 0.9, 23, 20, -28);
      P.lathe('D', [[4.6, -2.6], [4.7, -2.6], [2, 1.2], [1.2, 1.8], [0, 1.9]], 7, 25, -11, { s: 32, r: [-0.28, 0, 0.12], b: 0.05 }); P.cyl('G', 3.4, 3.4, 0.2, 6.8, 23.1, -10.6, { r: [-0.28, 0, 0.12], g: 7 });
      cone(C, 6.8, 23, -10.4, 17, 25, 0xffd9a0, 0.16, [0.2, -0.1]);
      /* 模型の箱 */
      const art = C.label(512, 340, (x, w, h) => { const gr = x.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#0b1d4d'); gr.addColorStop(0.6, '#c2410c'); gr.addColorStop(1, '#fbbf24'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.globalAlpha = 0.25; x.fillStyle = '#fff'; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(330, 170); x.lineTo(330 + Math.cos(i * 0.7) * 600, 170 + Math.sin(i * 0.7) * 600); x.lineTo(330 + Math.cos(i * 0.7 + 0.2) * 600, 170 + Math.sin(i * 0.7 + 0.2) * 600); x.fill(); } x.globalAlpha = 1; x.fillStyle = '#e8edf5'; x.fillRect(290, 90, 80, 90); x.fillStyle = '#1b56cf'; x.fillRect(262, 100, 30, 60); x.fillRect(368, 100, 30, 60); x.fillRect(300, 182, 26, 90); x.fillRect(336, 182, 26, 90); x.fillRect(306, 50, 48, 40); x.fillStyle = '#7df0ff'; x.fillRect(312, 64, 36, 8); x.fillStyle = '#fff'; x.font = '900 60px "M PLUS 1p",sans-serif'; x.fillText('ハコニワ', 20, 80); x.fillText('ギア', 20, 146); x.font = '700 24px Oxanium,sans-serif'; x.fillText('MODEL KIT 1/1', 22, 310); });
      const kit = (x, y, z, a, s) => { const m = new T.Mesh(C.keep(new T.BoxGeometry(12 * s, 3.2 * s, 8 * s)), [0, 1, 2, 3, 4, 5].map(i => C.keep(new T.MeshStandardMaterial(i === 2 || i === 4 ? { map: art, roughness: 0.35 } : { color: 0x16275a, roughness: 0.4 })))); m.position.set(x, y + 1.6 * s - 0.45, z); m.rotation.y = a; m.castShadow = m.receiveShadow = true; m.layers.set(2); C.group.add(m); };
      kit(-29, 0, -24, 0.35, 1); kit(-28.6, 3.2, -24.4, 0.2, 1); kit(-29, 6.4, -24, 0.5, 0.92); kit(33, 0, -26, -0.4, 1.1); kit(-32, 0, 28, 0.9, 1);
      /* 部屋 */
      const room = C.mesh(new T.BoxGeometry(230, 130, 230), new T.MeshStandardMaterial({ color: 0x4a3524, roughness: 0.95, side: T.BackSide }), 0, 20, 0, 2); room.receiveShadow = false;
      const Q = C.part({ S: { c: 0x5b3b22, f: 'matte' }, a: { c: 0x8c2f2a, f: 'matte' }, b: { c: 0x2f5d8c, f: 'matte' }, c: { c: 0xc79a3a, f: 'matte' }, d: { c: 0x4d7a4a, f: 'matte' }, e: { c: 0xcfc6b4, f: 'matte' }, G: { c: 0xffc98a, f: 'glow' }, W: { c: 0x9ec9ff, f: 'glow' }, K: { c: 0x2a1a10, f: 'matte' } }, null, { far: 1 });
      for (let w = 0; w < 4; w++) Q.at([0, 0, 0], [0, w * PI / 2, 0], q => {
        for (let r = 0; r < 4; r++) { if (w === 1 && r > 0) break; q.box('S', 190, 1.6, 14, 0, -6 + r * 17, -106, { b: 0 }); for (let x = -90; x < 92;) { const bw = rr(5, 13), bh = rr(5, 14); if (C.rnd() > 0.16) q.box('abcde'[(C.rnd() * 5) | 0], bw - 0.6, bh, rr(7, 11), x + bw / 2, -5.2 + r * 17 + bh / 2, -105, { b: 0.1 }); x += bw; } }
        if (w === 1) { q.box('W', 80, 46, 1, 0, 40, -112, { b: 0, g: 3.4 }); [-40, -13.3, 13.3, 40].forEach(x => q.box('K', 2.4, 50, 3, x, 40, -110, { b: 0 })); [16, 40, 64].forEach(y => q.box('K', 84, 2.4, 3, 0, y, -110, { b: 0 })); }
        else for (let i = 0; i < 5; i++) q.sph('G', 1.6, 1.6, 1.6, -70 + i * 35, 66, -88, { g: 6 });
      });
      C.walls(0xffa648, 4.5);
      C.motes(160, 0xffe2b0, 0.09, [30, 18, 30], [0.12, 0.05, 0.06], 1.3);
      return { rubble: 0xa32c26, env: { top: 0x3a2a1c, hor: 0x7a5a3c, gnd: 0x2b1a0e, k: 0.75, lights: [[0xffd9a0, 26, 6, 24, -10, 9, 0.5, 9], [0x9ec9ff, 7, -40, 14, 0, 1, 20, 28], [0xffb870, 5, 20, 14, 34, 20, 8, 1], [0xffffff, 3, 14, 20, 20, 8, 0.5, 8]] },
        sun: [0xffdcae, 2.5, 7, 26, -7], rim: [0x8fbcff, 0.8, -20, 10, 6], fog: [0x2a1b10, 0.0045], post: { expo: 1.02, bloom: 0.28, sat: 1.1, con: 1.1, vig: 0.42, lo: col(0x05030a), hi: new T.Color(1.04, 1, 0.93), dof: 0.85, far0: 13, far1: 62, near0: 9 }, amb: 0x4a3826, smoke: 0xffe6c4 };
    },

    /* ===== 汐見公園: 芝生の石畳 ===== */
    park(C) {
      const { H, rr } = C;
      const dap = 'float ds=smoothstep(.42,.62,fbm(p*.11+vec2(uTime*.02,0.),512.)+.35*(fbm(p*.5+vec2(0.,uTime*.05),512.)-.5));dc*=mix(vec3(.42,.5,.62),vec3(1.18,1.12,1.),ds);';
      C.floor(C.tex('stone'), 7.5, `float r=length(p),b=max(abs(p.x),abs(p.y));float a=ln(r-6.5,.12)+ln(b-(H-1.3),.12)+ln(p.y,.07)*step(6.5,r)*step(b,H-1.3);float wr=smoothstep(.35,.6,fbm(p*1.3,512.));dc=mix(dc,vec3(.75,.74,.68),clamp(a,0.,1.)*.75*wr);${dap}`, 0);
      C.ground(C.tex('soil'), 9, 120, -0.25, dap);
      const stone = C.texMat(C.tex('concrete', 512), 0.4), S = C.part({ L: { c: 0xcfc8ba, f: 'matte' }, N: { c: 0x9a958a, f: 'matte' }, Q: { c: 0xb7a78c, f: 'matte' } }, stone);
      const woodM = C.texMat(C.tex('wood', 512), 0.3), W = C.part({ L: { c: 0xe0b890, f: 'wood' } }, woodM);
      const P = C.part({ A: { c: 0xd8dde2, f: 'paint' }, F: { c: 0x5b6470, f: 'frame' }, G: { c: 0x9fe8ff, f: 'glow' }, V: { c: 0x3f8f2f, f: 'plastic' }, R: { c: 0xe4343e, f: 'plastic' }, Y: { c: 0xffc928, f: 'plastic' }, W: { c: 0xffffff, f: 'plastic' }, D: { c: 0x2c3a2c, f: 'satin' }, M: { c: 0xc2c7cf, f: 'metal' } }, null, { wear: 0.3 });
      C.rim(P);
      obs(C, (o, i) => {
        if (i === 0) { S.box('L', o.w, o.h - 0.3, o.d, o.x, (o.h - 0.3) / 2, o.z, { b: 0.1 }); S.box('N', o.w + 0.02, 0.3, o.d + 0.02, o.x, o.h - 0.15, o.z, { b: 0.08 }); W.box('L', o.w - 0.7, 0.06, o.d - 0.7, o.x, o.h, o.z, { b: 0.02 }); }
        else if (o.h > 3) { S.box('N', o.w, 0.5, o.d, o.x, 0.25, o.z, { b: 0.08 }); S.box('L', o.w - 0.3, o.h - 0.9, o.d - 0.3, o.x, o.h / 2, o.z, { b: 0.1 }); S.box('N', o.w, 0.42, o.d, o.x, o.h - 0.21, o.z, { b: 0.08 }); [-1, 1].forEach(s => { P.box('G', 0.5, 1.5, 0.05, o.x, o.h * 0.55, o.z + s * (o.d / 2 - 0.14), { b: 0.01, g: 2 }); P.box('G', 0.05, 1.5, 0.5, o.x + s * (o.w / 2 - 0.14), o.h * 0.55, o.z, { b: 0.01, g: 2 }); }); }
        else { S.box('Q', o.w, o.h, o.d, o.x, o.h / 2, o.z, { b: 0.12 }); for (let k = 0; k < 4; k++) W.box('L', o.w - 0.1, 0.09, o.d / 4 - 0.08, o.x, o.h - 0.02, o.z - o.d * 0.375 + k * o.d / 4, { b: 0.02 }); }
      });
      /* 花・小石・ベンチ・街灯 */
      for (let i = 0; i < 46; i++) { const a = rr(0, 6.28), r = rr(H + 6, 52), x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.max(Math.abs(x), Math.abs(z)) < H + 1.8) continue; const h = rr(2.2, 4.2), c = 'RYW'[i % 3]; if (i % 4) { P.tube('V', [[x, -0.3, z], [x + 0.2, h * 0.5, z], [x + 0.1, h, z + 0.2]], 0.07, { n: 5, s: 5 }); if (c === 'W') { for (let k = 0; k < 9; k++) P.box('W', 0.5, 0.05, 0.22, x + 0.1 + Math.cos(k * 0.7) * 0.42, h + 0.06, z + 0.2 + Math.sin(k * 0.7) * 0.42, { r: [0, -k * 0.7, 0.25], b: 0.02 }); P.sph('Y', 0.24, 0.16, 0.24, x + 0.1, h + 0.1, z + 0.2); } else P.lathe(c, [[0, 0], [0.34, 0.12], [0.46, 0.55], [0.3, 0.98], [0.2, 0.9], [0, 0.4]], x + 0.1, h - 0.05, z + 0.2, { s: 7 }); P.box('V', 0.28, 1.6, 0.05, x + 0.4, h * 0.34, z, { r: [0, a, -0.5], t: [0.2, 1], b: 0.02 }); } else S.sph('N', rr(0.6, 1.8), rr(0.4, 1), rr(0.6, 1.5), x, -0.1, z, { r: [0, a, 0] }); }
      P.at([0, 0, -46], [0, 0.06, 0], q => { [-15, 15].forEach(x => { q.box('D', 1.4, 11, 9, x, 5.4, 0, { t: [1, 0.8], b: 0.2 }); q.box('D', 1.2, 12, 1.4, x, 16, -5, { r: [-0.2, 0, 0], b: 0.2 }); }); }); W.at([0, 0, -46], [0, 0.06, 0], q => { for (let k = 0; k < 4; k++) q.box('L', 40, 0.9, 2.2, 0, 11.4, -3.6 + k * 2.5, { b: 0.15 }); for (let k = 0; k < 3; k++) q.box('L', 40, 2.4, 0.8, 0, 15 + k * 3, -5.4 - k * 0.6, { r: [-0.2, 0, 0], b: 0.15 }); });
      /* 木 */
      const bark = C.texMat(C.tex('bark', 512), 0.16), B = C.part({ L: { c: 0xffffff, f: 'matte' } }, bark, { far: 1 });
      [[-44, -34, 6], [50, -20, 7], [38, 48, 5.4], [-52, 30, 7.4], [6, 70, 7], [-10, -84, 8], [86, 30, 9], [-90, -6, 9]].forEach(([x, z, r]) => { B.lathe('L', [[r * 1.7, -1], [r * 1.12, 4], [r * 0.9, 14], [r * 0.82, 46], [r * 0.9, 70]], x, 0, z, { s: 18, b: 0 }); for (let k = 0; k < 6; k++) { const a = k * 1.05 + x; B.tube('L', [[x + Math.cos(a) * r * 0.9, 3.2, z + Math.sin(a) * r * 0.9], [x + Math.cos(a) * r * 1.6, 0.9, z + Math.sin(a) * r * 1.6], [x + Math.cos(a) * r * 2.6, -0.9, z + Math.sin(a) * r * 2.6]], r * 0.22, { n: 8, s: 7 }); } });
      /* 風になびく芝 */
      const bg = new T.BufferGeometry(), bp = [], bn = [], bi = []; for (let k = 0; k < 4; k++) { const y = k / 3, w = 0.11 * (1 - y * 0.92); bp.push(-w, y, y * y * 0.28, w, y, y * y * 0.28); bn.push(-0.35, 1, 0.3, 0.35, 1, 0.3); if (k) { const b = k * 2; bi.push(b - 2, b - 1, b, b, b - 1, b + 1); } }
      bg.setAttribute('position', new T.Float32BufferAttribute(bp, 3)); bg.setAttribute('normal', new T.Float32BufferAttribute(bn, 3)); bg.setIndex(bi);
      const gm = C.keep(new T.MeshStandardMaterial({ roughness: 0.7, side: T.DoubleSide, color: 0xffffff }));
      gm.onBeforeCompile = s => { s.uniforms.t = HG.shared.uTime; s.vertexShader = 'uniform float t;varying float vH;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vH=position.y;vec3 ip=vec3(instanceMatrix[3]);float wv=sin(t*1.8+ip.x*.18+ip.z*.13)+.5*sin(t*4.1+ip.x*.7);transformed.x+=wv*.14*vH*vH;transformed.z+=wv*.1*vH*vH;'); s.fragmentShader = 'varying float vH;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb*=mix(.28,1.25,vH);').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal=normalize(vNormal);'); };
      const N = 9000, im = new T.InstancedMesh(C.keep(bg), gm, N), d = new T.Object3D(), cc = new T.Color(); let n = 0;
      while (n < N) { const a = rr(0, 6.28), r = Math.sqrt(C.rnd()) * 50 + 14, x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.max(Math.abs(x), Math.abs(z)) < H + 1.1) continue; d.position.set(x, -0.3, z); d.rotation.set(rr(-0.25, 0.25), rr(0, 6.28), rr(-0.25, 0.25)); const s = rr(0.9, 2.3); d.scale.set(rr(1, 1.9), s, 1.4); d.updateMatrix(); im.setMatrixAt(n, d.matrix); im.setColorAt(n, cc.setHSL(rr(0.22, 0.3), rr(0.55, 0.8), rr(0.24, 0.42))); n++; }
      im.receiveShadow = true; im.frustumCulled = false; im.layers.set(2); C.group.add(im);
      C.sky(`float y=r.y;vec3 s=normalize(vec3(-.45,.62,.5));c=mix(vec3(.62,.78,.95),vec3(.09,.26,.7),pow(max(y,0.),.5));float k=max(dot(r,s),0.);c+=vec3(1.,.8,.5)*(pow(k,8.)*.35+pow(k,900.)*40.);vec2 q=r.xz/max(y+.12,.05);float cl=smoothstep(.46,.8,fbm(q*.55+t*.006,512.));c=mix(c,vec3(1.35,1.32,1.28),cl*smoothstep(.02,.25,y)*.85);float an=atan(r.x,r.z);float tr=.012+.075*fbm(vec2(an*7.,2.),512.)+.03*fbm(vec2(an*40.,5.),512.);c=mix(c,vec3(.05,.13,.05)*(.6+.8*fbm(vec2(an*60.,y*90.),512.)),smoothstep(tr+.004,tr-.004,y));`);
      C.walls(0x9fe8ff, 4.5); C.motes(150, 0xfff6c8, 0.1, [34, 16, 34], [0.5, 0.12, 0.25], 1.4);
      return { rubble: 0xa89c88, env: { top: 0x3f78d8, hor: 0xcfe2f5, gnd: 0x46602c, k: 0.95, lights: [[0xfff0cf, 60, -24, 33, 26, 7, 7, 7]] }, sun: [0xfff0d0, 3.1, -14, 24, 15], rim: [0x9fc8ff, 0.7, 12, 10, -18], fog: [0x9fbfdc, 0.0032],
        post: { expo: 0.82, bloom: 0.22, sat: 1.12, con: 1.08, vig: 0.3, lo: col(0x02040a), hi: new T.Color(1.03, 1.01, 0.95), dof: 0.7, far0: 16, far1: 80, near0: 9 }, amb: 0x8a9db0, smoke: 0xffffff };
    },

    /* ===== 汐見スタジアム: 夜の大会場 ===== */
    stadium(C) {
      const { H, rr } = C;
      C.floor(C.tex('court'), 8, `float r=length(p),b=max(abs(p.x),abs(p.y)),an=atan(p.y,p.x);float a=ln(r-7.,.1)+ln(r-6.6,.025)+ln(b-(H-1.2),.11)+ln(b-(H-1.6),.025)+ln(p.y,.05)*step(7.,r)*step(b,H-1.2);float tt=smoothstep(-.25,.25,sin(an*10.)),gr=smoothstep(.05,-.05,abs(r-4.3)-(.5+tt*.42));gr*=step(3.,r);dc=mix(dc,vec3(.03,.16,.5),gr*.9);dc=mix(dc,vec3(.05,.2,.5),smoothstep(.06,-.06,abs(r-1.7)-.45)*.9);float pl=exp(-abs(fract(r*.06-uTime*.35)-.5)*14.);em+=vec3(.06,.42,1.3)*a*(1.1+pl*2.2);em+=vec3(.02,.12,.42)*gr*(.35+pl);`, 0.95);
      const P = C.part({ A: { c: 0xdfe5ee, f: 'paint' }, B: { c: 0x1b4fae, f: 'paint' }, F: { c: 0x424a58, f: 'frame' }, D: { c: 0x171c27, f: 'satin' }, G: { c: 0x38b6ff, f: 'glow' }, O: { c: 0xff8a1f, f: 'glow' }, M: { c: 0xb9c0cb, f: 'metal' }, C: { c: 0xf0ae18, f: 'paint' } }, null, { wear: 0.25 });
      C.rim(P);
      obs(C, o => {
        const lw = o.w > o.d; P.box('D', o.w - 0.1, o.h, o.d - 0.1, o.x, o.h / 2, o.z, { b: 0.06 }); P.box('A', o.w, o.h * 0.42, o.d, o.x, o.h * 0.5, o.z, { b: 0.07 }); P.box('F', o.w + 0.02, 0.24, o.d + 0.02, o.x, 0.12, o.z, { b: 0.05 }); P.box('F', o.w + 0.02, 0.18, o.d + 0.02, o.x, o.h - 0.09, o.z, { b: 0.05 }); P.box('G', o.w + 0.03, 0.05, o.d + 0.03, o.x, o.h - 0.24, o.z, { b: 0, g: 4 });
        const n = Math.round((lw ? o.w : o.d) / 1.6); for (let i = 0; i < n; i++) { const k = ((i + 0.5) / n - 0.5) * (lw ? o.w : o.d); [-1, 1].forEach(s => lw ? P.box(i % 2 ? 'B' : 'C', 0.7, o.h * 0.26, 0.06, o.x + k, o.h * 0.5, o.z + s * o.d / 2, { b: 0.015 }) : P.box(i % 2 ? 'B' : 'C', 0.06, o.h * 0.26, 0.7, o.x + s * o.w / 2, o.h * 0.5, o.z + k, { b: 0.015 })); }
      });
      /* 台座と外周 */
      P.box('F', H * 2 + 5, 1.6, H * 2 + 5, 0, -0.86, 0, { b: 0.2 }); for (let i = 0; i < 40; i++) { const s = (i >> 1) % 2 ? 1 : -1, k = (((i >> 2) + 0.5) / 10 - 0.5) * H * 2; i % 2 ? P.box('G', 1.6, 0.12, 0.06, k, -0.5, s * (H + 2.52), { b: 0, g: 4 }) : P.box('G', 0.06, 0.12, 1.6, s * (H + 2.52), -0.5, k, { b: 0, g: 4 }); }
      const gt = C.tex('court'); C.ground(gt, 14, 62, -1.7, 'float r=length(p);em+=vec3(.03,.2,.6)*(ln(r-40.,.1)+ln(r-52.,.12));', 0.5);
      /* 客席 */
      const Q = C.part({ S: { c: 0x232b3d, f: 'matte' }, T: { c: 0x323d55, f: 'matte' }, F: { c: 0x2a3140, f: 'matte' }, L: { c: 0xffffff, f: 'glow' }, G: { c: 0x2aa8ff, f: 'glow' }, O: { c: 0xff7a1a, f: 'glow' } }, null, { far: 1 }), pro = [[56, -1.7], [56, 3]];
      for (let i = 0; i < 9; i++) pro.push([58 + i * 2.6, 3 + i * 1.5], [58 + i * 2.6 + 2.6, 3 + i * 1.5]); pro.push([82, 18.5], [84, 24]); for (let i = 0; i < 9; i++) pro.push([85 + i * 2.6, 24 + i * 2.2], [85 + i * 2.6 + 2.6, 24 + i * 2.2]); pro.push([110, 46], [110, 66]);
      Q.lathe('S', pro.slice().reverse(), 0, 0, 0, { s: 48, b: 0 }); Q.lathe('F', [[84, 62], [112, 66], [112, 69], [82, 64]], 0, 0, 0, { s: 48, b: 0 }); Q.lathe('F', [[82, 64], [112, 69], [112, 66], [84, 62]], 0, 0, 0, { s: 48, b: 0 });
      const cn = 7000, cp = new Float32Array(cn * 3), cc = new Float32Array(cn * 4), hc = new T.Color(); for (let i = 0; i < cn; i++) { const up = C.rnd() > 0.45, k = (C.rnd() * 9) | 0, a = rr(0, 6.283), r = up ? 86.2 + k * 2.6 : 59.2 + k * 2.6; cp.set([Math.cos(a) * r, (up ? 25.2 + k * 2.2 : 4.2 + k * 1.5), Math.sin(a) * r], i * 3); hc.setHSL(C.rnd(), rr(0.2, 0.8), rr(0.25, 0.65)); cc.set([hc.r, hc.g, hc.b, C.rnd()], i * 4); }
      const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.BufferAttribute(cp, 3)); cg.setAttribute('c', new T.BufferAttribute(cc, 4));
      const cr = new T.Points(C.keep(cg), C.keep(new T.ShaderMaterial({ uniforms: { t: HG.shared.uTime, px: HG.shared.uPx }, vertexShader: 'attribute vec4 c;uniform float t,px;varying vec4 v;void main(){v=c;vec3 p=position;p.y+=max(0.,sin(t*(3.+c.a*2.)+c.a*60.))*.45;vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=max(1.5,2.5*px/-m.z);gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform float t;varying vec4 v;void main(){vec2 q=gl_PointCoord*2.-1.;float hd=step(length(q-vec2(0.,-.45)),.34),bd=step(length((q-vec2(0.,.55))*vec2(1.,.85)),.62);if(hd+bd<.5)discard;vec3 k=mix(v.rgb*.32,vec3(.5,.33,.24)*.5,hd);float pn=step(.72,v.a)*step(length((q-vec2(.6,-.4))*vec2(3.2,1.)),.5);gl_FragColor=vec4(k,1.);}' }))); cr.layers.set(2); cr.frustumCulled = false; C.group.add(cr);
      const pn = 900, pp = new Float32Array(pn * 3), pc = new Float32Array(pn * 4); for (let i = 0; i < pn; i++) { const j = (C.rnd() * cn) | 0; pp.set([cp[j * 3] * 0.995, cp[j * 3 + 1] + 1.2, cp[j * 3 + 2] * 0.995], i * 3); hc.setHSL([0.55, 0.08, 0.92, 0.3][i % 4], 1, 0.6); pc.set([hc.r, hc.g, hc.b, C.rnd()], i * 4); }
      const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pp, 3)); pg.setAttribute('c', new T.BufferAttribute(pc, 4));
      const pm = new T.Points(C.keep(pg), C.keep(new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: HG.shared.uTime, px: HG.shared.uPx }, vertexShader: 'attribute vec4 c;uniform float t,px;varying vec4 v;void main(){v=c;vec3 p=position;float a=sin(t*3.2+c.a*1.5);p.x+=a*.8;p.y+=abs(cos(t*3.2+c.a*1.5))*.7;vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=max(2.,1.9*px/-m.z);gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec4 v;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(v.rgb*exp(-r*r*3.)*2.6,1.);}' }))); pm.layers.set(2); pm.frustumCulled = false; C.group.add(pm);
      /* 電光掲示 */
      const tk = C.label(2048, 96, (x, w, h) => { x.fillStyle = '#020814'; x.fillRect(0, 0, w, h); x.font = '800 64px Oxanium,"M PLUS 1p",sans-serif'; x.textBaseline = 'middle'; x.fillStyle = '#5fd0ff'; x.fillText('SHIOMI CUP', 30, 50); x.fillStyle = '#ffb02a'; x.fillText('HAKONIWA GEAR', 560, 50); x.fillStyle = '#ffffff'; x.fillText('汐見カップ決勝大会', 1240, 50); }); tk.wrapS = T.RepeatWrapping; tk.repeat.x = -6;
      const led = C.mesh(new T.CylinderGeometry(55.6, 55.6, 3.4, 72, 1, true), new T.MeshBasicMaterial({ map: tk, side: T.BackSide, color: new T.Color(1.9, 1.9, 1.9) }), 0, 0.9, 0, 2), led2 = C.mesh(new T.CylinderGeometry(83.4, 83.4, 4, 72, 1, true), led.material, 0, 21.4, 0, 2);
      C.ticks.push((dt, t) => { tk.offset.x = -t * 0.035; led2.rotation.y = t * 0.02; });
      /* 大型画面と投光器 */
      const scr = new T.ShaderMaterial({ uniforms: { t: HG.shared.uTime }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float t;varying vec2 u;' + HG.NOISE + 'void main(){vec2 q=u*2.-1.;q.x*=1.9;float r=length(q),a=atan(q.y,q.x);float g=smoothstep(.02,-.02,abs(r-.55)-(.1+.07*smoothstep(-.2,.2,sin(a*10.+t))));float s=smoothstep(.03,0.,abs(fract(q.x*.5+q.y*.5-t*.25)-.5)-.18)*.35;vec3 c=mix(vec3(.01,.06,.2),vec3(.05,.45,1.3),s)+vec3(1.6,.9,.2)*g;c*=.7+.3*sin(u.y*260.);gl_FragColor=vec4(c*1.3,1.);}' });
      for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4, x = Math.sin(a) * 88, z = Math.cos(a) * 88, m = C.mesh(new T.PlaneGeometry(40, 21), scr, x, 50, z, 2); m.lookAt(0, 26, 0); Q.at([x * 1.015, 50, z * 1.015], [0, a + PI, 0], q => q.box('F', 43, 24, 2, 0, 0, -1.6, { b: 0 })); }
      for (let i = 0; i < 8; i++) { const a = i * PI / 4, x = Math.sin(a) * 84, z = Math.cos(a) * 84; Q.at([x, 63, z], [0, a + PI, 0], q => { q.box('F', 20, 7, 1.4, 0, 0, -0.8, { r: [0.6, 0, 0], b: 0 }); for (let k = 0; k < 8; k++) q.sph('L', 1, 1, 0.5, -7 + (k % 4) * 4.7, (k > 3 ? 1.5 : -1.5), (k > 3 ? 0.9 : -0.9), { g: 22 }); }); const c = cone(C, x, 62, z, 15, 96, 0xbfe2ff, 0.09); c.lookAt(0, -60, 0); c.rotateX(-PI / 2); }
      C.sky('c=mix(vec3(.012,.025,.07),vec3(.002,.004,.014),smoothstep(0.,.6,r.y));c+=vec3(1.)*step(.9975,h21(floor(r.xy*160.)+floor(r.z*80.)))*smoothstep(.3,.6,r.y);');
      C.walls(0x3ab4ff, 5); C.motes(130, 0xbfe6ff, 0.09, [32, 20, 32], [0.1, -0.35, 0.05], 1.5);
      return { rubble: 0xb8c2d2, env: { top: 0x060d20, hor: 0x274a86, gnd: 0x0a1430, k: 0.9, lights: [0, 1, 2, 3, 4, 5, 6, 7].map(i => [0xe6f2ff, 22, Math.sin(i * PI / 4) * 34, 24, Math.cos(i * PI / 4) * 34, 9, 3, 9]).concat([[0x2aa8ff, 5, 0, 1, -40, 60, 2, 1], [0xff8a2a, 5, 0, 1, 40, 60, 2, 1]]) }, sun: [0xe9f3ff, 2.3, -10, 30, 12], rim: [0x4fa8ff, 1.3, 14, 12, -18], fog: [0x0a1838, 0.0035],
        post: { expo: 1, bloom: 0.33, sat: 1.12, con: 1.12, vig: 0.42, lo: col(0x02040c), hi: new T.Color(0.98, 1, 1.05), dof: 0.7, far0: 16, far1: 74, near0: 9 }, amb: 0x2a3c5c, smoke: 0xdfeaff, refl: 1 };
    },

    /* ===== 黒箱の工場: 溶鉱炉のわき ===== */
    factory(C) {
      const { H, rr } = C;
      C.floor(C.tex('plate'), 8, `float r=length(p),b=max(abs(p.x),abs(p.y));float st=step(.5,fract((p.x+p.y)*.32)),bd=smoothstep(H-1.75,H-1.7,b);float wr=smoothstep(.3,.5,fbm(p*.9,512.));dc=mix(dc,mix(vec3(.02),vec3(.75,.42,.02),st),bd*wr*.9);me=mix(me,.1,bd*wr);dc=mix(dc,vec3(.5,.05,.02),(ln(r-6.5,.16)+ln(r-5.9,.05))*wr*.8);float pu=smoothstep(.53,.6,fbm(p*.11+7.,512.));ro=mix(ro,.035,pu);dc*=1.-pu*.3;`, 0.85);
      const P = C.part({ A: { c: 0xb0651a, f: 'paint' }, F: { c: 0x3d3f45, f: 'frame' }, D: { c: 0x1b1c20, f: 'satin' }, G: { c: 0xff4a1a, f: 'glow' }, R: { c: 0x8c1a1a, f: 'paint' }, Y: { c: 0xd99a12, f: 'paint' }, M: { c: 0x9aa0a8, f: 'metal' }, K: { c: 0x121316, f: 'rubber' }, S: { c: 0x565b64, f: 'paint' }, H: { c: 0xff7a1e, f: 'glow' } }, null, { wear: 0.95 });
      C.rim(P);
      obs(C, (o, i) => {
        const lw = o.w >= o.d, L = lw ? o.w : o.d, Dp = lw ? o.d : o.w; P.at([o.x, 0, o.z], [0, lw ? 0 : PI / 2, 0], q => {
          q.box(i % 2 ? 'S' : 'R', L - 0.16, o.h - 0.3, Dp - 0.16, 0, o.h / 2, 0, { b: 0.06 }); [-1, 1].forEach(s => { [-1, 1].forEach(k => q.box('F', 0.26, o.h, 0.26, s * (L / 2 - 0.13), o.h / 2, k * (Dp / 2 - 0.13), { b: 0.05 })); [0.13, o.h - 0.13].forEach(y => q.box('F', L, 0.26, 0.2, 0, y, s * (Dp / 2 - 0.1), { b: 0.04 })); const n = Math.floor(L / 0.55); for (let k = 0; k < n; k++) q.box(i % 2 ? 'S' : 'R', 0.2, o.h - 0.6, 0.12, ((k + 0.5) / n - 0.5) * (L - 0.6), o.h / 2, s * (Dp / 2 - 0.07), { b: 0.03 }); q.box('Y', 0.9, 0.5, 0.04, L * 0.22, o.h * 0.62, s * (Dp / 2), { b: 0.01 }); q.box('H', 0.5, 0.07, 0.05, -L * 0.24, o.h * 0.72, s * (Dp / 2), { b: 0, g: 5 }); }); q.box('F', L - 0.1, 0.1, Dp - 0.1, 0, o.h - 0.05, 0, { b: 0.03 });
        });
      });
      /* 溶鉱の溝 */
      const lava = new T.ShaderMaterial({ uniforms: { t: HG.shared.uTime }, vertexShader: 'varying vec2 u;void main(){u=(modelMatrix*vec4(position,1.)).xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float t;varying vec2 u;' + HG.NOISE + 'void main(){vec2 p=u*.16;vec2 w=vec2(fbm(p+t*.05,512.),fbm(p+9.+t*.04,512.));float n=fbm(p*1.6+w*2.4-t*.06,512.);float k=smoothstep(.35,.72,n);vec3 c=mix(vec3(.05,.012,.006),vec3(2.2,.36,.04),k);c=mix(c,vec3(7.,3.2,.7),smoothstep(.66,.86,n));gl_FragColor=vec4(c*smoothstep(130.,50.,length(u)),1.);}' });
      const lv = C.mesh(new T.PlaneGeometry(260, 260), lava, 0, -7, 0, 2); lv.rotation.x = -PI / 2;
      P.box('F', H * 2 + 4, 2, H * 2 + 4, 0, -1.35, 0, { b: 0.2 }); for (let i = 0; i < 4; i++) P.at([0, 0, 0], [0, i * PI / 2, 0], q => { for (let k = -3; k <= 3; k++) { q.box('F', 1, 8, 1, k * 6, -5.8, H + 1.6, { b: 0.1 }); if (k < 3) q.box('F', 7.6, 0.5, 0.5, k * 6 + 3, -4.6, H + 1.6, { r: [0, 0, 0.8 * (k % 2 ? 1 : -1)], b: 0.05 }); } });
      /* 配管・タンク・炉 */
      const Q = C.part({ F: { c: 0x3a3c42, f: 'frame' }, D: { c: 0x202126, f: 'satin' }, R: { c: 0x6e1f18, f: 'paint' }, M: { c: 0x7e848c, f: 'metal' }, H: { c: 0xff6a1a, f: 'glow' }, Y: { c: 0xb8860f, f: 'paint' }, W: { c: 0x2b2624, f: 'matte' }, G: { c: 0xff2a1a, f: 'glow' } }, null, { far: 1, wear: 0.9 });
      for (let i = 0; i < 4; i++) Q.at([0, 0, 0], [0, i * PI / 2, 0], q => {
        q.box('W', 170, 90, 4, 0, 30, -84, { b: 0, d: 0.6 }); for (let k = -7; k <= 7; k++) q.box('F', 2, 90, 3, k * 11.5, 30, -81, { b: 0 });
        [[-46, 9], [-24, 12], [26, 11], [50, 8]].forEach(([x, h], k) => { const r = 6 + (k % 2) * 2; q.lathe(k % 2 ? 'R' : 'M', [[0, -8], [r, -8], [r, h + 8], [r * 0.7, h + 11], [0, h + 12]], x, 0, -58, { s: 26, b: 0.3 }); [0, 8, 16].forEach(y => q.lathe('F', [[r, y - 0.5], [r + 0.4, y - 0.5], [r + 0.4, y + 0.5], [r, y + 0.5]], x, 0, -58, { s: 26 })); });
        q.box('D', 22, 26, 12, 2, 6, -62, { b: 0.8, t: [0.8, 0.9] }); q.box('H', 12, 7, 1, 2, 3, -55.8, { b: 0, g: 7 }); for (let k = 0; k < 5; k++) q.box('F', 0.7, 8, 0.7, -3 + k * 2.5, 3, -55, { b: 0 });
        [18, 24, 31].forEach((y, k) => q.tube(k === 1 ? 'Y' : 'M', [[-90, y, -48 - k * 3], [-30, y, -48 - k * 3], [-22, y - 8, -46 - k * 3], [20, y - 8, -46 - k * 3], [30, y + 2, -48 - k * 3], [90, y + 2, -48 - k * 3]], 1.3 + k * 0.3, { n: 60, s: 10 })); for (let k = 0; k < 6; k++) q.sph('G', 0.8, 0.8, 0.8, -60 + k * 24, 40, -79, { g: 9 });
      });
      /* 上下するピストン */
      const Z = new HG.Part({ M: { c: 0xaab0b8, f: 'metal' }, Y: { c: 0xc98a10, f: 'paint' }, F: { c: 0x3a3c42, f: 'frame' } }); Z.cyl('M', 1.1, 1.1, 16, 0, 12, 0, {}); Z.box('Y', 6, 3, 6, 0, 3, 0, { b: 0.3 }); Z.box('F', 6.4, 0.8, 6.4, 0, 1.2, 0, { b: 0.15 }); const zg = C.keep(Z.build()), zm = C.keep(HG.uber(false));
      [[-33, -30], [33, 30], [-33, 30], [33, -30]].forEach(([x, z], i) => { const m = new T.Mesh(zg, zm); m.position.set(x, 0, z); m.layers.set(2); C.group.add(m); P.box('F', 8, 5, 8, x, -4.4, z, { b: 0.3 }); C.ticks.push((dt, t) => { const k = (t * 0.55 + i * 0.25) % 1; m.position.y = k < 0.12 ? 6 * (1 - k / 0.12) - 1.2 : Math.min(1, (k - 0.12) / 0.5) * 6 - 1.2; }); });
      C.ticks.push((dt, t, R, view) => { if (!view) return; if (Math.random() < dt * 7) { const a = Math.random() * 6.28, r = 29 + Math.random() * 8; view.fx.smoke(Math.cos(a) * r, -5, Math.sin(a) * r, 5, 0.22); } if (Math.random() < dt * 1.6) { const a = Math.random() * 6.28, r = 26 + Math.random() * 10; for (let i = 0; i < 10; i++) view.fx.spark(Math.cos(a) * r, 10, Math.sin(a) * r, 0xffa040, 5, 1.4); } });
      C.sky('c=mix(vec3(.16,.045,.015),vec3(.02,.008,.006),smoothstep(-.1,.7,r.y));'); C.walls(0xff5a24, 4.5); C.motes(240, 0xff8a30, 0.11, [38, 24, 38], [0.4, 1.3, 0.2], 3.2);
      return { rubble: 0x6a4a3a, env: { top: 0x120a08, hor: 0x5a2414, gnd: 0xc24a10, k: 1.05, lights: [[0xffb070, 14, 0, 22, 0, 20, 0.5, 3], [0xff5a18, 12, 30, 0, 0, 1, 7, 18], [0xff5a18, 12, -30, 0, 0, 1, 7, 18], [0xffd9b0, 16, -12, 18, 20, 7, 0.5, 7], [0x86a8d8, 7, 14, 20, -20, 9, 0.5, 6]] }, sun: [0xffe6cc, 2.6, -9, 26, 13], rim: [0x5fc4ff, 1.5, 14, 7, -18], fog: [0x2c0f07, 0.0085],
        post: { expo: 1.05, bloom: 0.36, sat: 1.08, con: 1.14, vig: 0.48, lo: col(0x070203), hi: new T.Color(1.05, 0.99, 0.92), dof: 0.7, far0: 15, far1: 66, near0: 9 }, amb: 0x5a3020, smoke: 0xd8c4b4, refl: 1 };
    },

    /* ===== アルゴス中枢: 見つめる巨大な眼 ===== */
    core(C) {
      const { H, rr } = C;
      C.floor(C.tex('glass', 512), 9, `vec4 h=hexc(p*.42);float e=.5-hexd(h.xy),l=ln(e,.012),r=length(p),b=max(abs(p.x),abs(p.y));float s=h21(floor(h.zw*4.+.5)*.37),tw=smoothstep(.86,1.,sin(uTime*(.4+s)+s*40.)*.5+.5);float w=exp(-abs(fract(r*.045-uTime*.16)-.5)*18.);em+=vec3(.36,.08,1.25)*l*(.16+w*2.4+tw*.5);em+=vec3(.9,.04,.24)*tw*step(.72,s)*smoothstep(.0,.3,e)*.5;em+=vec3(1.5,.1,.4)*(ln(r-6.5,.09)+ln(r-6.,.03)+ln(b-(H-1.2),.1));float ir=smoothstep(.03,-.03,abs(r-3.6)-.7)*step(.1,sin(atan(p.y,p.x)*24.));em+=vec3(.7,.05,.22)*ir*(.5+w);`, 1.15);
      const P = C.part({ A: { c: 0x171a2a, f: 'paint' }, F: { c: 0x262a3c, f: 'frame' }, G: { c: 0xa23cff, f: 'glow' }, R: { c: 0xff1f55, f: 'glow' }, D: { c: 0x0a0b14, f: 'glass' }, M: { c: 0x767d96, f: 'metal' } }, null, { wear: 0.1 });
      C.rim(P);
      obs(C, o => {
        P.box('D', o.w - 0.16, o.h - 0.1, o.d - 0.16, o.x, o.h / 2, o.z, { b: 0.05 }); [-1, 1].forEach(s => [-1, 1].forEach(k => P.box('A', 0.8, o.h, 0.8, o.x + s * (o.w / 2 - 0.4), o.h / 2, o.z + k * (o.d / 2 - 0.4), { b: 0.09 }))); P.box('F', o.w, 0.2, o.d, o.x, o.h - 0.1, o.z, { b: 0.06 }); P.box('F', o.w, 0.3, o.d, o.x, 0.15, o.z, { b: 0.06 });
        [-1, 1].forEach(s => { const n = Math.max(2, Math.round(o.h / 0.55)); for (let i = 0; i < n; i++) { const y = 0.5 + (i + 0.5) / n * (o.h - 0.8), w = rr(0.3, 0.9) * (o.w - 1.9); P.box(i % 3 ? 'G' : 'R', w, 0.05, 0.04, o.x + rr(-0.2, 0.2), y, o.z + s * (o.d / 2 - 0.07), { b: 0, g: 4 }); P.box(i % 3 ? 'G' : 'R', 0.04, 0.05, w, o.x + s * (o.w / 2 - 0.07), y, o.z + rr(-0.2, 0.2), { b: 0, g: 4 }); } }); P.box('G', o.w - 0.5, 0.03, 0.06, o.x, o.h + 0.005, o.z - o.d / 2 + 0.3, { b: 0, g: 4 }); P.box('G', o.w - 0.5, 0.03, 0.06, o.x, o.h + 0.005, o.z + o.d / 2 - 0.3, { b: 0, g: 4 });
      });
      P.lathe('F', [[0, -5], [H * 0.8, -4], [H * 1.52, -1.4], [H * 1.52, -0.36], [0, -0.36]], 0, 0, 0, { s: 8, r: [0, PI / 8, 0], b: 0.2 });
      const Q = C.part({ A: { c: 0x10121f, f: 'paint' }, F: { c: 0x1d2030, f: 'frame' }, G: { c: 0x8a2cff, f: 'glow' }, R: { c: 0xff1f55, f: 'glow' } }, null, { far: 1 });
      for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283 + rr(-0.06, 0.06), r = rr(42, 84), h = rr(10, 60), w = rr(3, 9), y = rr(-26, 2); Q.at([Math.cos(a) * r, y, Math.sin(a) * r], [0, -a, 0], q => { q.box('A', w, h, w * 1.2, 0, 0, 0, { b: 0.5 }); for (let k = 0; k < 5; k++) q.box(k % 2 ? 'G' : 'R', 0.1, rr(0.5, h * 0.3), 0.24, -w / 2 - 0.02, rr(-h * 0.4, h * 0.4), rr(-w * 0.45, w * 0.45), { b: 0, g: 5 }); }); }
      /* 回る輪 */
      [[36, 1.2, 0.2, 0.05], [50, 0.8, -0.5, -0.035], [66, 1.6, 0.35, 0.02]].forEach(([r, w, tl, v], i) => { const R = new HG.Part({ A: { c: 0x1a1d2e, f: 'paint' }, G: { c: i === 1 ? 0xff1f55 : 0x9a3cff, f: 'glow' } }); R.lathe('A', [[r, -w], [r + w * 1.6, -w], [r + w * 1.6, w], [r, w]], 0, 0, 0, { s: 64, b: 0.1 }); R.lathe('G', [[r - 0.05, -0.12], [r - 0.02, -0.12], [r - 0.02, 0.12], [r - 0.05, 0.12]].reverse(), 0, 0, 0, { s: 64, b: 0, g: 6 }); for (let k = 0; k < 12; k++) R.box('A', 3, w * 3, 5, Math.cos(k * PI / 6) * (r + 1), 0, Math.sin(k * PI / 6) * (r + 1), { r: [0, -k * PI / 6, 0], b: 0.2 }); const m = new T.Mesh(C.keep(R.build()), C.keep(HG.uber(false))); m.position.y = 6 - i * 5; m.rotation.x = tl; m.layers.set(2); C.group.add(m); C.ticks.push((dt, t) => { m.rotation.y = t * v; m.rotation.z = Math.sin(t * 0.1 + i) * 0.1; }); });
      /* アルゴスの眼: 常に視界の奥から見ている */
      const eye = C.mesh(new T.PlaneGeometry(74, 74), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: HG.shared.uTime, l: { value: new T.Vector2() }, o: { value: 1 } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float t,o;uniform vec2 l;varying vec2 u;' + HG.NOISE + 'void main(){vec2 p=u*1.25;float lid=1.-abs(p.x)*abs(p.x)*1.05;float op=.62*o*lid;float m=smoothstep(.02,-.02,abs(p.y)-op);vec2 q=p-l*.2;float r=length(q),a=atan(q.y,q.x);float ir=smoothstep(.5,.47,r)*smoothstep(.14,.17,r);float f=fbm(vec2(a*6.,r*7.-t*.25),512.),g=fbm(vec2(a*16.,r*3.+t*.1),512.);vec3 c=vec3(1.7,.06,.24)*ir*(.35+f*1.5)*(.6+g)+vec3(2.6,.5,.6)*smoothstep(.03,0.,abs(r-.485))+vec3(3.,1.1,.9)*smoothstep(.02,0.,abs(r-.155));c+=vec3(.22,.03,.12)*smoothstep(1.2,.3,r);c+=vec3(4.)*smoothstep(.05,.02,length(q-vec2(-.1,.12)));c*=m;c+=vec3(1.8,.14,.45)*smoothstep(.022,0.,abs(abs(p.y)-op))*step(abs(p.x),.97);c+=vec3(.5,.05,.2)*exp(-abs(abs(p.y)-op)*7.)*(1.-m)*step(abs(p.x),1.)*.5;for(float i=0.;i<3.;i++){float R=.78+i*.11;c+=vec3(.75,.08,.35)*smoothstep(.012,0.,abs(length(p)-R))*step(.2,sin(atan(p.y,p.x)*(8.+i*7.)+t*(.5-i*.4)))*1.1;}gl_FragColor=vec4(c*smoothstep(1.25,1.1,length(p)),1.);}' }), 0, 24, -90, 2);
      eye.renderOrder = -5; const ea = { x: 0, z: -1, b: 1 };
      C.ticks.push((dt, t, R, view) => { if (view) { const f = view.cam.getWorldDirection(new T.Vector3()); const l = Math.hypot(f.x, f.z) || 1; ea.x += (f.x / l - ea.x) * Math.min(1, dt * 1.4); ea.z += (f.z / l - ea.z) * Math.min(1, dt * 1.4); const k = Math.hypot(ea.x, ea.z) || 1; eye.position.set(ea.x / k * 96, 19 + Math.sin(t * 0.5) * 1.5, ea.z / k * 96); eye.lookAt(view.cam.position.x * 0.3, 14, view.cam.position.z * 0.3); } const u = eye.material.uniforms; u.l.value.set(Math.sin(t * 0.6) * 0.5 + Math.sin(t * 1.7) * 0.2, -0.3 + Math.sin(t * 0.43) * 0.25); const bl = (t % 6.4); u.o.value = bl < 0.24 ? Math.abs(bl / 0.12 - 1) : 1; });
      C.sky('float n=fbm(r.xz*2.4/(abs(r.y)+.5)+t*.01,512.);c=mix(vec3(.016,.006,.045),vec3(.10,.015,.16),pow(n,2.2)*1.5)*(1.-.5*abs(r.y));vec2 q=vec2(atan(r.x,r.z)*18.,r.y*6.);float s=h21(vec2(floor(q.x*3.),1.));c+=vec3(.4,.1,1.1)*smoothstep(.06,0.,abs(fract(q.x*3.)-.5))*step(.9,s)*smoothstep(.3,0.,abs(fract(r.y*1.2+t*(.08+s*.1)+s*9.)-.5))*.7;c+=vec3(.8)*step(.998,h21(floor(r.xy*190.)+floor(r.z*90.)));');
      C.walls(0xb04cff, 5); C.motes(260, 0xc084ff, 0.1, [40, 30, 40], [0.05, 0.9, 0.05], 2.6);
      return { rubble: 0x3a2f66, env: { top: 0x1a0a3c, hor: 0x4a1a78, gnd: 0x1c0630, k: 1.1, lights: [[0xd9c6ff, 20, -14, 20, 14, 9, 0.5, 9], [0xff3a6e, 16, 0, 10, -34, 20, 10, 1], [0x7a5cff, 14, 30, 8, 10, 1, 12, 14], [0xffffff, 14, 16, 22, 14, 5, 0.5, 5]] }, sun: [0xe6dcff, 2, -10, 28, 12], rim: [0xff3f78, 1.8, 6, 9, -20], fog: [0x0f0524, 0.0042],
        post: { expo: 1.12, bloom: 0.40, sat: 1.12, con: 1.12, vig: 0.45, lo: col(0x050110), hi: new T.Color(1.03, 0.97, 1.05), dof: 0.45, far0: 20, far1: 90, near0: 9 }, amb: 0x3a2a5c, smoke: 0xcfc0ff, refl: 1 };
    },

    /* ===== 格納庫 ===== */
    garage(C) {
      const { rr } = C;
      C.H = 40;
      C.floor(C.tex('court', 512), 7, `float r=length(p),an=atan(p.y,p.x);dc=mix(dc,vec3(.03,.035,.045),.75);me=.6;em+=vec3(1.4,.62,.1)*(ln(r-3.3,.035)+ln(r-3.05,.012));em+=vec3(.05,.4,.9)*ln(r-4.4,.02)*step(.15,sin(an*18.+uTime*.8));float st=step(.5,fract((p.x+p.y)*.6))*step(4.9,r)*step(r,5.25);dc=mix(dc,vec3(.7,.42,.03),st);em+=vec3(.05,.24,.6)*(ln(abs(p.x)-7.5,.04))*.8;`, 1);
      const P = C.part({ A: { c: 0x39465e, f: 'paint' }, F: { c: 0x363c48, f: 'frame' }, D: { c: 0x151922, f: 'satin' }, G: { c: 0x3ab4ff, f: 'glow' }, O: { c: 0xffa02a, f: 'glow' }, L: { c: 0xffffff, f: 'glow' }, Y: { c: 0xd9960f, f: 'paint' }, M: { c: 0xb4bac4, f: 'metal' }, R: { c: 0x9c1c22, f: 'paint' }, K: { c: 0x15171b, f: 'rubber' } }, null, { wear: 0.5 });
      P.lathe('F', [[0, 0], [3.2, 0], [3.2, 0.06], [2.9, 0.2], [0, 0.2]], 0, -0.19, 0, { s: 48, b: 0.03 });
      for (let i = -4; i <= 4; i++) { P.box('A', 5.6, 13, 1.2, i * 6, 6.4, -13, { b: 0.25 }); P.box('D', 3.6, 7, 0.4, i * 6, 6, -12.3, { b: 0.12 }); P.box(i % 2 ? 'G' : 'O', 0.12, 9.5, 0.12, i * 6 + 3, 6.4, -12.3, { b: 0, g: 5 }); P.box('F', 4.4, 0.7, 0.8, i * 6, 10.6, -12.2, { b: 0.1 }); }
      [-1, 1].forEach(s => { P.at([s * 6.6, 0, -4.5], [0, -s * 0.5, 0], q => { q.box('Y', 1.6, 0.8, 1.6, 0, 0.4, 0, { b: 0.12 }); q.cyl('F', 0.55, 0.5, 0.8, 0, 1.1, 0, {}); q.box('Y', 0.6, 3.6, 0.7, 0, 3, 0, { r: [0, 0, s * 0.2], b: 0.12 }); q.cyl('M', 0.5, 0.5, 0.9, -s * 0.34, 4.7, 0, { ax: 'z' }); q.box('Y', 3.1, 0.5, 0.55, -s * 1.7, 5.2, 0.1, { r: [0, 0, -s * 0.34], b: 0.1 }); q.cyl('M', 0.34, 0.34, 0.7, -s * 3.1, 5.6, 0.1, { ax: 'z' }); q.box('F', 0.3, 1.1, 0.3, -s * 3.2, 5, 0.1, { b: 0.05 }); q.box('G', 0.12, 0.12, 0.34, -s * 3.2, 4.5, 0.1, { b: 0, g: 6 }); q.tube('K', [[s * 0.3, 1.4, 0.4], [s * 0.6, 3.4, 0.5], [-s * 0.5, 5, 0.6], [-s * 2.2, 5.9, 0.5]], 0.09, {}); }); P.at([s * 9.5, 0, -8], [0, -s * 0.35, 0], q => { q.box('R', 3.4, 2.8, 1.6, 0, 1.4, 0, { b: 0.1 }); for (let k = 0; k < 4; k++) { q.box('F', 3, 0.5, 0.08, 0, 0.5 + k * 0.62, 0.8, { b: 0.03 }); q.box('M', 1.1, 0.08, 0.12, 0, 0.6 + k * 0.62, 0.87, { b: 0.02 }); } }); });
      for (let k = -2; k <= 2; k++) { P.box('F', 0.5, 0.5, 26, k * 6.5, 13.4, -3, { b: 0.08 }); if (k % 2 === 0) { P.box('D', 3.6, 0.4, 1.7, k * 3.4, 12.2, 1.5, { b: 0.1 }); P.box('L', 3.2, 0.1, 1.3, k * 3.4, 11.98, 1.5, { b: 0, g: 11 }); } }
      cone(C, 0, 12, 1.4, 4.6, 12, 0xcfe4ff, 0.2); cone(C, -6.8, 12, 1.4, 3.6, 12, 0x9fc8ff, 0.1, [0, -0.1]); cone(C, 6.8, 12, 1.4, 3.6, 12, 0x9fc8ff, 0.1, [0, 0.1]);
      C.sky('c=vec3(.008,.012,.024);'); C.motes(90, 0xcfe4ff, 0.05, [9, 9, 9], [0.05, 0.06, 0.03], 1.2);
      return { env: { top: 0x1c2740, hor: 0x51637f, gnd: 0x10141c, k: 0.62, lights: [[0xffffff, 26, 0, 15, 3, 10, 0.4, 5], [0xcfe2ff, 14, -16, 7, 9, 0.5, 11, 6], [0xffd2a0, 11, 16, 6, 8, 0.5, 10, 6], [0x6aa8ff, 9, 0, 6, -18, 22, 5, 0.5], [0xffffff, 6, 0, 3, 22, 9, 1.2, 0.5]] }, sun: [0xfff2e0, 1.6, -4, 13, 9], rim: [0x6fb0ff, 1.7, 5, 6, -9], fog: [0x0b1020, 0.012],
        post: { expo: 1.05, bloom: 0.30, sat: 1.08, con: 1.1, vig: 0.4, lo: col(0x03050c), hi: new T.Color(1.02, 1, 0.98), dof: 1, far0: 4, far1: 22, near0: 5 }, amb: 0x3a465c, smoke: 0xffffff, refl: 1 };
    }
  };

  HG.buildArena = function (gfx, key, A) {
    const C = new Ctx(gfx, A || { half: 40, obstacles: [] }), _ = (C.cr = C.A.obstacles.some(o => o.crate) ? C.part({ L: { c: 0xc89a62, f: 'wood' }, N: { c: 0x7d5530, f: 'wood' } }, C.texMat(C.tex('wood', 512), 0.35)) : null), info = BUILD[key](C);
    C.finish();
    const env = HG.makeEnv(gfx.gl, info.env);
    return {
      key, info, group: C.group, obs: C.obs, env: env.texture,
      update: (dt, t, R, view) => C.ticks.forEach(f => f(dt, t, R, view)),
      dispose() { if (C.group.parent) C.group.parent.remove(C.group); C.trash.forEach(o => o.dispose && o.dispose()); env.dispose(); }
    };
  };
})(window);
