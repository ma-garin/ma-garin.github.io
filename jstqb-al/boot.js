// いちばん先に読む。見た目の設定を当て、試験の記号（?x=）を見て、その試験の教材だけを読みこむ
(() => {
  const V = document.currentScript.src.split('?v=')[1] || '', EX = window.EXAMS, q = new URLSearchParams(location.search).get('x'), x = Object.hasOwn(EX, q || '') ? q : null, de = document.documentElement;
  let s = {}; try { s = JSON.parse(localStorage.getItem('jstqb-al.save'))?.set || {}; } catch {}
  const dark = matchMedia('(prefers-color-scheme: dark)');
  window.look = (o = s) => { s = o; const d = o.theme === 'dark' || o.theme === 'auto' && dark.matches; de.dataset.theme = d ? 'dark' : 'light'; de.style.setProperty('--fz', o.fz || 1); return d; }; window.look(s); dark.addEventListener?.('change', () => window.look());
  window.EXAM = x; window.BUILD = V; if (!EX[x]?.game) Object.assign(window, { LABS: {}, HUNTS: {}, SPOTS: {} });
  if (x) document.title = `${EX[x].code} ${EX[x].name}`;
  const fail = () => { const a = document.getElementById('app'); if (!a || a.dataset.ng) return; a.dataset.ng = 1; a.innerHTML = '<div class="boot"><p>教材を読みこめませんでした。通信のある所で、もう一度開いてください。</p><button class="main">もう一度読みこむ</button></div>'; a.querySelector('button').onclick = () => location.reload(); };
  for (const f of x ? ['movie', 'picture', ...(EX[x].game ? ['labs', 'hunt', 'spot'] : []), 'd/' + x, 'player', 'book', 'more', 'app'] : ['home']) { const e = document.createElement('script'); e.src = `${f}.js?v=${V}`; e.async = false; e.onerror = fail; document.head.append(e); }
})();
