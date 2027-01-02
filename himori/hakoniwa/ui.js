/* ハコニワギア : 画面遷移・操作・セーブ */
(function (g) {
  'use strict';
  const HG = g.HG, A = HG.Audio;
  const $ = s => document.querySelector(s);
  const app = $('#app'), ui = $('#ui'), pops = $('#popups'), load = $('#load');
  const STORE = 'hakoniwa-gear-v1', PADH = 264, BUILD = '4.0';

  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  const ICON = {
    body: 'M7 3h10l3 4-1 5-3 2-1 6H9l-1-6-3-2-1-5zM10 8h4l-1 4h-2z', main: 'M2 9h12l1-2h3v2h4v3h-4v2h-3l-1-2h-2l-1 5H7l1-5H2z', sub: 'M12 6a8 8 0 1 1 0 16 8 8 0 0 1 0-16zM11 2h3v3h-3zM15 2l4-1-2 4z', back: 'M8 2h8v5h-8zM3 5h4v11l-1 5H4l-1-5zM17 5h4v11l-1 5h-2l-1-5zM9 9h6v7H9z', legs: 'M7 2h4v8l-1 6 2 4H4l2-4 .5-6zM13 2h4l.5 8 .5 6 2 4h-8l2-4-1-6z',
    talk: 'M3 3h18v13h-9l-5 5v-5H3zM7 7v2h10V7zM7 11v2h7v-2z', duo: 'M2 3h8l1 4-2 4H3L1 7zM3 12h6v9H7v-5H5v5H3zM14 3h8l1 4-2 4h-6l-2-4zM15 12h6v9h-2v-5h-2v5h-2z', land: 'M2 6h20v12H2zM5 8v8h12V8zM19 11h1.500v2H19z', jump: 'M12 2l8 9h-5v5H9v-5H4zM6 19h12v3H6z', dash: 'M2 5l8 7-8 7v-5l3-2-3-2zM11 5l10 7-10 7v-5l3-2-3-2z', story: 'M4 3h7l1 2 1-2h7v16h-7l-1 2-1-2H4z', free: 'M3 3l8 8-2 2-6-6zM21 3l-8 8 2 2 6-6zM6 15l3 3-4 4-3-3zM18 15l-3 3 4 4 3-3z', garage: 'M3 10l9-7 9 7v11h-4v-8H7v8H3zM9 15h6v2H9zM9 18h6v2H9z', help: 'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zM11 10h2v7h-2zM11 6h2v2h-2z', sound: 'M3 9h4l6-5v16l-6-5H3zM15 8c3 2 3 6 0 8zM17 4c6 4 6 12 0 16l-1-2c4-3 4-9 0-12z', pause: 'M6 4h4v16H6zM14 4h4v16h-4z'
  };
  function icon(n) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'ic'); p.setAttribute('d', ICON[n]); p.setAttribute('fill-rule', 'evenodd'); s.appendChild(p); return s; }
  function btn(label, fn, cls, ic) { const b = el('button', cls || 'btn'); b.type = 'button'; if (ic) b.appendChild(icon(ic)); if (label) b.appendChild(el('span', '', label)); b.addEventListener('click', () => { A.init(); A.sfx('ui'); fn(); }); return b; }
  const chip = (who, size, cls) => HG.castIcon(who, cls);

  /* ---------- セーブ ---------- */
  function validLoadout(lo, unlocked) { const out = {}; HG.SLOTS.forEach(s => { const id = lo && lo[s]; out[s] = HG.PARTS[s].some(p => p.id === id) && (!unlocked || unlocked[s].includes(id)) ? id : HG.START_LOADOUT[s]; }); return out; }
  function sanitize(d) {
    d = d || {};
    let pr = d.prog | 0; if (d.lo && !(d.v >= 2)) pr = HG.migrate(Math.max(0, Math.min(11, pr)));
    const prog = Math.max(0, Math.min(HG.BATTLES.length, pr)), cups = {}; HG.CUPS.forEach(c => { const q = d.cups && d.cups[c.id]; if (q > 0) cups[c.id] = Math.min(9999, q | 0); }); const u = HG.unlockedAt(prog, cups);
    return { v: 2, prog, cups, lo: validLoadout(d.lo, u), freeLo: validLoadout(d.freeLo || d.lo), presets: [0, 1, 2].map(i => (d.presets && d.presets[i] ? validLoadout(d.presets[i]) : null)), lv: Math.max(1, Math.min(10, d.lv | 0 || 3)), afire: !!d.afire, mute: !!d.mute, land: !!d.land, cam: [0, 1, 2].includes(d.cam) ? d.cam : 1, txt: Math.max(1, Math.min(5, d.txt | 0 || 3)), num: d.num !== false, name: String(d.name || 'ソラ').slice(0, 6), used: !!d.used || prog > 0, foeLo: validLoadout(d.foeLo), mateLo: validLoadout(d.mateLo || HG.BATTLES[2].foe.loadout), foe2Lo: validLoadout(d.foe2Lo || HG.BATTLES[3].foe.loadout), tried: Array.isArray(d.tried) ? d.tried.filter(x => typeof x === 'string').slice(0, 400) : [], at: d.at && typeof d.at.m === 'string' ? { m: d.at.m, x: +d.at.x || 0, z: +d.at.z || 0 } : null, gq: ['auto', 'high', 'mid', 'low'].includes(d.gq) ? d.gq : 'auto' };
  }
  const mem = {}, KEEP = ['afire', 'mute', 'land', 'gq', 'cam', 'txt', 'num'], skey = n => STORE + (n ? '-' + (n + 1) : '');
  const sget = k => { try { const r = localStorage.getItem(k); return r === null ? mem[k] || null : r; } catch (e) { return mem[k] || null; } }, sset = (k, v) => { mem[k] = v; try { localStorage.setItem(k, v); } catch (e) { /* 保存領域が使えない環境では、開いているあいだだけ覚える */ } };
  let slotNo = Math.max(0, Math.min(2, sget(STORE + '-slot') | 0));
  const readSlot = n => { try { const r = sget(skey(n)), d = r && sanitize(JSON.parse(r)); return d && d.used ? d : null; } catch (e) { return null; } };
  let save = sanitize(null); try { const r = sget(skey(slotNo)); if (r) save = sanitize(JSON.parse(r)); } catch (e) { /* 壊れた記録は使わない */ }
  function persist() { sset(skey(slotNo), JSON.stringify(save)); }
  function useSlot(n, d) { const k = {}; KEEP.forEach(q => { k[q] = save[q]; }); slotNo = n; sset(STORE + '-slot', String(n)); save = Object.assign(d || readSlot(n) || sanitize(null), k); HG.PEOPLE.sora.name = save.name; persist(); }
  HG.PEOPLE.sora.name = save.name; const NM = s => String(s).replace(/ソラ/g, save.name);
  const saveCode = () => 'HG1.' + btoa(unescape(encodeURIComponent(JSON.stringify(save))));
  function readCode(s) { s = String(s).trim(); if (!s.startsWith('HG1.')) return null; try { return sanitize(JSON.parse(decodeURIComponent(escape(atob(s.slice(4)))))); } catch (e) { return null; } }

  /* ---------- 共通 ---------- */
  let view = null, mode = null, demo = null, fight = null, gar = null, back = null, last = null;
  const TIPS = ['跳ぶボタンを素早く2回押すと、低空ダッシュになる。着地の隙も短い。', '体当たりは突進中が無敵。当たれば必ずダウンするが、外すと隙が大きい。', '高く跳ぶほど着地の隙が大きい。相手の着地を狙う。', 'ボムは長押しで照準を動かせる。逃げ道に置く使い方もできる。', '黄色い衝撃ゲージが満ちると相手はダウンする。', '重い機体はひるみにくい。ボムや大火力でまとめて衝撃を与える。', '起き上がり直後（REBOOT）は無敵。距離を取り直す好機。', '木箱などは、撃つ・爆破・体当たりで壊せる。壁は壊せない。', '開始時の3カウントで、射出の向きを決められる。頭が上なら最も早く変形できる。', '走り続けると速くなる。止まると元の速さに戻る。', 'ガンで倒すと、相手のガンの弾が消える（オーバーロード）。', 'ボムは空中で投げると弱くなる。自分の爆風にも注意。', 'ポッドで逃げ道をふさぎ、ボムで牽制し、とどめにガン。基本の流れ。', 'ガンもボムも、地上で撃つか空中で撃つかで弾が変わるものが多い。', 'ボムの爆風は種類ごとに形と飛ばす向きが違う。引き寄せて、近距離のガンを当てる手もある。', 'ポッドは場に出せる数に上限がある。置いて待つ種類は、逃げ道をふさぐのに向く。', '姿を消すダッシュは、ガンだけをすり抜ける。ボムとポッドは当たる。', '溶岩に触れると跳ね上がり、空中ダッシュの回数が元に戻る。', '痺れる弾を当てたら、すぐに強い武器を重ねる。', 'トレーニングなら、対戦中に武器を持ち替えて試せる。', 'EMPバーストは、まわりの弾をまとめて消せる。'];
  /* 横画面: 縦持ちのままでも、ゲーム全体を90度回して横向きに表示できる */
  const rawTall = () => g.innerHeight > g.innerWidth * 1.08, turned = () => !!save.land && rawTall();
  const VW = () => (turned() ? g.innerHeight : g.innerWidth), VH = () => (turned() ? g.innerWidth : g.innerHeight), portraitUI = () => VH() > VW() * 1.08;
  const PX = e => (turned() ? e.clientY : e.clientX), PY = e => (turned() ? g.innerWidth - e.clientX : e.clientY);
  function fit() {
    const p = portraitUI(), c = app.classList, s = app.style; c.toggle('portrait', p); c.toggle('landscape', !p); c.toggle('turn', turned()); c.toggle('rawp', rawTall()); c.toggle('lowh', !p && VH() <= 520);
    s.setProperty('--vw', VW() / 100 + 'px'); s.setProperty('--vh', VH() / 100 + 'px'); s.setProperty('--rw', g.innerWidth + 'px'); if (view) view.pad = p && mode === 'battle' ? PADH / VH() : 0;
  }
  function landBtn() { const l = () => (save.land ? '縦画面に戻す' : '横画面にする'), b = btn(l(), () => { save.land = !save.land; persist(); stick.id = null; stick.x = stick.y = 0; fit(); b.lastChild.textContent = l(); }, 'btn land-b', 'land'); return b; }
  function screen(name, cls) {
    ui.textContent = ''; pops.textContent = ''; mode = name;
    app.className = 'm-' + name; fit();
    const s = el('div', 'screen ' + (cls || '')); ui.appendChild(s); return s;
  }
  /* 重い準備の前に読み込み画面を出す */
  /* need=先に読み込んでおく機体の構成。通信が遅くても、12秒たったら先へ進む */
  function busy(fn, need) {
    $('#tip').textContent = TIPS[(Math.random() * TIPS.length) | 0]; load.classList.add('on'); const keep = mode; mode = 'load';
    const go = () => { mode = keep; fn(); g.requestAnimationFrame(() => g.requestAnimationFrame(() => load.classList.remove('on'))); };
    g.requestAnimationFrame(() => g.requestAnimationFrame(() => { if (!need) return go(); let d = 0; const f = () => { if (!d) { d = 1; go(); } }; Promise.all([HG.RIG.warm(need), HG.artWarm ? HG.artWarm() : 0]).then(f); setTimeout(f, 12000); }));
  }
  const arenaKey = a => Object.keys(HG.ARENAS).find(k => HG.ARENAS[k] === a);

  function newDemo() {
    const pick = a => a[Math.floor(Math.random() * a.length)], L = (body, main, sub, back, legs) => ({ body, main, sub, back, legs }), lo = () => pick([L('goutetsu', 'giant', 'gigab', 'missile', 'crawler'), L('redline', 'sword', 'tomab', 'skypod', 'quick'), L('fenrir', 'dragon', 'pillar', 'beast', 'std'), L('valk2', 'rail', 'frost', 'speedpod', 'long')]);
    const key = demo ? demo.key : pick(['orbit', 'stadium', 'core', 'factory']);
    demo = new HG.Battle({ arena: HG.ARENAS[key], a: { loadout: save.lo, level: 0.75, c: 0 }, b: { loadout: lo(), level: 0.75 }, seed: (Math.random() * 1e9) | 0, ready: 0.3 });
    demo.key = key; demo.overT = 0; view.demo = true; view.show = -1; view.setBattle(demo, key);
  }

  /* ---------- 共通の窓と選択肢 ---------- */
  function win(label, cls) { const w = el('div', 'win ' + (cls || '')), b = el('div', 'wb'); w.append(el('span', 'wl', label), b); w.b = b; return w; }
  function modal(w) { const m = el('div', 'modal'), b = el('div', 'box'); b.append(w); m.appendChild(b); m.shut = () => m.remove(); ui.appendChild(m); return m; }
  function textWin(label, rows, pages) { const w = win(label, 'txw'), d = el('dl', 'gl'); rows.forEach(([a, b]) => d.append(el('dt', '', a), el('dd', '', b))); w.b.appendChild(d); const m = modal(w); w.b.appendChild(btn('閉じる', () => m.shut(), 'btn back')); }
  /* 縦に並ぶ大きな選択肢。選んでいる項目の説明を下に出す */
  function choose(o) {
    const s = screen(o.mode || 'menu', 'mm'), top = el('div', 'mmt'), list = el('div', 'mml'), desc = el('p', 'mmd', ''); top.append(el('small', '', o.sub || ''), el('h2', '', o.title)); s.append(top, list, desc);
    o.items.forEach((it, i) => { const b = btn('', () => it.fn && it.fn(), 'mmi' + (it.fn ? '' : ' off') + (it.cls ? ' ' + it.cls : '')); b.textContent = ''; b.style.setProperty('--i', i); b.disabled = !it.fn; if (it.ic) b.appendChild(icon(it.ic)); const w = el('span', 'mw'); w.append(el('b', '', it.name), el('small', '', it.tag || '')); b.appendChild(w); if (it.st) b.appendChild(el('span', 'st', it.st)); const on = () => { desc.textContent = it.desc || ''; list.querySelectorAll('.sel').forEach(q => q.classList.remove('sel')); b.classList.add('sel'); }; b.addEventListener('focus', on); b.addEventListener('pointerenter', on); list.appendChild(b); if (i === (o.cur || 0)) on(); });
    if (o.back) { const f = el('div', 'mmf'); f.appendChild(btn('もどる', o.back, 'btn back')); s.appendChild(f); }
    return s;
  }
  const demoOn = () => { if (!demo || view.mode !== 'battle' || !view.demo) newDemo(); A.music('title'); };

  /* ---------- タイトル ---------- */
  function title() {
    fight = null; last = null; back = null;
    const s = screen('title', 'title'), head = el('div', 'logo'); const lg = el('div', 'lg'); lg.append(el('b', '', 'ハコニワ'), el('i', '', 'ギア')); head.appendChild(lg); const ky = el('img', 'key'); ky.alt = ''; ky.src = 'cast/sora.webp?v=d22e063fcc'; s.appendChild(ky); head.appendChild(el('p', '', '5つの部位を組み替える 箱庭バトルRPG'));
    const m = el('div', 'tstart'), st = el('button', 'push', isKb() ? 'PUSH ENTER' : 'TAP TO START'), sm = el('div', 'tsm'), stop = b => { b.addEventListener('click', e => e.stopPropagation()); return b; }; st.type = 'button';
    const snd = stop(btn(save.mute ? '音 OFF' : '音 ON', () => { save.mute = !save.mute; A.setMute(save.mute); persist(); snd.lastChild.textContent = save.mute ? '音 OFF' : '音 ON'; }, 'btn small', 'sound'));
    const q = document.querySelector('meta[name=build]'), ok = q && q.content === BUILD, lb = stop(landBtn()); lb.classList.add('small'); sm.append(snd, lb); m.append(st, sm, el('p', 'ver', ok ? 'Ver.' + BUILD : '古いファイルが残っています。ページを再読み込みしてください'));
    s.append(head, m); s.addEventListener('click', () => { A.init(); A.sfx('ui'); menu(); }); demoOn();
  }

  /* ---------- メインメニュー ---------- */
  function menu() {
    fight = null; last = null; back = null; fd = null; frHome = null;
    choose({ title: 'メインメニュー', back: title, items: [
      { name: 'シナリオ', ic: 'story', desc: '物語を進めるモード。対戦に勝って、機体とパーツを集めます。', fn: slots },
      { name: 'VSバトル', ic: 'free', desc: '回数・ステージ・時間・ハンデを決めて、1対1で戦います。相手はコンピュータです。', fn: () => vsRound(false) },
      { name: '2on2バトル', ic: 'duo', desc: '2機ずつのチームで戦います。味方と相手はコンピュータです。', fn: () => vsRound(true) },
      { name: 'フリーバトル', ic: 'main', tag: 'トレーニングルームで練習', desc: '時間制限なしで練習します。相手の強さと戦い方を選べます。', fn: freeStage },
      { name: 'オプション', ic: 'help', desc: '音、カメラ、画質、画面の向き、操作方法、セーブデータの管理。', fn: options }] }); demoOn();
  }

  /* ---------- シナリオ: セーブ選択 → 名前 → 編の選択 ---------- */
  const goldN = d => HG.CUPS.filter(c => d.cups[c.id] && HG.medal(d.cups[c.id]) === 3).length, partN = d => { const u = HG.unlockedAt(d.prog, d.cups); return HG.SLOTS.reduce((n, k) => n + u[k].length, 0); };
  function slots() {
    choose({ title: 'セーブデータを選ぶ', sub: 'シナリオ', back: menu, cur: slotNo, items: [0, 1, 2].map(n => { const d = n === slotNo && save.used ? save : readSlot(n); return d ? { name: d.name, cls: 'sv', tag: 'データ' + (n + 1) + '　本編 ' + d.prog + ' / ' + HG.BATTLES.length + '　金 ' + goldN(d) + ' / ' + HG.CUPS.length, st: 'パーツ ' + partN(d), desc: 'このデータのつづきから始めます。', fn: () => { useSlot(n, n === slotNo && save.used ? save : null); chapters(); } } : { name: 'はじめから', cls: 'sv', tag: 'データ' + (n + 1) + '　空き', desc: '新しいデータで、物語を最初から始めます。', fn: () => nameEntry(n) }; }) }); demoOn();
  }
  function nameEntry(n) {
    const s = screen('menu', 'mm'), w = win('名前'), q = el('input', 'nmi'), go = () => { const v = q.value.replace(/[<>\s]/g, '').slice(0, 6) || 'ソラ'; useSlot(n, sanitize({ name: v, used: true })); save.name = v; HG.PEOPLE.sora.name = v; save.at = null; persist(); busy(field); };
    q.type = 'text'; q.maxLength = 6; q.value = 'ソラ'; q.setAttribute('aria-label', '主人公の名前'); q.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' && !e.isComposing) go(); });
    w.b.append(el('p', '', '主人公の名前を決めてください（6文字まで）'), q, btn('決定', go, 'btn primary big'), btn('もどる', slots, 'btn back')); s.appendChild(w);
  }
  function chapters() {
    const clear = save.prog >= HG.BATTLES.length;
    choose({ title: save.name + ' のシナリオ', sub: 'シナリオ', back: slots, cur: clear ? 1 : 0, items: [
      { name: '本編', ic: 'story', tag: '進み ' + save.prog + ' / ' + HG.BATTLES.length, desc: '汐見町から始まる物語。全' + HG.BATTLES.length + '戦です。', fn: () => busy(field) },
      { name: '挑戦の章', ic: 'free', tag: clear ? '金 ' + goldN(save) + ' / ' + HG.CUPS.length : '本編をクリアすると挑戦できます', desc: '全国から届く挑戦状。使い切りや支給品など、特別なルールの連戦です。', fn: clear ? cupMap : null }] }); demoOn();
  }
  /* 物語の途中で開くメニュー */
  const ADVICE = () => TIPS.slice(0, Math.min(TIPS.length, 5 + save.prog));
  const GLOSS = [['ギア', '手のひらサイズの対戦用ロボ。ボディ・ガン・ボム・ポッド・レッグの5部位を組み替えます。'], ['ハコニワ', 'ギアを戦わせる光の箱庭。ステージごとに地形と仕掛けが違います。'], ['ガン', '右腕の武器。地上と空中で弾が変わるものが多くあります。'], ['ボム', '左腕の武器。爆風の形と、相手を飛ばす向きが種類ごとに違います。'], ['ポッド', '背中から出す自走弾。場に出せる数に上限があります。'], ['ダウン', '衝撃がたまると倒れます。倒れているあいだに受けるダメージは小さくなります。'], ['REBOOT', '起き上がった直後の無敵の時間です。'], ['空中ダッシュ', '空中で方向を入れて跳ぶ。回数と距離はボディで決まります。'], ['着地の隙', '着地した直後は動けません。高く跳ぶほど長くなります。'], ['体当たり', '突進中は無敵。当たれば必ず倒れますが、外すと隙ができます。'], ['オーバーロード', 'ガンで相手を倒すと、場に残っている相手のガンの弾が消えます。'], ['改造品', '性能を引き上げた部品。挑戦の章で手に入ります。']];
  function pmenu(ret) {
    const w = win('メニュー', 'pmw'), m = modal(w), sp = el('div', 'tx5'), ds = () => { sp.textContent = ''; sp.appendChild(el('span', '', '文字の速さ')); for (let i = 1; i <= 5; i++) sp.appendChild(btn(String(i), () => { save.txt = i; persist(); ds(); }, 'btn small' + (save.txt === i ? ' on' : ''))); }; ds();
    w.b.append(btn('ゲームにもどる', () => m.shut(), 'btn primary'), btn('カスタマイズ', () => busy(() => garage({ free: false, back: () => busy(ret) })), 'btn', 'garage'), ...(ret === field ? [btn('対戦の記録・相手の強さ', storyMap, 'btn', 'free')] : []), btn('攻略アドバイス', advice, 'btn', 'help'), btn('用語解説', () => textWin('用語解説', GLOSS), 'btn', 'story'), sp, btn('ゲームをやめる', () => busy(menu), 'btn back'));
  }
  function advice() { textWin('攻略アドバイス', ADVICE().map((q, i) => [String(i + 1), q])); }

  /* ---------- 対戦前のメニュー ---------- */
  function ready(o) {
    view.demo = false; view.show = -1; if (o.field) back = null; else { const k = arenaKey(o.arena); back = { key: k, A: o.arena }; view.stage(k, o.arena, 0); }
    const s = screen('ready', 'rdys'), h = el('h1', 'rdh', 'READY!'), w = win(o.head || '対戦まえの準備'), again = () => busy(() => ready(o)); let gone = false;
    const go = () => { if (gone) return; gone = true; w.remove(); h.textContent = 'BATTLE!'; h.className = 'rdh go'; A.sfx('go'); setTimeout(() => o.go(), 620); };
    const foe = el('div', 'rdf'); foe.append(chip(o.foe.who || 'kuro', 96), el('b', '', NM(o.foe.name)), el('small', '', o.arena.name));
    HG.cutLoad('sora'); HG.cutLoad(o.foe.who || 'kuro');
    w.b.append(foe, btn('カスタマイズ', () => busy(() => garage(Object.assign({}, o, { go: null, start: go, back: again }))), 'btn', 'garage'), btn('対戦相手の情報', () => busy(() => foeInfo(o, again)), 'btn', 'body'), btn('ステージの情報', () => textWin('ステージ', [[o.arena.name, o.arena.note || '仕掛けのない基本のステージです。'], ['広さ', o.arena.half > 20 ? '広い' : o.arena.half < 18 ? '狭い' : 'ふつう'], ['壊せる物', o.arena.obstacles.filter(q => !q.wall).length + '個'], ['壊せない壁', o.arena.obstacles.filter(q => q.wall).length + '個']]), 'btn', 'land'), btn('攻略アドバイス', advice, 'btn', 'help'), btn('バトル開始', go, 'btn primary big', 'dash'), btn('やめる', o.quit, 'btn back'));
    s.append(h, w); HG.RIG.warm([save.lo, o.foe.loadout]); /* 準備の画面を見ている間に、両方の機体を読み込んでおく */ A.music('title'); const f = w.querySelector('.primary'); if (isKb() && f) f.focus();
  }
  function foeInfo(o, ret) {
    const lo = o.foe.loadout, p = HG.part('body', lo.body); gar = { lo, slot: 'body' }; view.demo = false; const s = screen('foe', 'foei'), w = win('対戦相手');
    const d = el('dl', 'gl'); HG.SLOTS.forEach(k => d.append(el('dt', '', HG.SLOT_NAMES[k]), el('dd', '', HG.part(k, lo[k]).name))); const h = el('div', 'rdf'); h.append(chip(o.foe.who || 'kuro', 96), el('b', '', NM(o.foe.name)), el('small', '', p.kind + '　' + p.name));
    w.b.append(h, d, el('p', 'note', p.desc), btn('閉じる', ret, 'btn primary')); s.appendChild(w);
  }

  /* ---------- ステージ選択 ---------- */
  const photo = (e, k) => HG.stagePhoto(k).then(u => { if (u) e.style.setProperty('--ph', 'url(' + u + ')'); });
  function stages(o) {
    let cur = HG.ARENAS[o.cur] ? o.cur : 'dojo'; const keys = Object.keys(HG.ARENAS);
    const draw = () => {
      const A0 = HG.ARENAS[cur]; back = { key: cur, A: A0, up: 1 }; view.demo = false; view.show = -1; view.stage(cur, A0, 0, 1);
      const s = screen('stages', 'stgs'), w = win('ステージを選ぶ'), g3 = el('div', 'sgrid'), nm = el('div', 'sgn'), pick = () => o.pick(cur); nm.append(el('small', '', o.title), el('b', '', A0.name), el('span', '', A0.note || '仕掛けのない基本のステージ'));
      const set = k => { if (k === cur) return pick(); cur = k; busy(draw); };
      keys.forEach(k => { const b = btn(HG.ARENAS[k].name, () => set(k), 'btn tile ph ar-' + k + (k === cur ? ' on' : '')); photo(b, k); g3.appendChild(b); }); g3.appendChild(btn('おまかせ', () => { cur = keys[(Math.random() * keys.length) | 0]; pick(); }, 'btn tile'));
      const f = el('div', 'foot'); f.append(btn('もどる', o.back, 'btn back'), btn('決定', pick, 'btn primary go')); w.b.append(g3, f); s.append(nm, w); A.music('title'); const on = g3.querySelector('.on'); if (on) { on.scrollIntoView({ block: 'nearest' }); if (isKb()) on.focus(); }
    };
    busy(draw);
  }

  /* ---------- ストーリー ---------- */
  function storyMap() {
    const s = screen('map', 'sheet'), top = el('div', 'topbar'); top.append(btn('もどる', () => busy(field), 'btn small back'), el('h2', '', '対戦の記録'), el('span', 'cnt', save.prog + ' / ' + HG.BATTLES.length)); s.append(top, lvBox('いつでも変更できます'), el('p', 'note', '勝った相手とは、ここからでももう一度戦えます。'));
    let n = 0;
    HG.CHAPTERS.forEach(ch => {
      const first = n, box = el('section', 'chap'); box.appendChild(el('h3', '', first <= save.prog ? ch.title : '？？？'));
      ch.battles.forEach(b => {
        const i = n++, open = i <= save.prog, c = btn('', () => open && startStory(i), 'card ar-' + b.arena + (i === save.prog ? ' next' : '') + (open ? '' : ' locked'));
        c.textContent = ''; photo(c, b.arena); if (open) c.appendChild(chip(b.foe.who, 128)); else c.appendChild(el('span', 'chip lock', '?'));
        const w = el('span', 'cw'); w.append(el('small', '', '第' + (i + 1) + '戦　' + (open ? HG.ARENAS[b.arena].name : '')), el('b', '', open ? NM(b.foe.name) : '？？？')); c.append(w, el('span', 'st', i < save.prog ? '再戦' : i === save.prog ? '挑戦' : '未解放')); c.disabled = !open; box.appendChild(c);
      });
      s.appendChild(box);
    });
    const nx = s.querySelector('.next'); if (nx) nx.scrollIntoView({ block: 'center' }); A.music('title');
  }
  function foeConfig(f) { return { loadout: f.loadout, mirror: f.mirror, cpu: save.lv, hpMul: f.hpMul || 1 }; }
  /* 強さ Lv.1〜10 の選択欄 */
  const LVLONG = ['ほとんど攻撃してこない', 'ときどき撃ってくる', 'ゆっくり戦える', '少し手ごたえがある', '避けることを覚えはじめる', 'しっかり狙ってくる', '手ごわい', 'かなり強い', '上級者向け', '最強'];
  function lvBox(note) {
    const b = el('section', 'chap'), row = el('div', 'lvs'), n = el('p', 'note lvn'), bs = [];
    const show = () => { bs.forEach((x, i) => { x.classList.toggle('on', i + 1 === save.lv); x.classList.toggle('in', i + 1 < save.lv); }); n.textContent = 'Lv.' + save.lv + '　' + LVLONG[save.lv - 1] + (note ? '。' + note : ''); };
    b.appendChild(el('h3', '', '相手の強さ')); for (let i = 1; i <= 10; i++) { const x = btn(String(i), () => { save.lv = i; persist(); show(); }, 'lv'); x.setAttribute('aria-label', 'レベル' + i); bs.push(x); row.appendChild(x); }
    b.append(row, n); show(); return b;
  }
  function startStory(i) {
    const b = HG.BATTLES[i], ar = HG.ARENAS[b.arena], sp = HG.SPOT[i], home = { m: sp[0], x: sp[1], z: sp[2] + 1.7 };
    const prep = () => ready({
      free: false, field: 1, quit: () => busy(field), foe: b.foe, arena: ar, head: '第' + (i + 1) + '戦',
      go: () => startBattle({
        arena: ar, foe: foeConfig(b.foe), foeName: b.foe.name, who: b.foe.who, loadout: save.lo, boss: i >= 13 || i === 5, retry: () => busy(prep), quit: () => busy(field),
        done: win => {
          if (!win) return result({ win: false, retry: () => busy(prep), quit: () => busy(field) });
          const first = i === save.prog; if (first) { save.prog++; persist(); }
          busy(() => { field(); say2(b.win, () => { if (first && b.reward) rewards({ reward: b.reward, done: () => busy(field) }); else field(); }); });
        }
      })
    });
    const go = () => say2(b.intro, prep); if (mode === 'field' && fd && fd.m === home.m) go(); else busy(() => { field({ at: home }); go(); });
  }

  /* ---------- 町を歩く ---------- */
  let fd = null, frHome = null;
  const AGAIN = { genji: '腕が上がったのう。もう一度、相手をしようか？', daichi: 'お、また来たな！　今度は負けねぇぞ。やるか？', nana: '汽車はいつでも走ってるよ！　もう一回、遊んでく？', riku: '橋の上は、まだ譲っていない。もう一度やるか？', shizuku: '……次は、外さない。やる？', minato: 'よう！　もう一戦、どうだ？', kuro: 'データがまだ足りない。もう一度、提出してもらえるか？', gou: 'おまえの箱は、まだ空いてるぜ。やるか？', banshou: '腕はなまっていないだろうな。来るか？', yuki: '今度は、もっとすべる床よ。踊ってくれる？', tenma: '新しい消え方を考えたんだ。見ていくかい？', rin: '前の一戦、録画を見直した。もう一度、頼めるか？', kaguya: 'また見上げに来たの？　いいわ、戦う？', shiki: '……まだ、答えは出ていない。もう一度組み合わせてみるか？', argus: '再観測を要求します。開始しますか？' };
  function field(o) {
    fight = null; last = null; back = null; held.clear(); edge.clear(); stick.id = null; stick.x = stick.y = 0;
    let at = (o && o.at) || save.at; if (!at || !HG.TOWN[at.m]) at = { m: 'lab', x: HG.TOWN.lab.start[0], z: HG.TOWN.lab.start[1] }; const m = HG.TOWN[at.m], n = save.prog; save.at = { m: at.m, x: +at.x.toFixed(2), z: +at.z.toFixed(2) }; persist();
    const npc = []; HG.SPOT.forEach((q, i) => { if (q[0] === at.m && i <= n) { const b = HG.BATTLES[i]; npc.push({ id: 'b' + i, who: b.foe.who, x: q[1], z: q[2], dir: q[3], d0: q[3], battle: i, mark: i === n }); } }); m.folk.forEach((q, i) => npc.push({ id: 'f' + i, who: q[0], x: q[1], z: q[2], dir: q[3], d0: q[3], say: q[4], act: q[5] }));
    fd = { m: at.m, M: m, x: at.x, z: at.z, dir: o && o.at && o.dir !== undefined ? o.dir : fd && fd.m === at.m ? fd.dir : 1, ph: 0, walk: false, npc, solid: HG.townSolid(at.m), near: null, lock: 0, talk: null, hold: 0.4 };
    fd.me = { id: 'me', who: 'sora', x: fd.x, z: fd.z, dir: fd.dir, ph: 0 }; fd.list = [fd.me].concat(npc);
    const s = screen('field', 'fld'), pl = el('div', 'fpl', m.name), nx = HG.BATTLES[n]; pl.appendChild(el('small', '', nx ? '次の相手：' + HG.TOWN[HG.SPOT[n][0]].name + '　' + NM(nx.foe.name) : '本編クリア。ステーションの受付で、挑戦の章へ'));
    const ctl = controls(); ['sub', 'back', 'jump', 'atk'].forEach(k => ctl.buttons[k].el.remove()); const B = ctl.buttons.main; B.el.classList.add('rdy'); B.el.replaceChild(icon('talk'), B.el.firstChild); B.lb.textContent = '話す'; fd.B = B; fd.s = s; fd.keys = ctl.keys;
    s.append(ctl.pad, pl, btn('メニュー', () => pmenu(field), 'btn small fme')); view.demo = false; view.show = -1; view.pad = 0; view.town(fd.m, 0, { x: fd.x, z: fd.z, list: fd.list }); A.music('title');
  }
  function updateField(dt, real) {
    const f = fd, me = f.me; if (dt > 0) {
      f.hold -= dt; let sx = (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0) + stick.x, sy = (held.has('down') ? 1 : 0) - (held.has('up') ? 1 : 0) + stick.y; const l = Math.hypot(sx, sy), free = !f.talk && !ui.querySelector('.modal'); if (l > 1) { sx /= l; sy /= l; }
      me.walk = free && l > 0.15; if (me.walk) {
        me.dir = Math.abs(sx) > Math.abs(sy) ? (sx > 0 ? 2 : 3) : sy > 0 ? 0 : 1; const v = 5.4 * dt, k = Math.SQRT1_2; f.x += (sx + sy) * k * v; f.z += (sy - sx) * k * v; me.ph += dt * 4.4 * Math.min(1, l);
        const W = f.M.w / 2 - 0.35, D = f.M.d / 2 - 0.35, r = 0.34; for (let it = 0; it < 2; it++) { f.solid.forEach(([x, z, w, d]) => { const dx = f.x - x, dz = f.z - z, px = w / 2 + r - Math.abs(dx), pz = d / 2 + r - Math.abs(dz); if (px > 0 && pz > 0) { if (px < pz) f.x = x + (dx < 0 ? -1 : 1) * (w / 2 + r); else f.z = z + (dz < 0 ? -1 : 1) * (d / 2 + r); } }); f.npc.forEach(e => { const dx = f.x - e.x, dz = f.z - e.z, d = Math.hypot(dx, dz) || 0.01; if (d < 0.8) { f.x = e.x + dx / d * 0.8; f.z = e.z + dz / d * 0.8; } }); f.x = Math.max(-W, Math.min(W, f.x)); f.z = Math.max(-D, Math.min(D, f.z)); }
      } else me.ph = 0;
      me.x = f.x; me.z = f.z; let nr = null, nd = 1.95; f.npc.forEach(e => { const d = Math.hypot(e.x - f.x, e.z - f.z); if (d < nd) { nd = d; nr = e; } }); if (!nr) (f.M.spots || []).forEach(e => { const d = Math.hypot(e.x - f.x, e.z - f.z); if (d < 1.35) nr = e; }); f.near = nr;
      const lb = nr ? (nr.who ? '話す' : '調べる') : '話す'; if (f.B.lb.textContent !== lb) f.B.lb.textContent = lb; const sm = nr && nr.name ? nr.name : nr && nr.who ? NM(HG.PEOPLE[nr.who].name) : ''; if (f.B.sm.textContent !== sm) f.B.sm.textContent = sm; f.s.classList.toggle('idle', !nr); Object.keys(f.keys).forEach(k => f.keys[k].classList.toggle('down', held.has(k)));
      if (free && edge.has('main')) { edge.clear(); if (nr) talkTo(nr); } edge.clear();
      if (free && f.hold <= 0) for (const e of f.M.exits) if (Math.abs(f.x - e.x) < e.w / 2 + 0.3 && Math.abs(f.z - e.z) < e.d / 2 + 0.35) { f.hold = 0.5; if (e.need && save.prog < e.need) { const q = f.safe || { x: f.x, z: f.z }; say2([['narr', e.no]], () => { const d = Math.hypot(q.x - e.x, q.z - e.z) || 1; f.x = q.x + (q.x - e.x) / d * 0.5; f.z = q.z + (q.z - e.z) / d * 0.5; f.hold = 0.3; }); } else { A.sfx('dash'); busy(() => field({ at: { m: e.to, x: e.at[0], z: e.at[1] }, dir: e.w > e.d ? (e.z > 0 ? 0 : 1) : e.x > 0 ? 0 : 1 })); } return; }
      if (free) f.safe = { x: f.x, z: f.z };
    }
    view.town(f.m, real, { x: f.x, z: f.z, list: f.list });
  }
  const faceTo = e => { const f = fd, dx = f.x - e.x, dz = f.z - e.z, sx = dx - dz, sy = dx + dz; e.dir = Math.abs(sx) > Math.abs(sy) ? (sx > 0 ? 2 : 3) : sy > 0 ? 0 : 1; f.me.dir = [1, 0, 3, 2][e.dir]; };
  function talkTo(e) {
    A.sfx('ui'); if (e.who) faceTo(e); const end = () => { if (e.who) e.dir = e.d0; };
    if (e.battle !== undefined) { if (e.battle === save.prog) return startStory(e.battle); const b = HG.BATTLES[e.battle]; return say2([[b.foe.who, AGAIN[b.foe.who] || 'もう一度、戦うか？']], y => { end(); if (y) { const prep = () => startAgain(e.battle); prep(); } }, ['戦う', 'やめる']); }
    const d = e.do || e.act; if (!d) return say2(e.say(save.prog), end);
    if (d === 'custom') return busy(() => garage({ free: false, back: () => busy(field) })); if (d === 'log') return storyMap();
    if (d === 'train') return say2([['narr', 'トレーニング機だ。好きな部品と相手を選んで、練習できる。']], y => { if (y) { frHome = () => busy(field); freeStage(); } }, ['練習する', 'やめる']);
    if (d === 'desk') { if (save.prog >= HG.BATTLES.length) return say2([['clerk', '全国から挑戦状が届いています。挑戦の章へ進みますか？']], y => { end(); if (y) busy(cupMap); }, ['進む', 'やめる']); return say2([['clerk', 'ギアステーションへようこそ。奥のトレーニング機で、いつでも練習できます。'], ['clerk', save.prog < 3 ? '汐見カップの受付は、この町で3人に勝つと始まります。' : '対戦に勝つと、部品がもらえます。作業台で組み替えてみてください。']], end); }
  }
  /* 勝った相手との再戦は、会話をはさまずに準備画面へ */
  function startAgain(i) { const b = HG.BATTLES[i], keep = b.intro; b.intro = []; try { startStory(i); } finally { b.intro = keep; } }
  const bust = HG.bust;
  /* 町の会話: 下の窓に名前・文、その後ろに立ち絵。最後に選択肢を出せる */
  function say2(lines, done, ask) {
    const s = fd.s; fd.talk = 1; held.clear(); stick.x = stick.y = 0; s.classList.add('talking'); const w = el('div', 'fdw'), cv = el('canvas'), r = el('div'), nm = el('b'), tx = el('p'), sk = lines.length > 2 ? btn('スキップ', () => fin(), 'btn small fsk') : null; cv.width = cv.height = 192; r.append(nm, tx); w.append(cv, r, el('div', 'more')); const bu = [bust(0), bust(1)]; let spk = -1; s.append(bu[0].b, bu[1].b); const bt2 = setInterval(() => bu.forEach((q, j) => { if (q.has()) q.tick(j === spk && k < full.length); }), 40); let i = -1, k = 0, full = '', tm = 0, over = false, ch = null;
    const clear = () => { clearInterval(tm); clearInterval(bt2); bu.forEach(q => q.b.remove()); w.remove(); if (sk) sk.remove(); if (ch) ch.remove(); s.classList.remove('talking'); fd.talk = null; fd.next = null; edge.clear(); held.clear(); }, fin = y => { if (over) return; over = true; clear(); if (done) done(y); };
    const choice = () => { if (!ask || ch) return; ch = el('div', 'fcho'); ask.forEach((q, j) => ch.appendChild(btn(q, () => fin(j === 0), 'btn' + (j ? ' back' : ' primary')))); s.appendChild(ch); if (isKb()) ch.firstChild.focus(); };
    const next = () => {
      if (k < full.length) { k = full.length; tx.textContent = full; w.classList.add('end'); if (i === lines.length - 1) choice(); return; } if (ch) return; if (++i >= lines.length) return fin();
      const [who, q] = lines[i], p = HG.PEOPLE[who]; full = NM(q); k = 0; tx.textContent = ''; w.classList.remove('end'); w.classList.toggle('nr', !p.name); nm.textContent = p.name ? NM(p.name) : ''; spk = -1; const big = p.name && HG.FIG[who]; w.classList.toggle('big', !!big); if (big) { spk = who === 'sora' ? 1 : 0; bu[spk].set(who, lines[i][2] || HG.mood(full)); } else if (p.name) HG.face(cv, who); bu.forEach((q, j) => q.dim(j !== spk)); fd.npc.forEach(e => { if (e.who === who && e.battle !== undefined) faceTo(e); });
      clearInterval(tm); tm = setInterval(() => { if (k < full.length) tx.textContent = full.slice(0, ++k); if (k >= full.length) { clearInterval(tm); w.classList.add('end'); if (i === lines.length - 1) choice(); } }, [60, 40, 24, 13, 5][save.txt - 1]);
    };
    lines.forEach(q => HG.castLoad(q[0]));
    fd.next = () => { A.sfx('ui'); next(); }; w.addEventListener('click', () => { A.init(); fd.next && fd.next(); }); s.appendChild(w); if (sk) s.appendChild(sk); next();
  }

  /* ---------- 挑戦の章 ---------- */
  const RULE = { normal: ['自由', '好きな構成で戦える'], once: ['使い切り', '勝った構成のボディ・武器は、その章では二度と使えない（脚は何度でも）'], rent: ['支給品', '決められたパーツだけで戦う。どれも一度ずつ（脚は自由）'] }, MEDAL = ['', '銅', '銀', '金'];
  let run = null;
  function cupMap() {
    const s = screen('map', 'sheet'), top = el('div', 'topbar'), done = save.prog >= HG.BATTLES.length, gold = HG.CUPS.filter(c => save.cups[c.id] && HG.medal(save.cups[c.id]) === 3).length;
    top.append(btn('もどる', chapters, 'btn small back'), el('h2', '', '挑戦の章'), el('span', 'cnt', '金 ' + gold + ' / ' + HG.CUPS.length), btn('メニュー', () => pmenu(cupMap), 'btn small')); s.append(top);
    if (!done) s.appendChild(el('p', 'note', 'ストーリーをクリアすると挑戦できます（いま ' + save.prog + ' / ' + HG.BATTLES.length + '）。'));
    s.append(lvBox('強い相手ほど得点が高い')); s.appendChild(el('p', 'note', '連戦に勝ち抜く章です。得点は、残りHP・残り時間・相手の強さで決まります。1戦の平均が2050点以上で金、1650点以上で銀。'));
    const box = el('section', 'chap'); HG.CUPS.forEach((c, i) => {
      const n = HG.CUPS.filter(q => save.cups[q.id]).length, open = done && i <= n + 1, best = save.cups[c.id], b = btn('', () => open && startCup(c), 'card ar-' + c.arena + (open && !best ? ' next' : '') + (open ? '' : ' locked')); photo(b, c.arena); b.textContent = ''; b.disabled = !open; b.appendChild(open ? chip(c.host, 128) : el('span', 'chip lock', '?'));
      const w = el('span', 'cw'); w.append(el('small', '', RULE[c.rule][0] + '　全' + c.foes.length + '戦'), el('b', '', open ? c.name : '？？？'), el('small', 'ds', open ? RULE[c.rule][1] : '')); b.append(w, el('span', 'st' + (best ? ' md' + HG.medal(best) : ''), best ? MEDAL[HG.medal(best)] + '　' + best + '点' : open ? '挑戦' : '未解放')); box.appendChild(b);
    }); s.appendChild(box); A.music('title');
  }
  function startCup(c) { run = { c, i: 0, used: { body: [], main: [], sub: [], back: [] }, score: [] }; busy(() => talk(c.intro, cupNext, c.arena)); }
  function cupNext() {
    const r = run, c = r.c, f = c.foes[r.i], ar = HG.ARENAS[f.arena], once = c.rule !== 'normal';
    const ban = (k, id) => (k === 'legs' ? null : c.rent && c.rent[k] && !c.rent[k].includes(id) ? 'hide' : once && r.used[k].includes(id) ? '使用済み。この章ではもう使えません' : null), lend = (k, id) => !!(c.rent && c.rent[k] && c.rent[k].includes(id));
    busy(() => ready({ free: false, quit: () => busy(cupMap), foe: f, arena: ar, ban: once ? ban : null, lend, head: c.name + '　第' + (r.i + 1) + '戦 / ' + c.foes.length, go: () => startBattle({ arena: ar, foe: foeConfig(f), foeName: f.name, who: f.who, loadout: Object.assign({}, save.lo), boss: r.i === c.foes.length - 1, retry: cupNext, quit: cupMap, done: (win, bt) => {
      if (!win) return result({ win: false, retry: cupNext, quit: cupMap });
      const me = bt.robots[0], pt = HG.cupScore(me.hp / me.maxHp, bt.time, save.lv); r.score.push(pt); if (once) ['body', 'main', 'sub', 'back'].forEach(k => r.used[k].push(save.lo[k])); r.i++;
      const avg = Math.round(r.score.reduce((a, b) => a + b, 0) / r.score.length);
      if (r.i < c.foes.length) return result({ win: true, score: pt, avg, next: cupNext, nextLabel: '第' + (r.i + 1) + '戦へ', quit: cupMap });
      const first = !save.cups[c.id]; save.cups[c.id] = Math.max(save.cups[c.id] || 0, avg); persist(); talk(c.win, () => result({ win: true, score: pt, avg, medal: HG.medal(avg), reward: first && Object.keys(c.reward).length ? c.reward : null, quit: cupMap }), null);
    } }) }));
  }

  /* ---------- フリーバトル（トレーニングルーム） ---------- */
  const tr = { arena: 'dojo', mode: 4 }, TRM = ['動かない', '歩く', '跳ぶ', '立ち止まって撃つ', 'おまかせ', '地上で戦う', '空中で戦う', '遠くから戦う'];
  const PRAC = lo => ({ name: '練習相手', who: 'genji', loadout: lo });
  const frQuit = () => (frHome ? frHome() : busy(menu)); function freeStage() { stages({ title: 'フリーバトル', cur: tr.arena, back: frQuit, pick: k => { tr.arena = k; busy(freeCustom); } }); }
  function freeCustom() {
    const ar = HG.ARENAS[tr.arena];
    garage({ free: true, sides: 'free', back: freeStage, foe: PRAC(save.foeLo), arena: ar, go: () => startBattle({ arena: ar, foe: foeConfig(PRAC(save.foeLo)), foeName: '練習相手', who: 'genji', loadout: save.freeLo, train: true, quit: frQuit, done: () => busy(freeCustom), menu: [['カスタマイズにもどる', () => busy(freeCustom)], ['ステージ選択にもどる', freeStage], ['フリーバトルをやめる', frQuit]] }) });
  }
  /* 試し撃ち: カスタマイズ中の機体をそのまま動かす */
  function testFire(opt, key) { const ar = HG.ARENAS.dojo, back0 = tr.mode, ret = () => { tr.mode = back0; busy(() => garage(opt)); }; tr.mode = 0; startBattle({ arena: ar, foe: foeConfig(PRAC(HG.START_LOADOUT)), foeName: '練習相手', who: 'genji', loadout: save[key], train: true, test: true, quit: ret, done: ret, menu: [['カスタマイズにもどる', ret]] }); }

  /* ---------- VSバトル ---------- */
  /* VSバトルと2on2バトル。回数→ステージ→時間→カスタマイズの順に決める */
  const vq = { duo: false, n: 3, arena: 'stadium', time: 120, mate: 0, hp: { freeLo: 100, foeLo: 100, mateLo: 100, foe2Lo: 100 }, who: { foeLo: -1, mateLo: -1, foe2Lo: -1 } }, VN = () => (vq.duo ? '2on2バトル' : 'VSバトル');
  function vsRound(duo) { if (typeof duo === 'boolean') vq.duo = duo; choose({ title: 'バトルの回数', sub: VN(), back: menu, items: [[3, '3回'], [5, '5回'], [10, '10回'], [0, '無制限']].map(([v, n]) => ({ name: n, desc: v ? v + '回戦って、勝った数の多いほうが勝ちです。' : 'やめるまで続けて戦います。', fn: () => { vq.n = v; vsStage(); } })) }); demoOn(); }
  function vsStage() { stages({ title: VN(), cur: vq.arena, back: () => busy(() => vsRound()), pick: k => { vq.arena = k; busy(vsTime); } }); }
  function vsTime() { choose({ title: '制限時間', sub: VN() + '　' + HG.ARENAS[vq.arena].name, back: vsStage, cur: 1, items: [[60, '60秒'], [120, '120秒'], [180, '180秒'], [240, '240秒'], [Infinity, '無制限']].map(([v, n]) => ({ name: n, desc: v === Infinity ? 'どちらかのHPがなくなるまで戦います。' : vq.duo ? '時間切れのときは、2機の残りHPの割合を合わせて、多いチームが勝ちです。' : '時間切れのときは、残りHPの割合が多いほうが勝ちです。', fn: () => { vq.time = v; busy(() => vsCustom({ w: 0, l: 0, d: 0 })); } })) }); demoOn(); }
  function vsWho(k) { const q = vq.who[k] >= 0 ? HG.BATTLES[vq.who[k]].foe : null; return { name: q ? q.name : k === 'mateLo' ? '味方' : 'コンピュータ', who: q ? q.who : 'kuro', loadout: save[k] }; }
  function vsCustom(k) {
    const ar = HG.ARENAS[vq.arena], f = vsWho('foeLo'), i = k.w + k.l + k.d + 1, line = () => k.w + '勝 ' + k.l + '敗' + (k.d ? ' ' + k.d + '分' : ''), quit = () => busy(menu), cf = n => Object.assign(foeConfig(vsWho(n)), { hpMul: vq.hp[n] / 100 });
    garage({ free: true, sides: vq.duo ? 'duo' : 'vs', back: i > 1 ? quit : () => busy(vsTime), backLabel: i > 1 ? 'やめる' : 'もどる', foe: f, arena: ar, head: '第' + i + '戦' + (vq.n ? ' / ' + vq.n : '') + (i > 1 ? '　' + line() : ''), go: () => { const q = vsWho('foeLo'); startBattle({ arena: ar, time: vq.time, hpMe: vq.hp.freeLo / 100, foe: cf('foeLo'), mate: vq.duo ? Object.assign(cf('mateLo'), { cpu: vq.mate || save.lv }) : null, foe2: vq.duo ? cf('foe2Lo') : null, foeName: q.name, who: q.who, loadout: save.freeLo, quit, menu: [['ステージ選択にもどる', vsStage], [VN() + 'をやめる', quit]], done: (won, bt) => {
      if (bt.winner < 0) k.d++; else if (won) k.w++; else k.l++; const fin = vq.n && k.w + k.l + k.d >= vq.n;
      result({ win: fin ? k.w > k.l : won, draw: fin ? k.w === k.l : bt.winner < 0, tally: (fin ? '総合成績　' : '') + line(), next: fin ? null : () => busy(() => vsCustom(k)), nextLabel: '第' + (k.w + k.l + k.d + 1) + '戦へ', again: fin ? () => vsRound() : null, quit, vs: true });
    } }); } });
  }
  /* 練習相手の動き */
  function dummy(bt) {
    const e = bt.robots[1], m = tr.mode; if (m === 4) return undefined; if (m > 4) { const a = bt.robots[0], i = bt.think(e, 1 / 60), dx = e.x - a.x, dz = e.z - a.z, d = Math.hypot(dx, dz) || 1; if (m === 5) { i.jump = i.jumpHeld = false; } else if (m === 6) { if (e.onGround && e.landT <= 0) { i.jump = i.jumpHeld = true; } } else if (d < 15) { i.x = dx / d; i.z = dz / d; if (Math.abs(e.x) > bt.arena.half - 3) i.x = -Math.sign(e.x) * 0.3; if (Math.abs(e.z) > bt.arena.half - 3) i.z = -Math.sign(e.z) * 0.3; } return i; } const q = { x: 0, z: 0, main: false }; if (e.state === 'down' || m === 0) return q;
    if (m === 3) { const i = bt.think(e, 1 / 60); return Object.assign(q, { main: i.main, sub: i.sub, back: i.back }); }
    const a = Math.floor(bt.elapsed / 1.6) % 4, d = [[1, 0], [0, 1], [-1, 0], [0, -1]][a]; q.x = d[0]; q.z = d[1]; const f = bt.arena.half - 4; if (Math.abs(e.x) > f) q.x = -Math.sign(e.x); if (Math.abs(e.z) > f) q.z = -Math.sign(e.z); if (m === 2) { q.jump = e.onGround && e.landT <= 0; q.jumpHeld = true; } return q;
  }

  /* ---------- 会話 ---------- */
  function talk(lines, done, key) {
    const s = screen('talk', 'talk'); back = key ? { key, A: HG.ARENAS[key] } : null; if (key) view.stage(key, HG.ARENAS[key], 0);
    const bL = HG.bust(0), bR = HG.bust(1), L = bL.b, R = bR.b; lines.forEach(q => HG.castLoad(q[0])); let spk = -1;
    const box = el('div', 'bubble'), name = el('div', 'who'), text = el('div', 'line'), more = el('div', 'more'); box.append(name, text, more);
    const who = [null, null]; let i = -1, fin = false, timer = 0, full = '', k = 0;
    const finish = () => { if (!fin) { fin = true; clearInterval(timer); anim = null; done(); } };
    const next = () => {
      A.init(); if (k < full.length) { k = full.length; text.textContent = full; box.classList.add('end'); return; }
      if (++i >= lines.length) return finish();
      const [w, t] = lines[i], p = HG.PEOPLE[w]; full = NM(t); k = 0; box.classList.remove('end'); name.textContent = p.name; name.style.display = p.name ? '' : 'none'; box.classList.toggle('narr', !p.name);
      if (p.name) { const sd = w === 'sora' ? 1 : 0; spk = sd; (sd ? bR : bL).set(w, lines[i][2] || HG.mood(full)); name.classList.toggle('rt', !!sd); L.classList.toggle('dim', !!sd); R.classList.toggle('dim', !sd); } else { L.classList.add('dim'); R.classList.add('dim'); }
      clearInterval(timer); timer = setInterval(() => { if (k < full.length) text.textContent = full.slice(0, ++k); else { clearInterval(timer); box.classList.add('end'); } }, [60, 40, 24, 13, 5][save.txt - 1]);
    };
    let at = 0; anim = dt => { at += dt; if (at < 0.04) return; at = 0; bL.tick(spk === 0 && k < full.length); bR.tick(spk === 1 && k < full.length); };
    s.addEventListener('click', () => { A.sfx('ui'); next(); }); const sk = btn('スキップ', finish, 'btn small skip'); sk.addEventListener('click', e => e.stopPropagation());
    s.append(L, R, sk, box); next();
  }
  let anim = null;

  /* ---------- ガレージ ---------- */
  const DPS = p => (p.type === 'arm' ? (p.dmg * p.cnt * (p.cnt > 3 ? 0.6 : 1)) / Math.max(p.cd, 0.2) : p.dmg / p.cd), rank = (v, a) => ['とても小', '小', '中', '大', 'とても大'][a.filter(x => v >= x).length];
  function spec(lo) { const P = {}; HG.SLOTS.forEach(s => { P[s] = HG.part(s, lo[s]); }); const b = P.body, l = P.legs; return [['HP', Math.round(b.hp), 1060], ['装甲', Math.round(100 / b.def), 122], ['がまん', b.poise, 170], ['火力/秒', HG.D(DPS(P.main)), 206], ['地上速度', Math.round(l.speed * b.spd * 10), 172], ['跳躍', Math.round(l.jump * b.jmp * 10), 230], ['空中移動', Math.round((b.airDash ? (b.airDash + (l.plus ? 1 : 0)) * b.dsp * b.dt * l.dm * l.tm : (b.airJump + (l.plus ? 1 : 0)) * 6 * (b.drift || 1) * l.tm * l.air) * 5), 150]]; }
  function chips(slot, p) {
    const TR = { lob: '山なり', line: '直進', side: '回り込み', gemini: '左右／前後', delta: '三角', twin: '左右に設置', self: '自分の足元', up: '頭上' };
    if (slot === 'body') return [p.kind + (p.style ? '・' + p.style : ''), p.airDash ? '空中ダッシュ ' + p.airDash + '回' + (p.ang > 0 ? '（斜め下）' : p.ang < 0 ? '（斜め上）' : '') : '多段ジャンプ ' + p.airJump + '回', '装甲 ' + Math.round(100 / p.def), 'がまん ' + p.poise, '体当たり ' + HG.TACKLE[p.atk].name];
    if (slot === 'main') return p.type === 'arm' ? ['威力 ' + HG.D(p.dmg) + '×' + p.cnt + (p.cntA !== p.cnt || p.a.dmg !== p.dmg ? '（空中 ' + HG.D(p.a.dmg) + '×' + p.cntA + '）' : ''), '射程 ' + (!p.rng ? '長い' : p.rng < 7 ? 'とても短い' : p.rng < 14 ? '短い' : '中'), 'リロード ' + p.cd.toFixed(2) + '秒', 'ダウン力 ' + rank(p.poise * p.cnt, [15, 32, 60, 95]), '追尾 ' + rank(p.homing, [0.1, 0.6, 1.4, 2.4])] : ['独自', '威力 ' + HG.D(p.dmg), 'リロード ' + p.cd + '秒'];
    if (slot === 'sub') return p.type === 'arm' ? [TR[p.tr], '爆風 ' + HG.FX[p.fx].t, '威力 ' + HG.D(p.dmg) + (p.n > 1 || p.twice ? '×' + (p.twice ? 2 : p.n) : '') + (p.A && p.A.dmg !== p.dmg ? '（空中 ' + HG.D(p.A.dmg) + '）' : ''), 'リロード ' + p.cd.toFixed(1) + '秒'] : ['独自', '威力 ' + HG.D(p.dmg), 'リロード ' + p.cd + '秒'];
    if (slot === 'back') return p.type === 'pod' ? ['同時に ' + p.max + '発まで', '爆風 ' + HG.FX[p.fx].t, '威力 ' + HG.D(p.dmg)] : ['独自', '再使用 ' + p.cd + '秒', p.dur ? '持続 ' + p.dur + '秒' : '即時'];
    return ['地上速度 ' + Math.round(p.speed * 10), '加速 ' + p.accel, '跳躍 ' + Math.round(p.jump * 10), '着地の隙 ' + (p.land < 0.7 ? '小' : p.land > 1.1 ? '大' : '中')].concat(p.tm !== 1 || p.dm !== 1 ? ['空中移動 ' + Math.round(p.tm * p.dm * 100) + '%'] : []);
  }
  function garage(opt) {
    const one = opt.free ? 'freeLo' : 'lo', un = opt.free ? null : HG.unlockedAt(save.prog, save.cups); let key = gar && gar.opt && gar.opt.sides === opt.sides && opt.sides ? gar.key : one;
    if (opt.ban) HG.SLOTS.forEach(k => { const fit = p => !opt.ban(k, p.id) && (!un || un[k].includes(p.id) || (opt.lend && opt.lend(k, p.id))); if (!fit(HG.part(k, save[one][k]))) { const q = HG.PARTS[k].find(fit); if (q) save[one][k] = q.id; } });
    gar = { opt, slot: (gar && gar.slot) || 'body', key }; view.demo = false; const s = screen('garage', 'garage'), stage = el('div', 'gstage'), sp = el('div', 'spec'), panel = el('div', 'gpanel'), rows = el('div', 'tabs5'), list = el('div', 'pl5'), info = el('div', 'pinfo'), tools = el('div', 'tools'), foot = el('div', 'foot'), rb = {};
    const bars = spec(save[key]).map(([n, v, m]) => { const r = el('div', 'sp'), i = el('i'), b = el('b', '', v), d = el('em'); const w = el('u'); w.appendChild(i); i.style.width = Math.min(100, (100 * v) / m) + '%'; r.append(el('span', '', n), w, b, d); sp.appendChild(r); return { i, b, d, v }; });
    const nm = el('div', 'gname'), top = el('div', 'gtop'); stage.append(sp, nm); let px = null, open = null;
    stage.addEventListener('pointerdown', e => { px = PX(e); try { stage.setPointerCapture(e.pointerId); } catch (x) { /* 合成イベント */ } }); stage.addEventListener('pointermove', e => { if (px !== null) { view.drag((PX(e) - px) / 260); px = PX(e); } }); ['pointerup', 'pointercancel'].forEach(n => stage.addEventListener(n, () => { px = null; }));
    const have = (k, p) => !un || key !== one || un[k].includes(p.id) || (opt.lend && opt.lend(k, p.id)), why = (k, p) => (key === one && opt.ban ? opt.ban(k, p.id) : null), fresh = (k, p) => !opt.free && !save.tried.includes(k + ':' + p.id), hue = p => (p.color ? p.color : HG.LOOK[p.id] ? HG.LOOK[p.id].A : 0x8899bb).toString(16).padStart(6, '0');
    const refresh = () => {
      const lo = save[key], S = gar.slot, p = HG.part(S, lo[S]); HG.SLOTS.forEach(k => { const q = HG.part(k, lo[k]); rb[k].classList.toggle('on', k === S); rb[k].querySelector('b').textContent = q.name; rb[k].classList.toggle('new', fresh(k, q)); });
      spec(lo).forEach(([, v, m], i) => { const q = bars[i], df = v - q.v; q.i.style.width = Math.min(100, (100 * v) / m) + '%'; q.b.textContent = v; if (df) { q.d.textContent = (df > 0 ? '+' : '') + df; q.d.className = ''; void q.d.offsetWidth; q.d.className = df > 0 ? 'up' : 'dn'; } q.v = v; });
      nm.textContent = ''; nm.append(el('small', '', HG.SLOT_NAMES[S]), el('b', '', p.name)); info.textContent = ''; info.append(el('b', '', p.name), el('span', '', p.desc)); const q = el('div', 'chips'); chips(S, p).forEach(x => q.appendChild(el('i', '', x))); info.appendChild(q);
      if (open) open.querySelectorAll('.pi').forEach(c => c.classList.toggle('on', c.dataset.id === lo[S]));
    };
    const shut = () => {};
    const ORD = ['body', 'main', 'sub', 'back', 'legs'];
    /* 候補の一覧。選ぶとすぐ機体に付く */
    const pick = k => {
      gar.slot = k; list.textContent = ''; let kd = '', no = 0;
      if (extra.childElementCount) list.appendChild(extra);
      HG.PARTS[k].forEach(p => {
        const y = why(k, p); if (y === 'hide') return; if (!have(k, p)) { no++; return; } if (k === 'body' && p.kind !== kd) { kd = p.kind; list.appendChild(el('h4', 'pk0', kd)); }
        const h = have(k, p), ok = h && !y, put = () => { if (!ok || save[key][k] === p.id) return; save[key][k] = p.id; persist(); A.sfx('ui'); refresh(); }, c = btn('', put, 'pi' + (ok ? '' : ' locked') + (ok && fresh(k, p) ? ' new' : ''));
        c.textContent = ''; c.dataset.id = ok ? p.id : ''; c.disabled = !ok; c.style.setProperty('--pc', '#' + hue(p)); c.append(el('b', '', h ? p.name : '？？？')); if (h && p.style) c.appendChild(el('small', 'sty', p.style)); if (y) c.appendChild(el('small', '', '使用済み')); if (ok) c.addEventListener('focus', () => { if (isKb()) put(); }); list.appendChild(c);
      });
      if (no) list.appendChild(el('p', 'pk9', 'まだ手に入れていない部位　' + no + '種')); refresh(); const on = list.querySelector('.pi.on'); list.scrollTop = on ? on.offsetTop - list.clientHeight / 2 + 20 : 0;
    };
    open = list; const extra = el('div', 'gex');
    const step = (label, get, set) => { const r = el('div', 'rw st0'), v = el('b', '', get()), mv = d => () => { set(d); persist(); v.textContent = get(); }; r.append(el('small', '', label), btn('◀', mv(-1), 'btn small'), v, btn('▶', mv(1), 'btn small')); return r; };
    const fill = () => {
      shut(); rows.textContent = ''; extra.textContent = ''; top.textContent = ''; gar.key = key;
      if (opt.head || opt.foe) { const f = el('div', 'gh0'); if (opt.sides) { (opt.sides === 'duo' ? [[one, '1P'], ['mateLo', '味方'], ['foeLo', '敵1'], ['foe2Lo', '敵2']] : [[one, '1P　' + save.name], ['foeLo', '2P　' + NM(opt.foe.name)]]).forEach(([k, n]) => f.appendChild(btn(n, () => { key = k; fill(); }, 'btn small sd' + (key === k ? ' on' : '')))); } if (opt.head) f.appendChild(el('span', '', opt.head)); top.appendChild(f); }
      ORD.forEach(k => { const r = btn('', () => pick(k), 'rw'); r.textContent = ''; r.append(icon(k), el('small', '', HG.SLOT_NAMES[k]), el('b')); rb[k] = r; rows.appendChild(r); });
      if (opt.sides && (key === 'foeLo' || key === 'foe2Lo')) { extra.appendChild(step('相手の強さ', () => 'Lv.' + save.lv + '　' + LVNOTE[save.lv - 1], d => { save.lv = Math.max(1, Math.min(10, save.lv + d)); })); if (opt.sides === 'free') extra.appendChild(step('戦い方', () => TRM[tr.mode], d => { tr.mode = (tr.mode + d + TRM.length) % TRM.length; })); }
      if (key === 'mateLo') extra.appendChild(step('味方の強さ', () => (vq.mate ? 'Lv.' + vq.mate + '　' + LVNOTE[vq.mate - 1] : '相手と同じ'), d => { vq.mate = (vq.mate + d + 11) % 11; }));
      if (opt.sides && opt.sides !== 'free' && key !== one) { const W = vq.who; extra.appendChild(step('登場人物', () => (W[key] < 0 ? '指定なし' : NM(HG.BATTLES[W[key]].foe.name)), d => { const n = Math.max(1, Math.min(HG.BATTLES.length, save.prog + 1)); W[key] = ((W[key] + 1 + d + n + 1) % (n + 1)) - 1; if (W[key] >= 0) { save[key] = Object.assign({}, HG.BATTLES[W[key]].foe.loadout); persist(); refresh(); } })); }
      if (opt.sides && opt.sides !== 'free') extra.appendChild(step('HPハンデ', () => vq.hp[key] + '%', d => { vq.hp[key] = Math.max(25, Math.min(200, vq.hp[key] + d * 25)); }));
      pick(gar.slot);
    };
    const sets = () => { const w = win('セット'), m = modal(w), d = () => { w.b.textContent = ''; [0, 1, 2].forEach(i => { const h = save.presets[i], can = h && HG.SLOTS.every(k => { const p = HG.part(k, h[k]); return have(k, p) && !why(k, p); }), r = el('div', 'rw st1'); r.append(el('b', '', 'セット' + (i + 1) + '　' + (h ? HG.part('body', h.body).name + '・' + HG.part('main', h.main).name : '空き'))); const l = btn('呼び出す', () => { save[key] = Object.assign({}, h); persist(); refresh(); m.shut(); }, 'btn small'); l.disabled = !can; r.append(l, btn('保存', () => { save.presets[i] = Object.assign({}, save[key]); persist(); d(); }, 'btn small ghost')); w.b.appendChild(r); }); w.b.appendChild(btn('閉じる', () => m.shut(), 'btn back')); }; d(); };
    const zoom = btn('拡大', () => { const z = s.classList.toggle('zoom'); zoom.lastChild.textContent = z ? 'もどす' : '拡大'; }, 'btn small'); tools.append(btn('試し撃ち', () => testFire(opt, key), 'btn small', 'main'), zoom, btn('セット', sets, 'btn small'));
    foot.appendChild(btn(opt.backLabel || (opt.go ? 'もどる' : '閉じる'), opt.back, 'btn back')); if (opt.go) foot.appendChild(btn('バトル開始', opt.go, 'btn primary go', 'dash'));
    const gf = el('div', 'gf'); gf.append(tools, foot); panel.append(top, rows, info, list, gf); s.append(stage, panel); fill(); if (isKb()) rb[gar.slot].focus(); A.music('title');
  }
  const LVNOTE = ['ほとんど攻撃しない', 'ときどき撃つ', 'ゆっくり', '少し手ごたえ', '避けはじめる', 'しっかり狙う', '手ごわい', 'かなり強い', '上級者向け', '最強'];

  /* ---------- 説明・設定・セーブ ---------- */
  function options() {
    const s = screen('map', 'sheet'), top = el('div', 'topbar'); top.append(btn('もどる', () => busy(menu), 'btn small back'), el('h2', '', 'オプション')); s.appendChild(top); const again = () => { const y = s.scrollTop; options(); ui.firstChild.scrollTop = y; };
    const sec = t => { const b = el('section', 'chap'); b.appendChild(el('h3', '', t)); s.appendChild(b); return b; }, pick = (label, k, items, note, fn) => { const q = sec(label), r = el('div', 'choices'); items.forEach(([v, n]) => r.appendChild(btn(n, () => { save[k] = v; persist(); if (fn) fn(v); again(); }, 'btn small' + (save[k] === v ? ' on' : '')))); q.appendChild(r); if (note) q.appendChild(el('p', 'note', note)); return q; };
    pick('サウンド', 'mute', [[false, 'ON'], [true, 'OFF']], '', v => A.setMute(v)); pick('カメラアングル', 'cam', [[0, '近い'], [1, 'ふつう'], [2, '遠い']], '対戦中のカメラの距離です。'); pick('文字の速さ', 'txt', [1, 2, 3, 4, 5].map(n => [n, String(n)]), '会話の文字の速さです。5が最も速くなります。'); pick('ダメージの数字', 'num', [[false, '出さない'], [true, '出す']], '当てたダメージを、機体の上に数字で出します。フリーバトルでは常に出ます。');
    pick('画質', 'gq', [['auto', '自動'], ['high', '高'], ['mid', '標準'], ['low', '軽量']], '自動は、動きが重いときに解像度などを下げます。端末が熱くなるときは「軽量」を選んでください。', v => view.setQuality(v));
    sec('画面の向き').append(landBtn(), el('p', 'note', '「横画面にする」を押すと、縦に持ったままでもゲームが横向きになります。端末の上側が左にくるように倒して遊びます。端末の自動回転で横にしたときは、このボタンを使わなくても横画面になります。')); const af = sec('自動射撃'); af.append(autoBtn(), el('p', 'note', 'ONにすると、スティックを離して立ち止まったとき、射程内の相手を自動で撃ちます。射撃ボタンでいつでも撃てます。レールランスとブーストブレードは、撃つと隙ができるため手動です。'));
    const c = sec('操作'), tb = el('table'); [['操作', 'タッチ', 'キー'], ['移動', '左側を指でドラッグ', 'WASD／矢印'], ['ガン（右腕）', '押しっぱなしで連射', 'J または Z'], ['ボム（左腕）', '長押しで照準を移動、離して投げる', 'K または X'], ['ポッド（背中）', 'ボタン。ポッドは入力方向へ射出', 'L または C'], ['体当たり', '突進中は無敵。外すと隙', 'Shift または V'], ['ジャンプ', '長押しで高く', 'スペース'], ['空中ダッシュ', '空中で方向＋跳ぶ', '空中でスペース'], ['標的の切り替え', '2on2で「標的」ボタン', 'Q または Tab'], ['一時停止', '右上のボタン', 'Esc']].forEach((r, i) => { const tr = el('tr'); r.forEach(x => tr.appendChild(el(i ? 'td' : 'th', '', x))); tb.appendChild(tr); });
    c.append(tb, el('p', 'note', '攻撃を当てて衝撃ゲージ（黄）を満たすと相手はダウンします。ダウン中は連打で早く起き上がれます。起き上がった直後（REBOOT）は無敵です。射撃中は足が止まり、着地にも隙ができるので、相手の射撃や着地を狙うのがコツです。90秒で時間切れのときは残りHPの割合で判定します。'));
    const v = sec('セーブデータ'); v.appendChild(el('p', 'note', '進行はこの端末に自動で保存します。下のコードは、いま選んでいるデータ' + (slotNo + 1) + '（' + save.name + '）のものです。端末を変えるときに使えます。')); const ta = el('textarea'); ta.value = saveCode(); ta.rows = 3; ta.id = 'code'; const msg = el('p', 'note'), row = el('div', 'choices');
    row.append(btn('コピー', () => { const fail = () => { ta.select(); msg.textContent = 'コードを長押しでコピーしてください'; }; if (!navigator.clipboard) return fail(); navigator.clipboard.writeText(ta.value).then(() => { msg.textContent = 'コピーしました'; }, fail); }, 'btn small'), btn('このコードで復元', () => { const d = readCode(ta.value); if (!d) { msg.textContent = 'コードを読み取れません'; return; } d.used = true; useSlot(slotNo, d); msg.textContent = '復元しました（' + save.prog + '勝まで）'; }, 'btn small'));
    const del = el('div', 'choices'); [0, 1, 2].forEach(n => { const d = readSlot(n); let arm = 0; const b = btn('データ' + (n + 1) + (d ? '（' + d.name + '）を消す' : '（空き）'), () => { if (++arm === 1) { b.lastChild.textContent = '本当に消しますか？'; return; } if (arm === 2) { b.lastChild.textContent = 'もう一度押すと消えます'; return; } sset(skey(n), JSON.stringify(sanitize(null))); if (n === slotNo) useSlot(n, sanitize(null)); again(); }, 'btn small danger'); b.disabled = !d; del.appendChild(b); }); v.append(ta, row, msg, del);
  }

  /* ---------- 入力 ---------- */
  const held = new Set(), edge = new Set(), stick = { id: null, ox: 0, oy: 0, x: 0, y: 0 };
  const KEYS = { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', KeyJ: 'main', KeyZ: 'main', KeyK: 'sub', KeyX: 'sub', KeyL: 'back', KeyC: 'back', Space: 'jump', ShiftLeft: 'atk', ShiftRight: 'atk', KeyI: 'atk', KeyV: 'atk', KeyQ: 'swap', Tab: 'swap' };
  /* キーボードで遊んでいるあいだは、画面のボタンにキー名を出す。指で触れたら消す */
  const KEYCAP = { main: 'J / Z', sub: 'K / X', back: 'L / C', jump: 'スペース', atk: 'Shift / V', pause: 'Esc' }, KEYHELP = [['W A S D ／ 矢印', '移動'], ['J ／ Z', '射撃'], ['K ／ X', 'ボム（長押しで照準）'], ['L ／ C', 'ポッド'], ['スペース', '跳ぶ（空中で方向＋もう一度＝空中ダッシュ）'], ['Shift ／ V', '体当たり'], ['Q ／ Tab', '標的の切り替え（2on2）'], ['Esc', '一時停止']];
  const kbd = on => document.body.classList.toggle('kb', on), isKb = () => document.body.classList.contains('kb');
  kbd(!!(g.matchMedia && g.matchMedia('(hover:hover) and (pointer:fine)').matches));
  g.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') kbd(false); else if (e.pointerType === 'mouse') kbd(true); }, true);
  function navKey(e) {
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement && document.activeElement.tagName) || mode === 'load') return; const root = ui.querySelector('.modal:last-of-type') || ui, a = KEYS[e.code], all = [...root.querySelectorAll('button')].filter(b => !b.disabled && b.offsetWidth && !b.classList.contains('act')), cur = all.includes(document.activeElement) ? document.activeElement : null;
    if (e.code === 'Escape' || e.code === 'Backspace') { const b = all.filter(q => q.classList.contains('back')).pop(); if (b) { e.preventDefault(); b.click(); } return; }
    if (mode === 'title' && (e.code === 'Enter' || a)) { e.preventDefault(); if (!e.repeat) ui.firstChild.click(); return; }
    if (mode === 'talk' && (e.code === 'Enter' || a === 'main' || a === 'jump')) { e.preventDefault(); if (!e.repeat) ui.firstChild.click(); return; }
    if (a === 'main' || a === 'jump' || (e.code === 'Enter' && !cur)) { const q = cur || all.find(b => b.matches('.sel')) || all.find(b => b.matches('.primary')); if (q) { e.preventDefault(); if (!e.repeat) q.click(); } return; }
    const V = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[a]; if (!V || !all.length) return; e.preventDefault(); const R0 = b => b.getBoundingClientRect(); if (!cur) return (all.find(b => b.matches('.sel,.on,.primary')) || all[0]).focus();
    const c = R0(cur), cx = (c.left + c.right) / 2, cy = (c.top + c.bottom) / 2; let best = null, bd = 1e9; all.forEach(b => { if (b === cur) return; const r = R0(b), dx = (r.left + r.right) / 2 - cx, dy = (r.top + r.bottom) / 2 - cy, f = dx * V[0] + dy * V[1]; if (f < 4) return; const d = f + Math.abs(dx * V[1] + dy * V[0]) * 2.2; if (d < bd) { bd = d; best = b; } }); if (best) best.focus();
  }
  g.addEventListener('keydown', e => { if (KEYS[e.code]) kbd(true); if (mode === 'field' && fd && !ui.querySelector('.modal')) { const a = KEYS[e.code]; if (fd.talk) { if (ui.querySelector('.fcho')) return navKey(e); if (a === 'main' || a === 'jump' || e.code === 'Enter') { e.preventDefault(); if (!e.repeat && fd.next) fd.next(); } return; } if (e.code === 'Escape') { e.preventDefault(); return pmenu(field); } if (e.code === 'Enter' || a === 'jump') { e.preventDefault(); if (!e.repeat) edge.add('main'); return; } if (a) { e.preventDefault(); if (!e.repeat) edge.add(a); held.add(a); } return; }
    if (!fight || fight.paused && e.code !== 'Escape') return navKey(e); if (fight.vs > 0) { if (fight.vs > 0.3 && fight.vs < 90) fight.vs = 0.3; return; } if (e.code === 'Escape') return pause(); const a = KEYS[e.code]; if (!a) return; e.preventDefault(); if (!e.repeat) edge.add(a); held.add(a); });
  g.addEventListener('keyup', e => { const a = KEYS[e.code]; if (a) held.delete(a); });
  g.addEventListener('blur', () => held.clear());
  document.addEventListener('visibilitychange', () => { if (document.hidden && fight && !fight.paused) pause(); });
  /* 自動射撃: 射程内で見通せるときだけ撃つ。立ち止まる武器と突進する武器は手動 */
  function autoFire() {
    if (!save.afire || !fight || Math.hypot(stick.x, stick.y) > 0.25 || ['up', 'down', 'left', 'right', 'sub'].some(k => held.has(k))) return false; const bt = fight.bt, a = bt.robots[0], e = bt.foe(0), w = a.p.main, t = bt.targetOf(a);
    return !w.manual && w.type !== 'blade' && !bt.invincible(e) && Math.hypot(t.x - a.x, t.z - a.z) < HG.REACH[w.id] && (w.type === 'disc' || w.over || bt.los(a, t));
  }
  function autoBtn() { const l = () => '自動射撃：' + (save.afire ? 'ON' : 'OFF'), b = btn(l(), () => { save.afire = !save.afire; persist(); b.lastChild.textContent = l(); b.classList.toggle('on', save.afire); }, 'btn' + (save.afire ? ' on' : '')); return b; }
  function readInput() {
    const sx = (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0) + stick.x, sy = (held.has('down') ? 1 : 0) - (held.has('up') ? 1 : 0) + stick.y, y = view.inputYaw === undefined ? view.yaw : view.inputYaw, fx = Math.sin(y), fz = Math.cos(y), has = a => held.has(a) || edge.has(a);
    /* 動けない一瞬に押した体当たりは、0.25秒だけ覚えておく */
    const me = fight.bt.robots[0], now = fight.bt.elapsed; if (edge.has('atk')) fight.atkAt = now; else if (me.atk) fight.atkAt = -9; const wantAtk = now - (fight.atkAt === undefined ? -9 : fight.atkAt) < 0.25 && me.state !== 'down' && !me.cube;
    if (edge.delete('swap') && fight.bt.duo) fight.bt.swapTarget(0);
    const inp = { x: -fx * sy - fz * sx, z: -fz * sy + fx * sx, main: has('main') || autoFire(), jump: edge.has('jump'), jumpHeld: held.has('jump'), dash: false, atk: wantAtk, subHold: has('sub'), sub: false, back: has('back'), mash: edge.size > 0 }; edge.clear(); return inp;
  }
  function controls() {
    const pad = el('div', 'pad'), zone = el('div', 'stick'), base = el('div', 'base'), knob = el('div', 'knob'); base.appendChild(knob); zone.appendChild(base);
    const end = e => { if (e.pointerId !== stick.id) return; stick.id = null; stick.x = stick.y = 0; knob.style.transform = ''; base.style.left = base.style.top = ''; base.classList.remove('on'); };
    zone.addEventListener('pointerdown', e => { e.preventDefault(); A.init(); const r = zone.getBoundingClientRect(), tn = turned(); stick.id = e.pointerId; stick.ox = PX(e); stick.oy = PY(e); base.style.left = PX(e) - (tn ? r.top : r.left) + 'px'; base.style.top = PY(e) - (tn ? g.innerWidth - r.right : r.top) + 'px'; base.classList.add('on'); try { zone.setPointerCapture(e.pointerId); } catch (x) { /* 合成イベント */ } });
    zone.addEventListener('pointermove', e => { if (e.pointerId !== stick.id) return; const dx = PX(e) - stick.ox, dy = PY(e) - stick.oy, d = Math.hypot(dx, dy), k = d > 46 ? 46 / d : 1; knob.style.transform = `translate(${dx * k}px,${dy * k}px)`; stick.x = d < 7 ? 0 : (dx * k) / 46; stick.y = d < 7 ? 0 : (dy * k) / 46; });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => zone.addEventListener(n, end)); pad.appendChild(zone);
    const wasd = el('div', 'wasd'), W = {}; [['up', 'W', '↑'], ['left', 'A', '←'], ['down', 'S', '↓'], ['right', 'D', '→']].forEach(([a, t, r]) => { const q = el('div', 'kc k-' + a); q.append(el('b', '', t), el('i', '', r)); wasd.appendChild(q); W[a] = q; }); wasd.appendChild(el('span', '', '移動')); zone.appendChild(wasd);
    const B = {};
    [['main', 'ガン', 'main'], ['sub', 'ボム', 'sub'], ['back', 'ポッド', 'back'], ['jump', '跳ぶ', 'jump'], ['atk', '体当たり', 'dash']].forEach(([a, label, ic]) => {
      const b = el('div', 'act ' + a), sm = el('small'); b.append(icon(ic), el('b', '', label), sm, el('span', 'kc', KEYCAP[a]));
      b.addEventListener('pointerdown', e => { e.preventDefault(); A.init(); held.add(a); edge.add(a); b.classList.add('down'); try { b.setPointerCapture(e.pointerId); } catch (x) { /* 合成イベント */ } }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => b.addEventListener(n, () => { held.delete(a); b.classList.remove('down'); })); pad.appendChild(b); B[a] = { el: b, sm, lb: b.children[1] };
    });
    return { pad, buttons: B, keys: W };
  }

  /* ---------- 対戦 ---------- */
  /* 対戦の始まり: 相手と自分のカットインをぶつける。タップで飛ばせる */
  function versus(f) {
    const W0 = VW(), H0 = VH(), me = 'sora', you = f.cfg.who || 'kuro', v = el('div', 'vsc'), W = W0, H = H0 / 2, P = HG.PEOPLE;
    [[you, NM(f.cfg.foeName || P[you].name), 'up'], [me, NM(P.sora.name), 'lo']].forEach(([k, n, c]) => { const h = el('div', 'vh ' + c), t = el('div', 'vn'); t.append(el('small', '', c === 'up' ? '相手' : 'あなた'), el('b', '', n)); h.append(HG.cutImg(k, W, H * 1.16), t); v.appendChild(h); });
    v.appendChild(el('i', 'vl')); v.appendChild(el('b', 'vv', 'VS')); v.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (f.vs > 0.3 && f.vs < 90) f.vs = 0.3; });
    v.style.setProperty('--va', (-Math.atan2(H0 * 0.08, W0) * 57.2958).toFixed(2) + 'deg'); f.vs = 99; f.vsEl = v; const on = () => { if (f.vs === 99) { f.vs = 2.1; v.classList.add('on'); A.sfx('go'); } };
    Promise.all([HG.cutLoad(me), HG.cutLoad(you)]).then(on); setTimeout(on, 1500); return v;
  }
  /* 決着: 勝った側のカットインを帯で見せる */
  function finish(f, who) { const d = el('div', 'fcut'), h = Math.min(VH() * 0.3, 300); d.style.height = h + 'px'; d.appendChild(HG.cutImg(who, VW(), h)); f.banner.style.top = 'calc(20% + ' + Math.round(h * 0.84) + 'px)'; ui.querySelector('.hud').insertBefore(d, f.banner); }
  function startBattle(cfg) {
    busy(() => {
      held.clear(); edge.clear(); stick.id = null; stick.x = stick.y = 0;
      const bt = new HG.Battle({ arena: cfg.arena, time: cfg.time, a: { loadout: cfg.loadout, level: 0.5, assist: true, hpMul: cfg.hpMe || 1 }, b: cfg.foe, a2: cfg.mate, b2: cfg.foe2, seed: (Math.random() * 1e9) | 0, ready: cfg.train ? 0.4 : 2.3, launch: !cfg.train, train: cfg.train }), s = screen('battle', 'hud');
      /* HPは機体の足元に付いて動く */
      const bar = (name, side, nm) => { const w = el('div', 'tag ' + side), hp = el('div', 'hp'), gh = el('i', 'gh'), fl = el('i', 'fl'), nu = el('span'), st = el('div', 'stg'), sf = el('i'), l = el('div', 'tl'), em = el('em'); hp.append(gh, fl); st.appendChild(sf); l.append(el('b', '', name), nu); w.append(l, em); const box = el('div', 'tg ' + side); box.append(el('b', '', nm || name), st, hp); return { w, gh, fl, nu, sf, st, em, g: 100, box }; };
      const duo = !!cfg.mate, me = bar('1P', 'me', NM(HG.PEOPLE.sora.name)), you = bar(duo ? '敵1' : '2P', 'foe', duo ? '敵1' : NM(cfg.foeName || '相手')), tags = duo ? [me, you, bar('味方', 'me m2'), bar('敵2', 'foe')] : [me, you], clock = el('div', 'clock'), top = el('div', 'gauges'); const gl = el('div', 'gs'), gr = el('div', 'gs r'); tags.forEach((u, i) => (i % 2 ? gr : gl).append(u.box)); top.append(gl, clock, gr); s.append(...tags.map(u => u.w)); if (!cfg.train && !cfg.hpMe) { HG.SLOTS.forEach(k => { const q = k + ':' + cfg.loadout[k]; if (!save.tried.includes(q)) save.tried.push(q); }); persist(); }
      const ret = $('#ret').content.firstElementChild.cloneNode(true), banner = el('div', 'banner'), ctl = controls(), hurt = el('div', 'hurt');
      const mash = el('div', 'mash', '連打で早く起き上がる'), pb = btn('', pause, 'pause', 'pause'); pb.appendChild(el('span', 'kc', KEYCAP.pause)); s.append(hurt, ret, mash, top, pb, banner, ctl.pad); if (duo) { const sw = btn('標的', () => {}, 'swap', 'land'); sw.addEventListener('pointerdown', e => { e.preventDefault(); edge.add('swap'); }); sw.appendChild(el('span', 'kc', 'Q')); s.appendChild(sw); s.classList.add('duo'); }
      view.demo = false; view.show = -1; view.pad = portraitUI() ? PADH / VH() : 0; view.camK = [0.84, 1, 1.22][save.cam]; view.dmg = save.num || !!cfg.train; view.setBattle(bt, arenaKey(cfg.arena));
      const tp = cfg.train ? trainPanel(s, bt) : null;
      fight = { tp, bt, cfg, tags, clock, banner, ret, hurt, mash, stop: 0, buttons: ctl.buttons, keys: ctl.keys, paused: false, endT: 0, bannerT: 0, acc: 0 }; last = null; if (!cfg.train) s.appendChild(versus(fight)); A.music(cfg.boss ? 'boss' : 'battle');
    }, [cfg.loadout, cfg.foe, cfg.mate, cfg.foe2].filter(Boolean).map(q => q.loadout || q));
  }
  function trainPanel(s, bt) {
    const p = el('div', 'tpan'), row = el('div', 'tr1'), v = {}; [['c', '連続'], ['m', '最大'], ['s', '毎秒'], ['d', '距離']].forEach(([k, n]) => { const w = el('span'), b = el('b', '', '0'); w.append(el('small', '', n), b); row.appendChild(w); v[k] = b; });
    const sel = (label, items, cur, set) => { const w = el('label'), q = el('select'); items.forEach(([id, n]) => { const o = el('option', '', n); o.value = id; q.appendChild(o); }); q.value = cur; q.addEventListener('change', () => { set(q.value); q.blur(); }); q.addEventListener('keydown', e => e.stopPropagation()); w.append(el('small', '', label), q); return w; };
    const eq = (i, k) => id => { const r = bt.robots[i], lo = Object.assign({}, r.loadout, { [k]: id }); bt.equip(r, lo); r.cdMain = r.cdSub = r.cdBack = 0.2; r.burst = 0; r.pat = null; bt.refill(r); if (i === 0) { save.freeLo[k] = id; persist(); } else { save.foeLo[k] = id; persist(); } };
    const ls = k => HG.PARTS[k].map(x => [x.id, x.name]), g2 = el('div', 'tr2'); g2.append(sel('ガン', ls('main'), bt.robots[0].loadout.main, eq(0, 'main')), sel('ボム', ls('sub'), bt.robots[0].loadout.sub, eq(0, 'sub')), sel('ポッド', ls('back'), bt.robots[0].loadout.back, eq(0, 'back')), sel('ボディ', ls('body'), bt.robots[0].loadout.body, eq(0, 'body')), sel('脚', ls('legs'), bt.robots[0].loadout.legs, eq(0, 'legs')), sel('相手の動き', TRM.map((n, i) => [String(i), n]), String(tr.mode), x => { tr.mode = +x; }));
    const t = btn('持ち替え ▲', () => { p.classList.toggle('shut'); t.lastChild.textContent = p.classList.contains('shut') ? '持ち替え ▼' : '持ち替え ▲'; }, 'btn small'); if (portraitUI() || VH() < 520) { p.classList.add('shut'); t.lastChild.textContent = '持ち替え ▼'; }
    row.appendChild(t); p.append(row, g2); s.appendChild(p); return { v, c: 0, m: 0, last: -9, log: [] };
  }
  function trainTick(f) {
    const q = f.tp, bt = f.bt, [a, e] = bt.robots; if (bt.elapsed - q.last > 1.6) q.c = 0; q.log = q.log.filter(x => bt.elapsed - x[0] < 3);
    const set = (k, x) => { if (q.v[k].textContent !== x) q.v[k].textContent = x; }; set('c', String(HG.D(q.c))); set('m', String(HG.D(q.m))); set('s', String(HG.D(q.log.reduce((n, x) => n + x[1], 0) / 3))); set('d', Math.hypot(a.x - e.x, a.z - e.z).toFixed(1));
  }
  function say(f, t, sec, cls) { f.banner.textContent = t; f.banner.className = 'banner ' + (cls || ''); void f.banner.offsetWidth; f.banner.classList.add('go'); f.bannerT = sec; }
  function pause() {
    if (!fight || fight.bt.over) return; if (fight.paused) { fight.paused = false; const o = ui.querySelector('.modal'); if (o) o.remove(); return; }
    fight.paused = true; held.clear(); edge.clear(); const f = fight, m = el('div', 'modal'), b = el('div', 'box');
    const kt = el('table', 'keys'); KEYHELP.forEach(r => { const tr = el('tr'); tr.append(el('th', '', r[0]), el('td', '', r[1])); kt.appendChild(tr); });
    b.append(el('h2', '', '一時停止'), kt, btn('つづける', () => { f.paused = false; m.remove(); }, 'btn primary'), autoBtn(), landBtn(), ...(f.cfg.menu || [['構成を変えてやり直す', f.cfg.retry], ['撤退する', f.cfg.quit]]).map(([n, fn]) => btn(n, () => { fight = null; fn(); }))); m.appendChild(b); ui.appendChild(m);
  }
  function result(r) { if (r.reward && !r.shown) return rewards(r); return result1(r); }
  /* 手に入れた部品を、機体に付けて1つずつ見せる */
  function rewards(r) {
    const L = []; Object.entries(r.reward).forEach(([k, ids]) => ids.forEach(id => L.push([k, id]))); let i = 0; const keep = last;
    const show = () => { if (i >= L.length && r.done) return r.done(); if (i >= L.length) { last = keep; return busy(() => { view.drop(); last = null; result1(Object.assign({ shown: true }, r)); }); } const [k, id] = L[i++], p = HG.part(k, id); gar = { lo: Object.assign({}, save.lo, { [k]: id }), slot: k }; view.demo = false; const s = screen('reward', 'foei rw0'), w = win(HG.SLOT_NAMES[k]), c = el('div', 'chips'); chips(k, p).forEach(x => c.appendChild(el('i', '', x))); w.b.append(el('p', 'gt', '「' + p.name + '」を手に入れた！'), el('p', 'note', p.desc), c, btn(i < L.length ? '次へ（' + i + ' / ' + L.length + '）' : '閉じる', show, 'btn primary')); if (i === 1 && L.length > 3) w.b.append(btn('残りをまとめて受け取る', () => { i = L.length; show(); }, 'btn small')); s.appendChild(w); A.sfx('reboot'); if (isKb()) w.querySelector('.primary').focus(); };
    busy(show);
  }
  function result1(r) {
    const s = screen('result', 'result'), b = el('div', 'box'); back = null; b.appendChild(el('h1', r.draw ? 'lose' : r.win ? 'win' : 'lose', r.draw ? 'DRAW' : r.win ? 'WIN' : 'LOSE'));
    if (r.score) { const q = el('div', 'score'); q.append(el('span', '', 'この対戦　' + r.score + '点'), el('b', r.medal ? 'md' + r.medal : '', '平均　' + r.avg + '点' + (r.medal ? '　' + MEDAL[r.medal] : ''))); b.appendChild(q); }
    if (r.tally) b.appendChild(el('p', 'tally', r.tally));
    if (r.reward) { const g3 = el('div', 'gots'); b.append(el('p', '', '新しいパーツを入手'), g3); Object.entries(r.reward).forEach(([k, ids]) => ids.forEach(id => { const d = el('div', 'got'), p = HG.part(k, id), w = el('span'); w.append(el('small', '', HG.SLOT_NAMES[k]), el('b', '', p.name)); d.append(icon(k), w); g3.appendChild(d); })); } else if (!r.win && !r.vs) b.appendChild(el('p', '', '構成を組み替えて再挑戦できます。相手の脚とボディに注目してください。'));
    if (r.next) b.appendChild(btn(r.nextLabel || '次の対戦へ', r.next, 'btn primary big')); if (r.retry) b.appendChild(btn(r.win ? 'もう一度戦う' : '再挑戦する', r.retry, r.next ? 'btn big' : 'btn primary big')); if (r.again) b.appendChild(btn('もう一度遊ぶ', r.again, r.next ? 'btn big' : 'btn primary big')); if (!r.win && !r.vs && save.lv > 1) b.appendChild(btn('Lv.' + (save.lv - 1) + ' に下げて再挑戦', () => { save.lv--; persist(); r.retry(); }, 'btn big')); b.appendChild(btn('戻る', r.quit, 'btn')); s.appendChild(b); A.music(null);
  }

  const SFX = { shot: 'shot', rail: 'rail', charge: 'charge', bomb: 'bomb', boom: 'boom', hit: 'hit', block: 'block', jump: 'jump', dash: 'dash', swing: 'swing', atk: 'swing', tackle: 'boom', down: 'down', count: 'ui', launch: 'boom', break: 'boom', crack: 'hit', land: 'down', formed: 'reboot', reboot: 'reboot', back: 'back', go: 'go', pillar: 'boom', out: 'boom', target: 'ui' };
  /* 当たった瞬間に止める秒数。弱い弾では止めず、続けて当たるときは0.16秒あけて、止まり続けるのを防ぐ */
  const hitStop = d => d >= 60 ? 0.09 : d >= 35 ? 0.06 : d >= 20 ? 0.035 : 0;
  function updateFight(dt) {
    const f = fight, bt = f.bt;
    if (f.vs > 0) { if (f.vs < 90) f.vs -= dt; if (f.vs <= 0) f.vsEl.remove(); else if (f.vs < 0.3) f.vsEl.classList.add('bye'); else { view.draw(bt, 0, dt); return; } }
    if (!f.paused) {
      const slow = bt.over && !f.timeup && f.endT < 1.1 ? 0.3 : 1, vd = f.stop > 0 ? dt * 0.04 : dt * slow; f.stop -= dt; f.acc = Math.min(f.acc + vd, 0.1);
      while (f.acc >= 1 / 60) {
        f.acc -= 1 / 60; bt.step(1 / 60, bt.ready > 0 || bt.over ? undefined : readInput(), f.tp && bt.ready <= 0 ? dummy(bt) : undefined);
        for (const e of bt.events) {
          if (f.tp && e.t === 'hit' && e.idx === 1) { f.tp.c += e.dmg; f.tp.m = Math.max(f.tp.m, f.tp.c); f.tp.last = bt.elapsed; f.tp.log.push([bt.elapsed, e.dmg]); }
          view.event(e, bt); const hs = e.t === 'hit' ? hitStop(e.dmg) : e.t === 'tackle' ? 0.1 : e.t === 'down' ? 0.08 : e.t === 'end' && !e.timeup ? 0.16 : 0; if (hs && (hs > 0.07 || f.stop < -0.16)) f.stop = Math.max(f.stop, hs); if (SFX[e.t]) A.sfx(SFX[e.t]);
          if (e.t === 'count') say(f, String(e.n), 0.65); if (e.t === 'launch') say(f, 'SHOOT!', 0.8); if (e.t === 'formed' && e.idx === 0) say(f, 'GO!', 0.7); if (e.t === 'mirror') say(f, 'アルゴスが構成を複製', 2, 'sm'); if (e.t === 'hit' && e.idx === 0 && e.dmg > 24) { f.hurt.classList.remove('on'); void f.hurt.offsetWidth; f.hurt.classList.add('on'); }
          if (e.t === 'out') say(f, ['1P', '敵1', '味方', '敵2'][e.idx] + ' 撃破', 1.3, 'sm'); if (e.t === 'end') { f.timeup = e.timeup; if (!f.cfg.train && !f.cfg.mate && e.winner >= 0) finish(f, e.winner === 0 ? 'sora' : f.cfg.who || 'kuro'); say(f, e.winner === 0 ? (e.timeup ? 'TIME UP' : 'K.O.') : e.winner === 1 ? (e.timeup ? 'TIME UP' : 'BREAK') : 'DRAW', 9); A.music(null); A.sfx(e.winner === 0 ? 'win' : 'lose'); }
        }
        bt.events.length = 0;
      }
      if (f.bannerT > 0) { f.bannerT -= dt; if (f.bannerT <= 0) f.banner.className = 'banner'; }
      view.draw(bt, vd, dt);
    }
    const a = bt.robots[0], b = bt.foe(0), TG = f.tags.map((u, i) => [u, bt.robots[i]]);
    TG.forEach(([u, r]) => { const h = (100 * r.hp) / r.maxHp, st = Math.min(100, (100 * r.stagger) / bt.maxPoise(r)); u.g = u.g > h ? Math.max(h, u.g - dt * 26) : h; u.fl.style.width = h + '%'; u.gh.style.width = u.g + '%'; const n = String(HG.D(r.hp)); if (u.nu.textContent !== n) u.nu.textContent = n; u.sf.style.width = st + '%'; u.st.classList.toggle('hot', st > 70); u.box.classList.toggle('low', h < 30); });
    TG.forEach(([u, r]) => { const q = view.project(r.x, r.y - 0.15, r.z), on = q && !r.cube && bt.ready <= 0 && !r.out; if (bt.duo) u.w.classList.toggle('tgt', r === b && !bt.over); u.w.style.opacity = on ? 1 : 0; if (on) { const top = VH() - (portraitUI() ? PADH - 30 : 8); u.w.style.transform = `translate(${Math.max(48, Math.min(VW() - 48, q.u * VW()))}px,${Math.max(54, Math.min(top - 40, (1 - q.v) * VH() + 6))}px) translateX(-50%)`; } const m = r.stunT > 0 ? 'STUN' : r.hitstun > 0 ? 'HIT' : ''; if (u.em.textContent !== m) u.em.textContent = m; });
    if (f.tp) trainTick(f);
    const tm = f.tp || bt.time > 9999 ? '∞' : String(Math.ceil(bt.time)); if (f.clock.textContent !== tm) { f.clock.textContent = tm; f.clock.classList.toggle('low', !f.tp && bt.time < 15); }
    const t = b.decoy || b, q = view.project(t.x, t.y + 1.6, t.z), on = q && bt.ready <= 0 && !bt.over; f.ret.style.opacity = on ? 1 : 0; if (on) { const z = Math.max(0.55, Math.min(1.5, 17 / q.d)); f.ret.style.transform = `translate(${q.u * VW()}px,${(1 - q.v) * VH()}px) scale(${z})`; f.ret.classList.toggle('inv', bt.invincible(b)); }
    Object.keys(f.keys).forEach(k => f.keys[k].classList.toggle('down', held.has(k))); Object.keys(f.buttons).forEach(k => f.buttons[k].el.classList.toggle('down', held.has(k)));
    const B = f.buttons, p = a.p, cool = (k, l, m, s) => { B[k].el.style.setProperty('--cd', Math.max(0, Math.min(1, l / m)) * 360 + 'deg'); B[k].el.classList.toggle('rdy', l <= 0); if (B[k].nm !== s) { B[k].nm = s; const q = k === 'sub' || k === 'back' ? s.replace(/(?!^)(ポッド|ボム)/, '') : s; B[k].sm.textContent = q; B[k].sm.style.fontSize = Math.max(7.5, Math.min(9.5, (k === 'main' ? 92 : 62) / q.length)) + 'px'; } };
    cool('main', a.reload > 0 ? a.reload : a.cdMain, a.reload > 0 ? p.main.reload : p.main.cd, a.reload > 0 ? '装填中' : p.main.clip ? '残 ' + a.ammo : p.main.name); cool('sub', a.cdSub, p.sub.cd, p.sub.name); cool('back', a.cdBack, p.back.cd, p.back.name); cool('jump', a.landT, 0.34, a.onGround ? '長押しで高く' : '残 ' + (a.airDashes + a.airJumps)); cool('atk', a.atk ? 1 : a.atkCd, 0.5, HG.TACKLE[p.body.atk].name + 'タイプ');
    const jl = a.onGround ? '跳ぶ' : 'ダッシュ'; if (B.jump.lb.textContent !== jl) B.jump.lb.textContent = jl;
    const dn = bt.over || bt.ready > 0 ? '' : a.out ? '味方が戦っています' : a.cube ? (a.cube.p > 0 ? (isKb() ? 'スペース連打で変形を早める' : '連打で変形を早める') : a.cube.p < 0 ? (isKb() ? 'WASD／矢印で射出の向きを決める' : 'スティックで射出の向きを決める') : '') : a.state === 'down' ? (isKb() ? 'スペース連打で早く起き上がる' : '連打で早く起き上がる') : ''; if (f.dn !== dn) { f.dn = dn; if (dn) f.mash.textContent = dn; f.mash.classList.toggle('on', !!dn); f.mash.classList.toggle('ally', a.out); }
    if (bt.over && !f.paused) { f.endT += dt; if (f.endT > 2.6) { const w = bt.winner === 0; last = bt; bt.robots.forEach(r => { if (r.idx % 2 === bt.winner && !r.out) { r.state = 'normal'; r.stateT = r.stunT = r.hitstun = 0; } }); view.show = bt.winner < 0 ? 0 : bt.robots.find(r => r.idx % 2 === bt.winner && !r.out).idx; fight = null; f.cfg.done(w, bt); } }
  }

  /* ---------- ループ ---------- */
  let prev = 0;
  function loop(now) {
    const dt = Math.min(0.05, (now - prev) / 1000 || 0.016); prev = now;
    if (mode === 'battle' && fight) updateFight(dt);
    else if (mode === 'garage' || mode === 'foe' || mode === 'reward') view.preview(gar.lo || save[gar.key], dt, gar.slot);
    else if ((mode === 'ready' || mode === 'stages') && back) view.stage(back.key, back.A, dt, back.up);
    else if (mode === 'field' || (mode === 'ready' && fd)) updateField(mode === 'field' ? dt : 0, dt);
    else if ((mode === 'title' || mode === 'menu') && demo) { demo.step(Math.min(dt, 1 / 30)); demo.events.forEach(e => { if (e.t !== 'hit' || Math.random() < 0.6) view.event(e, demo); }); demo.events.length = 0; pops.textContent = ''; view.draw(demo, dt); if (demo.over && (demo.overT += dt) > 2.4) newDemo(); }
    else if (mode === 'talk' || mode === 'result') { if (anim) anim(dt); if (mode === 'talk' && back) view.stage(back.key, back.A, dt, back.up); else if (mode === 'result' && !last) view.preview(save.lo, dt, 'body'); else if (last) { last.step(1 / 60); last.events.length = 0; view.draw(last, dt); } }
    g.requestAnimationFrame(loop);
  }
  g.addEventListener('resize', fit);
  app.addEventListener('contextmenu', e => e.preventDefault());

  function start(hot) {
    if (hot && hot.save) { const d = sanitize(hot.save); if (d.prog >= save.prog) { save = d; HG.PEOPLE.sora.name = save.name; } }
    A.setMute(save.mute);
    try { view = new HG.View($('#gl'), pops); } catch (e) { $('#tip').textContent = 'このブラウザでは3D表示（WebGL2）を使えません。別のブラウザで開いてください。'; throw e; }
    $('#gl').addEventListener('webglcontextrestored', () => g.location.reload());
    view.setQuality(HG.forceQ || save.gq); HG.debug.view = view; title(); if (HG.artWarm) setTimeout(HG.artWarm, 1200); g.requestAnimationFrame(loop); g.requestAnimationFrame(() => g.requestAnimationFrame(() => load.classList.remove('on')));
  }
  function boot(hot) { const f = document.fonts, w = f && f.load ? Promise.race([Promise.all([f.load('800 20px "MP"', 'ハコニワ汐見'), f.load('500 20px "MP"', 'あ'), f.load('800 20px Oxanium', 'A')]), new Promise(r => setTimeout(r, 2500))]).catch(() => 0) : Promise.resolve(); w.then(() => g.requestAnimationFrame(() => start(hot))); }
  const H = g.claude && g.claude.hot;
  HG.debug = { state: () => ({ mode, fight, save, demo }), title, menu, garage, startStory, field: () => fd, goto: i => { const q = HG.SPOT[i]; busy(() => field({ at: { m: q[0], x: q[1], z: q[2] + 1.7 } })); } };
  if (H && H.snapshot) H.snapshot(() => ({ save }));
  if (H && H.ready) H.ready(boot); else boot((H && H.data) || null);
})(window);
