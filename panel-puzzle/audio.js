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
    swap: t => { tone(76, t, .05, 'triangle', .35, sfx, 81); hiss(t, .025, .1, 5000, sfx); },
    move: t => tone(84, t, .025, 'triangle', .12, sfx),
    land: t => tone(45, t, .07, 'sine', .4, sfx, 38),
    pop: (t, n, k) => { const i = Math.min(n, 14) + (k - 1) * 2; tone(67 + scale[i % 5] + 12 * Math.floor(i / 5), t, .13, 'square', .13, sfx); tone(79 + scale[i % 5] + 12 * Math.floor(i / 5), t, .06, 'sine', .1, sfx); },
    match: (t, n, k) => { tone(60 + k * 2, t, .16, 'triangle', .4, sfx); if (n > 3 || k > 1) [0, 4, 7, 12].forEach((d, i) => tone(64 + k * 2 + d, t + i * .055, .2, 'triangle', .3, sfx)); },
    fanfare: (t, k) => [0, 4, 7, 12, 16].slice(0, Math.min(5, k)).forEach((d, i) => { tone(67 + d, t + i * .07, .28, 'square', .1, sfx); tone(55 + d, t + i * .07, .28, 'triangle', .22, sfx); }),
    send: t => { hiss(t, .28, .14, 900, sfx, 'bandpass'); tone(60, t, .26, 'triangle', .16, sfx, 84); },
    thud: (t, n) => { tone(38, t, .28, 'sine', .9, sfx, 26); hiss(t, .16, Math.min(.5, .15 + n * .02), 400, sfx, 'lowpass'); },
    hit: t => { tone(50, t, .2, 'square', .2, sfx, 38); hiss(t, .14, .3, 1500, sfx); },
    count: t => tone(69, t, .12, 'square', .14, sfx),
    go: t => tone(81, t, .3, 'square', .14, sfx),
    undo: t => tone(72, t, .1, 'triangle', .3, sfx, 62),
    win: t => [60, 64, 67, 72, 76, 79, 84].forEach((m, i) => { tone(m, t + i * .1, i === 6 ? .7 : .22, 'square', .12, sfx); tone(m - 12, t + i * .1, .3, 'triangle', .35, sfx); }),
    level: t => [72, 76, 79, 84].forEach((m, i) => tone(m, t + i * .08, .16, 'square', .12, sfx)),
    over: t => [64, 60, 57, 52].forEach((m, i) => tone(m, t + i * .2, .35, 'triangle', .4, sfx)),
    ui: t => tone(79, t, .06, 'triangle', .3, sfx)
  };
  const M = [0, 4, 7], N = [0, 3, 7], P = s => s.trim().split(/\s+/).map(v => v === '.' ? 0 : +v);
  // t：八分音符の秒数　ch：小節ごとの根音と和音　mel：旋律（. は休み）　dr：太鼓の強さ
  const SONG = {
    title: { t: .23, lead: 'triangle', lv: .55, dr: .5, ch: [[48, M], [45, N], [41, M], [43, M], [48, M], [40, N], [41, M], [43, M]], mel: P('76 . 79 . 84 . 79 . 76 . 72 . 76 . . . 77 . 81 . 84 . 81 . 79 . . . 74 . . . 76 . 79 . 84 . 88 . 83 . 79 . 76 . . . 77 . 76 . 74 . 72 . 74 . . . . . . .') },
    play: { t: .178, lead: 'square', lv: .2, dr: 1, ch: [[48, M], [45, N], [41, M], [43, M], [48, M], [40, N], [41, M], [43, M]], mel: P('76 . 79 76 74 . 72 . 69 . 72 74 76 . 74 . 72 . 69 72 77 . 76 74 74 . 71 74 79 . . . 76 . 79 83 84 . 79 . 76 . 79 76 71 . . . 72 74 76 77 79 . 77 76 74 . 79 . 74 . . .') },
    battle: { t: .162, lead: 'square', lv: .2, dr: 1.2, ch: [[45, N], [41, M], [43, M], [40, N], [45, N], [41, M], [43, M], [40, M]], mel: P('69 . 72 76 . 74 72 . 69 72 77 . 81 . 72 . 71 . 74 79 . 77 74 . 76 . 71 . 67 . 71 . 81 . 76 72 . 74 76 . 77 . 72 69 . 72 77 . 79 77 74 71 74 . 79 . 80 . 76 . 71 . 68 .') },
    boss: { t: .148, lead: 'sawtooth', lv: .13, dr: 1.4, ch: [[38, N], [38, N], [46, M], [45, M], [38, N], [41, M], [43, N], [45, M]], mel: P('74 74 . 77 . 74 80 79 . 77 74 . 72 . 74 . 77 . 74 . 70 . 74 77 76 . 73 . 69 . . . 86 . 81 . 77 . 81 . 84 . 81 77 . 81 . . 82 . 79 . 74 . 79 82 81 . 79 . 76 . 73 .') },
    think: { t: .27, lead: 'sine', lv: .6, dr: .25, ch: [[41, M], [38, N], [46, M], [48, M], [41, M], [45, N], [46, M], [48, M]], mel: P('77 . . 72 . . 69 . 74 . . 69 . . 65 . 70 . 74 . 77 . 74 . 72 . . . 76 . . . 81 . . 77 . . 72 . 76 . . 72 . . 69 . 74 . 77 . 74 . 70 . 72 . . . . . . .') }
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
