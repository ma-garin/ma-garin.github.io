// 不具合さがし：仕様と画面を見比べて、仕様とちがう行をタップする
(() => {
// ---- 道具 ----
const yen = n => n.toLocaleString('en-US') + '円', man = n => n.toLocaleString('en-US') + '万円', WD = '日月火水木金土', DAY = 864e5;
const day = n => new Date(Date.UTC(2027, 0, 4) + n * DAY), wd = n => day(n).getUTCDay(), off = n => wd(n) % 6 === 0; // 0 は 2027/1/4（月）
const md = n => `${day(n).getUTCMonth() + 1}月${day(n).getUTCDate()}日（${WD[wd(n)]}）`, sd = n => `${day(n).getUTCMonth() + 1}/${day(n).getUTCDate()}`, sw = n => `${sd(n)}（${WD[wd(n)]}）`;
const ymd = n => `${day(n).getUTCFullYear()}/${String(day(n).getUTCMonth() + 1).padStart(2, '0')}/${String(day(n).getUTCDate()).padStart(2, '0')}`;
const rpc = (a, b) => Math.floor((a * 200 + b) / (b * 2)); // 四捨五入した％
const tools = rnd => { const I = (a, b) => a + Math.floor(rnd() * (b - a + 1)), P = a => a[I(0, a.length - 1)], shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = I(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; }; return { I, P, shuf, digits: n => String(I(1, 9)) + Array.from({ length: n - 1 }, () => I(0, 9)).join('') }; };
// 行：k 名前、v 正しい値、bad [まちがいの値, 理由] の並び（見つけにくい順）、dep もとにする行。
// もとの行が不具合だと、そこから計算する行の正誤が1通りに決まらない。その行は画面から外す
const r = (k, v, bad, dep, big) => ({ k, v, bad: (bad || []).filter(b => b && b[0] !== v), dep: dep || [], big });
const build = gen => (rnd, lv) => {
  const t = tools(rnd);
  for (let z = 0; z < 200; z++) {
    const g = gen(t, lv), want = lv < 2 ? 1 : lv < 3 ? 2 : t.I(2, 3), hit = [];
    for (const x of t.shuf(g.rows.filter(x => x.bad.length))) if (hit.length < want && !hit.some(y => y.dep.includes(x.k) || x.dep.includes(y.k))) hit.push(x);
    const rows = g.rows.filter(x => !x.dep.some(d => hit.some(y => y.k === d)));
    if (hit.length < want || rows.length < 5 || rows.length > 9) continue;
    const fix = rows.filter(x => !x.bad.length).map(x => x.k);
    return { app: g.app, title: g.title, spec: g.spec, base: g.base || g.rows.some(x => x.dep.length) ? `${fix.join('・')}は、正しい値です。` : '', kind: g.kind || 'board', rows: rows.map(x => { const o = { k: x.k, v: x.v }; if (x.big) o.big = true; if (hit.includes(x)) { const b = lv > 2 ? x.bad[0] : t.P(x.bad); o.v = b[0]; o.bug = b[1]; } return o; }) };
  }
  throw new Error('spot: make');
};
const S = {}, add = (id, n, t, d, gen) => { S[id] = { n, t, d, make: build(gen) }; };

// ---- ALTA ----
add('order', 'ta-3.1a', '注文の確認', '送料とクーポンの境目を確かめる', ({ I, P }, lv) => {
  const T = P([4000, 5000, 6000]), C = P([2000, 3000]), F = P([400, 500, 600]), D = P([200, 300]);
  const sub = lv > 2 ? P([T, T - 10, T + 10, C, C - 10, C + 10]) : lv > 1 ? P([T, T - 100, C, C - 100, T + 200]) : P([C - 600, C + 400, T + 800, T + 1600]), a = I(6, sub / 10 - 60) * 10, b = sub - a;
  const fee = sub >= T ? 0 : F, cp = sub >= C ? D : 0, pt = Math.floor(sub / 100), tot = sub + fee - cp, edge = '境目の金額と、そのすぐ隣を試すと見つかります。';
  return { app: 'お買い物', title: 'ご注文の確認', kind: 'phone', spec: [`商品代金が${yen(T)}以上なら、送料は0円。未満なら${yen(F)}`, `商品代金が${yen(C)}以上なら、クーポンで${yen(D)}引く。未満なら0円`, '合計 ＝ 商品代金 ＋ 送料 − クーポン', 'ポイントは100円ごとに1点。端数は切り捨てる'],
    rows: [r('商品A', yen(a)), r('商品B', yen(b)), r('商品代金', yen(sub)),
      r('送料', yen(fee), [[yen(fee ? 0 : F), `商品代金は${yen(sub)}で、${yen(T)}${fee ? '未満' : '以上'}です。送料は${yen(fee)}が正しい値です。${edge}`]]),
      r('クーポン', cp ? `−${yen(cp)}` : '0円', [[cp ? '0円' : `−${yen(D)}`, `商品代金は${yen(sub)}なので、クーポンは${cp ? `使えて${yen(D)}引き` : '使えず0円'}です。${edge}`]]),
      r('合計', yen(tot), [[yen(tot + (cp || 100)), `正しい合計は${yen(tot)}です。仕様の式で計算し直し、画面の値と比べると見つかります。`], [yen(tot - (fee || 100)), `正しい合計は${yen(tot)}です。仕様の式で計算し直し、画面の値と比べると見つかります。`]], ['送料', 'クーポン'], true),
      r('たまるポイント', `${pt}点`, [[`${sub % 100 ? pt + 1 : pt - 1}点`, `${yen(sub)}なら${pt}点です。端数の出る金額と出ない金額の両方を試すと見つかります。`]])] };
});
add('hotel', 'ta-3.1a', '宿泊の予約', '泊数と取消料の日付を確かめる', ({ I, P, digits }, lv) => {
  const s = I(8, 330), n = I(1, lv > 1 ? 4 : 3), m = I(1, 4), p = I(12, 30) * 500, c = P(lv > 1 ? [2, 3, 5, 7] : [3, 7]), L = P([6, 7, 8]), no = digits(L), tot = p * m * n, t = '日付は、境目の日とその前後の日を試します。';
  return { app: '宿の予約', title: 'ご予約の確認', kind: 'phone', spec: ['泊数は、泊まる夜の数', '料金 ＝ 1名1泊の料金 × 人数 × 泊数', `取消料は、初日の${c}日前からかかる。その前の日までは無料`, `会員番号は数字${L}桁`],
    rows: [r('日程', `${sw(s)}〜${sw(s + n)}`), r('人数', `${m}名`), r('1名1泊', yen(p)),
      r('会員番号', no, [[no.slice(0, -1), `会員番号は${L}桁です。画面の番号は${L - 1}桁しかありません。桁数は、決まりの数と1つ少ない数、1つ多い数を試します。`], [no + I(0, 9), `会員番号は${L}桁です。画面の番号は${L + 1}桁あります。桁数は、決まりの数と1つ少ない数、1つ多い数を試します。`]]),
      r('泊数', `${n}泊`, [[`${n + 1}泊`, `${sd(s)}から${sd(s + n)}までは${n}泊です。日の数を数えると1つ多くなります。`]]),
      r('料金', yen(tot), [[yen(p * m * (n + 1)), `${yen(p)} × ${m}名 × ${n}泊で、${yen(tot)}です。1泊と2泊以上の両方で計算を確かめます。`], m > 1 && [yen(p * n), `人数の${m}名がかけられていません。正しくは${yen(tot)}です。1名と2名以上の両方で確かめます。`]], ['泊数'], true),
      r('無料の取消', `${sw(s - c - 1)}まで`, [[`${sw(s - c)}まで`, `${c}日前の${sd(s - c)}から取消料がかかります。無料は${sd(s - c - 1)}までです。${t}`], [`${sw(s - c + 1)}まで`, `${c}日前の${sd(s - c)}から取消料がかかります。無料は${sd(s - c - 1)}までです。${t}`]])] };
});
add('signup', 'ta-3.1a', '会員登録', '桁数と年齢の境目を確かめる', ({ I, P, digits, shuf }, lv) => {
  const AL = 'abcdefghkmnprstuvwxy', w = n => Array.from({ length: n }, () => P([...AL])).join(''), a = P([2, 3]), b = P([8, 9]), c = P([6, 7]), d = P([10, 11]), age = P([16, 18, 20]), Z = P([5, 7]);
  const len = (lo, hi) => lv > 2 ? P([lo - 1, lo, hi, hi + 1]) : lv > 1 ? P([lo - 1, lo, lo + 2, hi, hi + 1]) : P([lo + 1, lo + 2, hi - 1, hi + 2]);
  const nl = len(a, b), pl = len(c, d), mix = lv > 1 && I(0, 3) === 0 ? 0 : 1, pw = mix ? (x => x.slice(0, pl - 2) + I(2, 9) + I(2, 9))(w(pl)) : w(pl), zl = P(lv > 1 ? [Z, Z, Z - 1, Z + 1] : [Z, Z, Z - 2]), today = I(20, 300);
  const y = 2027 - age, k = lv > 2 ? P([0, 1, -1]) : lv > 1 ? P([0, 1, 20, -20]) : P([400, 900, -400, -800]), D = new Date(Date.UTC(y, day(today).getUTCMonth(), day(today).getUTCDate()) + k * DAY), born = `${D.getUTCFullYear()}/${D.getUTCMonth() + 1}/${D.getUTCDate()}`, old = k <= 0;
  const ok = x => x ? 'OK' : 'エラー', line = (k, v, good, why) => r(k, `${v}　${ok(good)}`, [[`${v}　${ok(!good)}`, why]]), e = '境目の桁数と、そのすぐ外を試すと見つかります。', inv = I(0, 1) ? digits(4) : '（空欄）', g1 = nl >= a && nl <= b, g2 = pl >= c && pl <= d && !!mix, nick = w(nl);
  return { app: '会員登録', title: '入力の確認', base: 1, kind: 'phone', spec: [`あだ名は英字${a}〜${b}文字`, `合言葉は${c}〜${d}桁。英字と数字を両方ふくむ`, `今日の時点で${age}歳以上なら登録できる。誕生日の当日をふくむ`, `郵便番号は数字${Z}桁`, '紹介番号は数字4桁。空欄でもよい'],
    rows: [r('今日', ymd(today)), line('あだ名', nick, g1, `${nl}文字なので、正しくは「${ok(g1)}」です。${e}`), line('合言葉', pw, g2, `${pl}桁で、${mix ? '英字と数字が両方あります' : '数字がありません'}。正しくは「${ok(g2)}」です。${e}`),
      line('生年月日', born, old, `今日の時点で${age}歳に${old ? 'なっています' : 'なっていません'}。正しくは「${ok(old)}」です。誕生日の当日と、その前後の日を試します。`), line('郵便番号', digits(zl), zl === Z, `${zl}桁なので、正しくは「${ok(zl === Z)}」です。${e}`), line('紹介番号', inv, true, '仕様どおりの入力なので、正しくは「OK」です。空欄も1つの同値パーティションとして試します。')] };
});
add('fee', 'ta-3.3a', '料金の計算', '年齢と曜日と会員の条件を確かめる', ({ I, P, shuf }, lv) => {
  const W = P([1600, 1800, 2000]), H = W + P([200, 400]), M = P([100, 200, 300]), K = P([11, 12, 15]), E = P([60, 65, 70]), O = P([800, 1000]) - 100;
  const f = (a, h, m) => a <= K ? (h ? H : W) / 2 : a >= E ? O : h ? H : W - (m ? M : 0), ages = lv > 2 ? [K, K + 1, E - 1, E] : lv > 1 ? [K - 1, K, K + 1, E - 1, E, 30] : [6, 8, 24, 30, 42, 74, 80], seen = new Set(), rows = [];
  while (rows.length < 7) { const a = P(ages), h = I(0, 1), m = I(0, 1), k = `${a}歳・${h ? '土日' : '平日'}・${m ? '会員' : '一般'}`; if (seen.has(k)) continue; seen.add(k); const v = f(a, h, m), kind = a <= K ? '子ども' : a >= E ? 'シニア' : '大人'; rows.push(r(k, yen(v), shuf([f(a, h, !m), f(a, !h, m), f(30, h, m), h && m ? f(a, h, m) - M : v, a === K || a === K - 1 ? f(K + 1, h, m) : v]).filter(x => x !== v).map(x => [yen(x), `${kind}の料金なので、正しくは${yen(v)}です。デシジョンテーブルで条件の組を1列ずつ確かめます。`]))); }
  return { app: '入場券', title: '料金の一覧', kind: 'phone', spec: [`大人は平日${yen(W)}、土日${yen(H)}`, `${K}歳以下は子ども。その日の大人の半額`, `${E}歳以上はシニア。いつでも${yen(O)}`, `会員は${yen(M)}引き。平日の大人だけ`], rows };
});
add('status', 'ta-3.2b', '注文の状態', '状態ごとに押せるボタンを確かめる', ({ P, shuf, I }, lv) => {
  const B = ['変更', '取消', '追跡', '返品', '再注文'], V = { 受付済み: P([['変更', '取消'], ['変更', '取消'], ['取消']]), 準備中: P([['取消'], ['変更']]), 発送済み: P([['追跡'], ['追跡', '返品']]), 配達済み: P([['返品', '再注文'], ['返品']]), 取消済み: ['再注文'] }, K = Object.keys(V), no = I(101, 890), j = a => B.filter(b => a.includes(b)).join('・');
  const list = shuf([...K, ...shuf(K).slice(0, lv > 1 ? 2 : 1)]);
  return { app: 'お買い物', title: '注文の一覧', kind: 'phone', spec: K.map(k => `${k}：押せるのは「${j(V[k])}」だけ`), rows: list.map((k, i) => { const a = V[k], x = P(B.filter(b => !a.includes(b))), why = `「${k}」で押せるのは「${j(a)}」だけです。状態遷移表で、できない操作も試すと見つかります。`; return r(`${no + i} ${k}`, j(a), [[j([...a, x]), why], a.length > 1 ? [j(a.slice(0, 1)), why] : [x, why]]); }) };
});
add('combo', 'ta-3.1b', '設定の組み合わせ', '同時に選べない組を確かめる', ({ P, shuf, I }, lv) => {
  const F = [['高画質', '標準画質'], ['Wi-Fi', 'モバイル'], ['省電力', '通常']], X = P([['高画質', 'モバイル'], ['標準画質', 'Wi-Fi'], ['高画質', 'Wi-Fi']]), Y = P([['高画質', '省電力'], ['標準画質', '通常'], ['標準画質', '省電力']]), all = [];
  for (const a of F[0]) for (const b of F[1]) for (const c of F[2]) all.push([a, b, c]);
  const no = s => [X, Y].filter(p => p.every(x => s.includes(x)));
  return { app: '動画の設定', title: '設定の組み合わせ', kind: 'phone', spec: [`「${X[0]}」と「${X[1]}」は、同時に選べない`, `「${Y[0]}」と「${Y[1]}」は、同時に選べない`, '上の2つに当たらない組は、すべて選べる'], rows: shuf(all).slice(0, lv > 1 ? 8 : 6).map(s => { const n = no(s); return r(s.join('・'), n.length ? '選べない' : '選べる', [[n.length ? '選べる' : '選べない', `${n.length ? `「${n[0].join('」と「')}」は同時に選べません` : '選べない組に当たらないので、選べるのが正しい動きです'}。組み合わせテストで、2つの値の組を確かめます。`]]); }) };
});
add('transfer', 'ta-4.1', '送金', '残高と限度額と手数料を確かめる', ({ I, P, digits }, lv) => {
  const LIM = P([30, 50]) * 1e4, T = P([3, 5]) * 1e4, f1 = P([110, 150]), f2 = f1 + P([110, 220]), used = I(0, 20) * 1e4, rest = LIM - used;
  const amt = lv > 2 ? P([T, T - 1, rest, rest + 1]) : lv > 1 ? P([T, T - 1000, rest, rest + 1000]) : P([T - 2e4, T + 2e4, 8e4]), fee = amt < T ? f1 : f2, out = amt + fee, bal = lv > 2 ? out + P([0, -1, 0, 5000]) : lv > 1 ? out + P([0, -100, 3000, 20000]) : out + P([-5000, 30000, 82000]), ok = out <= bal && amt <= rest, ac = digits(7);
  return { app: '銀行', title: '送金の確認', kind: 'phone', spec: [`手数料は、送金額が${yen(T)}未満なら${yen(f1)}、以上なら${yen(f2)}`, '引き落とす額 ＝ 送金額 ＋ 手数料', `今日送れる額 ＝ ${yen(LIM)} − 今日の送金ずみ`, '引き落とす額が残高以内で、送金額が今日送れる額以内なら、送金できる', '口座番号は数字7桁'],
    rows: [r('残高', yen(bal)), r('今日の送金ずみ', yen(used)), r('送金額', yen(amt)),
      r('口座番号', ac, [[ac.slice(0, 6), '口座番号は7桁です。6桁の番号を受け付けています。決まりの桁数と、その前後の桁数を試します。'], [ac + I(0, 9), '口座番号は7桁です。8桁の番号を受け付けています。決まりの桁数と、その前後の桁数を試します。']]),
      r('今日送れる額', yen(rest), [[yen(rest - 1e4), `${yen(LIM)} − ${yen(used)}で、${yen(rest)}です。機能正確性として、計算の結果を確かめます。`], [yen(LIM + used), `送金ずみの${yen(used)}は引きます。正しくは${yen(rest)}です。機能正確性として、計算の結果を確かめます。`]]),
      r('手数料', yen(fee), [[yen(amt < T ? f2 : f1), `送金額は${yen(T)}${amt < T ? '未満' : '以上'}なので、手数料は${yen(fee)}です。境目の金額と、そのすぐ隣を試します。`]]),
      r('引き落とす額', yen(out), [[yen(amt + f1 + f2 - fee), `${yen(amt)} ＋ ${yen(fee)}で、${yen(out)}です。画面どうしの値を計算し直すと見つかります。`], [yen(amt - fee), `手数料は足します。正しくは${yen(out)}です。画面どうしの値を計算し直すと見つかります。`]], ['手数料']),
      r('判定', ok ? '送金できる' : '送金できない', [[ok ? '送金できない' : '送金できる', `${ok ? '残高も、今日送れる額も足りています' : out > bal ? `引き落とす額は${yen(out)}で、残高が足りません` : `今日送れる額は${yen(rest)}までです`}。等しい値と、1つちがう値で確かめます。`]], ['手数料', '引き落とす額', '今日送れる額'], true)] };
});
add('search', 'ta-3.3b', '検索の結果', '並び順と件数の関係を確かめる', ({ I, P, shuf }, lv) => {
  const N = lv > 2 ? P([40, 41, 50, 51, 60, 61]) : I(32, 97), pg = P([10, 20]), pages = Math.ceil(N / pg), set = (lo, hi) => { const s = new Set(); while (s.size < 4) s.add(I(lo, hi) * 10); return [...s].sort((a, b) => a - b); };
  const sw2 = a => { const b = [...a], i = I(0, 2); [b[i], b[i + 1]] = [b[i + 1], b[i]]; return b; }, j = a => a.join('・'), x = set(3, 48), y = set(52, 98).reverse(), m = 'メタモルフィックテストでは、条件を変えた前後の結果の関係を確かめます。';
  const flt = k => { const n = lv > 2 ? N - I(0, 2) : I(4, N - 3); return r(k, `${n}件`, [[`${N + I(1, lv > 2 ? 2 : 9)}件`, `絞り込んだ件数が、全部の${N}件より多くなっています。${m}`]]); };
  const same = k => r(k, `${N}件`, [[`${N - 1}件`, `並べ替えても、件数は${N}件のままです。${m}`], [`${N - I(3, 9)}件`, `並べ替えても、件数は${N}件のままです。${m}`]]);
  return { app: 'お店の検索', title: '検索の結果', kind: 'phone', spec: [`商品は全部で${N}件`, `絞り込んだ件数は、${N}件と同じか、それより少ない`, '並べ替えても、件数は変わらない', `1ページに${pg}件。最後のページは端数でもよい`, '安い順は左から安い。高い順は左から高い'],
    rows: [same('安い順の件数'), r('安い順の4つ', j(x), [[j(sw2(x)), `左から安い順なら、${j(x)}です。隣どうしの2つを順に比べると見つかります。`]]), flt(P(['黒だけ', '白だけ'])), flt('送料無料だけ'), same('高い順の件数'), r('高い順の4つ', j(y), [[j(sw2(y)), `左から高い順なら、${j(y)}です。隣どうしの2つを順に比べると見つかります。`]]), r('ページの数', `${pages}ページ`, [[`${N % pg ? pages - 1 : pages + 1}ページ`, `${N}件を${pg}件ずつ分けると、${pages}ページです。割り切れる件数と、端数の出る件数で確かめます。`]])] };
});
add('crud', 'ta-3.2a', '一覧の操作', '追加と更新と削除の前後を確かめる', ({ I, P, shuf }, lv) => {
  const M = P([50, 100]), L = shuf(['商品', '顧客', '注文', '在庫', '社員', '店舗', '予定', '請求']), ops = [...shuf(['追加', '更新', '削除', '参照']), ...Array.from({ length: lv > 1 ? 4 : 2 }, () => P(['追加', '更新', '削除', '参照', '追加']))];
  return { app: '業務の管理', title: '操作の記録', spec: ['追加すると、その件数だけふえる', '削除すると、その件数だけへる', '更新と参照では、件数は変わらない', `1つの一覧は${M}件まで。こえる追加は1件も入らず、件数は変わらない`],
    rows: ops.map((o, i) => { const n = lv > 1 ? I(1, 4) : I(1, 2), a = o === '追加' && lv > 1 && I(0, 1) ? M - n + (lv > 2 ? P([0, 1]) : P([0, 1, -3])) : I(8, M - 8), b = o === '追加' ? (a + n > M ? a : a + n) : o === '削除' ? a - n : a, v = x => `${a}件 → ${x}件`, full = o === '追加' && a + n > M;
      const why = full ? `${n}件ふやすと${M}件をこえるので、${a}件のままが正しい結果です。上限ちょうどと、1件こえる場合を試します。` : `${n}件の${o}なので、${a}件${b === a ? 'のまま' : `は${b}件`}が正しい結果です。CRUDの操作ごとに、前後の件数を確かめます。`, alt = o === '追加' ? [full ? a + n : a, full ? M : a + n + 1] : o === '削除' ? [n > 1 ? a - 1 : a, a + n] : [a + n, a - n];
      return r(`${L[i]} ${n}件を${o}`, v(b), alt.map(x => [v(x), why])); }) };
});
add('ui', 'ta-4.2', '画面の決まり', '必須の印や書き方をそろえる', ({ I, P, shuf }, lv) => {
  const m = shuf(['氏名', '電話', '住所', 'メール', '備考']), q = m.slice(0, 3), d = I(5, 320), e = I(5, 320), p = I(12, 980) * 100, g = I(2, 40), t = '一貫性は、画面の決まりの一覧と1つずつ照らして確かめます。', pr = p < 1000 ? p + 1000 : p;
  const date = (k, x) => r(k, ymd(x), [[`${ymd(x).slice(0, 4)}-${ymd(x).slice(5).replace('/', '-')}`, `日付は${ymd(x)}と書く決まりです。${t}`], [`${day(x).getUTCMonth() + 1}月${day(x).getUTCDate()}日`, `日付は${ymd(x)}と書く決まりです。${t}`]]), ex = P(['東京都千代田区', '090から始まる番号', '2階の会議室']), un = P(['重さ', '荷物の重さ']);
  return { app: '申し込み', title: '申し込みの画面', kind: 'phone', spec: [`「必須」と出すのは、${q.join('・')}の3つ。ほかは「任意」`, '日付は 2027/01/05 の形（月と日は2桁）', '金額は3桁ごとにコンマを入れ、「円」を付ける', '重さの単位は kg', '入力例は「例：」で始める'],
    rows: [...shuf(m).slice(0, 3).map(k => { const y = q.includes(k); return r(k, y ? '必須' : '任意', [[y ? '任意' : '必須', `「${k}」は${y ? '必須' : '任意'}の項目です。${t}`]]); }), date('利用する日', d), ...(lv > 1 ? [date('申し込んだ日', e)] : []), r('料金', yen(pr), [[`${pr}円`, `金額は${yen(pr)}と書く決まりです。コンマがありません。${t}`], [pr.toLocaleString('en-US'), `金額は${yen(pr)}と書く決まりです。「円」がありません。${t}`]]), r(un, `${g}kg`, [[`${g}t`, `重さの単位は kg です。${t}`], [`${g * 1000}g`, `重さの単位は kg です。${t}`]]), r('入力の見本', `例：${ex}`, [[ex, `入力例は「例：」で始める決まりです。見本なのか入力ずみなのか、区別がつきません。`]])] };
});
add('mail', 'ta-4.3', '画面と確認メール', '連携した先で内容が変わらないか', ({ I, P, digits }, lv) => {
  const no = 'A-' + digits(5), swp = s => { const a = [...s]; for (let i = 2; i < a.length - 1; i++) if (a[i] !== a[i + 1]) { [a[i], a[i + 1]] = [a[i + 1], a[i]]; return a.join(''); } return s; }, d = I(5, 320), h = I(11, 20), mi = P(['00', '15', '30', '45']), m = I(2, 8), p = m * I(20, 60) * 100, c = digits(4), sh = P(['東店', '西店', '南店', '北店']), t = '連携のテストでは、渡す側と受け取る側の値を1つずつ比べます。', cut = I(1, 3), w = x => `画面では「${x}」です。${t}`;
  return { app: 'メール', title: 'ご予約の確認メール', kind: 'phone', spec: [`画面：予約番号 ${no}、${sh}、${m}名`, `画面：${md(d)} ${h}:${mi}`, `画面：合計${yen(p)}、カードの下4桁 ${c}`, `取消の締切は、予約の日の${cut}日前`, 'メールには、画面と同じ内容をのせる'],
    rows: [r('予約番号', no, [[swp(no), w(no)], [no.slice(0, -1), w(no)]]), r('お店', sh, [[P(['東店', '西店', '南店', '北店'].filter(x => x !== sh)), w(sh)]]), r('日にち', md(d), [[md(d + 1), w(md(d))], [md(d - 7), w(md(d))]]), r('時刻', `${h}:${mi}`, [[`${h - 9}:${mi}`, `${w(`${h}:${mi}`)}時刻は、時差の扱いでもずれます。`], [`${h + 1}:${mi}`, w(`${h}:${mi}`)]]), r('人数', `${m}名`, [[`${m - 1}名`, w(`${m}名`)], [`${m + 1}名`, w(`${m}名`)]]), r('カードの下4桁', c, [[swp('00' + c).slice(2), w(c)], [String((+c + 1000) % 10000).padStart(4, '0'), w(c)]]), r('取消の締切', md(d - cut), [[md(d - cut + 1), `予約の日の${cut}日前は${md(d - cut)}です。${t}`]]), r('合計', yen(p), [[yen(p + 100), w(yen(p))], [yen(p / m), w(yen(p))]], [], true)] };
});

// ---- ALTM ----
add('progress', 'tm-2.1a', '進捗の報告', '実行率と合格率と残りを確かめる', ({ I, P }, lv) => {
  const plan = lv > 1 ? I(120, 480) : I(6, 24) * 20, done = lv > 1 ? Math.floor(plan * I(40, 88) / 100) : plan * I(5, 9) / 10, ok = Math.floor(done * I(70, 95) / 100), er = rpc(done, plan), pr = rpc(ok, done), t = '割り算の「もと」になる件数を、仕様で確かめます。', lo = (a, b, v) => Math.floor(a * 100 / b) === v ? v + 1 : v - 1;
  return { app: '状況の画面', title: 'テストの進みぐあい', base: 1, spec: ['実行率 ＝ 実行ずみ ÷ 予定', '合格率 ＝ 合格 ÷ 実行ずみ', '不合格 ＝ 実行ずみ − 合格', '残り ＝ 予定 − 実行ずみ', '率は、小数点以下を四捨五入する'],
    rows: [r('予定', `${plan}件`), r('実行ずみ', `${done}件`), r('合格', `${ok}件`), r('不合格', `${done - ok}件`, [[`${done - ok + 1}件`, `${done} − ${ok}で、${done - ok}件です。件数は足し引きして、合計が合うかを確かめます。`], [`${plan - ok}件`, `予定から引いています。${done} − ${ok}で、${done - ok}件です。未実行は不合格にふくめません。`]]), r('残り', `${plan - done}件`, [[`${plan - done + 1}件`, `${plan} − ${done}で、${plan - done}件です。件数は足し引きして、合計が合うかを確かめます。`], [`${plan - ok}件`, `合格の件数を引いています。${plan} − ${done}で、${plan - done}件です。残りは、まだ実行していない件数です。`]]),
      r('実行率', `${er}%`, [[`${lo(done, plan, er)}%`, `${done} ÷ ${plan}を四捨五入して、${er}%です。${t}`], [`${rpc(ok, plan)}%`, `合格の件数で割っています。${done} ÷ ${plan}で、${er}%です。${t}`]], [], true), r('合格率', `${pr}%`, [[`${rpc(ok, plan)}%`, `予定の件数で割っています。${ok} ÷ ${done}で、${pr}%です。${t}`], [`${lo(ok, done, pr)}%`, `${ok} ÷ ${done}を四捨五入して、${pr}%です。${t}`]], [], true)] };
});
add('exit', 'tm-1.1', '終了基準の判定', '基準と実績を1つずつ比べる', ({ I, P }, lv) => {
  const A = P([90, 95, 98]), B = P([85, 90, 92]), C = P([2, 3, 5]), D = P([80, 85, 90]), E = P([10, 15, 20]), g = lv > 2 ? [0, 0, -1, 1] : lv > 1 ? [0, -1, 1, 2, -3] : [-6, -9, 2, 1];
  const up = (k, T, u) => { const v = T + P(g), ok = v >= T; return J(k, v, u, ok, `基準は${T}${u}以上`); }, dn = (k, T, u) => { const v = T - P(T ? g.filter(x => T - x >= 0) : [0]), ok = v <= T; return J(k, v, u, ok, `基準は${T}${u}以下`); };
  const J = (k, v, u, ok, s) => r(`${k} ${v}${u}`, ok ? '満たす' : '満たさない', [[ok ? '満たさない' : '満たす', `${s}です。実績は${v}${u}なので、正しくは「${ok ? '満たす' : '満たさない'}」です。終了基準は、数字で比べて判定します。`]]), z = lv > 2 ? P([0, 1]) : P([0, 2]);
  return { app: 'テスト完了の確認', title: '終了基準の判定', spec: [`実行率${A}%以上、合格率${B}%以上`, `重い欠陥の未解決は0件`, `軽い欠陥の未解決は${C}件以下`, `要件の網羅率${D}%以上`, `残りのリスクの点数は${E}点以下`],
    rows: [up('実行率', A, '%'), up('合格率', B, '%'), J('重い欠陥', z, '件', !z, '基準は0件'), dn('軽い欠陥', C, '件'), up('網羅率', D, '%'), dn('残りのリスク', E, '点')] };
});
add('defects', 'tm-2.3c', '欠陥の集計', '累計と未解決の件数を確かめる', ({ I }, lv) => {
  const a = I(30, 90), b = I(2, 7) * 5, c = a - I(5, 20), d = I(4, b + 2), fa = a + b, fc = c + d, op = fa - fc, t = '先週の累計に今週の分を足し、表の値と比べます。';
  return { app: '欠陥の管理', title: '今週の集計', spec: ['累計 ＝ 先週までの累計 ＋ 今週の件数', '未解決 ＝ 検出の累計 − 解決の累計', '1日あたりの検出 ＝ 今週の検出 ÷ 5日'],
    rows: [r('先週までの検出', `${a}件`), r('今週の検出', `${b}件`), r('先週までの解決', `${c}件`), r('今週の解決', `${d}件`), r('検出の累計', `${fa}件`, [[`${fa - 1}件`, `${a} ＋ ${b}で、${fa}件です。${t}`], [`${a + d}件`, `今週の解決を足しています。${a} ＋ ${b}で、${fa}件です。${t}`]]), r('解決の累計', `${fc}件`, [[`${fc + 1}件`, `${c} ＋ ${d}で、${fc}件です。${t}`], [`${c + b}件`, `今週の検出を足しています。${c} ＋ ${d}で、${fc}件です。${t}`]]), r('1日あたりの検出', `${b / 5}件`, [[`${b / 5 + 1}件`, `${b} ÷ 5で、${b / 5}件です。割る日数を仕様で確かめます。`]]), r('未解決', `${op}件`, [[`${op + 1}件`, `${fa} − ${fc}で、${op}件です。未解決の件数は、終了の判断に使うので必ず計算し直します。`], [`${a - c}件`, `先週までの値です。今週の分も入れると、${fa} − ${fc}で${op}件です。`]], ['検出の累計', '解決の累計'], true)] };
});
add('risks', 'tm-1.3a', 'リスク登録簿', '可能性と影響から順位を確かめる', ({ I, P, shuf }, lv) => {
  const N = shuf(['支払い', '検索', '登録', '通知', '在庫', '帳票', '認証', '配送']).slice(0, 5), pool = lv > 2 ? [[3, 5], [5, 3], [2, 4], [4, 2], [2, 3], [3, 4], [4, 4], [1, 5], [2, 5], [4, 5]] : [[1, 2], [1, 3], [2, 2], [1, 5], [2, 3], [2, 4], [3, 3], [5, 2], [3, 4], [5, 3], [4, 4], [4, 5], [5, 5]], seen = new Set(), a = [];
  for (const q of shuf(pool)) if (a.length < 5 && !seen.has(q[0] * q[1])) { seen.add(q[0] * q[1]); a.push(q); }
  const lev = x => x >= 15 ? '高' : x >= 8 ? '中' : '低', L = a.map((q, i) => ({ n: N[i], p: q[0], e: q[1], s: q[0] * q[1] })), O = [...L].sort((x, y) => y.s - x.s), k = x => `${x.n} ${x.p}×${x.e}`, t = '点数から順位を付け直すと見つかります。';
  return { app: 'リスク登録簿', title: 'プロダクトリスク', spec: ['名前の横の数字は、可能性 × 影響', '点数は、2つをかけた値', '15点以上は「高」、8〜14点は「中」、7点以下は「低」', '点数の大きい順に対応する'],
    rows: [...L.map(x => r(k(x), `${x.s}点（${lev(x.s)}）`, [[`${x.s}点（${lev(x.s) === '中' ? P(['高', '低']) : '中'}）`, `${x.s}点のリスクレベルは「${lev(x.s)}」です。区切りの点数と、そのすぐ隣を確かめます。`], x.p + x.e !== x.s && [`${x.p + x.e}点（${lev(x.p + x.e)}）`, `足し算になっています。${x.p} × ${x.e}で、${x.s}点の「${lev(x.s)}」です。リスクレベルは、可能性と影響から決めます。`]])), r('最初に対応', O[0].n, [[O[1].n, `いちばん大きいのは「${O[0].n}」の${O[0].s}点です。${t}`]]), r('最後に対応', O[4].n, [[O[3].n, `いちばん小さいのは「${O[4].n}」の${O[4].s}点です。${t}`]])] };
});
add('estimate', 'tm-2.2b', '見積り', '工数と三点見積りを計算し直す', ({ I, P, shuf }, lv) => {
  const K = shuf(['分析', '設計', '実装', '実行', '報告']), tri = k => { let a, m, b; do { a = I(2, 9); m = a + I(1, 5); b = m + I(1, 12); } while ((a + 4 * m + b) % 6 || (a + 4 * m + b) / 6 === m && lv > 1); const e = (a + 4 * m + b) / 6, av = Math.round((a + m + b) / 3), t = `（${a} ＋ 4×${m} ＋ ${b}）÷ 6で、${e}日です。`; return r(`${k} ${a}・${m}・${b}`, `${e}日`, [[`${av === e ? e + 1 : av}日`, `${t}三点見積りでは、最頻値だけを4倍します。`], [`${e + 2}日`, `${t}三点見積りでは、最頻値だけを4倍します。`]]); };
  const day2 = k => { const n = I(2, 6), d = I(3, 12); return r(`${k} ${n}人×${d}日`, `${n * d}人日`, [[`${n * d - n}人日`, `${n}人 × ${d}日で、${n * d}人日です。人数と日数をかけ直して確かめます。`], [`${n + d}人日`, `足し算になっています。${n}人 × ${d}日で、${n * d}人日です。`]]); };
  const h = I(5, 7), H = k => { const n = I(2, 5), d = I(3, 9); return r(`${k} ${n}人×${d}日`, `${n * d * h}時間`, [[`${n * d * 8}時間`, `1日8時間で計算しています。1日${h}時間なので、${n * d * h}時間です。見積りの前提を確かめます。`], [`${n * d}時間`, `1日${h}時間がかけられていません。${n}人 × ${d}日 × ${h}時間で、${n * d * h}時間です。`]]); };
  return { app: '見積書', title: 'テストの見積り', spec: ['3つの数字は、楽観値・最頻値・悲観値（日）', '三点見積り ＝（楽観値 ＋ 4×最頻値 ＋ 悲観値）÷ 6', '人日 ＝ 人数 × 日数', `時間 ＝ 人数 × 日数 × ${h}時間`], rows: [tri(K[0]), tri(K[1]), ...(lv > 1 ? [tri(K[2])] : []), day2('準備'), day2('環境'), H('教育'), ...(lv > 1 ? [H('会議')] : [])] };
});
add('cost', 'tm-3.2b', 'テストの費用', '実績と残りと1件あたりを確かめる', ({ I, P }, lv) => {
  const u = P([2, 3, 4, 5]), n = I(5, 16) * 10, used = u * n, q = P(lv > 1 ? [40, 50, 60, 75, 80] : [50, 80]), plan = used * 100 / q, rest = I(2, 9) * 10;
  return { app: '費用の管理', title: 'テストの費用', spec: ['残りの予算 ＝ 予算 − 実績', '使った割合 ＝ 実績 ÷ 予算（四捨五入）', '1件あたり ＝ 実績 ÷ 実行ずみの件数', '残りに要る費用 ＝ 1件あたり × 残りの件数'],
    rows: [r('予算', man(Math.round(plan))), r('実績', man(used)), r('実行ずみ', `${n}件`), r('残り', `${rest}件`), r('残りの予算', man(Math.round(plan) - used), [[man(Math.round(plan) - used + 10), `${man(Math.round(plan))} − ${man(used)}で、${man(Math.round(plan) - used)}です。予定と実績の差を計算し直します。`]]), r('使った割合', `${rpc(used, Math.round(plan))}%`, [[`${rpc(used, Math.round(plan)) + 1}%`, `${used} ÷ ${Math.round(plan)}で、${rpc(used, Math.round(plan))}%です。予算をもとにして割ります。`], [`${100 - rpc(used, Math.round(plan)) === rpc(used, Math.round(plan)) ? 45 : 100 - rpc(used, Math.round(plan))}%`, `残りの割合ではなく、使った割合です。${used} ÷ ${Math.round(plan)}で、${rpc(used, Math.round(plan))}%です。`]]), r('1件あたり', man(u), [[man(u + 1), `${man(used)} ÷ ${n}件で、${man(u)}です。費用対効果を比べるもとになる値です。`]]), r('残りに要る費用', man(u * rest), [[man(u * rest + u * 10), `${man(u)} × ${rest}件で、${man(u * rest)}です。残りの予算で足りるかを、この値で判断します。`], [man(u * n + u * rest), `実績までふくめています。${man(u)} × ${rest}件で、${man(u * rest)}です。残りの予算と比べるための値です。`]], ['1件あたり'], true)] };
});
add('plan', 'tm-1.1', '要員と日程', '休みと受け持ちと引き渡し日を見る', ({ I, P, shuf }, lv) => {
  let s = I(0, 300); while (off(s)) s++; const n = lv > 1 ? I(4, 11) : I(3, 8), M = P([30, 40, 50]), next = x => { do x++; while (off(x)); return x; }; let e = s; for (let i = 1; i < n; i++) e = next(e); const g = next(e), cal = s + n - 1;
  const N = shuf(['Aさん', 'Bさん', 'Cさん', 'Dさん']).slice(0, lv > 1 ? 4 : 3).sort(), t = '休みの日を日程表に書き込んで、1日ずつ数えます。';
  return { app: '日程表', title: 'テストの計画', spec: ['テストをするのは平日だけ。土日は休み', '日数は、始める日を1日目として数える', '引き渡す日は、終わる日の次の平日', `1人の受け持ちは${M}件まで`],
    rows: [r('始める日', md(s)), r('日数', `${n}日`), r('終わる日', md(e), [cal !== e ? [md(cal), `土日も数えています。平日だけで${n}日を数えると、${md(e)}です。${t}`] : [md(g), `始める日を1日目とすると、${n}日目は${md(e)}です。${t}`], [md(g), `始める日を1日目とすると、${n}日目は${md(e)}です。${t}`]]),
      r('引き渡す日', md(g), [[md(e), `終わる日と同じ日です。次の平日は${md(g)}です。${t}`], off(e + 1) ? [md(e + 1), `${md(e + 1)}は休みです。次の平日は${md(g)}です。${t}`] : [md(next(g)), `次の平日は${md(g)}です。${t}`]], ['終わる日'], true),
      ...N.map(k => r(`${k}の受け持ち`, `${lv > 2 ? M - I(0, 1) : M - I(0, 12)}件`, [[`${M + (lv > 2 ? 1 : I(2, 9))}件`, `1人の上限の${M}件をこえています。割り当ては、上限と1人ずつ比べて確かめます。`]]))] };
});
add('ticket', 'tm-2.3a', '欠陥の票', '必須の項目と状態の流れを確かめる', ({ I, P, shuf }, lv) => {
  const no = I(101, 880), F = ['新規', '対応中', '解決', '完了'], A = [[0, 1], [1, 2], [2, 3], [2, 1]], B = [[0, 2], [1, 3], [0, 3], [1, 0]], j = x => `${F[x[0]]} → ${F[x[1]]}`, d = I(10, 300), t = '欠陥ワークフローの図で、線のない移り方を探します。', gap = () => lv > 2 ? P([0, 0, 1]) : I(1, 9);
  const mv = k => r(k, j(P(A)), shuf(B).map(b => [j(b), `「${F[b[0]]}」から「${F[b[1]]}」へは進めません。${t}`]));
  const dt = k => { const x = d + I(0, 20), y = x + gap(), b = lv > 2 ? 1 : I(1, 5); return r(k, `${sd(x)} → ${sd(y)}`, [[`${sd(x)} → ${sd(x - b)}`, `解決した日が、報告した日より前になっています。日付の前後は、同じ日と1日前を試します。`]]); };
  const need = (k, v) => r(k, v, [['（空欄）', `「${k.split(' ')[1]}」は必須の項目です。空欄のままでは、調べる人が再現や判断をできません。`]]);
  let i = no; const q = () => i++;
  return { app: '欠陥の管理', title: '欠陥の一覧', spec: ['必須は見出し・手順・重要度。担当は任意', '状態は 新規→対応中→解決→完了 の順に進む', '再テストが不合格なら、解決→対応中に戻す', '日付は 報告日→解決日。同じ日でもよい', '重要度は、高・中・低のどれか'],
    rows: shuf([() => need(`${q()} ${P(['見出し', '手順'])}`, 'あり'), () => mv(`${q()} 状態`), () => mv(`${q()} 状態`), () => dt(`${q()} 日付`), ...(lv > 1 ? [() => dt(`${q()} 日付`)] : []), () => r(`${q()} 重要度`, P(['高', '中', '低']), [[P(['不明', '急ぎ', '要確認']), '重要度は、高・中・低のどれかです。決めた値だけを使わないと、集計ができません。'], ['（空欄）', '「重要度」は必須の項目です。空欄のままでは、対応の順を決められません。']]), () => r(`${q()} 担当`, P(['（空欄）', 'Aさん', 'Bさん']))]).map(f => f()) };
});
add('tool', 'tm-1.6b', 'ツール導入の費用', '節約と回収までの月数を確かめる', ({ I, P }, lv) => {
  let h, w, fee, init, cut, net; do { h = I(2, 12) * 10; w = P([3000, 4000, 5000, 6000]); cut = h * w / 1e4; fee = I(1, 9); net = cut - fee; init = I(4, 24) * 10; } while (!Number.isInteger(cut) || net < 4 || init <= net || (lv > 2 && init % net !== 0 && init % net !== 1 && init % net !== net - 1)); const mo = Math.ceil(init / net), y1 = net * 12 - init, y3 = net * 36 - init, m = n => n < 0 ? `−${man(-n)}` : man(n), t = '毎月の費用と、はじめだけの費用を分けて計算します。';
  return { app: '導入の検討', title: 'ツールの費用と効果', spec: ['へる費用 ＝ へる時間 × 1時間の費用', '月の節約 ＝ へる費用 − 月の利用料', '回収の月数 ＝ 導入の費用 ÷ 月の節約（端数は切り上げ）', 'N年の効果 ＝ 月の節約 × 12 × N − 導入の費用'],
    rows: [r('導入の費用', man(init)), r('へる時間', `月${h}時間`), r('1時間の費用', yen(w)), r('月の利用料', man(fee)), r('へる費用', `月${man(cut)}`, [[`月${man(cut + 2)}`, `${h}時間 × ${yen(w)}で、月${man(cut)}です。${t}`]]), r('月の節約', man(net), [[man(cut), `月の利用料を引いていません。${cut} − ${fee}で、${man(net)}です。${t}`], [man(cut + fee), `利用料は引きます。${cut} − ${fee}で、${man(net)}です。${t}`]], ['へる費用']),
      r('回収の月数', `${mo}か月`, [[`${init % net ? mo - 1 : mo + 1}か月`, `${init} ÷ ${net}を切り上げて、${mo}か月です。割り切れる場合と、端数の出る場合を確かめます。`]], ['へる費用', '月の節約'], true), r('1年の効果', m(y1), [[m(net * 12), `導入の費用を引いていません。${net} × 12 − ${init}で、${m(y1)}です。${t}`], [m(cut * 12 - init), `月の利用料を引いていません。${net} × 12 − ${init}で、${m(y1)}です。${t}`]], ['へる費用', '月の節約']), r('3年の効果', m(y3), [[m(net * 36), `導入の費用を引いていません。${net} × 36 − ${init}で、${m(y3)}です。${t}`]], ['へる費用', '月の節約'])] };
});
window.SPOTS = S;

// ---- 画面 ----
const el = (tag, a, ...k) => { const e = document.createElement(tag); for (const n in a) n === 'onclick' ? e.addEventListener('click', a[n]) : e.setAttribute(n, a[n]); e.append(...k); return e; };
const se = n => { try { window.Snd?.se(n); } catch {} }, SEC = [0, 60, 75, 90], ROUNDS = 3;
window.Spot = { mount(root, id, { lv = 1, done } = {}) {
  lv = Math.max(1, Math.min(3, lv | 0)); let T = 0, no = 0, all = 0, got = 0, bad = 0, dead = false; const halt = () => { clearInterval(T); T = 0; };
  const start = () => {
    halt(); no++; const q = S[id].make(Math.random, lv), n = q.rows.filter(x => x.bug).length; let left = SEC[lv], f = 0, over = false, hide = 0; all += n;
    const tm = el('b', {}), fd = el('b', {}), ms = el('div', { class: 'sp-ms', 'aria-live': 'polite', onclick: () => { if (!over) ms.style.display = 'none'; } }), foot = el('div', { class: 'sp-foot' }), show = () => { left = Math.max(0, left); tm.textContent = `${left / 60 | 0}:${String(left % 60).padStart(2, '0')}`; fd.textContent = `${f} / ${n}`; }, say = (b, t, red) => { ms.className = 'sp-ms' + (red ? ' sp-red' : ''); ms.replaceChildren(el('b', {}, b), ...t.map(x => el('p', {}, x))); ms.style.display = ''; clearTimeout(hide); hide = setTimeout(() => { if (!over) ms.style.display = 'none'; }, 5000); }, why = () => q.rows.filter(x => x.bug).map(x => n > 1 ? `${x.k}：${x.bug}` : x.bug);
    const mark = (b, t) => { b.classList.add('sp-hit'); b.insertBefore(el('span', { class: 'sp-stamp' + (t === '不具合' ? '' : ' sp-late') }, t), b.lastChild); };
    const end = () => { over = true; halt(); btn.forEach(b => { b.disabled = true; }); ms.classList.add('sp-still'); foot.append(el('button', { class: 'sp-next', 'data-key': 'Enter', type: 'button', onclick: () => { if (no < ROUNDS) { se('page'); start(); } else fin(); } }, no < ROUNDS ? '次へ' : '結果を見る')); foot.lastChild.focus({ preventScroll: true }); foot.scrollIntoView({ block: 'end' }); };
    const tap = (x, b) => { if (over || b.classList.contains('sp-hit')) return;
      if (x.bug) { f++; got++; mark(b, '不具合'); se(f === n ? 'win' : 'hit'); show(); if (f < n) say('発見', [x.bug], 1); else { say(n > 1 ? `${n}つとも発見` : '発見', why(), 1); end(); } }
      else { bad++; left -= 3; se('miss'); b.classList.remove('sp-miss'); void b.offsetWidth; b.classList.add('sp-miss'); show(); say('ここは仕様どおり', [`「${x.k}」は合っています。3秒へりました。`]); if (left <= 0) late(); } };
    const late = () => { if (over) return; const L = q.rows.map((x, i) => [x, btn[i]]).filter(([x, b]) => x.bug && !b.classList.contains('sp-hit')); L.forEach(([, b]) => mark(b, '見のがし')); se('miss'); say('時間切れ', why()); end(); };
    const btn = q.rows.map((x, i) => { const b = el('button', { class: 'sp-r' + (x.big ? ' sp-big' : ''), 'data-key': i + 1, type: 'button', onclick: () => tap(x, b) }, el('span', { class: 'sp-k' }, x.k), el('b', { class: 'sp-v' }, x.v)); return b; });
    root.replaceChildren(el('div', { class: 'sp-game' }, el('div', { class: 'sp-hu' }, el('div', {}, '残り', tm), el('div', {}, '発見', fd), el('div', {}, '画面', el('b', {}, `${no} / ${ROUNDS}`))), el('div', { class: 'sp-spec' }, el('div', { class: 'sp-sh' }, '仕様', el('span', {}, '画面の中の、ちがう行をタップ')), el('ol', {}, ...q.spec.map(s => el('li', {}, s))), ...(q.base ? [el('p', { class: 'sp-base' }, q.base)] : [])), el('div', { class: q.kind === 'phone' ? 'sp-ph' : 'sp-bd' }, el('div', { class: 'sp-app' }, q.app), el('h3', {}, q.title), ...btn), el('div', { class: 'sp-end' }, ms, foot)));
    for (let p = root; p; p = p.parentElement) p.scrollTop = 0;
    ms.style.display = 'none'; show(); T = setInterval(() => { if (document.hidden) return; if (!root.isConnected) return halt(); left--; show(); if (left <= 0) late(); }, 1000);
  };
  const fin = () => { if (dead) return; dead = true; halt(); done?.(Math.max(0, got / all - bad * .08), `不具合${all}つのうち、${got}つを見つけました。${bad ? `仕様どおりの行を${bad}回タップしました。` : '合っている行のタップは0回です。'}`); };
  start(); return { stop() { dead = true; halt(); } };
} };
})();
