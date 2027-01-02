// 記録・音・共通の部品
(() => {
const h = (tag, a, ...k) => { const e = document.createElement(tag); for (const [n, v] of Object.entries(a || {})) { if (v == null || (v === false && !n.startsWith('aria-'))) continue; if (n === 'class') e.className = v; else if (n.startsWith('on')) e.addEventListener(n.slice(2), v); else if (n === 'html') e.innerHTML = v; else e.setAttribute(n, v === true && !n.startsWith('aria-') ? '' : v); } for (const x of k.flat(5)) if (x != null && x !== false && x !== true) e.append(x); return e; };
const shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
Object.assign(window, { h, shuf });
const KEY = 'jstqb-al.save';
const base = () => ({ v: 1, set: { se: 1, bgm: 1, voice: 1, speed: 1.25, hint: 0, rate: 1, auto: 0, theme: 'light', fz: 1 }, q: {}, node: {}, boss: {}, lab: {}, exam: {}, cur: {}, last: 'ta', days: [], log: {}, date: {}, hunt: {}, conf: [[0, 0], [0, 0]], why: {} });
let S = base();
try { const r = JSON.parse(localStorage.getItem(KEY)); if (r && r.v === 1) { const b = base(); S = { ...b, ...r, set: { ...b.set, ...r.set }, exam: { ...b.exam, ...r.exam } }; } } catch {}
const Store = {
  get s() { return S; },
  save() { try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch { return false; } },
  reset() { S = base(); this.save(); },
  out() { return btoa(unescape(encodeURIComponent(JSON.stringify(S)))); },
  in(t) { const r = JSON.parse(decodeURIComponent(escape(atob(t.trim())))); if (!r || r.v !== 1 || !r.q) throw 0; const b = base(); S = { ...b, ...r, set: { ...b.set, ...r.set }, exam: { ...b.exam, ...r.exam } }; this.save(); },
  day() { const d = new Date(), k = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; if (!S.days.includes(k)) { S.days.push(k); if (S.days.length > 400) S.days.shift(); } },
};
let ac, master, bg, mode = '', timer = 0, step = 0, nextT = 0, hold = false;
const boot = () => { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return false; try { ac = new A(); } catch { return false; } master = ac.createGain(); master.gain.value = .5; master.connect(ac.destination); bg = ac.createGain(); bg.gain.value = .16; bg.connect(master); } if (ac.state === 'suspended') ac.resume().catch(() => {}); return true; };
const tone = (f, t, d, o = {}) => { const n = ac.createOscillator(), v = ac.createGain(); n.type = o.type || 'triangle'; n.frequency.setValueAtTime(f, t); if (o.to) n.frequency.exponentialRampToValueAtTime(o.to, t + d); v.gain.setValueAtTime(0.0001, t); v.gain.linearRampToValueAtTime(o.v ?? .3, t + .008); v.gain.exponentialRampToValueAtTime(.0001, t + d); n.connect(v).connect(o.out || master); n.start(t); n.stop(t + d + .03); };
const noise = (t, d, v = .25, f = 1200) => { const b = ac.createBuffer(1, ac.sampleRate * d | 0, ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length); const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; q.type = 'bandpass'; q.frequency.value = f; g.gain.value = v; s.connect(q).connect(g).connect(master); s.start(t); };
const SE = {
  tap: t => tone(880, t, .05, { v: .12 }), pick: t => { tone(660, t, .06, { v: .16 }); tone(990, t + .05, .08, { v: .14 }); },
  hit: t => { tone(784, t, .1, { v: .24 }); tone(1175, t + .08, .24, { v: .24 }); },
  crit: t => [659, 784, 1047, 1319].forEach((f, i) => tone(f, t + i * .06, .26, { v: .22 })),
  miss: t => { tone(262, t, .14, { v: .26 }); tone(208, t + .12, .26, { v: .26 }); },
  win: t => [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * .11, i > 2 ? .6 : .2, { v: .24 })),
  lose: t => [392, 349, 311, 262].forEach((f, i) => tone(f, t + i * .2, .34, { v: .22 })),
  star: t => { tone(1319, t, .12, { v: .2 }); tone(1760, t + .08, .3, { v: .2 }); }, page: t => noise(t, .09, .22, 2600), step: t => tone(1047, t, .07, { v: .14 }), pop: t => tone(1320, t, .05, { v: .05, type: 'sine' }),
};
// 曲は和音の進行と音の並びだけを持つ
const SONG = {
  map: { bpm: 92, ch: [[48, 55, 60, 64, 67], [45, 52, 57, 60, 64], [41, 48, 53, 57, 60], [43, 50, 55, 59, 62]], pat: [0, 2, 3, 4, 3, 2, 3, 1], mel: [76, 0, 74, 72, 0, 67, 0, 0, 72, 0, 71, 69, 0, 64, 0, 0, 69, 0, 67, 65, 0, 72, 0, 0, 71, 0, 74, 71, 0, 67, 0, 0] },
  work: { bpm: 104, ch: [[45, 52, 57, 60, 64], [41, 48, 53, 57, 60], [48, 55, 60, 64, 67], [43, 50, 55, 59, 62]], pat: [0, 2, 3, 2, 4, 2, 3, 2], mel: [0, 0, 76, 0, 0, 0, 72, 0, 0, 0, 74, 0, 0, 0, 69, 0, 0, 0, 72, 0, 0, 0, 67, 0, 0, 0, 71, 0, 0, 0, 74, 0] },
};
const hz = m => 440 * 2 ** ((m - 69) / 12);
const tick = () => { const s = SONG[mode]; if (!ac || !s || !S.set.bgm || hold || document.hidden) { nextT = 0; return; } const d = 60 / s.bpm / 2; if (nextT < ac.currentTime) nextT = ac.currentTime + .05; while (nextT < ac.currentTime + .3) { const c = s.ch[(step >> 3) % 4], i = step % 8; tone(hz(c[s.pat[i]]), nextT, d * 1.7, { v: .34, out: bg }); if (i % 4 === 0) tone(hz(c[0] - 12), nextT, d * 3.4, { v: .5, out: bg, type: 'sine' }); const m = s.mel[step % 32]; if (m && (step >> 5) % 2) tone(hz(m), nextT, d * 1.9, { v: .3, out: bg, type: 'triangle' }); nextT += d; step++; } };
const Snd = {
  boot, se(n) { if (S.set.se && boot() && SE[n]) SE[n](ac.currentTime + .005); },
  bgm(n) { if (mode === n) return; mode = n; step = 0; nextT = 0; if (!timer) timer = setInterval(tick, 90); }, hold(v) { hold = v; },
};
// 読み上げは端末に入っている日本語の声だけを使う（通信しない）
let vo = null, fail = 0; const syn = window.speechSynthesis;
const pick = () => { if (!syn) return; const L = syn.getVoices().filter(v => /^ja/i.test(v.lang) && v.localService); vo = L.find(v => /Kyoko|O-ren|Nanami|Google/i.test(v.name)) || L[0] || null; };
if (syn) { pick(); syn.addEventListener?.('voiceschanged', pick); }
const YOMI = [[/ALTA/g, 'エーエルティーエー'], [/ALTM/g, 'エーエルティーエム'], [/K(\d)/g, 'ケー$1'], [/CRUD/g, 'クラッド'], [/ODC/g, 'オーディーシー'], [/DDP/g, 'ディーディーピー'], [/DRE/g, 'ディーアールイー'], [/PCE/g, 'ピーシーイー'], [/TMMi/g, 'ティーエムエムアイ'], [/ROI/g, 'アールオーアイ'], [/FMEA/g, 'エフエムイーエー'], [/SMART/g, 'スマート'], [/IDEAL/g, 'アイディール'], [/SDLC/g, '開発ライフサイクル'], [/÷/g, 'わる'], [/×/g, 'かける']];
const Voice = {
  get ok() { if (!vo && fail < 3) pick(); return !!vo; }, get on() { return !!S.set.voice && this.ok; },
  say(t, done) { if (!this.on) return false; syn.cancel(); for (const [a, b] of YOMI) t = t.replace(a, b); const u = new SpeechSynthesisUtterance(t); u.voice = vo; u.lang = 'ja-JP'; u.rate = Math.min(2, S.set.speed); let st = false, end = false; const fin = () => { if (!end) { end = true; clearTimeout(w); done && done(); } }; u.onstart = () => { st = true; fail = 0; }; u.onend = u.onerror = fin; const w = setTimeout(() => { if (!st) { if (++fail > 2) vo = null; fin(); } }, 2500); setTimeout(() => syn.speak(u), 30); return true; },
  stop() { syn && syn.cancel(); }, pause() { syn && syn.pause(); }, resume() { syn && syn.resume(); },
};
Object.assign(window, { Store, Snd, Voice });
})();
window.nb = s => s.replace(/(テクニカル|アプリケーション|ベースド|ソフトウェア|アジャイル(?!テスター)|アクセシビリティ|セキュリティ|システムの|自動化|ユーザビリティ)(?=.)/g, '$1\u200b').replace(/(担当者|エンジニア|アナリスト)/g, '\u200b$1'); // 長い試験名を、言葉の切れ目で折り返す
