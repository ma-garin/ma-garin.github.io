/* ハコニワギア : 外部で作った素材の差し替え口。素材を cast と同じように skin/ に置き、下の一覧に名前があるものだけを使う。一覧は tools の取り込みが書き換える */
(function (g) {
  'use strict';
  const HG = g.HG, L = HG.SKIN = ['fx_beam', 'fx_bomb', 'fx_boost', 'fx_bullet', 'fx_dust', 'fx_explosion', 'fx_focusline', 'fx_muzzle', 'fx_shockwave', 'fx_smoke', 'fx_spark', 'fx_speedline', 'robot_tsubame_front_dash', 'robot_tsubame_front_down', 'robot_tsubame_front_hit', 'robot_tsubame_front_idle', 'robot_tsubame_front_jump', 'robot_tsubame_front_shoot', 'robot_valk_back_dash', 'robot_valk_back_down', 'robot_valk_back_hit', 'robot_valk_back_idle', 'robot_valk_back_jump', 'robot_valk_back_shoot', 'stage_garden_bg', 'stage_garden_floor', 'stage_garden_lantern', 'stage_garden_wall', 'ui_btn_atk', 'ui_btn_back', 'ui_btn_jump', 'ui_btn_main', 'ui_btn_sub', 'ui_hpbar_foe', 'ui_hpbar_me', 'ui_nameplate', 'ui_reticle', 'ui_stick', 'ui_timer', 'ui_window'];
  const url = HG.skin = n => L.includes(n) ? 'skin/' + n + '.webp?v=046fd21caa' : '';
  /* UI部品: 名前ごとに、絵の場所(--名前)と目印(sk-名前)を画面全体へ渡す。見た目は index.html の「差し替え」にある */
  L.filter(n => n.startsWith('ui_')).forEach(n => { const k = n.slice(3).replace(/_/g, '-'), r = document.documentElement; r.style.setProperty('--' + k, 'url(' + new URL(url(n), location.href).href + ')'); r.classList.add('sk-' + k); });
})(window);
