/* ハコニワギア : 画面遷移・操作・セーブ */
(function (g) {
  'use strict';
  const HG = g.HG, A = HG.Audio;
  const $ = s => document.querySelector(s);
  const app = $('#app'), ui = $('#ui'), pops = $('#popups'), load = $('#load');
  const STORE = 'hakoniwa-gear-v1', PADH = 264;

  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  const ICON = {
    body: 'M7 3h10l3 4-1 5-3 2-1 6H9l-1-6-3-2-1-5zM10 8h4l-1 4h-2z', main: 'M2 9h12l1-2h3v2h4v3h-4v2h-3l-1-2h-2l-1 5H7l1-5H2z', sub: 'M12 6a8 8 0 1 1 0 16 8 8 0 0 1 0-16zM11 2h3v3h-3zM15 2l4-1-2 4z', back: 'M8 2h8v5h-8zM3 5h4v11l-1 5H4l-1-5zM17 5h4v11l-1 5h-2l-1-5zM9 9h6v7H9z', legs: 'M7 2h4v8l-1 6 2 4H4l2-4 .5-6zM13 2h4l.5 8 .5 6 2 4h-8l2-4-1-6z',
    jump: 'M12 2l8 9h-5v5H9v-5H4zM6 19h12v3H6z', dash: 'M2 5l8 7-8 7v-5l3-2-3-2zM11 5l10 7-10 7v-5l3-2-3-2z', story: 'M4 3h7l1 2 1-2h7v16h-7l-1 2-1-2H4z', free: 'M3 3l8 8-2 2-6-6zM21 3l-8 8 2 2 6-6zM6 15l3 3-4 4-3-3zM18 15l-3 3 4 4 3-3z', garage: 'M3 10l9-7 9 7v11h-4v-8H7v8H3zM9 15h6v2H9zM9 18h6v2H9z', help: 'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zM11 10h2v7h-2zM11 6h2v2h-2z', sound: 'M3 9h4l6-5v16l-6-5H3zM15 8c3 2 3 6 0 8zM17 4c6 4 6 12 0 16l-1-2c4-3 4-9 0-12z', pause: 'M6 4h4v16H6zM14 4h4v16h-4z'
  };
  function icon(n) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'ic'); p.setAttribute('d', ICON[n]); p.setAttribute('fill-rule', 'evenodd'); s.appendChild(p); return s; }
  function btn(label, fn, cls, ic) { const b = el('button', cls || 'btn'); b.type = 'button'; if (ic) b.appendChild(icon(ic)); if (label) b.appendChild(el('span', '', label)); b.addEventListener('click', () => { A.init(); A.sfx('ui'); fn(); }); return b; }
  function chip(who, size, cls) { const c = el('canvas', cls || 'chip'); c.width = c.height = size; HG.portrait(c, who, true, 1); return c; }

  /* ---------- セーブ ---------- */
  function validLoadout(lo, unlocked) { const out = {}; HG.SLOTS.forEach(s => { const id = lo && lo[s]; out[s] = HG.PARTS[s].some(p => p.id === id) && (!unlocked || unlocked[s].includes(id)) ? id : HG.START_LOADOUT[s]; }); return out; }
  function sanitize(d) {
    d = d || {};
    const prog = Math.max(0, Math.min(HG.BATTLES.length, d.prog | 0)), u = HG.unlockedAt(prog);
    return { prog, lo: validLoadout(d.lo, u), freeLo: validLoadout(d.freeLo || d.lo), presets: [0, 1, 2].map(i => (d.presets && d.presets[i] ? validLoadout(d.presets[i]) : null)), lv: Math.max(1, Math.min(10, d.lv | 0 || 3)), auto: d.auto !== false, mute: !!d.mute, gq: ['auto', 'high', 'mid', 'low'].includes(d.gq) ? d.gq : 'auto' };
  }
  let save = sanitize(null);
  try { const raw = localStorage.getItem(STORE); if (raw) save = sanitize(JSON.parse(raw)); } catch (e) { /* 保存領域が使えない環境では毎回新規 */ }
  function persist() { try { localStorage.setItem(STORE, JSON.stringify(save)); } catch (e) { /* 同上 */ } }
  const saveCode = () => 'HG1.' + btoa(JSON.stringify(save));
  function readCode(s) { s = String(s).trim(); if (!s.startsWith('HG1.')) return null; try { return sanitize(JSON.parse(atob(s.slice(4)))); } catch (e) { return null; } }

  /* ---------- 共通 ---------- */
  let view = null, mode = null, demo = null, fight = null, gar = null, back = null, last = null;
  const TIPS = ['跳ぶボタンを素早く2回押すと、低空ダッシュになる。着地の隙も短い。', '体当たりは突進中が無敵。当たれば必ずダウンするが、外すと隙が大きい。', '高く跳ぶほど着地の隙が大きい。相手の着地を狙う。', 'ボムは長押しで照準を動かせる。逃げ道に置く使い方もできる。', '黄色い衝撃ゲージが満ちると相手はダウンする。', '重い機体はひるみにくい。ボムや大火力でまとめて衝撃を与える。', '起き上がり直後（REBOOT）は無敵。距離を取り直す好機。', '木箱などは、撃つ・爆破・体当たりで壊せる。壁は壊せない。', '開始時の3カウントで、射出の向きを決められる。頭が上なら最も早く変形できる。', '走り続けると速くなる。止まると元の速さに戻る。', 'ガンで倒すと、相手のガンの弾が消える（オーバーロード）。', 'ボムは空中で投げると弱くなる。自分の爆風にも注意。', 'ポッドで逃げ道をふさぎ、ボムで牽制し、とどめにガン。基本の流れ。', 'フロストボムを当てると足が鈍る。', 'EMPバーストは、まわりの弾をまとめて消せる。'];
  const portraitUI = () => g.innerHeight > g.innerWidth * 1.08;
  function screen(name, cls) {
    ui.textContent = ''; pops.textContent = ''; mode = name;
    app.className = 'm-' + name + (portraitUI() ? ' portrait' : ' landscape');
    const s = el('div', 'screen ' + (cls || '')); ui.appendChild(s); return s;
  }
  /* 重い準備の前に読み込み画面を出す */
  function busy(fn) {
    $('#tip').textContent = TIPS[(Math.random() * TIPS.length) | 0]; load.classList.add('on'); const keep = mode; mode = 'load';
    g.requestAnimationFrame(() => g.requestAnimationFrame(() => { mode = keep; fn(); g.requestAnimationFrame(() => g.requestAnimationFrame(() => load.classList.remove('on'))); }));
  }
  const arenaKey = a => Object.keys(HG.ARENAS).find(k => HG.ARENAS[k] === a);

  function newDemo() {
    const pick = a => a[Math.floor(Math.random() * a.length)], lo = () => Object.fromEntries(HG.SLOTS.map(s => [s, pick(HG.PARTS[s]).id]));
    const key = demo ? demo.key : pick(['workshop', 'stadium', 'park']);
    demo = new HG.Battle({ arena: HG.ARENAS[key], a: { loadout: save.lo, level: 0.75, c: 0 }, b: { loadout: lo(), level: 0.75 }, seed: (Math.random() * 1e9) | 0, ready: 0.3 });
    demo.key = key; demo.overT = 0; view.demo = true; view.show = -1; view.setBattle(demo, key);
  }

  /* ---------- タイトル ---------- */
  function title(fresh) {
    fight = null; last = null;
    const s = screen('title', 'title'), head = el('div', 'logo'); head.appendChild($('#logo').content.cloneNode(true)); head.appendChild(el('p', '', '5つの部位を組み替える 箱庭バトルRPG'));
    const m = el('div', 'menu');
    m.append(btn(save.prog ? 'ストーリーをつづける' : 'ストーリーをはじめる', storyMap, 'btn primary big', 'story'), btn('フリー対戦', freeSetup, 'btn', 'free'), btn('ガレージ', () => busy(() => garage({ free: false, back: () => busy(title) })), 'btn', 'garage'), btn('操作・設定', help, 'btn', 'help'), btn(save.mute ? '音 OFF' : '音 ON', () => { save.mute = !save.mute; A.setMute(save.mute); persist(); title(); }, 'btn', 'sound'));
    s.append(head, m); A.music('title');
    if (!demo || view.mode !== 'battle' || !view.demo) newDemo();
  }

  /* ---------- ストーリー ---------- */
  function storyMap() {
    const s = screen('map', 'sheet'), top = el('div', 'topbar'); top.append(btn('タイトル', () => busy(title), 'btn small back'), el('h2', '', 'ストーリー'), el('span', 'cnt', save.prog + ' / ' + HG.BATTLES.length)); s.append(top, lvBox('いつでも変更できます'));
    let n = 0;
    HG.CHAPTERS.forEach(ch => {
      const first = n, box = el('section', 'chap'); box.appendChild(el('h3', '', first <= save.prog ? ch.title : '？？？'));
      ch.battles.forEach(b => {
        const i = n++, open = i <= save.prog, c = btn('', () => open && startStory(i), 'card ar-' + b.arena + (i === save.prog ? ' next' : '') + (open ? '' : ' locked'));
        c.textContent = ''; if (open) c.appendChild(chip(b.foe.who, 128)); else c.appendChild(el('span', 'chip lock', '?'));
        const w = el('span', 'cw'); w.append(el('small', '', '第' + (i + 1) + '戦　' + (open ? HG.ARENAS[b.arena].name : '')), el('b', '', open ? b.foe.name : '？？？')); c.append(w, el('span', 'st', i < save.prog ? '再戦' : i === save.prog ? '挑戦' : '未解放')); c.disabled = !open; box.appendChild(c);
      });
      s.appendChild(box);
    });
    const nx = s.querySelector('.next'); if (nx) nx.scrollIntoView({ block: 'center' }); A.music('title');
  }
  function foeConfig(f) { return { loadout: f.loadout, mirror: f.mirror, cpu: save.lv, hpMul: f.hpMul || 1 }; }
  /* 強さ Lv.1〜10 の選択欄 */
  const LVNOTE = ['ほとんど攻撃してこない', 'ときどき撃ってくる', 'ゆっくり戦える', '少し手ごたえがある', '避けることを覚えはじめる', 'しっかり狙ってくる', '手ごわい', 'かなり強い', '上級者向け', '最強'];
  function lvBox(note) {
    const b = el('section', 'chap'), row = el('div', 'lvs'), n = el('p', 'note lvn'), bs = [];
    const show = () => { bs.forEach((x, i) => { x.classList.toggle('on', i + 1 === save.lv); x.classList.toggle('in', i + 1 < save.lv); }); n.textContent = 'Lv.' + save.lv + '　' + LVNOTE[save.lv - 1] + (note ? '。' + note : ''); };
    b.appendChild(el('h3', '', '相手の強さ')); for (let i = 1; i <= 10; i++) { const x = btn(String(i), () => { save.lv = i; persist(); show(); }, 'lv'); x.setAttribute('aria-label', 'レベル' + i); bs.push(x); row.appendChild(x); }
    b.append(row, n); show(); return b;
  }
  function startStory(i) {
    const b = HG.BATTLES[i], ar = HG.ARENAS[b.arena];
    const prepare = () => busy(() => garage({
      free: false, back: storyMap, foe: b.foe, arena: ar,
      go: () => startBattle({
        arena: ar, foe: foeConfig(b.foe), foeName: b.foe.name, who: b.foe.who, loadout: save.lo, boss: i >= 8 || i === 5, retry: prepare, quit: storyMap,
        done: win => {
          if (!win) return result({ win: false, retry: prepare, quit: storyMap });
          const first = i === save.prog; if (first) { save.prog++; persist(); }
          talk(b.win, () => result({ win: true, reward: first ? b.reward : null, quit: storyMap, next: save.prog < HG.BATTLES.length && first ? () => startStory(save.prog) : null }), null);
        }
      })
    }));
    busy(() => talk(b.intro, prepare, b.arena));
  }

  /* ---------- 会話 ---------- */
  function talk(lines, done, key) {
    const s = screen('talk', 'talk'); back = key ? { key, A: HG.ARENAS[key] } : null; if (key) view.stage(key, HG.ARENAS[key], 0);
    const L = el('canvas', 'bust l'), R = el('canvas', 'bust r'); L.width = R.width = 560; L.height = R.height = 672;
    const box = el('div', 'bubble'), name = el('div', 'who'), text = el('div', 'line'), more = el('div', 'more'); box.append(name, text, more);
    const who = [null, null]; let i = -1, fin = false, timer = 0, full = '', k = 0;
    const finish = () => { if (!fin) { fin = true; clearInterval(timer); anim = null; done(); } };
    const next = () => {
      A.init(); if (k < full.length) { k = full.length; text.textContent = full; box.classList.add('end'); return; }
      if (++i >= lines.length) return finish();
      const [w, t] = lines[i], p = HG.PEOPLE[w]; full = t; k = 0; box.classList.remove('end'); name.textContent = p.name; name.style.display = p.name ? '' : 'none'; box.classList.toggle('narr', !p.name);
      if (p.name) { const sd = w === 'sora' ? 0 : 1, cv = sd ? R : L; if (who[sd] !== w) { who[sd] = w; HG.portrait(cv, w, false, 1); cv.classList.remove('in'); void cv.offsetWidth; cv.classList.add('in'); } name.classList.toggle('rt', !!sd); L.classList.toggle('dim', !!sd); R.classList.toggle('dim', !sd); } else { L.classList.add('dim'); R.classList.add('dim'); }
      clearInterval(timer); timer = setInterval(() => { if (k < full.length) text.textContent = full.slice(0, ++k); else { clearInterval(timer); box.classList.add('end'); } }, 24);
    };
    let at = 0; anim = dt => { at += dt; if (((at * 12) | 0) !== (((at - dt) * 12) | 0)) who.forEach((w, j) => { if (w && (w === 'argus' || (at % 3.7) < 0.2)) HG.portrait(j ? R : L, w, false, at); }); };
    s.addEventListener('click', () => { A.sfx('ui'); next(); }); const sk = btn('スキップ', finish, 'btn small skip'); sk.addEventListener('click', e => e.stopPropagation());
    s.append(L, R, sk, box); next();
  }
  let anim = null;

  /* ---------- ガレージ ---------- */
  const DPS = p => { const n = (p.shots || p.pellets || (p.type === 'seek' ? 2 : 1)) * (p.type === 'burst' || p.type === 'spread' || p.type === 'seek' ? 1 : 1); return p.clip ? (p.dmg * p.clip) / (p.clip * p.cd + p.reload) : (p.dmg * n) / p.cd; };
  function spec(lo) { const P = {}; HG.SLOTS.forEach(s => { P[s] = HG.part(s, lo[s]); }); const b = P.body, l = P.legs; return [['HP', Math.round(b.hp * HG.HP_SCALE), 1450], ['装甲', Math.round(100 / (b.def * (l.def || 1))), 130], ['耐衝撃', b.poise + (l.poise || 0), 215], ['火力/秒', Math.round(DPS(P.main)), 360], ['速度', Math.round(l.speed * 10), 138], ['跳躍', Math.round(l.jump * 10 + b.airJump * 25), 240]]; }
  function chips(slot, p) {
    if (slot === 'body') return ['HP ' + Math.round(p.hp * HG.HP_SCALE), '装甲 ' + Math.round(100 / p.def), '空中跳躍 ' + p.airJump, '空中ダッシュ ' + p.airDash, '体当たり ' + HG.TACKLE[p.atk].name];
    if (slot === 'main') return ['威力 ' + p.dmg + (p.shots ? '×' + p.shots : p.pellets ? '×' + p.pellets : ''), '間隔 ' + p.cd + '秒', p.clip ? '装弾 ' + p.clip : '弾数 無限'];
    if (slot === 'sub') return ['威力 ' + p.dmg, '範囲 ' + p.radius, '再使用 ' + p.cd + '秒']; if (slot === 'back' && p.type === 'pod') return ['威力 ' + p.dmg + '×' + p.count, '再使用 ' + p.cd + '秒', '撃つ隙なし']; if (slot === 'back') return ['再使用 ' + p.cd + '秒', p.dur ? '持続 ' + p.dur + '秒' : '即時'];
    return ['速度 ' + p.speed, '跳躍 ' + p.jump, '着地の隙 ' + (p.land < 0.7 ? '小' : p.land > 1.1 ? '大' : '中'), 'ダッシュ ' + Math.round(p.dash * p.dashTime * 10) / 10];
  }
  function garage(opt) {
    const slot = (gar && gar.slot) || 'body', key = opt.free ? 'freeLo' : 'lo', un = opt.free ? null : HG.unlockedAt(save.prog);
    gar = { opt, slot, key }; view.demo = false; const s = screen('garage', 'garage'), stage = el('div', 'gstage'), sp = el('div', 'spec'), panel = el('div', 'gpanel');
    const bars = spec(save[key]).map(([n, v, m]) => { const r = el('div', 'sp'), i = el('i'), b = el('b', '', v), d = el('em'); const w = el('u'); w.appendChild(i); i.style.width = Math.min(100, (100 * v) / m) + '%'; r.append(el('span', '', n), w, b, d); sp.appendChild(r); return { i, b, d, v }; });
    const nm = el('div', 'gname'); stage.append(sp, nm); let px = null;
    stage.addEventListener('pointerdown', e => { px = e.clientX; try { stage.setPointerCapture(e.pointerId); } catch (x) { /* 合成イベント */ } }); stage.addEventListener('pointermove', e => { if (px !== null) { view.drag((e.clientX - px) / 260); px = e.clientX; } }); ['pointerup', 'pointercancel'].forEach(n => stage.addEventListener(n, () => { px = null; }));
    const tabs = el('div', 'tabs'), list = el('div', 'list'), pre = el('div', 'presets'), foot = el('div', 'foot'), tb = {};
    const refresh = () => {
      const lo = save[key], S = gar.slot;
      HG.SLOTS.forEach(k => { tb[k].classList.toggle('on', k === S); tb[k].lastChild.textContent = HG.part(k, lo[k]).name; });
      spec(lo).forEach(([, v, m], i) => { const q = bars[i], df = v - q.v; q.i.style.width = Math.min(100, (100 * v) / m) + '%'; q.b.textContent = v; if (df) { q.d.textContent = (df > 0 ? '+' : '') + df; q.d.className = ''; void q.d.offsetWidth; q.d.className = df > 0 ? 'up' : 'dn'; } q.v = v; });
      nm.textContent = ''; nm.append(el('small', '', HG.SLOT_NAMES[S]), el('b', '', HG.part(S, lo[S]).name));
      list.querySelectorAll('.part').forEach(c => c.classList.toggle('on', c.dataset.id === lo[S]));
    };
    const fill = () => {
      list.textContent = '';
      if (opt.foe) { const f = el('div', 'foebox'); f.append(chip(opt.foe.who || 'kuro', 96)); const w = el('div'); w.append(el('b', '', '相手　' + opt.foe.name + '　' + opt.arena.name), el('div', '', HG.SLOTS.map(k => HG.part(k, opt.foe.loadout[k]).name).join('・'))); f.appendChild(w); list.appendChild(f); }
      HG.PARTS[gar.slot].forEach(p => {
        const ok = !un || un[gar.slot].includes(p.id), c = btn('', () => { if (!ok) return; save[key][gar.slot] = p.id; persist(); refresh(); }, 'part' + (ok ? '' : ' locked')); c.textContent = ''; c.dataset.id = ok ? p.id : ''; c.disabled = !ok; if (p.color) c.style.setProperty('--pc', '#' + p.color.toString(16).padStart(6, '0')); else if (HG.LOOK[p.id]) c.style.setProperty('--pc', '#' + HG.LOOK[p.id].A.toString(16).padStart(6, '0'));
        c.append(el('b', '', ok ? p.name : '？？？'), el('span', '', ok ? p.desc : 'ストーリーを進めると解放')); if (ok) { const q = el('div', 'chips'); chips(gar.slot, p).forEach(x => q.appendChild(el('i', '', x))); c.appendChild(q); } list.appendChild(c);
      });
      list.scrollTop = 0; refresh();
    };
    HG.SLOTS.forEach(k => { const t = btn('', () => { gar.slot = k; fill(); }, 'tab'); t.textContent = ''; t.append(icon(k), el('small', '', HG.SLOT_NAMES[k]), el('b')); tb[k] = t; tabs.appendChild(t); });
    const drawPre = () => { pre.textContent = ''; pre.appendChild(el('span', '', 'セット')); [0, 1, 2].forEach(i => { const h = save.presets[i], can = h && (!un || HG.SLOTS.every(k => un[k].includes(h[k]))), l = btn('呼出' + (i + 1), () => { if (can) { save[key] = Object.assign({}, h); persist(); refresh(); } }, 'btn small'); l.disabled = !can; pre.append(l, btn('保存' + (i + 1), () => { save.presets[i] = Object.assign({}, save[key]); persist(); drawPre(); }, 'btn small ghost')); }); };
    foot.appendChild(btn('戻る', opt.back, 'btn back')); if (opt.go) foot.appendChild(btn('出撃', opt.go, 'btn primary go', 'dash'));
    drawPre(); panel.append(tabs, list, pre, foot); s.append(stage, panel); fill(); A.music('title');
  }

  /* ---------- フリー対戦 ---------- */
  const free = { foe: -1, arena: 'stadium' };
  function freeSetup() {
    const s = screen('map', 'sheet'), top = el('div', 'topbar'); top.append(btn('タイトル', () => busy(title), 'btn small back'), el('h2', '', 'フリー対戦')); s.appendChild(top); s.appendChild(el('p', 'note', '全38パーツを最初から使えます。'));
    const group = (label, items, cur, set, cls) => { const box = el('section', 'chap'); box.appendChild(el('h3', '', label)); const row = el('div', 'choices'); items.forEach(([v, name, who]) => { const b = btn(name, () => { set(v); const y = s.scrollTop; freeSetup(); ui.firstChild.scrollTop = y; }, 'btn small ' + (cls ? cls(v) : '') + (v === cur ? ' on' : '')); if (who) b.prepend(chip(who, 64)); row.appendChild(b); }); box.appendChild(row); s.appendChild(box); };
    s.appendChild(lvBox());
    group('ステージ', Object.entries(HG.ARENAS).map(([k, a]) => [k, a.name]), free.arena, v => { free.arena = v; }, v => 'tile ar-' + v);
    group('相手', [[-1, 'おまかせ']].concat(HG.BATTLES.map((b, i) => [i, i <= save.prog ? b.foe.name : '？？？（' + (i + 1) + '）', i <= save.prog ? b.foe.who : null])), free.foe, v => { free.foe = v; });
    s.appendChild(btn('ガレージへ', () => {
      const pick = a => a[Math.floor(Math.random() * a.length)]; let f = free.foe >= 0 ? HG.BATTLES[free.foe].foe : { name: 'ランダムギア', who: 'kuro', loadout: Object.fromEntries(HG.SLOTS.map(k => [k, pick(HG.PARTS[k]).id])) };
      f = { name: f.name, who: f.who, loadout: f.loadout, mirror: f.mirror, hpMul: 1 }; const arena = HG.ARENAS[free.arena];
      const prepare = () => busy(() => garage({ free: true, back: freeSetup, foe: f, arena, go: () => startBattle({ arena, foe: foeConfig(f), foeName: f.name, who: f.who, loadout: save.freeLo, retry: prepare, quit: freeSetup, done: win => result({ win, retry: prepare, quit: freeSetup }) }) })); prepare();
    }, 'btn primary wide big', 'garage'));
  }

  /* ---------- 説明・設定・セーブ ---------- */
  function help() {
    const s = screen('map', 'sheet'), top = el('div', 'topbar'); top.append(btn('タイトル', () => busy(title), 'btn small back'), el('h2', '', '操作・設定・セーブ')); s.appendChild(top);
    const sec = t => { const b = el('section', 'chap'); b.appendChild(el('h3', '', t)); s.appendChild(b); return b; };
    const q = sec('画質'), row0 = el('div', 'choices'); [['auto', '自動'], ['high', '高'], ['mid', '標準'], ['low', '軽量']].forEach(([v, n]) => row0.appendChild(btn(n, () => { save.gq = v; persist(); view.setQuality(v); help(); }, 'btn small' + (save.gq === v ? ' on' : '')))); q.append(row0, el('p', 'note', '自動は、動きが重いときに解像度などを下げます。端末が熱くなるときは「軽量」を選んでください。'));
    const af = sec('射撃'); af.append(autoBtn(), el('p', 'note', 'ONにすると、スティックを離して立ち止まったとき、射程内の相手を自動で撃ちます。射撃ボタンでいつでも撃てます。レールランスとブーストブレードは、撃つと隙ができるため手動です。'));
    const c = sec('操作'), tb = el('table'); [['操作', 'タッチ', 'キー'], ['移動', '左側を指でドラッグ', 'WASD／矢印'], ['射撃（右腕）', '押しっぱなしで連射', 'J または Z'], ['ボム（左腕）', '長押しで照準を移動、離して投げる', 'K または X'], ['バック（背中）', 'ボタン。ポッドは入力方向へ射出', 'L または C'], ['体当たり', '突進中は無敵。外すと隙', 'Shift または V'], ['ジャンプ', '長押しで高く', 'スペース'], ['空中ダッシュ', '空中で方向＋跳ぶ', '空中でスペース'], ['一時停止', '右上のボタン', 'Esc']].forEach((r, i) => { const tr = el('tr'); r.forEach(x => tr.appendChild(el(i ? 'td' : 'th', '', x))); tb.appendChild(tr); });
    c.append(tb, el('p', 'note', '攻撃を当てて衝撃ゲージ（黄）を満たすと相手はダウンします。ダウン中は連打で早く起き上がれます。起き上がった直後（REBOOT）は無敵です。射撃中は足が止まり、着地にも隙ができるので、相手の射撃や着地を狙うのがコツです。90秒で時間切れのときは残りHPの割合で判定します。'));
    const v = sec('セーブコード'); v.appendChild(el('p', 'note', '進行はこの端末に自動で保存します。端末を変えるときは、下のコードで復元できます。')); const ta = el('textarea'); ta.value = saveCode(); ta.rows = 3; ta.id = 'code'; const msg = el('p', 'note'), row = el('div', 'choices');
    row.append(btn('コピー', () => { const fail = () => { ta.select(); msg.textContent = 'コードを長押しでコピーしてください'; }; if (!navigator.clipboard) return fail(); navigator.clipboard.writeText(ta.value).then(() => { msg.textContent = 'コピーしました'; }, fail); }, 'btn small'), btn('このコードで復元', () => { const d = readCode(ta.value); if (!d) { msg.textContent = 'コードを読み取れません'; return; } save = d; persist(); A.setMute(save.mute); view.setQuality(save.gq); msg.textContent = '復元しました（' + save.prog + '勝まで）'; }, 'btn small'));
    let armed = false; const rs = btn('最初からやり直す', () => { if (!armed) { armed = true; rs.lastChild.textContent = 'もう一度押すと進行を消去'; return; } save = sanitize(null); persist(); busy(title); }, 'btn small danger'); v.append(ta, row, msg, rs);
  }

  /* ---------- 入力 ---------- */
  const held = new Set(), edge = new Set(), stick = { id: null, ox: 0, oy: 0, x: 0, y: 0 };
  const KEYS = { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', KeyJ: 'main', KeyZ: 'main', KeyK: 'sub', KeyX: 'sub', KeyL: 'back', KeyC: 'back', Space: 'jump', ShiftLeft: 'atk', ShiftRight: 'atk', KeyI: 'atk', KeyV: 'atk' };
  /* キーボードで遊んでいるあいだは、画面のボタンにキー名を出す。指で触れたら消す */
  const KEYCAP = { main: 'J / Z', sub: 'K / X', back: 'L / C', jump: 'スペース', atk: 'Shift / V', pause: 'Esc' }, KEYHELP = [['W A S D ／ 矢印', '移動'], ['J ／ Z', '射撃'], ['K ／ X', 'ボム（長押しで照準）'], ['L ／ C', 'バック'], ['スペース', '跳ぶ（空中で方向＋もう一度＝空中ダッシュ）'], ['Shift ／ V', '体当たり'], ['Esc', '一時停止']];
  const kbd = on => document.body.classList.toggle('kb', on), isKb = () => document.body.classList.contains('kb');
  kbd(!!(g.matchMedia && g.matchMedia('(hover:hover) and (pointer:fine)').matches));
  g.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') kbd(false); else if (e.pointerType === 'mouse') kbd(true); }, true);
  g.addEventListener('keydown', e => { if (KEYS[e.code]) kbd(true); if (!fight) return; if (e.code === 'Escape') return pause(); const a = KEYS[e.code]; if (!a) return; e.preventDefault(); if (!e.repeat) edge.add(a); held.add(a); });
  g.addEventListener('keyup', e => { const a = KEYS[e.code]; if (a) held.delete(a); });
  g.addEventListener('blur', () => held.clear());
  document.addEventListener('visibilitychange', () => { if (document.hidden && fight && !fight.paused) pause(); });
  /* 自動射撃: 射程内で見通せるときだけ撃つ。立ち止まる武器と突進する武器は手動 */
  function autoFire() {
    if (!save.auto || !fight || Math.hypot(stick.x, stick.y) > 0.25 || ['up', 'down', 'left', 'right', 'sub'].some(k => held.has(k))) return false; const bt = fight.bt, a = bt.robots[0], e = bt.robots[1], w = a.p.main, t = bt.targetOf(a);
    return w.type !== 'rail' && w.type !== 'blade' && !bt.invincible(e) && Math.hypot(t.x - a.x, t.z - a.z) < HG.REACH[w.id] && (w.type === 'disc' || w.type === 'seek' || bt.los(a, t));
  }
  function autoBtn() { const l = () => '自動射撃：' + (save.auto ? 'ON' : 'OFF'), b = btn(l(), () => { save.auto = !save.auto; persist(); b.lastChild.textContent = l(); b.classList.toggle('on', save.auto); }, 'btn' + (save.auto ? ' on' : '')); return b; }
  function readInput() {
    const sx = (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0) + stick.x, sy = (held.has('down') ? 1 : 0) - (held.has('up') ? 1 : 0) + stick.y, y = view.inputYaw === undefined ? view.yaw : view.inputYaw, fx = Math.sin(y), fz = Math.cos(y), has = a => held.has(a) || edge.has(a);
    /* 動けない一瞬に押した体当たりは、0.25秒だけ覚えておく */
    const me = fight.bt.robots[0], now = fight.bt.elapsed; if (edge.has('atk')) fight.atkAt = now; else if (me.atk) fight.atkAt = -9; const wantAtk = now - (fight.atkAt === undefined ? -9 : fight.atkAt) < 0.25 && me.state !== 'down' && !me.cube;
    const inp = { x: -fx * sy - fz * sx, z: -fz * sy + fx * sx, main: has('main') || autoFire(), jump: edge.has('jump'), jumpHeld: held.has('jump'), dash: false, atk: wantAtk, subHold: has('sub'), sub: false, back: has('back'), mash: edge.size > 0 }; edge.clear(); return inp;
  }
  function controls() {
    const pad = el('div', 'pad'), zone = el('div', 'stick'), base = el('div', 'base'), knob = el('div', 'knob'); base.appendChild(knob); zone.appendChild(base);
    const end = e => { if (e.pointerId !== stick.id) return; stick.id = null; stick.x = stick.y = 0; knob.style.transform = ''; base.style.left = base.style.top = ''; base.classList.remove('on'); };
    zone.addEventListener('pointerdown', e => { e.preventDefault(); A.init(); const r = zone.getBoundingClientRect(); stick.id = e.pointerId; stick.ox = e.clientX; stick.oy = e.clientY; base.style.left = e.clientX - r.left + 'px'; base.style.top = e.clientY - r.top + 'px'; base.classList.add('on'); try { zone.setPointerCapture(e.pointerId); } catch (x) { /* 合成イベント */ } });
    zone.addEventListener('pointermove', e => { if (e.pointerId !== stick.id) return; const dx = e.clientX - stick.ox, dy = e.clientY - stick.oy, d = Math.hypot(dx, dy), k = d > 46 ? 46 / d : 1; knob.style.transform = `translate(${dx * k}px,${dy * k}px)`; stick.x = d < 7 ? 0 : (dx * k) / 46; stick.y = d < 7 ? 0 : (dy * k) / 46; });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => zone.addEventListener(n, end)); pad.appendChild(zone);
    const wasd = el('div', 'wasd'), W = {}; [['up', 'W', '↑'], ['left', 'A', '←'], ['down', 'S', '↓'], ['right', 'D', '→']].forEach(([a, t, r]) => { const q = el('div', 'kc k-' + a); q.append(el('b', '', t), el('i', '', r)); wasd.appendChild(q); W[a] = q; }); wasd.appendChild(el('span', '', '移動')); zone.appendChild(wasd);
    const B = {};
    [['main', '射撃', 'main'], ['sub', 'ボム', 'sub'], ['back', 'バック', 'back'], ['jump', '跳ぶ', 'jump'], ['atk', '体当たり', 'dash']].forEach(([a, label, ic]) => {
      const b = el('div', 'act ' + a), sm = el('small'); b.append(icon(ic), el('b', '', label), sm, el('span', 'kc', KEYCAP[a]));
      b.addEventListener('pointerdown', e => { e.preventDefault(); A.init(); held.add(a); edge.add(a); b.classList.add('down'); try { b.setPointerCapture(e.pointerId); } catch (x) { /* 合成イベント */ } }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => b.addEventListener(n, () => { held.delete(a); b.classList.remove('down'); })); pad.appendChild(b); B[a] = { el: b, sm, lb: b.children[1] };
    });
    return { pad, buttons: B, keys: W };
  }

  /* ---------- 対戦 ---------- */
  function startBattle(cfg) {
    busy(() => {
      held.clear(); edge.clear(); stick.id = null; stick.x = stick.y = 0;
      const bt = new HG.Battle({ arena: cfg.arena, a: { loadout: cfg.loadout, level: 0.5, assist: true }, b: cfg.foe, seed: (Math.random() * 1e9) | 0, ready: 2.3, launch: true }), s = screen('battle', 'hud');
      const bar = (name, who, side) => { const w = el('div', 'pl ' + side), i = el('div', 'inf'), hp = el('div', 'hp'), gh = el('i', 'gh'), fl = el('i', 'fl'), nu = el('span'), st = el('div', 'stg'), sf = el('i'); hp.append(gh, fl, nu); st.appendChild(sf); i.append(el('div', 'nm', name), hp, st); w.append(chip(who, 128), i); return { w, gh, fl, nu, sf, st, g: 100, box: w }; };
      const me = bar('ソラ', 'sora', 'me'), you = bar(cfg.foeName + '　Lv.' + save.lv, cfg.who || 'kuro', 'foe'), clock = el('div', 'clock'), top = el('div', 'gauges'); top.append(me.w, clock, you.w);
      const ret = $('#ret').content.firstElementChild.cloneNode(true), banner = el('div', 'banner'), ctl = controls(), vs = el('div', 'vs'), hurt = el('div', 'hurt');
      const pan = (who, name, lo, side) => { const p = el('div', 'vp ' + side), c = el('canvas'); c.width = 480; c.height = 576; HG.portrait(c, who, false, 1); const t = el('div', 'vt'); t.append(el('b', '', name), el('small', '', HG.part('body', lo.body).name + '・' + HG.part('main', lo.main).name)); p.append(c, t); return p; }; vs.append(pan('sora', 'ソラ', cfg.loadout, 'l'), pan(cfg.who || 'kuro', cfg.foeName, cfg.foe.loadout, 'r'), el('div', 'vx', 'VS'));
      const mash = el('div', 'mash', '連打で早く起き上がる'), pb = btn('', pause, 'pause', 'pause'); pb.appendChild(el('span', 'kc', KEYCAP.pause)); s.append(hurt, ret, mash, top, pb, banner, ctl.pad, vs);
      view.demo = false; view.show = -1; view.pad = portraitUI() ? PADH / g.innerHeight : 0; view.setBattle(bt, arenaKey(cfg.arena));
      fight = { bt, cfg, me, you, clock, banner, ret, vs, hurt, mash, stop: 0, buttons: ctl.buttons, keys: ctl.keys, paused: false, endT: 0, bannerT: 0, acc: 0 }; last = null; A.music(cfg.boss ? 'boss' : 'battle');
    });
  }
  function say(f, t, sec, cls) { f.banner.textContent = t; f.banner.className = 'banner ' + (cls || ''); void f.banner.offsetWidth; f.banner.classList.add('go'); f.bannerT = sec; }
  function pause() {
    if (!fight || fight.bt.over) return; if (fight.paused) { fight.paused = false; const o = ui.querySelector('.modal'); if (o) o.remove(); return; }
    fight.paused = true; held.clear(); edge.clear(); const f = fight, m = el('div', 'modal'), b = el('div', 'box');
    const kt = el('table', 'keys'); KEYHELP.forEach(r => { const tr = el('tr'); tr.append(el('th', '', r[0]), el('td', '', r[1])); kt.appendChild(tr); });
    b.append(el('h2', '', '一時停止'), kt, btn('つづける', () => { f.paused = false; m.remove(); }, 'btn primary'), autoBtn(), btn('構成を変えてやり直す', () => { fight = null; f.cfg.retry(); }), btn('撤退する', () => { fight = null; f.cfg.quit(); })); m.appendChild(b); ui.appendChild(m);
  }
  function result(r) {
    const s = screen('result', 'result'), b = el('div', 'box'); back = null; b.appendChild(el('h1', r.win ? 'win' : 'lose', r.win ? 'WIN' : 'LOSE'));
    if (r.reward) { b.appendChild(el('p', '', '新しいパーツを入手')); Object.entries(r.reward).forEach(([k, ids]) => ids.forEach(id => { const d = el('div', 'got'), p = HG.part(k, id); d.append(icon(k), el('small', '', HG.SLOT_NAMES[k]), el('b', '', p.name)); b.appendChild(d); })); } else if (!r.win) b.appendChild(el('p', '', '構成を組み替えて再挑戦できます。相手の脚とボディに注目してください。'));
    if (r.next) b.appendChild(btn('次の対戦へ', r.next, 'btn primary big')); if (r.retry) b.appendChild(btn(r.win ? 'もう一度戦う' : '再挑戦する', r.retry, 'btn primary big')); if (!r.win && save.lv > 1) b.appendChild(btn('Lv.' + (save.lv - 1) + ' に下げて再挑戦', () => { save.lv--; persist(); r.retry(); }, 'btn big')); b.appendChild(btn('戻る', r.quit, 'btn')); s.appendChild(b); A.music(null);
  }

  const SFX = { shot: 'shot', rail: 'rail', charge: 'charge', bomb: 'bomb', boom: 'boom', hit: 'hit', block: 'block', jump: 'jump', dash: 'dash', swing: 'swing', atk: 'swing', tackle: 'boom', down: 'down', count: 'ui', launch: 'boom', break: 'boom', crack: 'hit', land: 'down', formed: 'reboot', reboot: 'reboot', back: 'back', go: 'go', pillar: 'boom' };
  function updateFight(dt) {
    const f = fight, bt = f.bt;
    if (!f.paused) {
      const slow = bt.over && !f.timeup && f.endT < 1.1 ? 0.3 : 1, vd = f.stop > 0 ? dt * 0.04 : dt * slow; f.stop -= dt; f.acc = Math.min(f.acc + vd, 0.1);
      while (f.acc >= 1 / 60) {
        f.acc -= 1 / 60; bt.step(1 / 60, bt.ready > 0 || bt.over ? undefined : readInput());
        for (const e of bt.events) {
          view.event(e, bt); if (e.t === 'tackle') f.stop = 0.1; else if (e.t === 'down') f.stop = Math.max(f.stop, 0.06); if (SFX[e.t]) A.sfx(SFX[e.t]);
          if (e.t === 'go') f.vs.remove(); if (e.t === 'count') say(f, String(e.n), 0.65); if (e.t === 'launch') say(f, 'LAUNCH', 0.8, 'sm'); if (e.t === 'formed' && e.idx === 0) say(f, 'GO!', 0.7); if (e.t === 'mirror') say(f, 'アルゴスが構成を複製', 2, 'sm'); if (e.t === 'hit' && e.idx === 0 && e.dmg > 24) { f.hurt.classList.remove('on'); void f.hurt.offsetWidth; f.hurt.classList.add('on'); }
          if (e.t === 'end') { f.timeup = e.timeup; say(f, e.winner === 0 ? (e.timeup ? 'TIME UP' : 'K.O.') : e.winner === 1 ? (e.timeup ? 'TIME UP' : 'BREAK') : 'DRAW', 9); A.music(null); A.sfx(e.winner === 0 ? 'win' : 'lose'); }
        }
        bt.events.length = 0;
      }
      if (f.bannerT > 0) { f.bannerT -= dt; if (f.bannerT <= 0) f.banner.className = 'banner'; }
      view.draw(bt, vd, dt);
    }
    const [a, b] = bt.robots;
    [[f.me, a], [f.you, b]].forEach(([u, r]) => { const h = (100 * r.hp) / r.maxHp, st = Math.min(100, (100 * r.stagger) / bt.maxPoise(r)); u.g = u.g > h ? Math.max(h, u.g - dt * 26) : h; u.fl.style.width = h + '%'; u.gh.style.width = u.g + '%'; const n = String(Math.ceil(r.hp)); if (u.nu.textContent !== n) u.nu.textContent = n; u.sf.style.width = st + '%'; u.st.classList.toggle('hot', st > 70); u.box.classList.toggle('low', h < 30); });
    const tm = String(Math.ceil(bt.time)); if (f.clock.textContent !== tm) { f.clock.textContent = tm; f.clock.classList.toggle('low', bt.time < 15); }
    const t = b.decoy || b, q = view.project(t.x, t.y + 1.6, t.z), on = q && bt.ready <= 0 && !bt.over; f.ret.style.opacity = on ? 1 : 0; if (on) { const z = Math.max(0.55, Math.min(1.5, 17 / q.d)); f.ret.style.transform = `translate(${q.u * g.innerWidth}px,${(1 - q.v) * g.innerHeight}px) scale(${z})`; f.ret.classList.toggle('inv', bt.invincible(b)); }
    Object.keys(f.keys).forEach(k => f.keys[k].classList.toggle('down', held.has(k))); Object.keys(f.buttons).forEach(k => f.buttons[k].el.classList.toggle('down', held.has(k)));
    const B = f.buttons, p = a.p, cool = (k, l, m, s) => { B[k].el.style.setProperty('--cd', Math.max(0, Math.min(1, l / m)) * 360 + 'deg'); B[k].el.classList.toggle('rdy', l <= 0); if (B[k].sm.textContent !== s) B[k].sm.textContent = s; };
    cool('main', a.reload > 0 ? a.reload : a.cdMain, a.reload > 0 ? p.main.reload : p.main.cd, a.reload > 0 ? '装填中' : p.main.clip ? '残 ' + a.ammo : p.main.name); cool('sub', a.cdSub, p.sub.cd, p.sub.name); cool('back', a.cdBack, p.back.cd, p.back.name); cool('jump', a.landT, 0.34, a.onGround ? '長押しで高く' : '残 ' + (a.airDashes + a.airJumps)); cool('atk', a.atk ? 1 : a.atkCd, 0.5, HG.TACKLE[p.body.atk].name + 'タイプ');
    const jl = a.onGround ? '跳ぶ' : 'ダッシュ'; if (B.jump.lb.textContent !== jl) B.jump.lb.textContent = jl;
    const dn = bt.over || bt.ready > 0 ? '' : a.cube ? (a.cube.p > 0 ? (isKb() ? 'スペース連打で変形を早める' : '連打で変形を早める') : a.cube.p < 0 ? (isKb() ? 'WASD／矢印で射出の向きを決める' : 'スティックで射出の向きを決める') : '') : a.state === 'down' ? (isKb() ? 'スペース連打で早く起き上がる' : '連打で早く起き上がる') : ''; if (f.dn !== dn) { f.dn = dn; if (dn) f.mash.textContent = dn; f.mash.classList.toggle('on', !!dn); }
    if (bt.over && !f.paused) { f.endT += dt; if (f.endT > 2.6) { const w = bt.winner === 0; last = bt; view.show = bt.winner < 0 ? 0 : bt.winner; fight = null; f.cfg.done(w); } }
  }

  /* ---------- ループ ---------- */
  let prev = 0;
  function loop(now) {
    const dt = Math.min(0.05, (now - prev) / 1000 || 0.016); prev = now;
    if (mode === 'battle' && fight) updateFight(dt);
    else if (mode === 'garage') view.preview(save[gar.key], dt, gar.slot);
    else if (mode === 'title' && demo) { demo.step(Math.min(dt, 1 / 30)); demo.events.forEach(e => { if (e.t !== 'hit' || Math.random() < 0.6) view.event(e, demo); }); demo.events.length = 0; pops.textContent = ''; view.draw(demo, dt); if (demo.over && (demo.overT += dt) > 2.4) newDemo(); }
    else if (mode === 'talk' || mode === 'result') { if (anim) anim(dt); if (mode === 'talk' && back) view.stage(back.key, back.A, dt); else if (last) { last.step(1 / 60); last.events.length = 0; view.draw(last, dt); } }
    g.requestAnimationFrame(loop);
  }
  g.addEventListener('resize', () => { const p = portraitUI(); app.classList.toggle('portrait', p); app.classList.toggle('landscape', !p); if (view) view.pad = p && mode === 'battle' ? PADH / g.innerHeight : 0; });
  app.addEventListener('contextmenu', e => e.preventDefault());

  function start(hot) {
    if (hot && hot.save) { const d = sanitize(hot.save); if (d.prog >= save.prog) save = d; }
    A.setMute(save.mute);
    try { view = new HG.View($('#gl'), pops); } catch (e) { $('#tip').textContent = 'このブラウザでは3D表示（WebGL2）を使えません。別のブラウザで開いてください。'; throw e; }
    $('#gl').addEventListener('webglcontextrestored', () => g.location.reload());
    view.setQuality(HG.forceQ || save.gq); HG.debug.view = view; title(); g.requestAnimationFrame(loop); g.requestAnimationFrame(() => g.requestAnimationFrame(() => load.classList.remove('on')));
  }
  function boot(hot) { const f = document.fonts, w = f && f.load ? Promise.race([Promise.all([f.load('800 20px "MP"', 'ハコニワ汐見'), f.load('500 20px "MP"', 'あ'), f.load('800 20px Oxanium', 'A')]), new Promise(r => setTimeout(r, 2500))]).catch(() => 0) : Promise.resolve(); w.then(() => g.requestAnimationFrame(() => start(hot))); }
  const H = g.claude && g.claude.hot;
  HG.debug = { state: () => ({ mode, fight, save, demo }), title, garage, startStory };
  if (H && H.snapshot) H.snapshot(() => ({ save }));
  if (H && H.ready) H.ready(boot); else boot((H && H.data) || null);
})(window);
