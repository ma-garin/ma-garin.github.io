// ヨリビコロシアム：2対2の勝負の計算。画面のことは何も知らない
// 立ち位置は 0・1 が自分、2・3 が相手。もとの Battle は「0 か 1 の側」で書かれているので、
// 「向かい」を求めるところ（this.op）だけを差しかえ、技の中身はヨリビと同じものを使う
var FOES2 = new Set("iwanadare oonami fubuki koorikaze konayuki awa happa wakuwaku itohaki hoeru shippo niramu hanaarashi".split(" "));
var ALL3 = new Set("jishin jinarashi".split(" "));
// 技の届く先：foes＝相手2体　all＝自分以外ぜんぶ　self＝自分・場　one＝1体をえらぶ
var reach = (k) => {
  const M = MOVES[k];
  if (ALL3.has(k)) return "all";
  if (FOES2.has(k)) return "foes";
  if (M.counter || M.cat === "-" && !M.st && !M.seed && !M.cf && !M.roar && !(M.sc && M.sc.some((q) => q[0] === "f"))) return "self";
  return "one";
};
var Duo = class extends Battle {
  constructor(a) {
    super(a);
    const Z = [0, 1].map(() => ({ rf: 0, ls: 0, spike: 0 })), mk = (p, i, z) => {
      const o = { p, i, v: fresh(), part: new Set() };
      for (const k of ["rf", "ls", "spike"]) Object.defineProperty(o, k, { get: () => z[k], set: (x) => { z[k] = x; } });
      return o;
    }, me = a.S.party, it = a.foe.party;
    this.sd = [mk(me, 0, Z[0]), mk(me, 1, Z[0]), mk(it, 0, Z[1]), mk(it, 1, Z[1])];
    this.gone = this.sd.map((d) => !d.p[d.i]);
    this.sd.forEach((d, p) => { if (this.gone[p]) d.i = 0; });
    this.user = null;
    this.tg = null;
    this.ending = false;
    this.phase = "cmd";
    this.q = [];
  }
  far(s) { return s > 1; }
  up(p) { return !this.gone[p] && alive(this.mon(p)); }
  foes(s) { return (s > 1 ? [0, 1] : [2, 3]).filter((p) => this.up(p)); }
  op(s) {
    if (this.ending) return this.v(s).seedBy ?? this.foes(s)[0] ?? (s > 1 ? 0 : 2);
    if (s === this.user) return this.tg ?? this.foes(s)[0] ?? (s > 1 ? 0 : 2);
    return this.user ?? this.foes(s)[0] ?? (s > 1 ? 0 : 2);
  }
  canK() { return false; }
  canT() { return false; }
  nm(s) { return (s > 1 ? "相手の" : "") + nameOf(this.mon(s)); }
  // 場に出ていない、戦えるもの
  rest(s) {
    const a = s & 2, on = [a, a + 1].filter((p) => !this.gone[p]).map((p) => this.sd[p].i);
    return this.sd[s].p.map((m, i) => i).filter((i) => alive(this.sd[s].p[i]) && !on.includes(i));
  }
  canSwitch(p) {
    if (this.v(p).trap) return "しめつけられていて、もどれない！";
    if (this.foes(p).some((f2) => this.ab(f2) === "kagefumi")) return "影をつながれて、もどれない！";
    return "";
  }
  bySpeed(L) {
    return L.map((p) => [p, this.spd(p) + this.rng() * 0.01]).sort((a, b) => b[1] - a[1]).map((q) => q[0]);
  }
  order() { return this.bySpeed([0, 1, 2, 3].filter((p) => this.up(p))); }
  sides() { return [0, 2]; }
  start() {
    const on = (a) => [a, a + 1].filter((p) => !this.gone[p]), N = (L) => L.map((p) => nameOf(this.mon(p))).join("と");
    this.ev.push({ t: "trainer" });
    this.say(`${this.full()}が勝負をしかけてきた！`);
    for (const a of [2, 0]) {
      const L = on(a);
      this.say(a ? `${this.full()}は${N(L)}をくり出した！` : `ゆけっ！ ${N(L)}！`, { q: 1 });
      this.ev.push({ t: "send2", L: L.map((p) => ({ s: p, ...this.snap(p) })) });
    }
    for (const p of this.order()) this.enter(p);
    this.need = "act";
    this.fallen();
    return this.flush();
  }
  enter(s) {
    const a = this.ab(s), d = this.sd[s], m = this.mon(s);
    this.user = null;
    if (d.spike && !this.has(s, "kz") && a !== "fuyuu") {
      this.dmg(s, Math.max(1, Math.floor(this.st(s).hp / [8, 6, 4][d.spike - 1])), "spike");
      this.say(`${this.nm(s)}は、まきびしでけがをした！`);
      if (m.hp <= 0) return;
    }
    if (a === "sugomi" && this.foes(s).length) {
      this.abil(s);
      for (const f2 of this.foes(s)) this.boost(f2, "atk", -1, true);
    }
    const w = { amefura: "rain", hideri: "sun", sunaokoshi: "sand", yukifura: "hail" }[a];
    if (w && this.wx !== w) {
      this.abil(s);
      this.weather(w, 99);
    }
  }
  // 技が当たる先。えらんだ相手がもう倒れていたら、となりへ向かう
  aim(s, k, t) {
    const F = this.foes(s), m = s ^ 1, r = reach(k);
    if (r === "all") return [...F, ...this.up(m) ? [m] : []];
    if (r === "foes") return F;
    if (r === "self") {
      if (MOVES[k].counter) return [this.v(s).hurt?.by ?? F[0]].filter((p) => p !== undefined && this.up(p));
      return [F.find((p) => !this.acted[p]) ?? F[0]].filter((p) => p !== undefined);
    }
    if (t !== undefined && t !== null && t !== s && this.up(t)) return [t];
    return F.slice(0, 1);
  }
  power(s, k, o = {}) {
    const r = super.power(s, k, o);
    // 相手2体に当てる技は、2体いるあいだ半分になる（じしんの類は、そのまま）
    if (r.n && !MOVES[k].fix && (o.half ?? (reach(k) === "foes" && this.foes(s).length > 1))) r.n = Math.max(1, Math.floor(r.n / 2));
    return r;
  }
  use(s, k, slot, o = {}) {
    const go = (t, x) => {
      const n = this.ev.length;
      this.user = s;
      this.tg = t;
      super.use(s, x.k, x.slot, x.o);
      for (const e of this.ev.slice(n)) {
        if (e.t === "move" && e.tg === undefined) Object.assign(e, { tg: t, again: !!x.o.again });
        if (e.t === "seed") this.v(e.s).seedBy = s;
      }
      for (const p of [0, 1, 2, 3]) if (p !== s && this.v(p).hurt && this.v(p).hurt.by === undefined) this.v(p).hurt.by = s;
    }, T = this.aim(s, k, o.t ?? this.v(s).tt);
    this.did = null;
    this.v(s).tt = o.t ?? this.v(s).tt;
    if (!T.length) return;
    const wide = T.length > 1;
    go(T[0], { k, slot, o: { half: wide && reach(k) === "foes" } });
    if (this.did && reach(this.did) !== "one" && reach(this.did) !== "self" && !this.v(s).two) {
      for (const t of this.aim(s, this.did).filter((p) => p !== T[0])) {
        if (!alive(this.mon(s))) break;
        go(t, { k: this.did, slot: null, o: { again: 1, half: wide && reach(this.did) === "foes" } });
      }
    }
    if (!this.v(s).two) this.v(s).tt = undefined;
    this.user = null;
  }
  send(p, i) {
    const d = this.sd[p], m = this.mon(p);
    if (!this.gone[p] && alive(m)) {
      this.say(p > 1 ? `${this.full()}は${nameOf(m)}を引っこめた！` : `${nameOf(m)}、もどれ！`, { q: 1 });
      this.ev.push({ t: "recall", s: p });
      if (this.ab(p) === "kiyome") m.st = "";
    }
    if (m.st === "tox") m.n = 0;
    d.i = i;
    d.v = fresh();
    this.gone[p] = false;
    this.say(p > 1 ? `${this.full()}は${nameOf(this.mon(p))}をくり出した！` : `ゆけっ！ ${nameOf(this.mon(p))}！`, { q: 1 });
    this.ev.push({ t: "send2", L: [{ s: p, ...this.snap(p) }] });
    this.enter(p);
  }
  // A：0番・1番の行動 { t:"move", i, tg } か { t:"switch", i }。いない・動けないほうは null
  act(A) {
    if (this.over || this.need !== "act" || this.phase !== "cmd") return [];
    this.turn++;
    this.acted = [false, false, false, false];
    this.plan = [];
    for (const p of [0, 1, 2, 3]) Object.assign(this.v(p), { flinch: false, hurt: null, prot: false }).turns++;
    const L = [];
    for (const p of [0, 1]) if (this.up(p)) {
      let a = this.forced(p) || A[p] || { t: "none" };
      if (a.t === "move" && !a.k) {
        const lk = this.lockOf(p), q = this.mon(p).moves[lk >= 0 ? lk : a.i];
        a = { ...a, k: q && q.pp > 0 ? q.id : "waruagaki", q: q && q.pp > 0 ? q : null };
      }
      L.push({ ...a, p });
    }
    for (const p of [2, 3]) if (this.up(p)) {
      const a = this.forced(p) || this.think(p);
      this.plan.push({ ...a, p });
      L.push({ ...a, p });
    }
    const rank = (a) => a.t === "switch" ? 10 : a.t === "move" ? MOVES[a.k].pri || 0 : -9, sp2 = this.bySpeed(L.map((a) => a.p));
    this.q = L.sort((a, b) => rank(b) - rank(a) || sp2.indexOf(a.p) - sp2.indexOf(b.p));
    this.phase = "run";
    return this.step();
  }
  step() {
    while (this.q.length && !this.over) {
      const a = this.q.shift(), p = a.p;
      if (!this.up(p) || a.m && a.m !== this.mon(p)) continue;
      if (a.re) this.say(`${this.nm(p)}は反動で動けない！`);
      if (a.t === "switch") this.send(p, a.i);
      else if (a.t === "move") this.use(p, a.k, a.q || null, { t: a.tg });
      this.acted[p] = true;
      if (this.fallen()) return this.flush();
    }
    if (!this.over) {
      this.phase = "end";
      this.user = null;
      this.ending = true;
      this.endTurn();
      this.ending = false;
      this.phase = "cmd";
    }
    return this.flush();
  }
  dead() { return this.fallen(); }
  // 倒れたものを下げ、次を出す。勝負がついたか、こちらがえらぶ番なら true
  fallen() {
    const e0 = this.ending;
    this.ending = false;
    try {
      for (let g = 0; g < 9; g++) {
        for (const p of [2, 3, 0, 1]) if (!this.gone[p] && !alive(this.mon(p))) {
          this.ev.push({ t: "faint", s: p });
          this.say(`${this.nm(p)}は倒れた！`);
          this.gone[p] = true;
          this.q = this.q.filter((a) => a.p !== p);
        }
        if (this.over) return true;
        if (!this.S.party.some(alive)) return this.lose(), true;
        if (!this.foe.party.some(alive)) return this.win(), true;
        const f2 = [2, 3].find((p) => this.gone[p] && this.rest(p).length);
        if (f2 !== undefined) {
          this.send(f2, this.pickFoe(f2));
          continue;
        }
        const m = [0, 1].find((p) => this.gone[p] && this.rest(p).length);
        if (m !== undefined) {
          this.need = "faint";
          this.fp = m;
          return true;
        }
        return false;
      }
    } finally {
      this.ending = e0;
    }
    return false;
  }
  replace(i) {
    if (this.need !== "faint" || !this.rest(this.fp).includes(i)) return [];
    this.need = "act";
    this.send(this.fp, i);
    if (!this.fallen() && this.phase === "run") return this.step();
    return this.flush();
  }
  win() {
    this.ev.push({ t: "defeat" });
    this.say(`${this.full()}との勝負に勝った！`);
    if (this.foe.lose) this.ev.push({ t: "talk", who: this.foe.name, text: this.foe.lose });
    this.end("win");
  }
  lose() {
    this.say(`${this.full()}との勝負に敗れた！`);
    if (this.foe.win) this.ev.push({ t: "talk", who: this.foe.name, text: this.foe.win });
    this.end("lose");
  }
  // ---- 相手の考え ----
  guess(s, q, t) {
    const u = this.user, g = this.tg;
    this.user = s;
    this.tg = t;
    const r = this.power(s, q, { ai: 1 });
    this.user = u;
    this.tg = g;
    const M = MOVES[q];
    return { e: r.e, n: r.n * (M.mul === 1 ? 3 : M.mul || 1), acc: M.acc ? M.acc / 100 : 1 };
  }
  pickFoe(p) {
    const L = this.rest(p);
    let b = L[0], bs = -1e9;
    for (const i of L) {
      const m = this.foe.party[i], s = Math.max(0, ...m.moves.flatMap((q) => this.foes(p).map((t) => MOVES[q.id].pow ? eff(MOVES[q.id].type, this.types(t)) * MOVES[q.id].pow : 0))) - i;
      if (s > bs) bs = s, b = i;
    }
    return b;
  }
  think(p) {
    const m = this.mon(p), v = this.v(p), F = this.foes(p), mate = p ^ 1, L = m.moves.filter((q) => q.pp > 0), full = this.st(p).hp, ally = this.plan.find((a) => a.p === mate), lk = this.lockOf(p);
    if (!L.length) return { t: "move", k: "waruagaki", q: null, tg: F[0] };
    let best = null, bs = -1e9;
    const put = (q, t, s) => {
      s += this.rng() * 22;
      if (s > bs) bs = s, best = { t: "move", k: q.id, q, tg: t };
    }, hurt = (q, t) => {
      const r = this.guess(p, q.id, t), hp = this.mon(t).hp;
      if (!r.e) return -50;
      let s = 40 + Math.min(120, r.n / Math.max(1, hp) * 100) * r.acc;
      if (r.n * 0.85 >= hp) s += 60 + (MOVES[q.id].pri || 0) * 20;
      if (ally?.t === "move" && ally.tg === t && reach(ally.k) === "one" && MOVES[ally.k].pow) {
        const w = this.guess(mate, ally.k, t).n * 0.85;
        s += w >= hp ? -45 : w + r.n * 0.85 >= hp ? 35 : 0;
      }
      return s;
    };
    for (const q of lk >= 0 ? [m.moves[lk]] : L) {
      const M = MOVES[q.id], r = reach(q.id);
      if (M.cat !== "-" && !M.counter) {
        if (r === "one") {
          for (const t of F) put(q, t, hurt(q, t) - (M.re || M.two ? 25 : 0) - (M.rc && m.hp < full / 3 ? 20 : 0));
          continue;
        }
        let s = F.reduce((a, t) => a + Math.max(0, hurt(q, t) - 25), 0) + 12;
        if (r === "all" && this.up(mate)) {
          const w = this.guess(p, q.id, mate);
          if (w.e && !(ally && ally.t === "move" && MOVES[ally.k].prot)) s -= Math.min(160, w.n / Math.max(1, this.mon(mate).hp) * 130);
        }
        put(q, null, s);
        continue;
      }
      if (M.prot) {
        const a = ally?.t === "move" && reach(ally.k) === "all" && this.guess(mate, ally.k, p).e;
        put(q, null, v.pn ? -60 : a ? 175 : v.turns < 2 ? 56 : 48);
        continue;
      }
      if (r === "one") {
        for (const t of F) {
          const A7 = this.mon(t), w = this.v(t);
          let s = 78;
          if (M.st) s = A7.st || w.sub || !eff(M.type, this.types(t)) || M.st === "par" && this.has(t, "ra") || M.st === "brn" && this.has(t, "hi") ? -40 : M.st === "slp" ? 104 : 92;
          if (M.cf) s = w.conf ? -40 : 74;
          if (M.seed) s = w.seed || this.has(t, "ku") ? -40 : 84;
          if (M.roar || M.counter) s = -40;
          if (M.sc) for (const [, k, n] of M.sc) if (Math.abs(w.s[k]) >= 2 && Math.sign(w.s[k]) === Math.sign(n)) s -= 50;
          put(q, t, (s > 0 ? s * (M.acc ? M.acc / 100 : 1) : s) - (v.last === q.id ? 18 : 0));
        }
        continue;
      }
      let s = 60 + (v.turns < 2 ? 14 : -14);
      if (M.heal || M.rest) s = m.hp < full * 0.45 ? 130 : -40;
      if (M.scr) s = this.sd[p][M.scr] ? -40 : 82;
      if (M.wx) s = this.wx === M.wx ? -40 : 70;
      if (M.spike) s = this.sd[F[0]]?.spike ? -40 : 62;
      if (M.sub) s = v.sub || m.hp < full / 3 ? -40 : s;
      if (M.focus) s = v.focus ? -40 : s;
      if (M.sc) for (const [w, k, n] of M.sc) if ((w === "f" ? F : [p]).every((t) => Math.abs(this.v(t).s[k]) >= 2 && Math.sign(this.v(t).s[k]) === Math.sign(n))) s -= 50;
      if (v.last === q.id) s -= 18;
      put(q, null, s);
    }
    return best;
  }
};
