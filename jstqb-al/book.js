// 教本：学習目的ごとの解説、用語集、世の中の解説への案内。中身は book-data.js（window.BOOK / WEB / SRC）
window.BookUI = ({ S, D, EX, LO, LQ, NODE, svg, I, power, PL, go, back, sheet, closeSheet, topbar, dock, startLo, movie, setKeys, more }) => {
  const B = window.BOOK, all = x => Object.keys(LO).filter(l => xOf(l) === x && B[l]), num = l => l.split('-')[1], xOf = l => l.split('-')[0].toLowerCase(), isRead = l => !!S().read?.[l];
  const src = (x, sec) => { const s = window.SRC[x], p = s.pg[sec]; return h('a', { class: 'lk', href: s.u + (p ? '#page=' + p : ''), target: '_blank', rel: 'noopener' }, h('b', {}, `公式シラバス ${sec}節${p ? `（${p}ページ）` : ''}`), h('small', {}, s.t)); };
  const web = w => h('a', { class: 'lk', href: w.u, target: '_blank', rel: 'noopener' }, h('b', {}, w.t), h('small', {}, [w.by, w.y].filter(Boolean).join('・')), h('span', {}, w.s), w.note && h('em', {}, w.note));
  const table = t => h('div', { class: 'qt' }, h('table', {}, t.map((r, i) => h('tr', {}, r.map(c => h(i ? 'td' : 'th', {}, c))))));
  const part = b => [b.h && h('h3', {}, b.h), b.p && h('p', {}, b.p), b.l && h('ul', {}, b.l.map(t => h('li', {}, t))), b.t && table(b.t)];
  const dl = T => h('dl', {}, T.map(([a, b]) => [h('dt', {}, a), h('dd', {}, b)]));
  // 1ページ分。画面でも、戦いの途中に重ねる面でも同じものを使う
  function leaf(l, full) {
    const p = B[l], x = xOf(l), W = window.WEB.filter(w => w.lo.includes(l)), k = LQ[l][0].k, KY = window.XTRA.key?.[l] || [], V = window.VIS?.[l], n = NODE[LQ[l][0].node], bg = EX[x].bg;
    return h('article', { class: 'leaf col' }, h('div', { class: 'meta' }, h('span', { class: 'k k' + k }, `K${k}・${EX[x].pt[k] || 1}点`), h('span', {}, `${EX[x].code} ${EX[x].ver}`)), h('h2', {}, `${num(l)} ${LO[l]}`), h('p', { class: 'askb' }, p.ask),
      KY.length > 0 && h('div', { class: 'kp' }, h('small', {}, '覚えること'), h('ul', {}, KY.map(t => h('li', {}, t)))), n?.raw && PL.inline(n, full && (() => go(() => movie(n)))), V?.gif && Pic.reel(V.gif, bg), p.body.map((b, i) => [part(b), V?.pics.filter(q => q.at === i).map(q => Pic.one(q, bg))]),
      h('section', { class: 'exb' }, h('h3', {}, '具体例'), V && Pic.manga(V.manga, bg), h('p', {}, p.ex)), h('section', { class: 'trp' }, h('h3', {}, '間違えやすい点'), h('ul', {}, p.trap.map(t => h('li', {}, t)))), h('h3', {}, '用語'), dl(p.terms), full && note(l),
      h('h3', {}, '原文を読む'), src(x, p.sec), W.length > 0 && h('h3', {}, '世の中の解説'), W.map(web), h('p', { class: 'fine' }, 'リンク先を開くには通信が必要です。このページは、原文を読んで要点を書き直したものです。表現は原文と違います。'));
  }
  // 自分のメモ
  const note = l => { const v = h('p', {}), b = h('button', { class: 'sub', onclick: () => more().memo(l, `${num(l)} ${LO[l]}`, f) }), f = () => { const t = more().memoOf(l); v.textContent = t; v.hidden = !t; b.textContent = t ? 'メモを直す' : 'メモを書く'; }; f(); return h('section', { class: 'nt' }, h('h3', {}, '自分のメモ'), v, b); };
  const mark = l => { if (!isRead(l)) { (S().read ||= {})[l] = 1; Store.day(); Store.save(); } };
  const peekLeaf = l => { const s = sheet(h('div', { class: 'paper', style: 'border-radius:12px' }, leaf(l)), h('button', { class: 'main', onclick: () => closeSheet() }, '閉じる')); s.classList.add('read'); s.scrollTop = 0; s.addEventListener('scroll', () => { if (s.scrollTop + s.clientHeight > s.scrollHeight - 160) mark(l); }, { passive: true }); };
  function page(l) {
    const x = xOf(l), L = all(x), i = L.indexOf(l), jump = d => { const t = L[i + d]; if (t) { Snd.se('page'); go(() => page(t), true); } }; Snd.bgm('map');
    const body = h('div', { class: 'scroll paper', tabindex: '-1' }, leaf(l, true)), n = NODE[LQ[l][0].node];
    app.append(h('main', { class: 'scr' }, h('div', { class: 'col top' }, h('button', { class: 'ico', 'aria-label': '戻る', onclick: back }, svg(I.back)), h('h2', {}, '教本'), h('small', { class: 'pgn' }, `${i + 1} / ${L.length}`)), body,
      h('div', { class: 'foot row' }, h('button', { class: 'sub', disabled: i < 1, 'aria-label': '前のページ', onclick: () => jump(-1) }, '前'), h('button', { class: 'main', 'data-key': 'Enter', onclick: () => { mark(l); startLo(l); } }, '問題を解く'), h('button', { class: 'sub', disabled: i > L.length - 2, 'aria-label': '次のページ', onclick: () => jump(1) }, '次'))));
    body.addEventListener('scroll', () => { if (body.scrollTop + body.clientHeight > body.scrollHeight - 160) mark(l); }, { passive: true });
    setKeys(e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') body.scrollBy(0, e.key === 'ArrowDown' ? 110 : -110); else if (e.key === 'ArrowLeft') jump(-1); else if (e.key === 'ArrowRight') jump(1); else return false; return true; });
    return { x, off: () => { Pic.stop(); PL.stop(); } };
  }
  const st = { seg: 'lo', q: '', y: {} };
  const flat = l => { const p = B[l]; return [num(l), LO[l], p.ask, p.ex, ...p.trap, ...p.body.flatMap(b => [b.h, b.p, ...(b.l || []), ...(b.t || []).flat()]), ...p.terms.flat()].join('\n').toLowerCase(); };
  const cache = {}, hit = (t, q) => q.toLowerCase().split(/[\s　]+/).every(w => t.includes(w));
  function books() {
    const x = S().last, E = EX[x], L = all(x); Snd.bgm('map'); const list = h('div', { class: 'col bk' }), body = h('div', { class: 'scroll' }), key = () => x + st.seg;
    const T = {}; L.forEach(l => B[l].terms.forEach(([a, b]) => { (T[a] ||= { b, l: [] }).l.push(l); })); const W = window.WEB.filter(w => w.lo.some(l => l.toUpperCase().startsWith(x.toUpperCase())));
    const own = w => w.lo.filter(l => LO[l] && xOf(l) === x); const row = l => h('button', { class: isRead(l) ? 'rd' : '', onclick: () => { Snd.se('pick'); go(() => page(l)); } }, window.VIS[l]?.manga?.[0]?.who ? window.Pic.thumb(window.VIS[l].manga[0]) : h('canvas', { class: 'th' }), h('span', {}, h('i', {}, num(l)), h('b', {}, LO[l]), h('small', {}, B[l].ask)), h('em', {}, isRead(l) ? '読了' : ''));
    if (st.seg === 'web' && !W.length) st.seg = 'lo';
    const draw = () => {
      const q = st.q.trim(); let o;
      if (st.seg === 'lo') { const F = L.filter(l => !q || hit(cache[l] ||= flat(l), q)); o = q ? [h('p', { class: 'cnt' }, `${F.length}ページ見つかりました`), ...F.map(row)] : E.ch.flatMap((nm, i) => { const C = L.filter(l => +num(l)[0] === i + 1); return C.length ? [h('h3', {}, `${i + 1}章　${nm}`, h('span', {}, `読了 ${C.filter(isRead).length} / ${C.length}`)), ...C.map(row)] : []; }); }
      else if (st.seg === 'term') { const F = Object.keys(T).filter(a => !q || hit((a + '\n' + T[a].b).toLowerCase(), q)).sort((a, b) => a.localeCompare(b, 'ja')); o = [h('p', { class: 'cnt' }, `${F.length}語`), ...F.map(a => h('button', { class: 'tm1', onclick: () => { Snd.se('pick'); go(() => page(T[a].l[0])); } }, h('span', {}, h('b', {}, a), h('span', {}, T[a].b), h('small', {}, T[a].l.map(l => `${num(l)} ${LO[l]}`).slice(0, 2).join('、')))))]; }
      else { const F = W.filter(w => !q || hit([w.t, w.by, w.s, w.note].join('\n').toLowerCase(), q)), G = F.filter(w => w.lo.includes(x.toUpperCase())), R = F.filter(w => !G.includes(w)).sort((a, b) => own(a)[0].localeCompare(own(b)[0], 'en', { numeric: true })); o = [h('h3', {}, '公式の資料と受験の情報'), h('a', { class: 'lk', href: window.SRC[x].u, target: '_blank', rel: 'noopener' }, h('b', {}, window.SRC[x].t), h('small', {}, 'JSTQB'), h('span', {}, '試験範囲の原文です。教本の各ページから、該当する節を直接開けます。')), ...G.map(web), h('h3', {}, '項目ごとの解説'), ...R.map(w => { const e = web(w); e.prepend(h('i', {}, own(w).map(num).join('・'))); return e; }), h('p', { class: 'fine' }, 'リンク先はそれぞれの発行元のページです。開くには通信が必要です。用語や範囲がシラバスの版と違う場合があるため、違いが分かるものには注記を付けています。')]; }
      if (!o.some(e => e.matches?.('button,a'))) o.push(h('p', { class: 'cnt' }, '別の言葉で探してください。')); list.replaceChildren(...o);
    };
    const seg = [['lo', '項目'], ['term', '用語集'], ...(W.length ? [['web', '世の中の解説']] : [])].map(([k, t]) => h('button', { role: 'tab', 'aria-selected': st.seg === k, onclick: e => { st.y[key()] = body.scrollTop; st.seg = k; seg.forEach(b => b.setAttribute('aria-selected', b === e.currentTarget)); Snd.se('tap'); draw(); body.scrollTop = st.y[key()] || 0; } }, t));
    const inp = h('input', { type: 'search', placeholder: '言葉で探す', 'aria-label': '教本の中を探す', value: st.q, oninput: e => { st.q = e.target.value; draw(); body.scrollTop = 0; }, onkeydown: e => { if (e.key === 'Escape' || e.key === 'Enter') e.target.blur(); } });
    draw(); body.append(list); app.append(h('main', { class: 'scr' }, topbar(books), h('div', { class: 'col sch' }, inp, h('div', { class: 'segb', role: 'tablist' }, seg)), body, dock('book', 0))); body.scrollTop = st.y[key()] || 0;
    return { x, off: () => { st.y[key()] = body.scrollTop; } };
  }
  return { books, page, peekLeaf, has: l => !!B[l], isRead, seg: k => { st.seg = k; st.q = ''; } };
};
