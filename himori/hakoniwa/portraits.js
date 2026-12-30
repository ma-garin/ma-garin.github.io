/* ハコニワギア : 登場人物の立ち絵(すべてコードで描くオリジナル) */
(function (g) {
  'use strict';
  const HG = g.HG;
  const P = s => new Path2D(s);
  const mix = (a, b, t) => { const h = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)), p = h(a), q = h(b); return 'rgb(' + p.map((v, i) => Math.round(v + (q[i] - v) * t)).join(',') + ')'; };

  const FACE = {
    kid: 'M128 190 C126 238 140 270 164 291 C180 305 191 312 200 312 C209 312 220 305 236 291 C260 270 274 238 272 190 C272 118 128 118 128 190Z',
    man: 'M131 182 C129 238 138 272 158 299 C176 319 189 327 200 327 C211 327 224 319 242 299 C262 272 271 238 269 182 C268 108 132 108 131 182Z',
    big: 'M124 182 C123 240 128 270 145 296 C164 318 184 325 200 325 C216 325 236 318 255 296 C272 270 277 240 276 182 C276 106 124 106 124 182Z'
  };
  const HAIR = {
    sora: { back: 'M112 214 C90 122 130 64 204 60 C284 62 312 128 290 214 C298 240 288 262 274 268 L262 190 L140 190 L128 268 C112 258 104 238 112 214Z', top: 'M136 112 L104 82 L152 82 L146 38 L186 66 L208 22 L228 64 L270 36 L262 82 L304 84 L272 114 C246 88 162 88 136 112Z', front: 'M117 212 C108 146 130 92 202 84 C278 92 294 148 283 212 C278 196 272 184 264 174 C264 192 260 206 252 218 C246 196 238 182 226 170 C224 188 218 200 206 212 C204 192 198 178 186 166 C184 186 176 202 162 214 C160 196 156 184 148 174 C136 186 124 198 117 212Z' },
    daichi: { back: 'M112 200 C102 108 140 66 200 64 C262 66 300 108 288 200 L278 236 L122 236Z', top: 'M122 118 L92 84 L138 86 L134 40 L174 68 L200 24 L226 68 L266 40 L262 86 L308 84 L278 118 C250 90 150 90 122 118Z', front: 'M116 172 C122 110 150 88 200 86 C250 88 278 110 284 172 L268 146 L252 162 L234 140 L216 160 L200 138 L182 160 L166 140 L148 162 L132 146Z' },
    shizuku: { back: 'M98 214 C86 98 140 52 200 52 C262 52 314 98 302 214 C304 300 322 372 330 470 L70 470 C78 372 96 300 98 214Z', front: 'M114 222 C104 118 140 78 200 76 C260 78 296 118 286 222 L272 220 L269 192 C258 197 250 197 243 191 C234 199 224 199 217 191 C208 199 196 199 188 191 C179 199 169 199 161 191 C152 197 142 197 131 192 L128 220Z', side: 'M108 196 C102 260 106 320 96 384 L130 392 C140 330 136 260 131 200Z' },
    minato: { back: 'M112 212 C92 122 132 62 206 58 C286 62 314 128 290 212 L280 254 L262 196 L140 196 L122 256Z', top: 'M130 118 C104 104 98 78 86 62 C114 62 128 70 142 78 C148 52 170 36 190 26 C190 44 198 54 206 62 C224 42 252 36 276 40 C264 52 262 66 264 80 C284 82 300 92 314 108 C296 108 284 112 272 122Z', front: 'M115 214 C104 142 130 82 206 80 C284 84 300 148 285 214 C278 192 268 176 254 164 C262 188 258 206 248 218 C240 190 222 168 198 156 C206 180 201 200 189 211 C180 188 162 174 144 168 C138 186 128 200 115 214Z' },
    kaguya: { back: 'M92 214 C76 92 138 46 200 46 C264 46 326 92 308 214 C318 300 350 372 368 470 L32 470 C52 372 84 300 92 214Z', front: 'M110 244 C96 120 142 72 200 70 C260 72 304 120 290 244 C286 200 262 152 201 110 C140 152 116 200 110 244Z', side: 'M106 220 C96 290 112 340 86 420 L120 430 C146 350 128 290 128 214Z' },
    shiki: { back: 'M114 204 C100 112 142 64 204 64 C268 66 304 112 288 204 L278 246 L124 246Z', front: 'M118 208 C104 116 146 70 206 70 C270 72 302 118 284 210 C278 176 264 148 240 130 C228 152 202 168 170 172 C180 160 185 149 187 137 C160 148 134 172 118 208Z' },
    banshou: { back: 'M112 206 C98 112 146 62 204 62 C266 64 304 112 290 206 L284 262 L116 262Z', front: 'M116 196 C104 110 150 70 204 70 C264 72 298 112 286 196 C278 162 262 134 236 125 C206 116 162 122 139 141 C126 154 120 174 116 196Z' },
    tenma: { back: 'M110 216 C92 114 138 62 208 60 C288 64 316 132 292 222 L300 288 L266 262 L262 200 L138 200 L126 268 L100 280Z', front: 'M113 218 C98 118 142 70 210 72 C288 76 304 150 288 246 C284 214 274 190 256 172 C254 222 230 262 180 280 C196 246 198 204 186 168 C168 188 138 200 113 218Z' }
  };
  const CAST = {
    sora: { f: 'kid', skin: '#f7d0ab', sh: '#d9906f', hair: ['#5a3420', '#2c170d', '#b9794a'], eye: ['#1d5fc4', '#7fd0ff'], brow: 0.05, mouth: 'smile', cloth: '#1c56c9', in: '#f2f5fa', kind: 'jacket', extra: 'goggles' },
    genji: { f: 'man', skin: '#edc39c', sh: '#c08662', hair: ['#e6e3dd', '#a9a39a', '#ffffff'], eye: ['#4a3526', '#a98564'], brow: -0.12, mouth: 'none', cloth: '#5b3a22', in: '#c9b28c', kind: 'apron', extra: 'elder' },
    daichi: { f: 'big', skin: '#dda274', sh: '#a9683f', hair: ['#26262b', '#0c0c0f', '#5e6270'], eye: ['#5a2c0c', '#e08a3c'], brow: 0.22, bw: 1.6, mouth: 'grin', cloth: '#c4640f', in: '#26262b', kind: 'vest', extra: 'band' },
    shizuku: { f: 'kid', skin: '#fae0cc', sh: '#d59f8d', hair: ['#1d3f70', '#0b1c38', '#6fa9dd'], eye: ['#0f7f8c', '#8ff2e6'], brow: 0.02, lid: 0.82, mouth: 'flat', cloth: '#0f5b57', in: '#17938a', kind: 'scarf' },
    minato: { f: 'kid', skin: '#f3c8a2', sh: '#d08a62', hair: ['#d9530f', '#8a2a05', '#ffae5c'], eye: ['#12733c', '#86eaa0'], brow: -0.04, mouth: 'open', cloth: '#0b8a5c', in: '#ffffff', kind: 'sport' },
    kuro: { f: 'man', skin: '#cbb3a0', sh: '#7d6a5e', hair: ['#17181d', '#050506', '#3a3d48'], eye: ['#7a0c14', '#ff4a4a'], brow: 0.2, mouth: 'none', cloth: '#17181d', in: '#2a2d36', kind: 'hood', extra: 'mask' },
    banshou: { f: 'big', skin: '#cc9068', sh: '#8f5638', hair: ['#4a4a53', '#1c1c21', '#8d8f9c'], eye: ['#7a1a12', '#ff8a5c'], brow: 0.3, bw: 1.8, lid: 0.66, mouth: 'frown', cloth: '#6e1418', in: '#1d1a1c', kind: 'fur', extra: 'beard' },
    tenma: { f: 'kid', skin: '#f7d7ba', sh: '#d3957c', hair: ['#7c35d8', '#3c1280', '#d0a0ff'], eye: ['#8a24b8', '#ffa0f8'], brow: -0.1, mouth: 'smirk', cloth: '#a3156e', in: '#ffffff', kind: 'show', extra: 'hat' },
    kaguya: { f: 'kid', skin: '#fdeadb', sh: '#dcab9a', hair: ['#dfe4ee', '#8d97ae', '#ffffff'], eye: ['#b87a08', '#ffe58a'], brow: -0.02, lid: 0.88, mouth: 'flat', cloth: '#b98a16', in: '#fffaf0', kind: 'robe', extra: 'moon' },
    shiki: { f: 'man', skin: '#efd3bf', sh: '#b98c7c', hair: ['#98a4b8', '#4d586c', '#e2eaf6'], eye: ['#8c1036', '#ff7a9a'], brow: 0.14, lid: 0.7, mouth: 'flat', cloth: '#14161e', in: '#8c1036', kind: 'coat', extra: 'glasses' }
  };

  function eye(c, p, x, y, s, side) {
    c.save(); c.translate(x, y); c.scale(side * s, s * (p.lid || 1));
    const w = P('M-22 5 C-17 -20 14 -23 22 -3 C21 16 9 23 -4 23 C-15 23 -21 15 -22 5Z');
    c.save(); c.clip(w); c.fillStyle = '#fff'; c.fillRect(-30, -30, 60, 60);
    const g1 = c.createLinearGradient(0, -14, 0, 21); g1.addColorStop(0, mix(p.eye[0], '#000000', 0.72)); g1.addColorStop(0.45, p.eye[0]); g1.addColorStop(1, p.eye[1]);
    c.fillStyle = mix(p.eye[0], '#000000', 0.75); c.beginPath(); c.ellipse(1, 3, 15, 19.5, 0, 0, 7); c.fill(); c.fillStyle = g1; c.beginPath(); c.ellipse(1, 3, 13, 17.5, 0, 0, 7); c.fill();
    c.fillStyle = mix(p.eye[0], '#000000', 0.86); c.beginPath(); c.ellipse(1, 2, 5.6, 8, 0, 0, 7); c.fill();
    c.fillStyle = 'rgba(20,16,50,.3)'; c.fillRect(-30, -30, 60, 20); c.restore();
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(side * -5, -5, 4.8, 5.6, 0, 0, 7); c.fill(); c.globalAlpha = 0.85; c.beginPath(); c.ellipse(side * 6, 11, 2.6, 3, 0, 0, 7); c.fill(); c.globalAlpha = 1;
    c.fillStyle = mix(p.hair[1], '#140a10', 0.5); c.fill(P('M-26 5 C-21 -23 13 -29 25 -8 L29 -10 L25 1 C15 -16 -12 -15 -19 7Z')); c.strokeStyle = c.fillStyle; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-12, 24.5); c.quadraticCurveTo(2, 28, 15, 20); c.stroke();
    c.strokeStyle = p.sh; c.lineWidth = 2; c.beginPath(); c.moveTo(-17, -20); c.quadraticCurveTo(4, -33, 21, -17); c.stroke(); c.restore();
  }

  function clothes(c, p) {
    const base = P('M28 480 C32 418 76 396 150 380 L200 418 L250 380 C324 396 368 418 372 480Z'), G = c.createLinearGradient(40, 380, 330, 480);
    G.addColorStop(0, mix(p.cloth, '#ffffff', 0.18)); G.addColorStop(0.5, p.cloth); G.addColorStop(1, mix(p.cloth, '#000010', 0.55));
    c.fillStyle = G; c.fill(base); c.save(); c.clip(base);
    const L = (d, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.stroke(P(d)); }, F = (d, col) => { c.fillStyle = col; c.fill(P(d)); }, dk = mix(p.cloth, '#000010', 0.6), lt = mix(p.cloth, '#ffffff', 0.45);
    if (p.kind !== 'hood') F('M150 372 L200 452 L250 372 L262 480 L138 480Z', p.in);
    if (p.kind === 'jacket' || p.kind === 'sport') { F('M150 370 L122 392 L176 480 L206 480Z', mix(p.cloth, '#ffffff', 0.12)); F('M250 370 L278 392 L228 480 L198 480Z', mix(p.cloth, '#000000', 0.2)); L('M160 392 L196 480 M240 392 L206 480', '#d8dee8', 3); L('M62 480 C70 440 84 420 104 408 M338 480 C330 440 316 420 296 408', dk, 3); if (p.kind === 'sport') { F('M40 450 L112 402 L124 410 L58 474Z', '#ffffff'); F('M360 450 L288 402 L276 410 L342 474Z', '#dfe6ea'); } else { F('M88 436 L118 426 L122 446 L92 456Z', '#ffb52e'); L('M95 444 L115 437', '#8a5200', 3); } }
    if (p.kind === 'apron') { F('M136 420 L264 420 L274 480 L126 480Z', '#7a5230'); L('M140 424 L128 380 M260 424 L272 380', '#7a5230', 14); L('M142 430 L258 430', '#c9975c', 2.5); }
    if (p.kind === 'vest') { F('M150 372 L104 392 L132 480 L176 480Z', p.cloth); F('M250 372 L296 392 L268 480 L224 480Z', mix(p.cloth, '#000000', 0.25)); F('M28 480 C32 418 60 404 104 392 L122 480Z', p.skin); F('M372 480 C368 418 340 404 296 392 L278 480Z', p.sh); }
    if (p.kind === 'scarf') { F('M134 356 C160 384 240 384 266 356 C286 372 286 402 262 414 C230 430 170 430 138 414 C114 402 114 372 134 356Z', p.in); F('M226 408 L262 480 L300 480 L258 398Z', mix(p.in, '#000000', 0.22)); L('M140 380 C170 402 230 402 262 378 M138 400 C170 418 230 418 262 398', mix(p.in, '#000000', 0.35), 2.5); }
    if (p.kind === 'hood') { L('M200 400 L200 480', '#3a3d48', 4); F('M150 420 L186 430 L182 446 L148 436Z', '#a80f2b'); }
    if (p.kind === 'fur') { const n = 16; c.fillStyle = '#3b3032'; for (let s = -1; s <= 1; s += 2) for (let i = 0; i < n; i++) { const x = 200 + s * (44 + i * 7.6), y = 372 + i * 5.4; c.beginPath(); c.moveTo(x - 14, y - 12); c.lineTo(x + s * 16, y - 20 - (i % 3) * 5); c.lineTo(x + 14, y + 20); c.lineTo(x - s * 6, y + 26); c.fill(); } L('M168 430 L182 480 M232 430 L218 480', '#c9962c', 5); }
    if (p.kind === 'show') { F('M150 372 L108 398 L160 480 L190 480Z', mix(p.cloth, '#ffffff', 0.1)); F('M250 372 L292 398 L240 480 L210 480Z', mix(p.cloth, '#000000', 0.25)); F('M200 398 L162 382 L162 418Z M200 398 L238 382 L238 418Z', '#ffc21a'); c.fillStyle = '#e09a00'; c.beginPath(); c.arc(200, 400, 9, 0, 7); c.fill(); }
    if (p.kind === 'robe') { F('M150 366 L106 390 L196 480 L232 480Z', '#ffffff'); F('M150 372 L92 396 L176 480 L212 480Z', p.cloth); F('M250 366 L294 390 L204 480 L168 480Z', '#f3e6c8'); F('M250 372 L308 396 L224 480 L188 480Z', mix(p.cloth, '#ffffff', 0.12)); L('M250 372 L196 446 M150 372 L200 440', '#7a1f3d', 5); }
    if (p.kind === 'coat') { F('M140 340 L122 402 L186 480 L194 440Z', '#1f222d'); F('M260 340 L278 402 L214 480 L206 440Z', '#0c0d13'); L('M140 342 L123 402 L186 478 M260 342 L277 402 L214 478', '#c22a50', 3); }
    L('M36 480 C42 424 84 402 148 384', lt, 2.5);
    c.restore();
  }

  function draw(c, who, t) {
    const p = CAST[who]; if (!p) return;
    const H = HAIR[who], face = P(FACE[p.f]), hg = (a, b) => { const G = c.createLinearGradient(120, 60, 260, b || 250); G.addColorStop(0, mix(p.hair[0], p.hair[2], 0.55)); G.addColorStop(0.4, p.hair[0]); G.addColorStop(1, p.hair[1]); return G; };
    c.lineJoin = c.lineCap = 'round';
    const hair = (d, ol) => { const q = P(d); c.fillStyle = hg(0); c.fill(q); if (ol !== 0) { c.strokeStyle = mix(p.hair[1], '#000000', 0.4); c.lineWidth = 2; c.stroke(q); } return q; };
    if (H) { const q = P(H.back), G = c.createLinearGradient(0, 60, 0, 460); G.addColorStop(0, p.hair[0]); G.addColorStop(1, mix(p.hair[1], '#000000', 0.25)); c.fillStyle = G; c.fill(q); }
    if (p.extra === 'mask') { c.fillStyle = '#0c0d11'; c.fill(P('M78 420 C64 250 92 62 200 52 C308 62 336 250 322 420Z')); }
    /* 首・体 */
    c.save(); c.translate(0, -34);
    const ng = c.createLinearGradient(0, 296, 0, 384); ng.addColorStop(0, p.sh); ng.addColorStop(0.5, mix(p.skin, p.sh.length ? p.sh : p.skin, 0.4)); ng.addColorStop(1, p.skin);
    c.fillStyle = ng; c.fill(P('M170 280 L168 356 C160 374 146 380 118 390 L200 440 L282 390 C254 380 240 374 232 356 L230 280Z')); c.fillStyle = p.sh; c.fill(P('M168 300 C186 350 214 352 232 300 L232 352 C214 368 186 366 168 350Z'));
    clothes(c, p); c.restore();
    /* 顔 */
    if (p.extra !== 'mask') { c.fillStyle = p.skin; [[-1, 126], [1, 274]].forEach(([s, x]) => { c.beginPath(); c.ellipse(x, 218, 12, 21, s * 0.16, 0, 7); c.fill(); c.strokeStyle = p.sh; c.lineWidth = 2; c.beginPath(); c.arc(x + s, 217, 8, s > 0 ? -1.4 : 1.8, s > 0 ? 1.4 : 4.4); c.stroke(); }); }
    const fg = c.createLinearGradient(140, 140, 270, 320); fg.addColorStop(0, mix(p.skin, '#ffffff', 0.28)); fg.addColorStop(0.55, p.skin); fg.addColorStop(1, mix(p.skin, p.sh, 0.6)); c.fillStyle = fg; c.fill(face); c.strokeStyle = mix(p.sh, '#3a1410', 0.45); c.lineWidth = 2; c.stroke(face);
    c.save(); c.clip(face);
    c.fillStyle = p.sh; c.globalAlpha = 0.55; c.fill(P('M290 130 C268 210 262 282 202 326 L300 340Z')); c.globalAlpha = 0.75; if (H) { c.translate(5, 13); c.fill(P(H.front)); if (H.side) c.fill(P(H.side)); c.translate(-5, -13); } c.globalAlpha = 1;
    c.fillStyle = 'rgba(240,90,80,.17)'; [[152, 254], [248, 254]].forEach(q => { c.beginPath(); c.ellipse(q[0], q[1], 19, 10, 0, 0, 7); c.fill(); }); c.restore();
    const ad = p.f !== 'kid', es = ad ? 0.9 : 1.08, ey = ad ? 212 : 220, ex = ad ? 34 : 36, bl = t !== undefined && (t % 3.7) < 0.12 ? 0.08 : 1, q = Object.assign({}, p, { lid: (p.lid || 1) * bl });
    if (p.extra === 'elder') { c.strokeStyle = '#3a2418'; c.lineWidth = 4; [-1, 1].forEach(s => { c.beginPath(); c.arc(200 + s * 35, 220, 15, Math.PI * 1.12, Math.PI * 1.88); c.stroke(); c.lineWidth = 2; c.strokeStyle = p.sh; c.beginPath(); c.moveTo(200 + s * 58, 216); c.lineTo(200 + s * 72, 208); c.moveTo(200 + s * 58, 222); c.lineTo(200 + s * 73, 222); c.stroke(); c.strokeStyle = '#3a2418'; c.lineWidth = 4; }); }
    else if (p.extra !== 'mask') { eye(c, q, 200 - ex, ey, es, 1); eye(c, q, 200 + ex, ey, es, -1); }
    if (p.extra !== 'mask') {
      c.fillStyle = mix(p.hair[1], '#000000', 0.15); [-1, 1].forEach(s => { c.save(); c.translate(200 + s * (ex + 1), ey - 38 + (ad ? 7 : 0)); c.scale(-s, 1); c.rotate(-p.brow); c.scale(1, p.bw || 1); c.fill(P('M-27 4 C-14 -9 10 -9 27 0 C10 -3 -13 -1 -27 4Z')); c.restore(); });
      c.strokeStyle = p.sh; c.lineWidth = 2.6; c.stroke(P(ad ? 'M203 222 C206 240 211 248 206 256 L196 257' : 'M202 247 L206 257 L198 259')); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(197, 246, 2.6, 6, 0, 0, 7); c.fill();
      const my = ad ? 284 : 280, ol = '#5a1f1a'; c.strokeStyle = ol; c.lineWidth = 3; c.save(); c.translate(0, my);
      if (p.mouth === 'smile') c.stroke(P('M180 -3 Q200 12 220 -3')); if (p.mouth === 'flat') c.stroke(P('M187 0 Q200 3 213 0')); if (p.mouth === 'frown') c.stroke(P('M180 4 Q200 -5 220 4')); if (p.mouth === 'smirk') c.stroke(P('M184 2 Q206 8 222 -7'));
      if (p.mouth === 'open' || p.mouth === 'grin') { const m = P('M176 -8 Q200 -2 224 -8 Q220 19 200 20 Q180 19 176 -8Z'); c.fillStyle = '#7a1c1c'; c.fill(m); c.save(); c.clip(m); c.fillStyle = '#fff'; c.fillRect(170, -12, 60, p.mouth === 'grin' ? 18 : 11); c.fillStyle = '#e8736a'; c.beginPath(); c.ellipse(200, 20, 13, 7, 0, 0, 7); c.fill(); c.restore(); c.stroke(m); }
      c.restore();
    }
    /* 装飾(髪の下) */
    if (p.extra === 'beard') { c.fillStyle = hg(0); c.fill(P('M122 214 C124 262 132 300 158 326 C178 344 222 344 242 326 C268 300 276 262 278 214 C270 250 258 262 238 266 C224 258 214 262 200 266 C186 262 176 258 162 266 C142 262 130 250 122 214Z')); c.strokeStyle = '#3a0d0a'; c.lineWidth = 3.4; c.stroke(P('M182 290 Q200 283 218 290')); c.strokeStyle = '#f0b79a'; c.lineWidth = 4; c.stroke(P('M250 164 L226 252')); }
    if (p.extra === 'elder') { const G = c.createLinearGradient(0, 250, 0, 380); G.addColorStop(0, '#ffffff'); G.addColorStop(1, '#b3aca2'); c.fillStyle = G; c.fill(P('M132 232 C146 274 166 270 200 270 C234 270 254 274 268 232 C280 300 256 366 200 390 C144 366 120 300 132 232Z')); c.fill(P('M200 262 C184 250 154 256 142 278 C166 290 188 284 200 273 C212 284 234 290 258 278 C246 256 216 250 200 262Z')); c.strokeStyle = '#9a9288'; c.lineWidth = 2; c.stroke(P('M172 292 C176 326 186 352 198 376 M228 292 C224 326 214 352 202 376 M200 296 L200 366 M142 278 C166 290 188 284 200 273 C212 284 234 290 258 278')); c.fillStyle = '#e6e3dd'; [-1, 1].forEach(s => { c.save(); c.translate(200, 0); c.scale(s, 1); c.fill(P('M70 246 C104 236 108 172 82 144 C76 160 72 184 70 204Z')); c.fill(P('M14 184 C28 170 52 170 66 184 C52 180 30 182 14 192Z')); c.restore(); }); c.strokeStyle = '#d8a03a'; c.lineWidth = 4; [-1, 1].forEach(s => { c.beginPath(); c.arc(200 + s * 35, 219, 27, 0, 7); c.stroke(); c.fillStyle = 'rgba(190,225,255,.18)'; c.fill(); }); c.stroke(P('M190 214 Q200 208 210 214')); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3; c.stroke(P('M150 208 L160 200 M220 208 L230 200')); c.strokeStyle = p.sh; c.lineWidth = 2; c.stroke(P('M168 156 Q200 148 232 156 M176 142 Q200 136 224 142')); }
    /* 前髪 */
    if (H) {
      if (H.top) hair(H.top); const f = hair(H.front);
      if (H.side) { hair(H.side); c.save(); c.translate(400, 0); c.scale(-1, 1); hair(H.side); c.restore(); }
      c.save(); c.clip(f); c.globalAlpha = 0.5; c.strokeStyle = p.hair[2]; c.lineWidth = 11; c.setLineDash([26, 5, 40, 4, 12, 6]); c.beginPath(); c.arc(200, 214, 98, Math.PI * 1.14, Math.PI * 1.8); c.stroke(); c.setLineDash([]); c.globalAlpha = 0.4; c.strokeStyle = p.hair[1]; c.lineWidth = 2; for (let i = 0; i < 9; i++) { const x = 138 + i * 15.5; c.beginPath(); c.moveTo(200 + (x - 200) * 0.4, 84); c.quadraticCurveTo(x, 118, 200 + (x - 200) * 1.3, 206); c.stroke(); } c.restore();
    }
    /* 装飾(髪の上) */
    if (p.extra === 'goggles') { c.fillStyle = '#23262e'; c.fill(P('M118 136 C150 112 250 112 282 136 L282 154 C250 132 150 132 118 154Z')); [-1, 1].forEach(s => { const x = 200 + s * 34; c.fillStyle = '#c9ced8'; c.beginPath(); c.ellipse(x, 126, 32, 23, s * 0.1, 0, 7); c.fill(); const G = c.createLinearGradient(x - 20, 108, x + 20, 146); G.addColorStop(0, '#bdf3ff'); G.addColorStop(0.45, '#1e8fe0'); G.addColorStop(1, '#0a2a66'); c.fillStyle = G; c.beginPath(); c.ellipse(x, 126, 25, 17, s * 0.1, 0, 7); c.fill(); c.strokeStyle = '#4a505c'; c.lineWidth = 2; c.stroke(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(x - 9, 119, 8, 3.4, -0.5, 0, 7); c.fill(); }); }
    if (p.extra === 'band') { const G = c.createLinearGradient(118, 0, 282, 0); G.addColorStop(0, '#f0353d'); G.addColorStop(1, '#8c0f18'); c.fillStyle = G; c.fill(P('M116 160 C150 142 250 142 284 160 L284 184 C250 166 150 166 116 184Z')); c.fill(P('M284 164 L334 146 L322 168 L340 190 L284 180Z')); c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke(P('M188 150 L200 164 L212 150')); }
    if (p.extra === 'glasses') { c.strokeStyle = '#d6dbe6'; c.lineWidth = 3; [-1, 1].forEach(s => { const x = 200 + s * 34; c.beginPath(); c.moveTo(x - 27, 203); c.lineTo(x + 27, 203); c.lineTo(x + 24 * 1, 228); c.lineTo(x - 24, 228); c.closePath(); c.fillStyle = 'rgba(170,205,255,.16)'; c.fill(); c.stroke(); }); c.stroke(P('M193 207 L207 207')); c.strokeStyle = 'rgba(255,255,255,.7)'; c.stroke(P('M150 224 L162 206 M218 224 L230 206')); }
    if (p.extra === 'moon') { const G = c.createLinearGradient(230, 80, 300, 140); G.addColorStop(0, '#fff3b8'); G.addColorStop(1, '#c98a08'); c.fillStyle = G; c.fill(P('M262 74 C300 86 304 134 268 148 C286 126 284 96 262 74Z')); c.beginPath(); c.arc(258, 112, 8, 0, 7); c.fill(); c.strokeStyle = '#ffe08a'; c.lineWidth = 2.5; c.stroke(P('M268 148 L272 186 M276 144 L284 176')); c.fillStyle = '#e8336d'; c.beginPath(); c.arc(272, 190, 6, 0, 7); c.arc(285, 180, 5, 0, 7); c.fill(); c.fillStyle = '#d23a5e'; c.fill(P('M200 150 L205 162 L200 172 L195 162Z')); }
    if (p.extra === 'hat') { c.save(); c.translate(262, 82); c.rotate(0.38); c.fillStyle = '#1a1024'; c.beginPath(); c.ellipse(0, 6, 52, 13, 0, 0, 7); c.fill(); const G = c.createLinearGradient(-34, 0, 34, 0); G.addColorStop(0, '#4a2a6e'); G.addColorStop(1, '#150a20'); c.fillStyle = G; c.fill(P('M-33 4 L-38 -58 C-20 -68 20 -68 38 -58 L33 4 C16 11 -16 11 -33 4Z')); c.fillStyle = '#ffc21a'; c.fill(P('M-34 -10 C-16 -3 16 -3 34 -10 L33 4 C16 11 -16 11 -33 4Z')); c.restore(); c.fillStyle = '#ffd23f'; c.save(); c.translate(160, 262); c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 4.4 : 10.5, a = i * Math.PI / 5 - Math.PI / 2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.strokeStyle = '#a86a00'; c.lineWidth = 1.4; c.stroke(); c.restore(); }
    if (p.extra === 'mask') { c.fillStyle = '#101116'; c.fill(face); const G = c.createLinearGradient(130, 150, 270, 320); G.addColorStop(0, '#565b68'); G.addColorStop(0.5, '#262932'); G.addColorStop(1, '#0d0e12'); c.fillStyle = G; c.fill(P('M136 172 L200 158 L264 172 L262 236 L236 296 L200 316 L164 296 L138 236Z')); c.strokeStyle = '#727886'; c.lineWidth = 2; c.stroke(P('M136 172 L200 158 L264 172 L262 236 L236 296 L200 316 L164 296 L138 236Z M200 158 L200 196 M200 250 L200 316 M164 296 L178 250 L222 250 L236 296')); c.fillStyle = '#050507'; c.fill(P('M144 200 L256 200 L250 236 L150 236Z')); const R = c.createRadialGradient(222, 218, 2, 222, 218, 30); R.addColorStop(0, '#fff'); R.addColorStop(0.2, '#ff5a5a'); R.addColorStop(0.45, '#d30d22'); R.addColorStop(1, 'rgba(200,0,20,0)'); c.fillStyle = R; c.fillRect(180, 186, 84, 64); c.fillStyle = '#ff2a3c'; c.fillRect(152, 216, 44, 4); const hd = P('M70 440 C54 250 84 54 200 46 C316 54 346 250 330 440 L276 400 C298 280 276 146 200 136 C124 146 102 280 124 400Z'), K = c.createLinearGradient(80, 60, 320, 420); K.addColorStop(0, '#3d414e'); K.addColorStop(0.45, '#1a1c23'); K.addColorStop(1, '#08080b'); c.fillStyle = K; c.fill(hd); c.strokeStyle = '#4d5262'; c.lineWidth = 2.5; c.stroke(P('M124 400 C102 280 124 146 200 136 C276 146 298 280 276 400')); }
  }

  function argus(c, w, h, t) {
    const x = w / 2, y = h / 2, r = Math.min(w, h) * 0.46; t = t || 0;
    const B = c.createRadialGradient(x, y, 0, x, y, r * 1.5); B.addColorStop(0, '#3a0618'); B.addColorStop(1, 'rgba(8,2,14,0)'); c.fillStyle = B; c.fillRect(0, 0, w, h);
    c.save(); c.translate(x, y);
    for (let i = 0; i < 4; i++) { c.strokeStyle = ['#ff2d55', '#a23cff', '#ff6a86', '#5c1a8a'][i]; c.lineWidth = r * 0.02 * (1 + i % 2); c.setLineDash([r * (0.2 + i * 0.11), r * 0.07]); c.lineDashOffset = t * (i % 2 ? -30 : 24); c.beginPath(); c.arc(0, 0, r * (0.62 + i * 0.11), 0, 7); c.stroke(); } c.setLineDash([]);
    const lid = P(`M${-r * 0.92} 0 Q0 ${-r * 0.78} ${r * 0.92} 0 Q0 ${r * 0.78} ${-r * 0.92} 0Z`); c.fillStyle = '#0a0310'; c.fill(lid); c.save(); c.clip(lid); const ix = Math.sin(t * 0.9) * r * 0.1, G = c.createRadialGradient(ix, 0, r * 0.06, ix, 0, r * 0.36); G.addColorStop(0, '#ffd0d8'); G.addColorStop(0.2, '#ff2d55'); G.addColorStop(0.75, '#8c0f3a'); G.addColorStop(1, '#2a0418'); c.fillStyle = G; c.beginPath(); c.arc(ix, 0, r * 0.36, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,190,205,.5)'; c.lineWidth = r * 0.008; for (let i = 0; i < 48; i++) { const a = i * 0.131; c.beginPath(); c.moveTo(ix + Math.cos(a) * r * 0.15, Math.sin(a) * r * 0.15); c.lineTo(ix + Math.cos(a) * r * (0.25 + (i % 4) * 0.03), Math.sin(a) * r * (0.25 + (i % 4) * 0.03)); c.stroke(); } c.fillStyle = '#060108'; c.beginPath(); c.arc(ix, 0, r * 0.13, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ix - r * 0.1, -r * 0.12, r * 0.045, 0, 7); c.fill(); c.restore(); c.strokeStyle = '#ff4a6e'; c.lineWidth = r * 0.025; c.shadowColor = '#ff2d55'; c.shadowBlur = r * 0.12; c.stroke(lid); c.restore();
  }

  /* 立ち絵: 透過の半身 / chip=true なら背景つきの顔アイコン */
  HG.portrait = function (cv, who, chip, t) {
    const c = cv.getContext('2d'), W = cv.width, H = cv.height; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H);
    if (chip) { const p = CAST[who], G = c.createLinearGradient(0, 0, W, H); G.addColorStop(0, p ? mix(p.cloth, '#ffffff', 0.25) : '#5c1030'); G.addColorStop(1, p ? mix(p.cloth, '#04060f', 0.7) : '#0a0310'); c.fillStyle = G; c.fillRect(0, 0, W, H); c.globalAlpha = 0.16; c.fillStyle = '#fff'; for (let i = 0; i < 5; i++) c.fillRect(-W + i * W * 0.42, 0, W * 0.12, H * 2); c.globalAlpha = 1; }
    if (who === 'argus') return argus(c, W, H, t);
    const s = chip ? W / 236 : Math.min(W / 400, H / 480) * 1.08; c.translate(W / 2 - 200 * s, chip ? -74 * s : H - 446 * s); c.scale(s, s); draw(c, who, t);
    if (!chip) { c.save(); c.globalCompositeOperation = 'source-atop'; const L = c.createRadialGradient(110, 90, 10, 150, 160, 330); L.addColorStop(0, 'rgba(255,240,205,.34)'); L.addColorStop(0.5, 'rgba(255,225,190,.05)'); L.addColorStop(1, 'rgba(10,18,70,.42)'); c.fillStyle = L; c.fillRect(-60, -40, 520, 560); const D = c.createLinearGradient(0, 330, 0, 470); D.addColorStop(0, 'rgba(6,10,40,0)'); D.addColorStop(1, 'rgba(6,10,40,.5)'); c.fillStyle = D; c.fillRect(-60, 330, 520, 170); c.restore(); }
  };
})(window);
