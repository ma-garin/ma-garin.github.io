/* 音はすべて Web Audio で合成する。音声ファイルは使わない。 */
(function () {
  'use strict';
  let ac = null, sfx, bgm, on = true, playing = false, next = 0, pos = 0, fast = false, noise = null;
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  function init() {
    if (!ac) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return false;
      ac = new C();
      const out = ac.createDynamicsCompressor(); out.connect(ac.destination);
      sfx = ac.createGain(); sfx.gain.value = .5; sfx.connect(out);
      bgm = ac.createGain(); bgm.gain.value = .16; bgm.connect(out);
      noise = ac.createBuffer(1, ac.sampleRate * .2, ac.sampleRate);
      const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state !== 'running') ac.resume().catch(() => {});
    return true;
  }
  function tone(m, at, len, type, vol, to, slide) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(hz(m), at);
    if (slide) o.frequency.exponentialRampToValueAtTime(hz(slide), at + len);
    g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(vol, at + .006);
    g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    o.connect(g); g.connect(to); o.start(at); o.stop(at + len + .02);
  }
  function hiss(at, len, vol, freq, to) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise; f.type = 'highpass'; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    s.connect(f); f.connect(g); g.connect(to); s.start(at); s.stop(at + len);
  }
  const scale = [0, 2, 4, 7, 9];
  const S = {
    swap: t => tone(76, t, .05, 'triangle', .35, sfx, 81),
    land: t => tone(45, t, .07, 'sine', .4, sfx, 38),
    pop: (t, n, k) => { const i = Math.min(n, 14) + (k - 1) * 2; tone(67 + scale[i % 5] + 12 * Math.floor(i / 5), t, .13, 'square', .13, sfx); },
    match: (t, n, k) => { tone(60 + k * 2, t, .16, 'triangle', .4, sfx); if (n > 3 || k > 1) [0, 4, 7, 12].forEach((d, i) => tone(64 + k * 2 + d, t + i * .055, .2, 'triangle', .3, sfx)); },
    thud: (t, n) => { tone(38, t, .28, 'sine', .9, sfx, 26); hiss(t, .16, Math.min(.5, .15 + n * .02), 400, sfx); },
    move: t => tone(84, t, .025, 'triangle', .12, sfx),
    count: t => tone(69, t, .12, 'square', .14, sfx),
    go: t => tone(81, t, .3, 'square', .14, sfx),
    win: t => [60, 64, 67, 72, 76, 79].forEach((m, i) => tone(m, t + i * .1, .3, 'triangle', .4, sfx)),
    level: t => [72, 76, 79, 84].forEach((m, i) => tone(m, t + i * .08, .16, 'square', .12, sfx)),
    over: t => [64, 60, 57, 52].forEach((m, i) => tone(m, t + i * .2, .35, 'triangle', .4, sfx)),
    ui: t => tone(79, t, .06, 'triangle', .3, sfx)
  };
  // 8小節の伴奏。和音の根音と構成音だけを持ち、分散和音にして鳴らす
  const CH = [[48, 0, 4, 7, 11], [45, 0, 3, 7, 10], [41, 0, 4, 7, 11], [43, 0, 4, 7, 9], [48, 0, 4, 7, 14], [40, 0, 3, 7, 10], [41, 0, 4, 9, 11], [43, 0, 5, 7, 10]];
  const ARP = [1, 3, 2, 4, 3, 2, 4, 3];
  setInterval(() => {
    if (!ac || !on || !playing || ac.state !== 'running') return;
    if (next < ac.currentTime) next = ac.currentTime + .05;
    while (next < ac.currentTime + .25) {
      const c = CH[Math.floor(pos / 8) % 8], s = pos % 8;
      if (s === 0 || s === 3 || s === 6) tone(c[0], next, .26, 'triangle', .8, bgm);
      tone(c[0] + 24 + c[ARP[s]], next, .2, 'square', .16, bgm);
      if (s % 2) hiss(next, .04, .16, 7000, bgm);
      if (s === 4) hiss(next, .1, .3, 1800, bgm);
      next += fast ? .145 : .2; pos++;
    }
  }, 60);
  window.Sound = {
    unlock: init,
    play(name, n, k) { if (on && ac && ac.state === 'running') S[name](ac.currentTime, n || 0, k || 1); },
    music(v) { playing = v; }, danger(v) { fast = v; }, set(v) { on = v; }
  };
})();
