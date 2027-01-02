// ヨリビコロシアム：はじまりの画面 → 1戦 → 結果
// いまの中身は「闘技場での2対2を1戦」。両方の手もちは決まっている
var TEAM = {
  me: [[3, 50, ["honoo", "saiko", "onibi", "mamoru"], "nokoribi"], [82, 50, ["tsujigiri", "kagekiri", "hoeru", "mamoru"]], [6, 50, ["oonami", "bouhu", "amagoi", "mamoru"]], [25, 50, ["iwanadare", "jishin", "tsuno", "mamoru"]]],
  foe: [[62, 50, ["jishin", "dokukiba", "iwanadare", "mamoru"]], [56, 50, ["jumanboruto", "bouhu", "denjiha", "mamoru"]], [44, 50, ["oonami", "hanaarashi", "gigasui", "nemurikona"]], [79, 50, ["tsurara", "iwanadare", "jishin", "mamoru"]]]
};
var crew = (L, rng, f2) => L.map(([id, lv, moves]) => create(id, lv, rng, { moves, iv: Array(6).fill(f2 ? 25 : 31), nat: 0, sex: void 0, shiny: false }));
async function colosseum({ view, ui, input, game, store: st }) {
  const sc = view.battleS, S = game.state = newGame({ name: "アオイ" }), rec = (() => {
    try {
      const o = JSON.parse(localStorage.getItem(KEY2));
      return o && typeof o === "object" ? o : {};
    } catch {
      return {};
    }
  })(), keep = () => {
    try {
      localStorage.setItem(KEY2, JSON.stringify({ v: 1, win: rec.win || 0, lose: rec.lose || 0, spd: S.opt.spd || 0 }));
    } catch {
    }
  };
  void st;
  Object.assign(window.__game, { Duo, crew, TEAM, newGame, createRng, MOVES, YORI, reach, calc });
  game.noSave = true;
  S.opt.anim = 1;
  S.opt.cam = [0, 0, 1];
  S.opt.spd = rec.spd || 0;
  S.flags.camt = 1;
  ui.applySet?.();
  await sc.base();
  view.setScene(sc);
  sc.cut(() => sc.turnShot());
  $2("boot").classList.add("out");
  view.fade(0, 900);
  // 題の画面のあいだに、先発と2人の形を作りはじめる
  prebake([...TEAM.me.slice(0, 2), ...TEAM.foe.slice(0, 2)].map(([id]) => [YORI[id].model, RES]).concat([["hero_a", 1.1], ["ritsu", 1.1], ["otoshi", 1.2]]).map(([id, q]) => ({ id, res: bake_near(id, q) })), null, 1).catch(quiet);
  let on = false;
  const sound = async (id) => {
    if (!on) {
      on = true;
      await audio.init().catch(window.__err);
      audio.volume({ bgm: 0.7, se: 0.8 });
    }
    audio.bgm(id, { fade: 300, restart: true });
  };
  for (; ; ) {
    const go = await new Promise((res) => {
      const L = ui.open("title", (k) => ls.key(k)), m = h("div", "tmenu"), T = [{ label: "勝負をはじめる", sub: "2対2" }, { label: "ゲーム一覧へ", sub: "" }];
      L.e.append(h("div", "logo colo", h("h1", "", h("span", "", "ヨリビ"), h("em", "", "コロシアム")), h("p", "", "試作：闘技場での2対2を、1戦だけ遊べます"), rec.win || rec.lose ? h("p", "rec", `これまで　${rec.win || 0}勝 ${rec.lose || 0}敗`) : null), m);
      const ls = ui.list(m, T, { onPick: (i) => {
        L.close();
        res(!i);
      } });
    });
    if (!go) {
      window.onbeforeunload = null;
      location.href = window.__top;
      return;
    }
    for (let more = true; more; ) {
      sound("battle_shiten");
      audio.se("ok");
      S.party = crew(TEAM.me, game.rng, 0);
      const b = new Duo({ S, rng: game.rng, foe: { kind: "trainer", cls: "ライバル", name: "リツ", ai: 3, party: crew(TEAM.foe, game.rng, 1), lose: "くっ……いまの2体の組み合わせ、よかったな。", win: "となりの技まで見て、えらんだほうの勝ちだ！" }, o: {} });
      window.__duo = b;
      await sc.setup(b, { look: "ritsu" });
      const r = await sc.run(view.bui);
      rec[r] = (rec[r] || 0) + 1;
      keep();
      more = await new Promise((res) => {
        view.bui.L.e.classList.add("end");
        const L = ui.open("result", (k) => ls.key(k)), m = h("div", "tmenu");
        L.e.append(h("div", "logo res " + r, h("h1", "", r === "win" ? "勝ち" : "負け"), h("p", "", `${b.turn}ターン　のこり ${S.party.filter(alive).length}体`)), m);
        const ls = ui.list(m, [{ label: "もう一度たたかう" }, { label: "はじめの画面へ" }], { onPick: (i) => {
          L.close();
          res(!i);
        } });
      });
      view.bui.close();
      if (!more) {
        sc.men = [];
        sc.sd = [null, null, null, null];
        sc.cut(() => sc.turnShot());
        audio.bgm("title");
      }
    }
  }
}
