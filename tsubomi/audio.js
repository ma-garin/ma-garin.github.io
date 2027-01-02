/* 音はすべて Web Audio で合成する。音声ファイルは使わない。曲も下の数字だけで持つ。 */
(function () {
  'use strict';
  let ac = null, sfx, bgm, vol = 2, next = 0, pos = 0, fast = false, noise = null, cur = null;
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  function init() {
    if (!ac) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return false;
      try { ac = new C(); } catch (e) { return false; } // 音の装置を開けない端末でも、ゲームは続ける
      const out = ac.createDynamicsCompressor(); out.connect(ac.destination);
      sfx = ac.createGain(); sfx.gain.value = .5; sfx.connect(out);
      bgm = ac.createGain(); bgm.gain.value = .17; bgm.connect(out);
      noise = ac.createBuffer(1, ac.sampleRate * .3, ac.sampleRate);
      const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state !== 'running') ac.resume().catch(() => {});
    return true;
  }
  function tone(m, at, len, type, v, to, slide) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(hz(m), at);
    if (slide) o.frequency.exponentialRampToValueAtTime(hz(slide), at + len);
    g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(v, at + .006);
    g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    o.connect(g); g.connect(to); o.start(at); o.stop(at + len + .02);
  }
  function hiss(at, len, v, freq, to, type) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise; f.type = type || 'highpass'; f.frequency.value = freq;
    g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    s.connect(f); f.connect(g); g.connect(to); s.start(at); s.stop(at + len);
  }
  const scale = [0, 2, 4, 7, 9];
  const S = {
    move: t => tone(81, t, .025, 'triangle', .12, sfx),
    turn: t => { tone(74, t, .05, 'triangle', .3, sfx, 79); hiss(t, .02, .07, 5200, sfx); },
    soft: t => tone(62, t, .02, 'sine', .1, sfx),
    land: t => { tone(47, t, .08, 'sine', .45, sfx, 39); hiss(t, .03, .06, 900, sfx, 'bandpass'); },
    come: t => tone(57, t, .12, 'sine', .14, sfx, 60),
    match: (t, n, k) => { [0, 4, 7, 11].slice(0, 2 + Math.min(2, n)).forEach((d, i) => tone(62 + k * 2 + d, t + i * .05, .24, 'triangle', .32, sfx)); tone(50 + k * 2, t, .2, 'sine', .3, sfx); },
    bloom: (t, n, k) => { const i = Math.min(n, 9); tone(74 + scale[i % 5] + 12 * Math.floor(i / 5) + k, t, .3, 'sine', .2, sfx); tone(86 + scale[i % 5] + k, t + .03, .2, 'triangle', .1, sfx); },
    shine: (t, n, k) => { for (let i = 0; i < 4; i++) tone(79 + scale[(n + i) % 5] + k * 2, t + i * .035, .28, 'sine', .13, sfx); hiss(t, .12, .05, 7000, sfx); },
    fanfare: (t, k) => [0, 5, 9, 12, 17].slice(0, Math.min(5, k + 1)).forEach((d, i) => { tone(65 + d, t + i * .07, .3, 'square', .1, sfx); tone(53 + d, t + i * .07, .3, 'triangle', .22, sfx); }),
    send: t => { hiss(t, .28, .14, 900, sfx, 'bandpass'); tone(58, t, .26, 'triangle', .16, sfx, 82); },
    thud: (t, n) => { tone(40, t, .26, 'sine', .8, sfx, 27); hiss(t, .14, .2 + n * .04, 420, sfx, 'lowpass'); },
    count: t => tone(67, t, .12, 'square', .13, sfx),
    go: t => tone(79, t, .3, 'square', .13, sfx),
    wave: t => [67, 71, 74, 79, 83].forEach((m, i) => tone(m, t + i * .07, .25, 'triangle', .3, sfx)),
    win: t => [62, 66, 69, 74, 73, 74, 81].forEach((m, i) => { tone(m, t + i * .11, i === 6 ? .8 : .24, 'square', .11, sfx); tone(m - 12, t + i * .11, .32, 'triangle', .34, sfx); }),
    over: t => [62, 58, 55, 50].forEach((m, i) => tone(m, t + i * .2, .36, 'triangle', .4, sfx)),
    ui: t => tone(78, t, .06, 'triangle', .3, sfx)
  };
  const M = [0, 4, 7], N = [0, 3, 7], P = s => s.trim().split(/\s+/).map(v => v === '.' ? 0 : +v);
  // t：八分音符の秒数　ch：小節ごとの根音と和音　mel：旋律（. は休み）　dr：太鼓の強さ
  const SONG = {
    title: { t: .25, lead: 'triangle', lv: .5, dr: .35, ch: [[50, M], [43, M], [47, N], [45, M], [43, M], [42, N], [40, N], [45, M]], mel: P('78 . . 81 . . 78 . 79 . . 76 . 74 . . 74 . . 78 . . 83 . 81 . . . . . 76 78 79 . . 83 . . 79 . 78 . . 81 . 73 . . 76 . 79 . 78 . 76 . 73 . . . . . . .') },
    bud: { t: .2, lead: 'triangle', lv: .5, dr: .7, ch: [[43, M], [43, M], [48, M], [43, M], [45, N], [38, M], [40, N], [38, M]], mel: P('74 . 71 . 74 76 . 79 . . 78 79 74 . . . 76 . 72 . 76 79 . 84 83 . 79 . 74 . . . 72 . 76 . 81 . 79 76 78 . 74 . 69 . 74 . 71 . 74 79 . 78 . 76 78 . . 76 74 . . .') },
    glass: { t: .19, lead: 'sine', lv: .55, dr: .6, ch: [[40, N], [48, M], [43, M], [38, M], [40, N], [45, N], [48, M], [47, M]], mel: P('79 . 83 . 88 . 86 83 84 . . 79 . 76 . . 74 . 79 . 83 . 81 79 78 . . 81 . 74 . . 76 79 . 83 . 79 . 76 81 . 84 . 88 . 84 . 86 84 . 83 . 79 . 76 75 . 78 . 83 . . .') },
    battle: { t: .165, lead: 'square', lv: .18, dr: 1.2, ch: [[38, N], [46, M], [41, M], [45, M], [38, N], [43, N], [46, M], [45, M]], mel: P('74 . 77 74 . 81 . 79 77 . 74 . 70 . 74 77 72 . 77 . 81 77 . 72 76 . 73 . 69 . 73 76 77 . 81 77 . 86 . 84 82 . 79 . 74 . 79 82 81 . 77 . 74 77 . 82 81 . 76 . 73 . 69 .') },
    think: { t: .28, lead: 'sine', lv: .55, dr: .2, ch: [[43, M], [40, N], [48, M], [50, M], [43, M], [47, N], [45, N], [50, M]], mel: P('71 . . 74 . . 79 . 76 . . 71 . . 67 . 72 . . 76 . 79 . . 78 . . . 74 . . . 79 . . 74 . . 71 . 74 . . 78 . . 74 . 72 . 76 . 72 . 69 . 69 . . . 74 . . .') }
  };
  setInterval(() => {
    if (!ac || vol < 2 || !cur || ac.state !== 'running') return;
    const G = SONG[cur]; try {
    if (next < ac.currentTime) next = ac.currentTime + .05;
    while (next < ac.currentTime + .25) {
      const i = pos % 64, s = i % 8, [root, tri] = G.ch[i >> 3], T = G.t * (fast ? .78 : 1), d = G.dr * (fast ? 1.3 : 1);
      if (s === 0 || s === 3 || s === 6 || (fast && s % 2 === 0)) tone(root, next, T * 1.4, 'triangle', .8, bgm);
      tone(root + 24 + tri[[0, 1, 2, 1][s % 4]], next, T * .9, 'square', .09, bgm);
      if (G.mel[i]) { let l = 1; while (l < 6 && !G.mel[(i + l) % 64]) l++; tone(G.mel[i], next, T * l * .95, G.lead, G.lv, bgm); }
      if (s % 4 === 0) tone(40, next, .09, 'sine', .7 * d, bgm, 28);
      if (s === 2 || s === 6) hiss(next, .09, .22 * d, 1800, bgm);
      hiss(next, .03, (s % 2 ? .12 : .06) * d, 8000, bgm);
      next += T; pos++;
    } } catch (e) { cur = null; }
  }, 60);
  window.Sound = {
    unlock: init,
    play(name, n, k) { try { if (vol && ac && ac.state === 'running') S[name](ac.currentTime, n || 0, k || 1); } catch (e) { /* 音が出せなくても、ゲームは続ける */ } },
    sleep(v) { if (ac) (v ? ac.suspend() : ac.resume()).catch(() => {}); },
    song(n) { if (cur !== n) { cur = n; pos = 0; } }, danger(v) { fast = v; }, set(v) { vol = v; }, names: Object.keys(SONG), lens: Object.values(SONG).map(s => s.mel.length)
  };
})();
