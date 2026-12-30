/* ハコニワギア : 効果音とBGM（すべてWebAudioで合成するオリジナル曲） */
(function (g) {
  'use strict';
  const HG = g.HG;
  let ctx = null, master = null, noiseBuf = null, muted = false;
  let track = null, step = 0, nextAt = 0, timer = null;
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);

  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return; }
    const AC = g.AudioContext || g.webkitAudioContext;
    if (!AC) return;
    try {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.5;
      master.connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      timer = setInterval(schedule, 40);
    } catch (e) { ctx = null; }
  }

  function tone(type, f0, f1, dur, vol, at) {
    if (!ctx) return;
    const t = at || ctx.currentTime;
    const o = ctx.createOscillator(), v = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    v.gain.setValueAtTime(vol, t);
    v.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(v); v.connect(master);
    o.start(t); o.stop(t + dur + 0.02);
  }

  function noise(dur, vol, freq, at) {
    if (!ctx) return;
    const t = at || ctx.currentTime;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), v = ctx.createGain();
    s.buffer = noiseBuf;
    f.type = 'lowpass'; f.frequency.value = freq;
    v.gain.setValueAtTime(vol, t);
    v.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(v); v.connect(master);
    s.start(t); s.stop(t + dur + 0.02);
  }

  const last = {};
  function sfx(name) {
    if (!ctx || muted) return;
    const now = ctx.currentTime;
    if (now - (last[name] || 0) < 0.05) return;
    last[name] = now;
    if (name === 'shot') tone('square', 760, 180, 0.08, 0.1);
    else if (name === 'rail') { tone('sawtooth', 1500, 90, 0.35, 0.22); noise(0.25, 0.2, 5000); }
    else if (name === 'charge') tone('sine', 220, 1200, 0.28, 0.14);
    else if (name === 'bomb') tone('triangle', 300, 620, 0.14, 0.16);
    else if (name === 'boom') { noise(0.45, 0.45, 900); tone('sine', 130, 35, 0.4, 0.35); }
    else if (name === 'hit') { noise(0.07, 0.22, 3000); tone('square', 210, 90, 0.06, 0.1); }
    else if (name === 'block') tone('triangle', 1400, 900, 0.09, 0.14);
    else if (name === 'jump') tone('sine', 260, 560, 0.12, 0.14);
    else if (name === 'dash') noise(0.18, 0.2, 1800);
    else if (name === 'swing') { noise(0.22, 0.25, 4200); tone('sawtooth', 320, 900, 0.16, 0.08); }
    else if (name === 'down') { tone('sawtooth', 400, 50, 0.5, 0.25); noise(0.3, 0.25, 1200); }
    else if (name === 'reboot') [0, 1, 2].forEach(i => tone('sine', hz(72 + i * 5), hz(72 + i * 5), 0.12, 0.12, now + i * 0.07));
    else if (name === 'back') tone('triangle', 500, 1000, 0.2, 0.14);
    else if (name === 'ui') tone('square', 880, 1100, 0.05, 0.07);
    else if (name === 'go') tone('square', hz(81), hz(81), 0.3, 0.14);
    else if (name === 'win') [72, 76, 79, 84, 83, 84].forEach((n, i) => tone('square', hz(n), hz(n), 0.2, 0.11, now + i * 0.12));
    else if (name === 'lose') [67, 63, 60, 55].forEach((n, i) => tone('triangle', hz(n), hz(n), 0.34, 0.18, now + i * 0.2));
  }

  /* 16分音符の簡易シーケンサ。root は小節ごとの根音 */
  const SONGS = {
    title: { bpm: 96, roots: [48, 53, 45, 55], lead: [12, 0, 0, 16, 0, 0, 19, 0, 17, 0, 0, 16, 0, 0, 14, 0], bass: [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0], drum: 0 },
    battle: { bpm: 148, roots: [45, 45, 41, 43], lead: [24, 0, 19, 0, 22, 24, 0, 19, 0, 27, 0, 26, 24, 0, 22, 0], bass: [1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1], drum: 1 },
    boss: { bpm: 164, roots: [40, 41, 40, 46], lead: [24, 25, 0, 24, 0, 31, 0, 30, 24, 25, 0, 24, 36, 0, 31, 0], bass: [1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1], drum: 1 }
  };

  function schedule() {
    if (!ctx || !track || muted) return;
    const s = SONGS[track], len = 60 / s.bpm / 4;
    if (nextAt < ctx.currentTime) nextAt = ctx.currentTime + 0.05;
    while (nextAt < ctx.currentTime + 0.15) {
      const i = step % 16, bar = Math.floor(step / 16), root = s.roots[bar % 4];
      if (s.bass[i]) tone('triangle', hz(root), hz(root), len * 1.7, 0.2, nextAt);
      if (s.lead[i] && bar % 8 >= (s.drum ? 2 : 0)) tone(s.drum ? 'square' : 'sine', hz(root + s.lead[i]), hz(root + s.lead[i]), len * (s.drum ? 1.6 : 4), s.drum ? 0.045 : 0.09, nextAt);
      if (s.drum) {
        if (i % 8 === 0 || i === 10) tone('sine', 140, 40, 0.12, 0.3, nextAt);
        if (i % 8 === 4) noise(0.1, 0.16, 3500, nextAt);
        if (i % 2 === 0) noise(0.03, 0.05, 9000, nextAt);
      }
      nextAt += len;
      step++;
    }
  }

  HG.Audio = {
    init, sfx,
    music(name) { if (name !== track) { track = name; step = 0; nextAt = 0; } },
    setMute(m) { muted = m; if (master) master.gain.value = m ? 0 : 0.5; },
    stop() { if (timer) clearInterval(timer); }
  };
})(window);
