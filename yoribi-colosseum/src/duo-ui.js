// ヨリビコロシアム：2対2の札と指示。文の送り・体力の動きは、ヨリビの BattleUI をそのまま使う
var DuoUI = class extends BattleUI {
  open(b, sc) {
    super.open(b, sc);
    this.L.e.classList.add("duo");
    this.el = [null, null, null, null];
    this.boxes = [null, null, null, null];
    this.last = [0, 0];
    for (const a of [0, 1]) this.top.append(h("div", "duoc c" + a, h("div", "balls"), h("div", "bx")));
    this.balls();
    const f2 = this.L.e.querySelector(".bspd");
    f2?.addEventListener("click", () => { sc.spd = this.ui.S.opt.spd || 0; });
    sc.spd = this.ui.S.opt.spd || 0;
    this.L.e.querySelector(".bmode")?.remove();
  }
  balls() {
    [this.b.S.party, this.b.foe.party].forEach((P, a) => this.top.querySelector(`.c${a} .balls`).replaceChildren(...P.map((m) => h("i", alive(m) ? "" : "ko"))));
  }
  box(s, e) {
    const o = this.el[s];
    this.balls();
    if (o) o.remove(), this.el[s] = null;
    if (!e) return;
    const m = this.b.mon(s), T = this.b.types(s), x = h("div", `hpb d${s}`, h("div", "r1", ...T.map((t) => {
      const i = h("i", "typeMark", TYPES[t][0]);
      i.style.background = TYPES[t][1];
      return i;
    }), h("b", "", nameOf(m)), h("span", "stt no", "")), h("div", "r2", h("span", "lv", "Lv" + m.lv), h("div", "bar g", h("i")), h("span", "num", "")));
    x.style.order = { 0: 0, 1: 1, 2: 1, 3: 0 }[s];
    this.top.querySelector(`.c${s > 1 ? 1 : 0} .bx`).append(x);
    this.el[s] = x;
    this.set(s, m.hp, calc(m).hp);
    this.stat(s, m.st);
    const n = x.querySelector(".r1 b");
    for (let z = 15; n.scrollWidth > n.clientWidth && z >= 9; z -= 0.5) n.style.fontSize = z + "px";
  }
  async hpWait() {
    await this.hpJob;
    this.balls();
  }
  lit(L) { this.el.forEach((x, i) => x?.classList.toggle("lit", L.includes(i))); }
  panel(cls) {
    this.L.e.classList.add("choose");
    this.cmd.className = "bcmd " + cls;
    this.cmd.replaceChildren();
    return this.cmd;
  }
  shut() {
    this.cmd.replaceChildren();
    this.L.e.classList.remove("choose", "mvo");
    this.mvo = false;
    this.lit([]);
    this.onTap3 = null;
    this.sc.mark = null;
    this.hold();
  }
  // 場の2体ぶんの指示をそろえる。2体めで「もどる」と、1体めからえらび直せる
  async orders() {
    const b = this.b, A = [null, null], P = [0, 1].filter((p) => b.up(p) && !b.forced(p));
    this.fast = false;
    for (let i = 0; i < P.length; ) {
      const p = P[i], r = await this.order1(p, i > 0, i > 0 && A[P[0]].t === "switch" ? A[P[0]].i : -1);
      if (r) A[p] = r, i++;
      else i = Math.max(0, i - 1);
    }
    this.shut();
    return A;
  }
  order1(p, back, used) {
    const b = this.b, sc = this.sc, m = b.mon(p), A7 = this.ui.audio;
    sc.cut(() => sc.over(p), false);
    return new Promise((res) => {
      const top = (sel = 0) => {
        this.L.e.classList.remove("mvo");
        this.onTap3 = null;
        sc.mark = [{ p, c: [1, 0.82, 0.35] }];
        this.lit([p]);
        this.line(`${nameOf(m)}は どうする？`);
        const no = b.canSwitch(p), R = b.rest(p).filter((i) => i !== used), L = [{ label: "たたかう", cls: "k0" }, { label: "いれかえ", cls: "k2", off: !!no || !R.length }];
        if (back) L.push({ label: "← もどる", cls: "k3" });
        const box = this.panel("c4" + (back ? " c3" : "")), ls = this.ui.list(box, L, { cols: L.length, sel, onPick: (i) => {
          A7.se(i === 2 ? "cancel" : "ok");
          if (i === 0) moves();
          else if (i === 1) swap(R);
          else res(null);
        } });
        this.key = (k) => {
          if (k === "b") {
            if (back) A7.se("cancel"), res(null);
          } else ls.key(k);
        };
      }, swap = async (R) => {
        const i = await this.bench(R, `${nameOf(m)}と、だれを入れかえますか？`, true);
        if (i === null) top(1);
        else res({ t: "switch", i });
      }, moves = () => {
        this.L.e.classList.add("mvo");
        this.onTap3 = null;
        sc.mark = [{ p, c: [1, 0.82, 0.35] }];
        this.lit([p]);
        const box = this.panel("mv"), g = h("div", "mvs"), info = h("div", "mvi"), bk = h("button", "it back", "← もどる"), lk = b.lockOf(p);
        bk.type = "button";
        box.append(g, info, bk);
        const F2 = b.foes(p), ls = this.ui.list(g, m.moves.map((q, i) => {
          const M = MOVES[q.id], at = M.cat !== "-", r = reach(q.id), n = h("span", "mvn", h("span", "m1", h("b", "", M.name), h("i", "ty", TYPES[M.type][0])), h("span", "m2", h("span", "", "威力", h("b", "", at ? M.fix || M.half ? "—" : M.pow : "—")), h("span", "", "PP", h("b", q.pp <= 0 ? "lowp" : "", `${q.pp}/${maxPP(q)}`))), h("span", "m3", h("span", "rch " + r, { one: "1体をえらぶ", foes: "相手2体", all: "自分以外ぜんぶ", self: M.scr ? "味方の場" : "自分" }[r]), at ? h("em", "", mark(Math.max(...F2.map((t) => eff(M.type, b.types(t)))))) : null));
          n.style.setProperty("--ty", TYPES[M.type][1]);
          return { node: n, cls: "mvb", M, r, off: q.pp <= 0 && m.moves.some((k) => k.pp > 0) || lk >= 0 && lk !== i };
        }), { cols: 2, sel: Math.min(this.last[p], m.moves.length - 1), onSel: (i, it) => info.replaceChildren(h("b", "", it.M.name), h("p", "", it.M.desc)), onPick: (i, it) => {
          this.last[p] = i;
          A7.se("ok");
          if (it.r === "one" && it.M.cat !== undefined) aim(i, it.M);
          else if (it.r === "all" && b.up(p ^ 1) && it.M.pow) wide(i, it.M);
          else res({ t: "move", i });
        } }), out = () => {
          A7.se("cancel");
          top(0);
        };
        bk.addEventListener("click", out);
        this.key = (k) => k === "b" ? out() : ls.key(k);
      }, mark = (e) => e >= 2 ? "ばつぐん" : e === 0 ? "効果なし" : e < 1 ? "いまひとつ" : "", card = (t, M) => {
        const q = b.mon(t), c = calc(q).hp, e = M.cat !== "-" && !M.fix && !M.half ? eff(M.type, b.types(t)) : 1, w = mark(e), x = h("span", "aimc", h("b", "", nameOf(q)), h("span", "bar " + (q.hp / c > 0.5 ? "g" : q.hp / c > 0.2 ? "y" : "r"), h("i")), h("em", e >= 2 ? "up" : e < 1 ? "dn" : "", t < 2 ? "味方" + (w ? "・" + w : "") : w || "ふつう"));
        x.querySelector(".bar i").style.width = q.hp / c * 100 + "%";
        return x;
      }, aim = (i, M) => {
        // 画面の並びと同じに、左の相手・右の相手・となりの味方
        const T = [3, 2].filter((t) => b.up(t)).concat(b.up(p ^ 1) ? [p ^ 1] : []), box = this.panel("aim");
        this.L.e.classList.remove("mvo");
        this.line(`${M.name}を、だれに使いますか？`);
        const pick = (n) => {
          A7.se("ok");
          res({ t: "move", i, tg: T[n] });
        }, ls = this.ui.list(box, [...T.map((t) => ({ node: card(t, M), cls: "aimb" + (t < 2 ? " ally" : "") })), { label: "← もどる", cls: "back" }], { cols: 2, sel: 0, onSel: (n) => {
          const t = T[n];
          this.lit(t === undefined ? [p] : [p, t]);
          sc.mark = [{ p, c: [1, 0.82, 0.35] }, ...t === undefined ? [] : [{ p: t, c: t < 2 ? [0.45, 0.9, 0.5] : [1, 0.3, 0.2] }]];
        }, onPick: (n) => n < T.length ? pick(n) : out() }), out = () => {
          A7.se("cancel");
          moves();
        };
        // 場のヨリビに直接ふれても、えらべる
        this.onTap3 = (x, y) => {
          let bn = -1, bd = 90;
          T.forEach((t, n) => {
            const a = sc.at(t), q = this.ui.v.R.project(a.x, a.y, a.z), d = Math.hypot(q[0] * innerWidth - x, q[1] * innerHeight - y);
            if (d < bd) bd = d, bn = n;
          });
          if (bn >= 0) pick(bn);
        };
        this.key = (k) => k === "b" ? out() : ls.key(k);
      }, wide = (i, M) => {
        // 味方にも当たる技は、確かめてから
        const t = p ^ 1, e = eff(M.type, b.types(t)), safe = !e || M.type === "tu" && b.ab(t) === "fuyuu";
        if (safe) return res({ t: "move", i });
        this.L.e.classList.remove("mvo");
        sc.mark = [{ p, c: [1, 0.82, 0.35] }, ...b.foes(p).concat(t).map((q) => ({ p: q, c: [1, 0.3, 0.2] }))];
        this.lit([t, ...b.foes(p)]);
        this.line(`味方の${nameOf(b.mon(t))}にも当たります${e >= 2 ? "（ばつぐん）" : ""}`);
        const box = this.panel("c4"), ls = this.ui.list(box, [{ label: "使う", cls: "k0" }, { label: "← もどる", cls: "k3" }], { cols: 2, sel: 0, onPick: (n) => {
          A7.se(n ? "cancel" : "ok");
          n ? moves() : res({ t: "move", i });
        } });
        this.key = (k) => k === "b" ? moves() : ls.key(k);
      };
      top();
    });
  }
  // 控えからえらぶ
  bench(R, text, back) {
    const b = this.b, A7 = this.ui.audio;
    return new Promise((res) => {
      this.L.e.classList.remove("mvo");
      this.line(text);
      const box = this.panel("aim"), end = (i) => {
        A7.se(i === null ? "cancel" : "ok");
        res(i);
      }, ls = this.ui.list(box, [...R.map((i) => {
        const m = b.S.party[i], c = calc(m).hp, k = m.hp / c, x = h("span", "aimc pk", this.ui.v.thumb(m.id), h("b", "", nameOf(m)), h("span", "bar " + (k > 0.5 ? "g" : k > 0.2 ? "y" : "r"), h("i")), h("em", "", `${m.hp} / ${c}`));
        x.querySelector(".bar i").style.width = k * 100 + "%";
        return { node: x, cls: "aimb" };
      }), ...back ? [{ label: "← もどる", cls: "back" }] : []], { cols: 2, sel: 0, onPick: (n) => end(n < R.length ? R[n] : null) });
      this.key = (k) => {
        if (k === "b") back && end(null);
        else ls.key(k);
      };
    });
  }
  async next2(p) {
    const i = await this.bench(this.b.rest(p), "つぎに出すヨリビを、えらんでください", false);
    this.shut();
    return i;
  }
  look() {
    super.look();
    let x0 = 0, y0 = 0;
    const E = this.L.e;
    E.addEventListener("pointerdown", (e) => { x0 = e.clientX, y0 = e.clientY; });
    E.addEventListener("pointerup", (e) => {
      if (this.onTap3 && !e.target.closest("button,.bbot") && Math.hypot(e.clientX - x0, e.clientY - y0) < 8) this.onTap3(e.clientX, e.clientY);
    });
  }
};
