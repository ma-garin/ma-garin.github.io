/* ハコニワギア : ロボの部品。立体で組んで汚れ・欠け・影を焼きこんだ形を読み込み、色を付けて表示する */
(function (g) {
  'use strict';
  const HG = g.HG, T = g.THREE, D = {"K":{"valk":{"s":0.345,"hipX":0.276,"L1":0.7072,"L2":0.7072,"hipY":1.6155,"stance":0.493,"sx":0.483,"sy":0.7245,"hy":0.9039,"hz":0.0,"ua":0.5175,"by":0.6038,"bz":-0.3519,"ty":0.1207,"gk":1.2,"bk":1.12,"lk":1},"tsubame":{"s":0.32,"hipX":0.1472,"L1":0.496,"L2":0.56,"hipY":1.2821,"stance":0.314,"sx":0.2752,"sy":0.5312,"hy":0.656,"hz":0.0,"ua":0.368,"by":0.4096,"bz":-0.1984,"ty":0.112,"gk":0.96,"bk":0.806,"lk":0.8},"goutetsu":{"s":0.345,"hipX":0.3277,"L1":0.6038,"L2":0.6555,"hipY":1.4711,"stance":0.65,"sx":0.6969,"sy":0.6727,"hy":0.8349,"hz":0.1173,"ua":0.5175,"by":0.5175,"bz":-0.4347,"ty":0.1207,"gk":1.296,"bk":1.12,"lk":1},"redline":{"s":0.345,"hipX":0.2139,"L1":0.7762,"L2":0.8107,"hipY":1.7759,"stance":0.403,"sx":0.4209,"sy":0.7072,"hy":0.8832,"hz":0.0,"ua":0.5175,"by":0.5175,"bz":-0.3174,"ty":0.1207,"gk":1.2,"bk":1.12,"lk":1},"mirage":{"s":0.34,"hipX":0.1904,"L1":0.68,"L2":0.731,"hipY":1.6122,"stance":0.381,"sx":0.3808,"sy":0.6392,"hy":0.7956,"hz":0.0,"ua":0.476,"by":0.459,"bz":-0.272,"ty":0.119,"gk":1.104,"bk":1.008,"lk":1},"sylph":{"s":0.34,"hipX":0.1632,"L1":0.68,"L2":0.765,"hipY":1.6439,"stance":0.314,"sx":0.3332,"sy":0.5644,"hy":0.7004,"hz":0.0,"ua":0.476,"by":0.442,"bz":-0.238,"ty":0.119,"gk":1.008,"bk":0.918,"lk":0.85},"plume":{"s":0.335,"hipX":0.1541,"L1":0.603,"L2":0.67,"hipY":1.4839,"stance":0.314,"sx":0.3216,"sy":0.5561,"hy":0.6901,"hz":0.0,"ua":0.4355,"by":0.4355,"bz":-0.2345,"ty":0.1172,"gk":1.008,"bk":0.918,"lk":0.85},"aegis":{"s":0.345,"hipX":0.3105,"L1":0.6382,"L2":0.6727,"hipY":1.5192,"stance":0.605,"sx":0.5934,"sy":0.69,"hy":0.8556,"hz":0.0345,"ua":0.5002,"by":0.5175,"bz":-0.3795,"ty":0.1207,"gk":1.224,"bk":1.12,"lk":1},"rokuro":{"s":0.345,"hipX":0.2277,"L1":0.5002,"L2":0.5175,"hipY":1.2465,"stance":0.47,"sx":0.4209,"sy":0.5244,"hy":0.7107,"hz":0.0,"ua":0.4485,"by":0.4312,"bz":-0.3795,"ty":0.1207,"gk":1.14,"bk":1.12,"lk":1},"fenrir":{"s":0.345,"hipX":0.2277,"L1":0.6555,"L2":0.6727,"hipY":1.5353,"stance":0.515,"sx":0.4485,"sy":0.6727,"hy":0.7935,"hz":0.1449,"ua":0.4657,"by":0.5347,"bz":-0.3519,"ty":0.1207,"gk":1.2,"bk":1.12,"lk":1},"trick":{"s":0.34,"hipX":0.1768,"L1":0.646,"L2":0.714,"hipY":1.5648,"stance":0.403,"sx":0.374,"sy":0.6324,"hy":0.782,"hz":0.0,"ua":0.476,"by":0.459,"bz":-0.2856,"ty":0.119,"gk":1.104,"bk":1.008,"lk":1},"koma":{"s":0.325,"hipX":0.143,"L1":0.3737,"L2":0.4388,"hipY":1.0556,"stance":0.358,"sx":0.3445,"sy":0.364,"hy":0.5525,"hz":0.0,"ua":0.3413,"by":0.325,"bz":-0.3055,"ty":0.1137,"gk":0.984,"bk":0.829,"lk":0.8},"hayate":{"s":0.345,"hipX":0.2001,"L1":0.69,"L2":0.7245,"hipY":1.6155,"stance":0.426,"sx":0.4347,"sy":0.6762,"hy":0.828,"hz":0.0,"ua":0.483,"by":0.5002,"bz":-0.3277,"ty":0.1207,"gk":1.2,"bk":1.12,"lk":1},"argus":{"s":0.36,"hipX":0.2592,"L1":0.774,"L2":0.81,"hipY":1.7731,"stance":0.493,"sx":0.5472,"sy":0.738,"hy":0.9432,"hz":0.0,"ua":0.576,"by":0.576,"bz":-0.36,"ty":0.126,"gk":1.2,"bk":1.12,"lk":1},"taru":{"s":0.33,"hipX":0.165,"L1":0.2805,"L2":0.33,"hipY":0.8678,"stance":0.403,"sx":0.3828,"sy":0.495,"hy":0.7986,"hz":0.0,"ua":0.33,"by":0.4125,"bz":-0.3465,"ty":0.1155,"gk":0.984,"bk":0.829,"lk":0.8},"ganseki":{"s":0.36,"hipX":0.3528,"L1":0.558,"L2":0.63,"hipY":1.4048,"stance":0.672,"sx":0.774,"sy":0.72,"hy":0.882,"hz":0.216,"ua":0.54,"by":0.54,"bz":-0.468,"ty":0.126,"gk":1.32,"bk":1.12,"lk":1}},"MZ":{"pulse":3.6,"triway":2.9,"rapid":3.6,"vertical":3.1,"rail":5.0,"stun":2.8,"bee":2.3,"burner":3.0,"dragon":3.0,"splash":2.3,"arcl":3.0,"arcr":3.0,"scatter":2.7,"rayfall":2.8,"bubble":2.6,"eagle":3.0,"vlaser":3.6,"magnum":3.8,"needle":3.4,"star":2.3,"glider":3.2,"multi":2.4,"trap":2.3,"drill":3.9,"giant":2.8,"catch":3.2,"knuckle":2.7,"accel":4.0,"sword":3.9,"dust":2.5,"fang":2.5,"gball":2.6,"phoenix":2.8,"fiveway":2.7,"flare":2.8,"swordrain":3.0,"chick":2.0,"disc":2.8,"blade":4.2,"xtriway":2.9,"xrayfall":2.8,"xdragon":3.0,"xbee":2.3,"xvlaser":3.6,"xphoenix":2.8,"xneedle":3.4,"xknuckle":2.7,"xstar":2.3,"xdust":2.5,"xring":2.7},"SP":{"rapid":["z",[0,0.1,0]],"drill":["z",[0,0.06,0]],"dust":["z",[0,0.08,0]],"disc":["y",[0,0.08,2.0]],"blade":["blade",[0,0,1.75]],"xdust":["z",[0,0.08,0]]},"SM":{"arc":"arc","arcf":"arc","arcs":"arc","xarc":"arc","xarcf":"arc","wave":"wave","rwave":"wave","lwave":"wave","xwave":"wave","liner":"line","liners":"line","linert":"line","xliner":"line","rshoot":"shoot","lshoot":"shoot","xshoot":"shoot","idled":"cluster","idlep":"cluster","cluster":"cluster","frost":"frost","xfrost":"frost","tomab":"tomo","tomag":"tomo","gemib":"gemi","gemip":"gemi","delay":"gemi","delayc":"gemi","xgemi":"gemi","xdelay":"gemi","subd":"sub","subp":"sub","cresp":"cres","cresc":"cres","xcres":"cres","acro":"acro","delta":"delta","wallb":"smash","smash":"smash","twinm":"mine","mine":"mine","xtwinm":"mine","geo":"grav","gravity":"grav","gigab":"giga","xgiga":"giga","chickb":"chick","pillar":"pillar"},"BM":{"stdpod":"std","triple":"std","seekpod":"seek","seekpodg":"seek","speedpod":"speed","speedpodp":"speed","dashpod":"ambush","dashpodh":"ambush","xdash":"ambush","hillpod":"arch","hillpodg":"arch","spider":"spider","spiderg":"spider","skyfreeze":"freeze","gndfreeze":"freeze","feint":"feint","feintg":"feint","xfeint":"feint","floatp":"float","xfloat":"float","hopb":"hop","hopg":"hop","xhopg":"hop","xhopb":"hop","skypod":"dive","xskypod":"dive","xskyd":"dive","wavepod":"wave","dwave":"wave","xwavepod":"wave","satel":"satel","satelh":"satel","beast":"beast","xbeast":"beast","wallpod":"wall","reflect":"reflect","xreflect":"reflect","rearc":"rear","reart":"rear","sideway":"side","sidewayg":"side","xside":"side","umbrella":"umb","throwd":"throw","throwp":"throw","gigap":"giga","chickp":"chick","drone":"drone","shield":"shield","missile":"missile","repair":"repair","decoy":"decoy","jet":"jet","emp":"emp"}};
  const V = '?v=f87a7afad2', DIR = 'bot/', A = {}, got = {}, SL = 'ABCFSDGEWXY';
  /* 仕上げ: 金属らしさ, ざらつき, 光の強さ, 塗り(1=はげると地金が出る) */
  const FIN = { A: [0.16, 0.36, 0, 1], B: [0.1, 0.4, 0, 1], C: [0.26, 0.34, 0, 1], F: [0.75, 0.42, 0, 0.7], S: [0.85, 0.32, 0, 0.2], D: [0.5, 0.5, 0, 0.4], G: [0, 0.4, 3.4, 0], E: [0, 0.4, 5, 0], W: [0.18, 0.34, 0, 1], X: [0, 0.4, 3.4, 0], Y: [0.1, 0.45, 0, 1] };
  const Q = HG.RIG = D;
  const kindOf = id => { const p = HG.part('body', id); return p.m || p.id; };
  Q.kind = kindOf;
  Q.names = lo => { const k = kindOf(lo.body), r = ['b_' + k, 'm_' + lo.main, 's_' + D.SM[lo.sub], 'k_' + D.BM[lo.back]]; if (lo.legs !== 'std') r.push('l_' + lo.legs); return r; };
  Q.ready = lo => Q.names(lo).every(n => A[n]);
  /* 部品の書き込み口。bot/名前.js が呼ぶ */
  Q.put = (n, s) => {
    const r = atob(s), u = new Uint8Array(r.length); for (let i = 0; i < r.length; i++) u[i] = r.charCodeAt(i);
    const dv = new DataView(u.buffer), hl = dv.getUint32(0, true), h = JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + hl))), nv = h.v, b = 4 + hl;
    const po = new Int16Array(u.buffer.slice(b, b + nv * 6)), uv = new Uint16Array(u.buffer.slice(b + nv * 6, b + nv * 10)), no = new Int8Array(u.buffer.slice(b + nv * 10, b + nv * 13)), sl = u.slice(b + nv * 13, b + nv * 14); let e = b + nv * 14; e += (4 - ((nv * 14) % 4)) % 4;
    const ix = nv > 65535 ? new Uint32Array(u.buffer.slice(e, e + h.i * 4)) : new Uint16Array(u.buffer.slice(e, e + h.i * 2)), J = {};
    Object.keys(h.j).forEach(j => {
      const [s0, c] = h.j[j]; if (!c) return; const mp = new Map(), I = new Uint32Array(c); for (let i = 0; i < c; i++) { const v = ix[s0 + i]; let w = mp.get(v); if (w === undefined) { w = mp.size; mp.set(v, w); } I[i] = w; }
      const n2 = mp.size, P = new Float32Array(n2 * 3), N = new Float32Array(n2 * 3), U = new Float32Array(n2 * 2), S = new Float32Array(n2); mp.forEach((w, v) => { for (let k = 0; k < 3; k++) { P[w * 3 + k] = po[v * 3 + k] / 6000; N[w * 3 + k] = no[v * 3 + k] / 127; } U[w * 2] = uv[v * 2] / 65535; U[w * 2 + 1] = uv[v * 2 + 1] / 65535; S[w] = sl[v]; });
      J[j] = { P, N, U, S, I, g: {} };
    });
    A[n] = { J, tex: null };
  };
  /* 形。flip=左右を返したもの */
  Q.geo = (n, j, flip) => {
    const a = A[n] && A[n].J[j]; if (!a) return null; const k = flip ? 1 : 0; if (a.g[k]) return a.g[k];
    let P = a.P, N = a.N, I = a.I; if (flip) { P = P.slice(); N = N.slice(); I = I.slice(); for (let i = 0; i < P.length; i += 3) { P[i] = -P[i]; N[i] = -N[i]; } for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } }
    const G = new T.BufferGeometry(), B = (x, m) => new T.BufferAttribute(x, m); G.setAttribute('position', B(P, 3)); G.setAttribute('normal', B(N, 3)); G.setAttribute('uv', B(a.U, 2)); G.setAttribute('aSlot', B(a.S, 1)); G.setIndex(new T.BufferAttribute(P.length / 3 > 65535 ? I : new Uint16Array(I), 1)); G.computeBoundingSphere(); return (a.g[k] = G);
  };
  const script = n => new Promise((ok, ng) => { const s = document.createElement('script'); s.src = DIR + n + '.js' + V; s.onload = () => { s.remove(); A[n] ? ok() : ng(new Error(n)); }; s.onerror = () => { s.remove(); ng(new Error(n)); }; document.head.appendChild(s); });
  const image = n => new Promise((ok, ng) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ng(new Error(n)); i.src = DIR + n + '.webp' + V; });
  const again = (f, n, k) => f(n).catch(e => k > 0 ? new Promise(r => setTimeout(r, 700)).then(() => again(f, n, k - 1)) : Promise.reject(e));
  Q.load = n => got[n] || (got[n] = Promise.all([A[n] ? 0 : again(script, n, 3), again(image, n, 3)]).then(([, i]) => { const t = new T.Texture(i); t.encoding = T.LinearEncoding; t.anisotropy = 4; t.needsUpdate = true; t.flipY = true; A[n].tex = t; A[n].ok = true; }, e => { delete got[n]; throw e; }));
  Q.ready = lo => Q.names(lo).every(n => A[n] && A[n].ok);
  Q.need = lo => Promise.all(Q.names(lo).map(Q.load));
  /* 通信が切れて読み込めなかった部品は、読み込み済みの近い部品で代わりにする */
  Q.best = lo => Q.names(lo).map((n, i) => (A[n] && A[n].ok) ? n : n[0] === 'b' ? (A.b_valk && A.b_valk.ok ? 'b_valk' : Object.keys(A).find(k => k[0] === 'b' && A[k].ok)) : Object.keys(A).find(k => k[0] === n[0] && A[k].ok));
  /* まとめて先読み。失敗しても止めない */
  Q.warm = list => Promise.all(list.filter(Boolean).map(l => Q.need(l).catch(() => {})));
  const PN = SL.length;
  Q.mat = (n, pal, U) => {
    const M = new T.MeshPhysicalMaterial({ clearcoat: 1, clearcoatRoughness: 0.18 }), u = { tBake: { value: A[n].tex }, uPal: { value: [] }, uFin: { value: [] } };
    for (const c of SL) { const q = new T.Color(pal[c]), f = FIN[c]; u.uPal.value.push(new T.Vector3(q.r, q.g, q.b)); u.uFin.value.push(new T.Vector4(f[0], f[1], f[2], f[3])); }
    M.userData.u = u;
    M.onBeforeCompile = s => {
      Object.assign(s.uniforms, U, u);
      s.vertexShader = `attribute float aSlot;uniform vec3 uPal[${PN}];uniform vec4 uFin[${PN}];varying vec3 vCol;varying vec4 vFin;varying vec2 vB;varying vec3 vWP;\n` + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
 int k_=int(aSlot+.5);vCol=uPal[k_];vFin=uFin[k_];vB=uv;vWP=(modelMatrix*vec4(transformed,1.)).xyz;`);
      s.fragmentShader = 'uniform sampler2D tBake;uniform float uFlash,uGlow,uBuild;uniform vec3 uRim;varying vec3 vCol;varying vec4 vFin;varying vec2 vB;varying vec3 vWP;\n' + s.fragmentShader
        .replace('#include <color_fragment>', `#include <color_fragment>
 if(vWP.y>uBuild)discard;
 vec3 bk=texture2D(tBake,vB).rgb;bk.r=pow(bk.r,1.7);bk.g=min(1.,bk.g*1.35);float wr=bk.g*vFin.w,lit=step(.01,vFin.z),e_=bk.b-.5;vec3 c_=mix(vCol*.12,vCol,bk.r);
 c_=e_>0.?mix(c_,min(vCol*1.5+.03,vec3(1.)),e_*1.5):c_*(1.+e_*1.75);c_=mix(c_,vec3(.46,.49,.54),wr*.9);diffuseColor.rgb=mix(c_,vCol*.25,lit);`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(vFin.y+(1.-bk.r)*.34+wr*.05,.08,1.);')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=mix(vFin.x,.9,wr);')
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vCol*vFin.z*uGlow+vec3(1.,.72,.45)*uFlash+uRim*9.*smoothstep(.45,0.,uBuild-vWP.y);')
        .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\n material.clearcoat*=vFin.w*(1.-wr)*bk.r*.7;\n#endif')
        .replace('#include <output_fragment>', '{float fr=1.-saturate(dot(geometry.normal,geometry.viewDir)),up=dot(geometry.normal,normalize((viewMatrix*vec4(.35,1.,-.1,0.)).xyz));outgoingLight+=uRim*pow(fr,2.6)*1.05+vec3(.78,.9,1.)*pow(fr,2.)*smoothstep(.0,.8,up)*.85;}\n#include <output_fragment>');
    };
    M.customProgramCacheKey = () => 'rig'; return M;
  };
})(window);
