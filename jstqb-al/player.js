// 解説動画の再生。音声ファイル（a/試験/動画.ogg）の時刻に合わせて、図と字幕を進める。速さ・再生位置・場面の移動・続けて再生・聞き流しを受け持つ
window.PlayerUI = ({ S, D, LO, EX, svg, I, go, back, leave, sheet, closeSheet, swap, setKeys, drillNode, page, scene }) => {
  const AU = window.XTRA.au, SPD = [.75, 1, 1.25, 1.5, 1.75, 2, 2.5], WHO = { z: 'ずんだもん', m: '四国めたん' }, set = () => S().set, mmss = t => `${t / 60 | 0}:${String(Math.floor(t % 60)).padStart(2, '0')}`, rate = () => set().rate || 1;
  // 用語に線を引く。長い言葉の一部（「影響力」の「影響」など）には引かない
  const edge = (c, b) => /[一-龥々]/.test(c) ? b ? '(?<![一-龥々])' : '(?![一-龥々])' : /[ァ-ヴー]/.test(c) ? b ? '(?<![ァ-ヴー])' : '(?![ァ-ヴー])' : '', TERM = window.TERMS.length ? new RegExp('(' + window.TERMS.slice().sort((a, b) => b.length - a.length).map(t => edge(t[0], 1) + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + edge(t[t.length - 1])).join('|') + ')', 'g') : null, mark = t => TERM ? t.split(TERM).map((p, i) => i % 2 ? h('em', {}, p) : p) : [t];
  // 時刻の表：場面ごとの始まりと終わり、話す人と文。音声がない動画は、字幕の長さから作る
  function track(n) {
    if (n._tk) return n._tk; const M = n.raw, q = n.quiz, O = [...M.slice(0, -1).map(s => ({ s, L: s.say })), ...(q ? [{ s: { v: 'quiz', ...q }, q: 1, L: [['m', q.say], ['m', q.why]] }] : []), { s: M[M.length - 1], L: M[M.length - 1].say }], au = AU[n.id]; let t = 0;
    const R = O.map((r, i) => { if (au) { const [a, e, l, m] = au.t[i]; return { ...r, a, e, m, L: r.L.map((x, k) => [...x, ...l[k]]) }; } const a = t, L = r.L.map(x => { const b = t; t += Math.max(1.8, [...x[1]].length / 6.6) + .35; return [...x, b, t - .3]; }); const e = Math.max(t, a + 3.4); t = e; return { ...r, a, e, m: r.q ? L[1][2] - .1 : 0, L }; });
    return n._tk = { R, d: au ? au.d : t, au };
  }
  const sec = n => track(n).d;
  // 再生機は1つだけ。画面（全画面・教本の中・聞き流し）は、ここにつないで絵を受け取る
  const A = new Audio(); A.preload = 'auto'; const K = { n: null, T: 0, on: false, qz: null, seen: false, radio: false, view: null, wait: false, mute: false };
  let url = '', ready = false, seq = 0, last = 0, saved = 0; const cap = {}; // 音声を読めなかった動画は、字幕だけで進める
  const row = () => { const R = track(K.n).R; let i = R.length - 1; while (i > 0 && K.T < R[i].a - .02) i--; return i; }, tell = () => K.view?.draw();
  const store = (force) => { if (!K.n) return; const t = K.T, d = sec(K.n), P = S().vp ||= {}; if (t > 4 && t < d - 4) P[K.n.id] = Math.round(t); else if (t >= d - 4) delete P[K.n.id]; if (force || Date.now() - saved > 8000) { saved = Date.now(); Store.save(); } };
  async function load(n, t = 0) {
    if (K.n === n && (ready || cap[n.id])) { seek(t); return; }
    pause(); const id = ++seq; K.n = n; K.T = t; K.qz = null; K.seen = false; ready = false; if (url) { URL.revokeObjectURL(url); url = ''; } const tk = track(n); if (!tk.au) { cap[n.id] = 1; return; }
    K.wait = true; tell(); try { const r = await fetch(`a/${n.x}/${n.id}.ogg?h=${tk.au.h}`); if (!r.ok) throw 0; const b = await r.blob(); if (id !== seq) return; url = URL.createObjectURL(new Blob([b], { type: 'audio/ogg' })); A.src = url; A.load(); await new Promise((ok, ng) => { const f = () => { A.onerror = null; ok(); }; A.onloadedmetadata = f; A.onerror = ng; setTimeout(f, 4000); }); if (id !== seq) return; ready = true; delete cap[n.id]; A.currentTime = K.T; } catch { if (id === seq) cap[n.id] = 1; } if (id === seq) { K.wait = false; tell(); }
  }
  const speak = () => ready && !!set().voice;
  function play() { if (!K.n) return; const d = sec(K.n); if (K.T >= d - .15) K.T = 0; K.on = true; Snd.hold(true); last = performance.now(); const r = track(K.n).R[row()]; if (r.q && K.T >= r.m - .05 && !K.qz?.ph && !K.radio) { K.T = r.a; K.qz = null; } if (ready) { A.muted = !set().voice; A.playbackRate = rate(); A.preservesPitch = true; A.currentTime = K.T; A.play().catch(() => { K.on = false; tell(); }); } session(); kick(); tell(); }
  function pause() { if (K.on) store(true); K.on = false; A.pause(); ms('paused'); tell(); }
  function seek(t) { if (!K.n) return; const d = sec(K.n); K.T = Math.max(0, Math.min(d - .05, t)); const r = track(K.n).R[row()]; K.qz = r.q && K.T >= r.m ? { ph: 1, sel: -1, left: 0 } : null; if (ready) A.currentTime = K.T; last = performance.now(); store(); place(); tell(); kick(); }
  const jump = k => { const R = track(K.n).R, i = row(); seek(k < 0 ? (K.T - R[i].a > 2 ? R[i].a : R[Math.max(0, i - 1)].a) : i + 1 < R.length ? R[i + 1].a : sec(K.n) - .05); Snd.se('page'); };
  const speed = v => { set().rate = v; Store.save(); A.playbackRate = v; place(); tell(); }, voice = () => { set().voice = set().voice ? 0 : 1; A.muted = !set().voice; Store.save(); tell(); };
  function answer(k) { const q = K.qz; if (!q || q.ph) return; const r = track(K.n).R[row()]; K.qz = { ph: 1, sel: k, left: 0 }; Snd.se(k === r.s.a ? 'hit' : k < 0 ? 'step' : 'miss'); K.T = r.m; play(); }
  function finish() { K.on = false; A.pause(); K.T = sec(K.n); delete (S().vp ||= {})[K.n.id]; seenIt(); Store.save(); ms('none'); tell(); K.view?.end?.(); }
  const seenIt = () => { if (K.seen) return; K.seen = true; const r = S().node[K.n.id] ||= {}; r.mv = 1; Store.day(); };
  // 時刻を進める。画面が隠れている間は、音声の側の合図（timeupdate）で進める
  function step() {
    if (!K.n || !K.on) return; const now = performance.now(), dt = Math.min(.3, (now - last) / 1000); last = now; const tk = track(K.n), r0 = tk.R[row()];
    if (K.qz && !K.qz.ph) { K.qz.left = Math.max(0, K.qz.left - dt / 8); if (!K.qz.left) answer(-1); return; }
    if (ready && !A.paused) K.T = Math.max(r0.a, A.currentTime); else if (!ready) K.T += dt * rate(); else if (A.ended) K.T = tk.d;
    const r = tk.R[row()]; if (r !== r0) { K.qz = null; if (!document.hidden && !K.radio) Snd.se('page'); } if (r.q && K.T >= r.m && !K.qz) { if (K.radio || document.hidden) K.qz = { ph: 1, sel: -1, left: 0 }; else { K.T = r.m - .02; A.pause(); K.qz = { ph: 0, sel: -1, left: 1 }; } }
    if (K.T >= tk.d * .9) seenIt(); store(); if (K.T >= tk.d - .08 || A.ended && ready) finish();
  }
  A.addEventListener('timeupdate', () => { if (document.hidden && K.on) { step(); } }); A.addEventListener('ended', () => { if (K.on) finish(); });
  let raf = 0; const loop = () => { raf = 0; if (K.on && !K.radio && K.view && !K.view.cv.isConnected) return pause(); step(); tell(); if (K.view?.cv.isConnected && (K.on || K.view.live())) raf = requestAnimationFrame(loop); }, kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
  // 端末のロック画面やイヤホンのボタンからも操作できるようにする
  const ms = s => { try { navigator.mediaSession.playbackState = s; } catch {} }, place = () => { try { navigator.mediaSession.setPositionState({ duration: sec(K.n), playbackRate: rate(), position: Math.min(K.T, sec(K.n)) }); } catch {} };
  function session() { if (!('mediaSession' in navigator)) return; try { const E = EX[K.n.x], M = navigator.mediaSession; M.metadata = new MediaMetadata({ title: K.n.title, artist: '四国めたん・ずんだもん', album: `${E.code} ${E.name}`, artwork: [{ src: 'icon-512.png', sizes: '512x512', type: 'image/png' }] }); const H = { play, pause, seekbackward: () => seek(K.T - 10), seekforward: () => seek(K.T + 10), seekto: d => seek(d.seekTime), previoustrack: () => K.view?.prev ? K.view.prev() : jump(-1), nexttrack: () => K.view?.next ? K.view.next() : jump(1) }; for (const k in H) try { M.setActionHandler(k, H[k]); } catch {} } catch {} ms('playing'); place(); }

  // 絵・字幕・再生位置・速さの部品。全画面でも教本の中でも同じものを使う
  function parts(n, V, mini) {
    const tk = track(n), cv = h('canvas', { width: mini ? 720 : 1080, height: mini ? 760 : 1140, role: 'img', 'aria-label': `解説動画 ${n.title}` }), c = cv.getContext('2d'), z = mini ? 2 : 3, who = h('b', {}), txt = h('span', {}), cp = h('div', { class: 'cap', 'aria-live': 'off' }, h('p', {}, who, txt)), me = () => K.n === n && K.view === V; let sig = '', hold = null;
    const bar = h('input', { type: 'range', min: 0, max: tk.d, step: .1, value: 0, 'aria-label': '再生位置', oninput: () => { own(); hold = +bar.value; label(hold); const r = tk.R.findIndex((x, i) => i === tk.R.length - 1 || hold < tk.R[i + 1].a); paint(r, hold); }, onchange: () => { const t = +bar.value; hold = null; K.n === n ? seek(t) : load(n, t); } }), t0 = h('span', {}, '0:00'), t1 = h('span', {}, mmss(tk.d)), sk = h('div', { class: 'sk' }, t0, h('div', { class: 'rg' }, h('div', { class: 'tk', 'aria-hidden': 'true' }, tk.R.slice(1).map(r => h('i', { class: r.q ? 'q' : '', style: `left:${r.a / tk.d * 100}%` }))), bar), t1);
    const label = t => { t0.textContent = mmss(t); bar.parentElement?.style.setProperty('--q', t / tk.d); bar.setAttribute('aria-valuetext', `${mmss(t)}、全体${mmss(tk.d)}`); };
    const say = (r, t) => { const q = r.q && K.qz && !K.qz.ph, L = q ? [r.L[0]] : r.L, l = [...L].reverse().find(l => t >= l[2] - .12) || L[0], k = l[0] + l[1]; if (k !== sig) { sig = k; who.textContent = WHO[l[0]]; who.className = l[0]; txt.replaceChildren(...mark(l[1])); if (!mini) fit(); } };
    // 長い文は、字幕の枠に入る大きさまで小さくする
    const fit = () => { cp.style.fontSize = ''; if (!cp.clientHeight) return; let z = parseFloat(getComputedStyle(cp).fontSize); while (cp.scrollHeight > cp.clientHeight + 1 && z > 12) cp.style.fontSize = (z -= .5) + 'px'; };
    const paint = (i, t) => { const r = tk.R[i], lt = t - r.a, d = r.e - r.a; c.setTransform(z, 0, 0, z, 0, 0); const live = me() && K.on, qz = r.q ? me() && K.qz ? K.qz : { ph: t >= r.m ? 1 : 0, sel: -1, left: 1 } : null; Movie.draw(c, { ...r.s, say: '' }, me() && (K.on || K.T > 0) || hold != null ? r.q && qz.ph ? Math.max(.01, t - r.m) : lt : 60, d, live, '', false, qz); say(r, t); };
    const own = () => { if (K.view === V) return; K.view?.release?.(); K.view = V; };
    const pick = h('div', { class: 'spd', role: 'group', 'aria-label': '再生の速さ', hidden: true }, SPD.map(v => h('button', { 'data-v': v, onclick: () => { speed(v); Snd.se('tap'); pick.hidden = true; } }, v + '倍'))), sp = h('button', { class: 'sb', 'aria-label': '再生の速さ', onclick: () => { pick.hidden = !pick.hidden; } });
    const common = () => { const t = hold ?? (K.n === n ? K.T : (S().vp?.[n.id] || 0)); if (hold == null) { bar.value = t; label(t); } sp.textContent = rate() + '倍'; pick.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === rate())); let i = tk.R.length - 1; while (i > 0 && t < tk.R[i].a - .02) i--; paint(i, Math.min(t, tk.d)); };
    // 絵の右と左を2回続けて押すと、10秒ずつ動く。1回なら再生と停止
    let tap = 0, side = 0; const hit = e => { const b = cv.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, r = tk.R[K.n === n ? row() : 0]; if (me() && r.q && K.qz && !K.qz.ph) { const k = Movie.hit(r.s, x * 360, (e.clientY - b.top) / b.height * 380); if (k >= 0) answer(k); return; } const s = x < .33 ? -1 : x > .67 ? 1 : 0; if (!s) return V.toggle(); if (tap && side === s) { clearTimeout(tap); tap = 0; own(); const f = () => { seek(K.T + s * 10); Snd.se('tap'); }; K.n === n ? f() : load(n, 0).then(f); return; } side = s; clearTimeout(tap); tap = setTimeout(() => { tap = 0; V.toggle(); }, 260); }; cv.addEventListener('click', hit);
    return { cv, cp, sk, pick, sp, common, own, live: () => hold != null };
  }
  const B = (l, i, f, c = '') => h('button', { class: c, 'aria-label': l, title: l, onclick: f }, i), ic = { b10: '<path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v5h5"/><text x="12.3" y="15.4" text-anchor="middle" font-size="7.6" font-weight="900" fill="currentColor" stroke="none">10</text>', f10: '<path d="M20 12a8 8 0 1 1-2.6-5.9M20 4v5h-5"/><text x="11.7" y="15.4" text-anchor="middle" font-size="7.6" font-weight="900" fill="currentColor" stroke="none">10</text>' };

  // 教本の中で再生する小さい動画
  function inline(n, more) {
    const V = {}, P = parts(n, V, true), pl = h('button', { class: 'main', onclick: () => V.toggle() }), t = S().vp?.[n.id]; V.cv = P.cv; V.live = () => P.live();
    V.toggle = async () => { if (K.view === V && K.n === n && K.on) return pause(); P.own(); Snd.boot(); if (K.n !== n || !ready && !cap[n.id]) await load(n, K.n === n ? K.T : S().vp?.[n.id] || 0); play(); };
    V.draw = () => { P.common(); pl.textContent = K.view === V && K.wait ? '読み込み中' : K.view === V && K.on ? '一時停止' : K.n === n && K.T > 1 || t ? 'つづきを見る' : `動画で見る ${mmss(sec(n))}`; }; V.release = () => { if (K.on) pause(); setTimeout(V.draw); }; V.end = V.draw;
    setTimeout(V.draw); return h('figure', { class: 'fg cp' }, P.cv, P.cp, P.sk, P.pick, h('div', { class: 'cb' }, pl, P.sp, more && h('button', { class: 'sub', onclick: () => { pause(); more(); } }, '大きく見る')));
  }
  const stop = () => { if (K.on) pause(); K.view = null; };

  // 全画面の再生
  const list = x => D.nodes.filter(n => n.x === x);
  function movie(n, o = {}) {
    Snd.hold(true); const L = o.list || list(n.x), i = L.indexOf(n), nx = L[i + 1], pv = L[i - 1], V = {}, P = parts(n, V, false), pl = B('再生と一時停止', '', () => V.toggle(), 'pl'), vo = h('button', { onclick: voice }), au = h('button', { onclick: () => { set().auto = set().auto ? 0 : 1; Store.save(); V.draw(); } }), to = m => go(() => movie(m, { ...o, start: 1 }), true); let cd = 0;
    V.cv = P.cv; V.live = () => P.live(); V.toggle = () => { if (K.on) pause(); else if (K.n === n) play(); else begin(); }; V.draw = () => { P.common(); pl.replaceChildren(svg(K.on ? I.pause : I.play)); pl.classList.toggle('wt', K.wait); vo.textContent = cap[n.id] ? '音声なし' : set().voice ? '音声 入' : '音声 切'; vo.disabled = !!cap[n.id]; au.textContent = set().auto ? '続けて再生 入' : '続けて再生 切'; }; V.next = nx && (() => to(nx)); V.prev = () => K.T > 4 || !pv ? seek(0) : to(pv);
    const begin = async () => { P.own(); const t = o.start === 1 ? 0 : S().vp?.[n.id] || 0; await load(n, t); if (V.cv.isConnected) play(); };
    V.end = () => { if (set().auto && nx) { let s = 5; const t = h('p', { 'aria-live': 'polite' }, ''), f = () => { t.textContent = `${s}秒後に始まります。`; if (s-- <= 0) { clearInterval(cd); closeSheet(); to(nx); } }; sheet(h('h3', {}, `つぎ：${nx.title}`), t, h('button', { class: 'main', onclick: () => { clearInterval(cd); closeSheet(); to(nx); } }, 'すぐ見る'), h('button', { class: 'sub', onclick: () => { clearInterval(cd); closeSheet(); done(); } }, 'ここで止める')); f(); cd = setInterval(f, 1000); return; } done(); };
    const done = () => sheet(h('h3', {}, '見終わりました'), h('p', {}, '覚えているうちに問題で思い出すと、記憶に残りやすくなります。'), h('button', { class: 'main', onclick: () => swap(() => drillNode(n)) }, `問題を解く（${Math.min(6, n.qs.length)}問）`), nx && h('button', { class: 'sub', onclick: () => { closeSheet(); to(nx); } }, `つぎの動画：${nx.title}`), h('button', { class: 'sub', onclick: () => swap(() => go(() => page(n.los[0]))) }, '教本で確かめる'), h('button', { class: 'sub', onclick: () => { closeSheet(); seek(0); play(); } }, 'もう一度見る'), h('button', { class: 'sub', onclick: () => { closeSheet(); leave(); } }, '戻る'));
    const many = () => { const s = sheet(h('h3', {}, '動画を選ぶ'), h('div', { class: 'vl' }, L.map(m => h('button', { class: m === n ? 'now' : S().node[m.id]?.mv ? 'rd' : '', onclick: () => { closeSheet(); if (m !== n) to(m); } }, h('span', {}, m.title), h('em', {}, m === n ? '再生中' : S().node[m.id]?.mv ? '見た' : mmss(sec(m))))))); s.querySelector('.now')?.scrollIntoView({ block: 'center' }); };
    app.append(h('main', { class: 'scr' }, h('div', { class: 'col top' }, h('button', { class: 'ico', 'aria-label': '戻る', onclick: back }, svg(I.back)), h('h2', {}, n.title), h('small', { class: 'pgn' }, `${i + 1} / ${L.length}`), B('動画を選ぶ', svg(I.grid), many, 'ico')), h('div', { class: 'mv' }, P.cv, P.cp), P.sk, P.pick, h('div', { class: 'ctl' }, B('前の場面', svg(I.prev), () => { P.own(); jump(-1); }), B('10秒戻る', svg(ic.b10), () => { P.own(); seek(K.T - 10); }, 'ot'), pl, B('10秒進む', svg(ic.f10), () => { P.own(); seek(K.T + 10); }, 'ot'), B('次の場面', svg(I.next), () => { P.own(); jump(1); })), h('div', { class: 'ct2' }, P.sp, vo, au, h('button', { disabled: !nx, onclick: () => nx && to(nx) }, 'つぎの動画'))));
    K.radio = false; begin(); setKeys(e => { const r = track(n).R[row()]; if (K.qz && !K.qz.ph && +e.key >= 1 && +e.key <= r.s.o.length) { answer(+e.key - 1); return true; } const M = { ' ': () => V.toggle(), ArrowRight: () => seek(K.T + 5), ArrowLeft: () => seek(K.T - 5), ArrowUp: () => bump(1), ArrowDown: () => bump(-1), n: () => nx && to(nx), p: () => pv && to(pv) }; if (M[e.key]) { M[e.key](); return true; } });
    return { x: n.x, off: () => { clearInterval(cd); stop(); } };
  }
  const bump = d => speed(SPD[Math.max(0, Math.min(SPD.length - 1, SPD.indexOf(rate()) + d))]);

  // 聞き流し：音声だけを続けて流す。画面を消しても続く
  function radio(x, L0, name) {
    const box = h('div', { class: 'col rd0' }), V = {}; let L = L0, i = Math.max(0, L.findIndex(n => !S().node[n.id]?.mv)), P; K.radio = true; if (i < 0) i = 0;
    const view = async (k, go1) => { i = (k + L.length) % L.length; const n = L[i]; P = parts(n, V, true); V.cv = P.cv; V.live = () => P.live(); const pl = B('再生と一時停止', '', () => V.toggle(), 'pl'); V.draw = () => { P.common(); pl.replaceChildren(svg(K.on ? I.pause : I.play)); pl.classList.toggle('wt', K.wait); };
      box.replaceChildren(h('p', { class: 'fine' }, `${name}　${i + 1} / ${L.length}本。画面を消しても流れ続けます。`), h('h2', {}, n.title), h('div', { class: 'rv' }, P.cv), P.cp, P.sk, P.pick, h('div', { class: 'ctl' }, B('前の動画', svg(I.prev), () => V.prev()), B('10秒戻る', svg(ic.b10), () => seek(K.T - 10), 'ot'), pl, B('10秒進む', svg(ic.f10), () => seek(K.T + 10), 'ot'), B('次の動画', svg(I.next), () => V.next())), h('div', { class: 'ct2' }, P.sp), h('h3', {}, 'このあと'), h('div', { class: 'vl' }, L.slice(i + 1, i + 6).map((m, j) => h('button', { onclick: () => view(i + 1 + j, true) }, h('span', {}, m.title), h('em', {}, mmss(sec(m)))))));
      K.view = V; await load(n, 0); K.radio = true; V.draw(); if (go1) play(); };
    V.toggle = () => K.on ? pause() : play(); V.next = () => view(i + 1, true); V.prev = () => K.T > 4 ? seek(0) : view(i - 1, true); V.end = () => { if (i + 1 < L.length) view(i + 1, true); };
    app.append(h('main', { class: 'scr' }, h('div', { class: 'col top' }, h('button', { class: 'ico', 'aria-label': '戻る', onclick: back }, svg(I.back)), h('h2', {}, '聞き流し')), h('div', { class: 'scroll' }, box))); Snd.hold(true); set().voice = 1; view(i, true);
    setKeys(e => { const M = { ' ': V.toggle, ArrowRight: () => seek(K.T + 10), ArrowLeft: () => seek(K.T - 10), n: V.next, p: V.prev }; if (M[e.key]) { M[e.key](); return true; } });
    return { x, off: () => { K.radio = false; stop(); } };
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { last = performance.now(); if (K.view) { tell(); kick(); } } });
  return { movie, radio, inline, stop, sec, track, mmss, K, seek, play, pause, load };
};
