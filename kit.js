(function () {
  var A = window.ANYPLAY || { speed: 1, reduceMotion: false, lang: 'ko' };
  var L = {
    ko: { goal: '목표', start: '시작', again: '다시 하기', best: '최고 기록', score: '점수', space: '스페이스', tap: '또는 화면 터치', win: '성공!', lose: '게임 오버', coin: '획득', jump: '점프', hit: '쾅', power: '파워업', wn: '성공', ls: '실패', newbest: '신기록!', toBest: '최고 기록까지', more: '한 판 더', grade: '등급', first: '첫 기록!', lock: '잠금' },
    en: { goal: 'GOAL', start: 'Start', again: 'Play again', best: 'Best', score: 'Score', space: 'Space', tap: 'or tap the screen', win: 'You win!', lose: 'Game over', coin: 'Get', jump: 'Jump', hit: 'Bang', power: 'Power up', wn: 'Win', ls: 'Lose', newbest: 'New record!', toBest: 'to your best', more: 'One more', grade: 'Grade', first: 'First record!', lock: 'Locked' },
    es: { goal: 'META', start: 'Empezar', again: 'Otra vez', best: 'Récord', score: 'Puntos', space: 'Espacio', tap: 'o toca la pantalla', win: '¡Ganaste!', lose: 'Fin del juego', coin: 'Bien', jump: 'Salto', hit: 'Choque', power: 'Poder', wn: 'Victoria', ls: 'Derrota', newbest: '¡Nuevo récord!', toBest: 'para tu récord', more: 'Otra más', grade: 'Nivel', first: '¡Primer récord!', lock: 'Bloqueado' },
    ja: { goal: '目標', start: 'スタート', again: 'もう一回', best: 'ベスト', score: 'スコア', space: 'スペース', tap: 'または画面タッチ', win: 'クリア！', lose: 'ゲームオーバー', coin: 'ゲット', jump: 'ジャンプ', hit: 'ドカン', power: 'パワーアップ', wn: '成功', ls: '失敗', newbest: '新記録！', toBest: 'ベストまで', more: 'もう一回', grade: 'ランク', first: '初記録！', lock: 'ロック' }
  };
  var TX = L[A.lang] || L.ko;
  var FONT = "'Do Hyeon',system-ui,-apple-system,'Apple SD Gothic Neo','Malgun Gothic','Noto Sans KR','Hiragino Sans',sans-serif";
  var EMO = /(\p{Extended_Pictographic}|\p{Regional_Indicator})(\uFE0F|\u200D\p{Extended_Pictographic}|\p{Emoji_Modifier})*|\uFE0F|\u20E3/gu;
  function clean(s) { return String(s == null ? '' : s).replace(EMO, '').replace(/\s{2,}/g, ' ').trim(); }
  var K = window.K = { speed: A.speed || 1, reduceMotion: !!A.reduceMotion, t: TX, font: FONT, w: 0, h: 0, time: 0, clean: clean };

  // 게임마다 주문서에서 정한 색 3개: 배경, 주인공/버튼, 강조. 옛 게임은 기본색을 쓴다.
  var P = (A.pal || []).filter(function (c) { return /^#[0-9a-f]{6}$/i.test(c); });
  if (P.length < 3) P = ['#23313b', '#e4572e', '#f3d34a'];
  K.pal = P;
  function lum(h) { var n = parseInt(h.slice(1), 16); return ((n >> 16) * .299 + (n >> 8 & 255) * .587 + (n & 255) * .114); }
  function inkOn(h) { return lum(h) > 150 ? '#1d1b18' : '#fffaf0'; }
  function mix(h, to, a) { var x = parseInt(h.slice(1), 16), y = parseInt(to.slice(1), 16), o = 0; [16, 8, 0].forEach(function (b) { o |= Math.round((x >> b & 255) * (1 - a) + (y >> b & 255) * a) << b; }); return '#' + (o + (1 << 24)).toString(16).slice(1); }
  K.ink = inkOn; K.mix = mix;
  function paint(el, main) {
    main = /^#[0-9a-f]{6}$/i.test(main || '') ? main : P[1];
    var bg = P[0], v = { bg: bg, ink: inkOn(bg), soft: mix(bg, inkOn(bg), .12), line: mix(bg, inkOn(bg), .3), dim: mix(bg, inkOn(bg), .72), main: main, 'main-ink': inkOn(main), 'main-low': mix(main, '#000000', .35), pop: P[2], 'pop-ink': inkOn(P[2]) };
    for (var k in v) el.style.setProperty('--' + k, v[k]);
  }
  K.paint = paint;
  paint(document.documentElement);
  // 굵기 하나짜리 글꼴이라 가짜 볼드가 생기지 않게 굵기 범위를 넓혀서 넣는다
  if (!/ja|es/.test(A.lang)) fetch('https://fonts.googleapis.com/css2?family=Do+Hyeon&display=swap').then(function (r) { return r.text(); }).then(function (t) { var f = document.createElement('style'); f.textContent = t.replace(/font-weight:\s*400/g, 'font-weight:100 900'); document.head.appendChild(f); }).catch(function () {});

  var css = document.createElement('style');
  css.textContent = "*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent;user-select:none}html,body{width:100%;height:100%;overflow:hidden;background:var(--bg);font-family:" + FONT + "}" + [
    "#k-wrap{position:fixed;inset:0;display:flex;justify-content:center;background:var(--bg)}",
    "#k-stage{position:relative;width:100%;max-width:520px;height:100%;overflow:hidden}#k-cv{position:absolute;inset:0;width:100%;height:100%;display:block}",
    // 점수판: 상자 없이 게임 위에 바로 쓴다. 어떤 배경에서도 읽히게 글자에 먹선을 두른다
    ".k-hud,.k-goal,.k-cap{color:#fffaf0;text-shadow:-2px 0 #1d1b18,2px 0 #1d1b18,0 -2px #1d1b18,0 2px #1d1b18,-1.5px -1.5px #1d1b18,1.5px -1.5px #1d1b18,-1.5px 1.5px #1d1b18,1.5px 1.5px #1d1b18}",
    ".k-hud{position:absolute;left:16px;right:16px;top:10px;display:flex;justify-content:space-between;gap:12px;pointer-events:none;z-index:5}",
    ".k-chip{min-width:0;display:flex;align-items:baseline;gap:7px}.k-chip small{font-size:16px;white-space:nowrap}.k-chip b{font-size:26px;font-weight:400;white-space:nowrap;font-variant-numeric:tabular-nums}.k-chip.up b{color:var(--pop)}.k-hud[data-n='4'] .k-chip b,.k-hud[data-n='3'] .k-chip b{font-size:21px}.k-hud[data-n='4'] .k-chip small,.k-hud[data-n='3'] .k-chip small{font-size:14px}",
    ".k-pad{position:absolute;left:0;right:0;bottom:0;padding:12px 14px calc(16px + env(safe-area-inset-bottom));display:flex;justify-content:space-between;align-items:flex-end;gap:10px;z-index:6;pointer-events:none}.k-grp{display:flex;gap:8px;pointer-events:auto}",
    ".k-btn{min-width:76px;height:70px;border:0;border-bottom:7px solid var(--main-low);border-radius:10px;background:var(--main);color:var(--main-ink);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;touch-action:none;font-family:inherit;padding:0 10px}.k-btn span{font-size:15px}.k-btn svg{width:26px;height:26px;fill:currentColor}.k-btn.on{border-bottom-width:2px;transform:translateY(5px);height:65px}",
    // 시작/결과 화면: 떠 있는 카드 대신 화면 아래를 통째로 채운 판. 위로는 게임이 그대로 보인다
    ".k-ov{position:absolute;inset:0;z-index:10;display:flex;flex-direction:column;justify-content:flex-end;color:var(--ink);background:rgba(20,18,15,.35)}",
    ".k-card{background:var(--bg);padding:0 24px calc(22px + env(safe-area-inset-bottom));max-height:100%;overflow-y:auto;animation:kin .22s ease-out}@keyframes kin{0%{transform:translateY(40px)}100%{transform:none}}",
    ".k-card:before{content:'';display:block;height:10px;margin:0 -24px 20px;background:var(--main)}.k-art{height:200px;margin:-20px -24px 18px;background:center 35%/cover no-repeat}",
    ".k-title{word-break:keep-all;font-size:42px;line-height:1.08;letter-spacing:-.5px}.k-sub{word-break:keep-all;font-size:20px;line-height:1.4;margin-top:8px;color:var(--dim)}",
    ".k-ctl{margin-top:18px;border-top:2px solid var(--line)}.k-ctl div{word-break:keep-all;display:flex;align-items:center;gap:14px;font-size:19px;padding:9px 0;border-bottom:2px solid var(--line)}.k-key{flex:0 0 74px;color:var(--pop);font-size:19px;white-space:nowrap}.k-key svg{width:32px;height:32px;margin-left:-8px;fill:currentColor;display:block}",
    ".k-go{margin-top:20px;width:100%;min-height:64px;border:0;border-bottom:7px solid var(--main-low);border-radius:10px;font-size:25px;color:var(--main-ink);background:var(--main);font-family:inherit}.k-hint{margin-top:10px;font-size:16px;color:var(--dim)}",
    ".k-res{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;margin-top:10px}.k-big{font-size:76px;line-height:1;letter-spacing:-1px;font-variant-numeric:tabular-nums}.k-grade{font-size:58px;line-height:1;padding:6px 14px 4px;border:5px solid var(--g1);color:var(--g1);transform:rotate(-8deg)}",
    ".k-new{margin-top:6px;font-size:21px;color:var(--pop)}.k-gap{margin-top:6px;font-size:18px;color:var(--dim)}.k-row{margin-top:14px;padding-top:10px;border-top:2px solid var(--line);font-size:18px}.k-row b{font-weight:400;font-size:22px;margin-left:8px}",
    ".k-cap{position:absolute;right:16px;top:92px;z-index:7;display:flex;flex-direction:column;gap:2px;align-items:flex-end;pointer-events:none}.k-cap div{font-size:17px;animation:kcap 1.1s forwards}@keyframes kcap{0%,80%{opacity:1}100%{opacity:0}}",
    "@media (prefers-reduced-motion:reduce){.k-card{animation:none}}"
  ].join('');
  document.head.appendChild(css);

  var wrap, stage, cv, ctx, hud, cap, pad, dpr = 1;
  function build() {
    if (wrap) return;
    wrap = document.createElement('div'); wrap.id = 'k-wrap';
    stage = document.createElement('div'); stage.id = 'k-stage';
    cv = document.createElement('canvas'); cv.id = 'k-cv';
    hud = document.createElement('div'); hud.className = 'k-hud';
    cap = document.createElement('div'); cap.className = 'k-cap';
    stage.appendChild(cv); stage.appendChild(hud); stage.appendChild(cap);
    wrap.appendChild(stage); document.body.appendChild(wrap);
    ctx = cv.getContext('2d');
    K.ctx = ctx; K.canvas = cv; K.stage = stage;
    resize();
    window.addEventListener('resize', resize);
    if (window.ResizeObserver) new ResizeObserver(resize).observe(stage);
  }
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    var r = stage.getBoundingClientRect();
    K.w = r.width; K.h = r.height;
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (K.onResize) K.onResize(K.w, K.h);
  }

  K.rand = function (a, b) { return a + Math.random() * (b - a); };
  K.randi = function (a, b) { return Math.floor(K.rand(a, b + 1)); };
  K.pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };
  K.lerp = function (a, b, t) { return a + (b - a) * t; };
  K.clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  K.ease = function (t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
  K.hit = function (a, b) { return Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.y - b.y) < (a.h + b.h) / 2; };
  K.dist = function (a, b) { return Math.hypot(a.x - b.x, a.y - b.y); };
  K.shade = function (hex, amt) {
    var c = hex.replace('#', ''); if (c.length === 3) c = c.split('').map(function (x) { return x + x; }).join('');
    var n = parseInt(c, 16), r = (n >> 16) + amt, g = (n >> 8 & 255) + amt, b = (n & 255) + amt;
    r = K.clamp(r, 0, 255); g = K.clamp(g, 0, 255); b = K.clamp(b, 0, 255);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  };

  var held = {}, hit1 = {};
  var NORM = { ' ': ' ', Spacebar: ' ', ArrowLeft: 'ArrowLeft', ArrowRight: 'ArrowRight', ArrowUp: 'ArrowUp', ArrowDown: 'ArrowDown', Enter: ' ' };
  document.addEventListener('keydown', function (e) { var k = NORM[e.key]; if (!k) return; e.preventDefault(); if (!held[k]) hit1[k] = true; held[k] = true; });
  document.addEventListener('keyup', function (e) { var k = NORM[e.key]; if (!k) return; held[k] = false; });
  K.down = function (k) { return !!held[k === 'Space' ? ' ' : k]; };
  K.pressed = function (k) { k = k === 'Space' ? ' ' : k; if (hit1[k]) { hit1[k] = false; return true; } return false; };
  function key(type, k) { document.dispatchEvent(new KeyboardEvent(type, { key: k, bubbles: true })); }

  var SVG = { ArrowLeft: '<svg viewBox="0 0 24 24"><path d="M15 4 7 12l8 8z"/></svg>', ArrowRight: '<svg viewBox="0 0 24 24"><path d="M9 4l8 8-8 8z"/></svg>', ArrowUp: '<svg viewBox="0 0 24 24"><path d="M4 15l8-8 8 8z"/></svg>', ArrowDown: '<svg viewBox="0 0 24 24"><path d="M4 9l8 8 8-8z"/></svg>', ' ': '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7"/></svg>' };
  K.buttons = function (list) {
    build();
    if (pad) pad.remove();
    pad = document.createElement('div'); pad.className = 'k-pad';
    var left = document.createElement('div'); left.className = 'k-grp';
    var right = document.createElement('div'); right.className = 'k-grp';
    list.forEach(function (b) {
      var k = b.key === 'Space' ? ' ' : b.key;
      var el = document.createElement('button'); el.className = 'k-btn';
      var ic = clean(b.icon); if (ic.length > 2) ic = '';
      el.innerHTML = (SVG[k] || ic || SVG[' ']) + (b.label ? '<span>' + clean(b.label) + '</span>' : '');
      el.setAttribute('aria-label', clean(b.label) || k);
      var on = function (e) { e.preventDefault(); el.classList.add('on'); key('keydown', k); };
      var off = function (e) { e.preventDefault(); if (!el.classList.contains('on')) return; el.classList.remove('on'); key('keyup', k); };
      el.addEventListener('pointerdown', on); el.addEventListener('pointerup', off); el.addEventListener('pointerleave', off); el.addEventListener('pointercancel', off);
      (k === ' ' || k === 'ArrowUp' || k === 'ArrowDown' ? right : left).appendChild(el);
    });
    pad.appendChild(left); pad.appendChild(right); stage.appendChild(pad);
  };

  var gcss = null;
  function goalCss() {
    if (gcss) return;
    gcss = document.createElement('style');
    gcss.textContent = ".k-goal{position:absolute;left:16px;right:16px;z-index:5;pointer-events:none}.k-goal .kg-r{display:flex;align-items:baseline;gap:8px;font-size:17px}.k-goal .kg-l{display:none}.k-goal .kg-t{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:2px}.k-goal .kg-n{font-variant-numeric:tabular-nums;font-size:19px}.k-goal .kg-tm{font-variant-numeric:tabular-nums;font-size:19px;min-width:44px;text-align:right}.k-goal .kg-tm.low{color:var(--pop);font-size:26px}.k-goal .kg-bar{height:10px;background:#1d1b18;padding:2px;margin-top:3px}.k-goal .kg-bar i{display:block;height:100%;width:0;background:var(--pop)}.k-hintb{position:absolute;left:0;right:0;top:92px;z-index:8;pointer-events:none;text-align:center;word-break:keep-all;background:var(--pop);color:var(--pop-ink);padding:9px 24px;font-size:22px;line-height:1.3;animation:khint var(--d,2.6s) forwards}@keyframes khint{0%{transform:scaleY(0)}6%{transform:none}94%{transform:none;opacity:1}100%{opacity:0}}@media (prefers-reduced-motion:reduce){.k-hintb{animation:none}}";
    document.head.appendChild(gcss);
  }
  K.hint = function (text, sec) {
    build(); goalCss();
    var old = stage.querySelector('.k-hintb'); if (old) old.remove();
    var el = document.createElement('div'); el.className = 'k-hintb'; el.style.setProperty('--d', (sec || 2.6) + 's');
    el.textContent = clean(text); stage.appendChild(el);
    plog('HINT ' + clean(text));
    setTimeout(function () { el.remove(); }, (sec || 2.6) * 1000 + 100);
  };
  K.goal = function (o) {
    build(); goalCss();
    o = o || {};
    var old = stage.querySelector('.k-goal'); if (old) old.remove();
    if (K.goal.timer) clearInterval(K.goal.timer);
    var el = document.createElement('div'); el.className = 'k-goal';
    el.innerHTML = '<div class="kg-r"><span class="kg-l">' + (K.t.goal || 'GOAL') + '</span><span class="kg-t"></span><span class="kg-n"></span><span class="kg-tm"></span></div><div class="kg-bar"><i></i></div>';
    stage.appendChild(el);
    el.querySelector('.kg-t').textContent = clean(o.text || '');
    var target = Math.max(1, Number(o.target) || 1), v = 0, ended = false, stages = o.stages || [], shown = 0;
    var t0 = Date.now(), total = Number(o.time) || 0;
    function place() { el.style.top = (hud && hud.children.length ? 46 : 12) + 'px'; }
    function draw() {
      place();
      el.querySelector('.kg-n').textContent = Math.min(v, target) + '/' + target + (o.unit ? ' ' + clean(o.unit) : '');
      el.querySelector('.kg-bar i').style.width = Math.min(100, v / target * 100) + '%';
      el.classList.toggle('done', v >= target);
    }
    function left() { return total ? Math.max(0, total - (Date.now() - t0) / 1000) : Infinity; }
    function tick() {
      if (!total || ended) return;
      var l = Math.ceil(left()), tm = el.querySelector('.kg-tm');
      tm.textContent = Math.floor(l / 60) + ':' + String(l % 60).padStart(2, '0');
      tm.classList.toggle('low', l <= 10);
      if (l <= 0 && v < target) { ended = true; clearInterval(K.goal.timer); plog('GOAL TIMEUP ' + v + '/' + target); if (o.lose) o.lose(); }
    }
    var api = {
      add: function (n) { if (ended) return api; v += (n == null ? 1 : n); draw(); check(); return api; },
      set: function (n) { if (ended) return api; v = n; draw(); check(); return api; },
      get: function () { return v; }, target: target,
      left: function () { return left(); },
      progress: function () { return Math.min(1, v / target); },
      stop: function () { ended = true; clearInterval(K.goal.timer); }
    };
    function check() {
      var p = v / target;
      while (shown < stages.length && p >= (shown + 1) / (stages.length + 1)) { K.hint(stages[shown]); shown++; }
      plog('GOAL ' + v + '/' + target);
      if (v >= target && !ended) { ended = true; clearInterval(K.goal.timer); try { K.sfx.win(); } catch (e) {} if (o.win) setTimeout(o.win, 350); }
    }
    draw(); tick();
    if (total) K.goal.timer = setInterval(tick, 250);
    if (o.hint !== false) K.hint(o.hint || o.text, 3);
    K.goal.now = api;
    return api;
  };

  K.hud = function (items) {
    build();
    var old = [].map.call(hud.children, function (c) { return c.getAttribute('data-v'); });
    hud.setAttribute('data-n', Math.min(4, items.length));
    hud.innerHTML = items.slice(0, 4).map(function (it, i) { var v = clean(it.value); return '<div class="k-chip' + (old[i] != null && old[i] !== v ? ' up' : '') + '" data-v="' + v.replace(/"/g, '') + '"><small>' + clean(it.label) + '</small><b>' + v + '</b></div>'; }).join('');
    setTimeout(function () { [].forEach.call(hud.querySelectorAll('.up'), function (c) { c.classList.remove('up'); }); }, 180);
  };

  var AC = null;
  function tone(f, d, type, vol, slide) {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      var o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime;
      o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
      g.gain.setValueAtTime(vol || .15, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
      o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d);
    } catch (e) {}
  }
  function plog(m) { try { parent.postMessage({ ap: 1, type: 'log', msg: m }, '*'); } catch (e) {} }
  K.log = plog;
  function caption(txt) { txt = clean(txt); if (txt) plog('  caption shown: ' + txt); if (!cap || !txt) return; var d = document.createElement('div'); d.textContent = txt.replace(/^♪\s*/, ''); cap.appendChild(d); setTimeout(function () { d.remove(); }, 1200); }
  K.sfx = {
    coin: function (c) { tone(880, .08, 'square', .08); setTimeout(function () { tone(1320, .12, 'square', .08); }, 60); caption(c || TX.coin); },
    jump: function (c) { tone(300, .18, 'triangle', .15, 700); caption(c || TX.jump); },
    hit: function (c) { tone(160, .25, 'sawtooth', .15, 60); caption(c || TX.hit); },
    click: function (c) { tone(600, .05, 'square', .06); if (c) caption(c); },
    power: function (c) { [440, 660, 880, 1100].forEach(function (f, i) { setTimeout(function () { tone(f, .1, 'triangle', .1); }, i * 60); }); caption(c || TX.power); },
    win: function (c) { [523, 659, 784, 1046].forEach(function (f, i) { setTimeout(function () { tone(f, .2, 'triangle', .14); }, i * 110); }); caption(c || TX.wn); },
    lose: function (c) { [392, 330, 262].forEach(function (f, i) { setTimeout(function () { tone(f, .3, 'sine', .14); }, i * 160); }); caption(c || TX.ls); }
  };

  var parts = [], pops = [], shakeT = 0, shakeA = 0, flashA = 0, flashC = '#fff';
  K.fx = {
    burst: function (x, y, color, n) {
      n = n || 18;
      for (var i = 0; i < n; i++) { var a = Math.random() * Math.PI * 2, s = K.rand(60, 260); parts.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, life: K.rand(.4, .9), max: .9, r: K.rand(2, 5), c: color || '#ffd54a', g: 300 }); }
    },
    sparkle: function (x, y, color) { for (var i = 0; i < 8; i++) parts.push({ x: x + K.rand(-10, 10), y: y + K.rand(-10, 10), vx: K.rand(-30, 30), vy: K.rand(-80, -20), life: .6, max: .6, r: K.rand(1.5, 3), c: color || '#fff', g: 0, star: true }); },
    trail: function (x, y, color) { parts.push({ x: x, y: y, vx: K.rand(-15, 15), vy: K.rand(20, 60), life: .45, max: .45, r: K.rand(3, 6), c: color || 'rgba(255,255,255,.6)', g: 0 }); },
    pop: function (x, y, text, color) { pops.push({ x: x, y: y, t: 0, text: text, c: color || '#fff' }); },
    shake: function (a) { if (K.reduceMotion) return; shakeA = Math.min(5, (a || 6) * .5); shakeT = .2; },
    flash: function (c) { if (K.reduceMotion) return; flashA = .35; flashC = c || '#fff'; }
  };
  function fxUpdate(dt) {
    for (var i = parts.length - 1; i >= 0; i--) { var p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    for (var j = pops.length - 1; j >= 0; j--) { pops[j].t += dt; if (pops[j].t > 1) pops.splice(j, 1); }
    if (shakeT > 0) shakeT -= dt; if (flashA > 0) flashA -= dt * 1.5;
  }
  function fxDraw(c) {
    parts.forEach(function (p) {
      c.globalAlpha = Math.max(0, p.life / p.max); c.fillStyle = p.c;
      if (p.star) K.draw.star(c, p.x, p.y, p.r * 2, p.c); else { c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); }
    });
    c.globalAlpha = 1;
    pops.forEach(function (p) {
      var a = 1 - p.t, y = p.y - p.t * 50;
      c.globalAlpha = Math.max(0, a); K.draw.text(c, p.text, p.x, y, { size: 24, color: p.c, weight: 900, stroke: '#1d1b18' });
    });
    c.globalAlpha = 1;
    if (flashA > 0) { c.globalAlpha = flashA; c.fillStyle = flashC; c.fillRect(0, 0, K.w, K.h); c.globalAlpha = 1; }
  }

  // 그림은 모두 단색 + 한 단계 어두운 그늘 + 먹선. 손으로 오려 붙인 느낌을 낸다
  var INK = '#1d1b18';
  function ink(c, w) { c.strokeStyle = INK; c.lineWidth = Math.max(2, w); c.lineJoin = 'round'; c.stroke(); }
  function shadeIn(c, color, amt, path) { c.save(); c.clip(); c.fillStyle = K.shade(color, amt); path(); c.fill(); c.restore(); }
  K.draw = {
    rr: function (c, x, y, w, h, r) { w = Math.max(0, w); h = Math.max(0, h); r = Math.max(0, Math.min(r || 0, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); },
    shadow: function (c, x, y, w, h) { c.save(); c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x, y, w / 2, h / 2, 0, 0, 7); c.fill(); c.restore(); },
    text: function (c, s, x, y, o) {
      s = clean(s); if (!s) return; o = o || {}; c.save(); c.font = (o.weight || 800) + ' ' + (o.size || 20) + 'px ' + FONT; c.textAlign = o.align || 'center'; c.textBaseline = 'middle';
      if (o.stroke) { c.lineWidth = Math.max(3, (o.size || 20) / 6); c.strokeStyle = o.stroke; c.lineJoin = 'round'; c.strokeText(s, x, y); }
      c.fillStyle = o.color || '#fff'; c.fillText(s, x, y); c.restore();
    },
    panel: function (c, x, y, w, h, o) {
      o = o || {}; c.fillStyle = o.top || '#f4ecd8'; K.draw.rr(c, x, y, w, h, o.r == null ? 6 : Math.min(o.r, 10)); c.fill(); ink(c, 3);
    },
    ball: function (c, x, y, r, color) {
      color = color || K.pal[1]; c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
      shadeIn(c, color, -45, function () { c.beginPath(); c.arc(x, y, r * 1.02, 0, 7); c.arc(x - r * .22, y - r * .22, r * .98, 7, 0, true); });
      c.beginPath(); c.arc(x, y, r, 0, 7); ink(c, r * .1);
    },
    coin: function (c, x, y, r, t) {
      var s = Math.abs(Math.cos((t || K.time) * 3)) * .75 + .25;
      c.save(); c.translate(x, y); c.scale(s, 1);
      c.fillStyle = '#f2b632'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); ink(c, r * .13);
      K.draw.star(c, 0, 0, r * .5, '#8f5a10');
      c.restore();
    },
    star: function (c, x, y, r, color) {
      c.save(); c.fillStyle = color || '#ffd54a'; c.beginPath();
      for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
      c.closePath(); c.fill(); c.restore();
    },
    heart: function (c, x, y, s, color) {
      c.save(); c.translate(x, y); c.scale(s / 20, s / 20); c.fillStyle = color || '#ff4d6d';
      c.beginPath(); c.moveTo(0, 6); c.bezierCurveTo(-14, -4, -8, -16, 0, -8); c.bezierCurveTo(8, -16, 14, -4, 0, 6); c.fill();
      c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(-5, -8, 3, 2, -.5, 0, 7); c.fill(); c.restore();
    },
    car: function (c, x, y, w, h, color, o) {
      o = o || {}; color = color || '#ff4757'; var hw = w / 2, hh = h / 2;
      K.draw.shadow(c, x, y + hh * .9, w * 1.05, h * .25);
      c.save(); c.translate(x, y);
      c.fillStyle = '#1b1b22'; [-1, 1].forEach(function (sx) { [-1, 1].forEach(function (sy) { K.draw.rr(c, sx * hw - (sx > 0 ? w * .16 : 0), sy * hh * .55 - h * .1, w * .16, h * .2, 4); c.fill(); }); });
      c.fillStyle = color; K.draw.rr(c, -hw * .86, -hh, w * .86, h, w * .22); c.fill(); ink(c, w * .05);
      c.fillStyle = '#cfe3e0'; K.draw.rr(c, -hw * .6, (o.down ? hh * .05 : -hh * .55), w * .6, h * .22, 6); c.fill();
      c.fillStyle = 'rgba(0,0,0,.25)'; K.draw.rr(c, -hw * .55, -hh * .2, w * .55, h * .35, 6); c.fill();
      
      c.fillStyle = o.down ? '#ff3b3b' : '#fff7c2'; [-1, 1].forEach(function (s) { c.beginPath(); c.arc(s * hw * .55, o.down ? hh * .9 : -hh * .92, w * .08, 0, 7); c.fill(); });
      c.restore();
    },
    character: function () {},
    blob: function (c, x, y, r, color, t) {
      color = color || '#8e5cff'; t = t != null ? t : K.time; var sq = Math.sin(t * 6) * .08;
      K.draw.shadow(c, x, y + r * .9, r * 1.8, r * .35);
      c.save(); c.translate(x, y); c.scale(1 + sq, 1 - sq);
      c.fillStyle = color; c.beginPath(); c.moveTo(-r, r * .8); c.quadraticCurveTo(-r * 1.05, -r, 0, -r); c.quadraticCurveTo(r * 1.05, -r, r, r * .8); c.closePath(); c.fill(); ink(c, r * .1);
      c.fillStyle = '#fff'; [-1, 1].forEach(function (k) { c.beginPath(); c.ellipse(k * r * .32, -r * .15, r * .2, r * .24, 0, 0, 7); c.fill(); });
      c.fillStyle = '#16121f'; [-1, 1].forEach(function (k) { c.beginPath(); c.arc(k * r * .3, -r * .1, r * .1, 0, 7); c.fill(); });
      c.restore();
    },
    plane: function (c, x, y, s, color) {
      color = color || '#ffffff'; c.save(); c.translate(x, y);
      K.draw.shadow(c, 0, s * .7, s * .9, s * .12);
      c.fillStyle = K.shade(color, -40); c.beginPath(); c.moveTo(-s * .6, s * .1); c.lineTo(s * .6, s * .1); c.lineTo(0, -s * .15); c.closePath(); c.fill();
      ink(c, s * .035); c.fillStyle = color; K.draw.rr(c, -s * .1, -s * .5, s * .2, s * .9, s * .1); c.fill(); ink(c, s * .035);
      c.fillStyle = K.pal[1]; c.beginPath(); c.moveTo(-s * .25, s * .4); c.lineTo(s * .25, s * .4); c.lineTo(0, s * .25); c.closePath(); c.fill();
      c.fillStyle = INK; c.beginPath(); c.ellipse(0, -s * .28, s * .06, s * .1, 0, 0, 7); c.fill();
      c.restore();
    },
    cloud: function (c, x, y, s, a) {
      c.save(); c.globalAlpha = a == null ? .9 : a; c.fillStyle = '#fff';
      c.beginPath(); [[0, 0, .5], [.45, .1, .38], [-.45, .12, .36], [.2, -.25, .36], [-.2, -.2, .32]].forEach(function (p) { c.moveTo(x + p[0] * s + p[2] * s, y + p[1] * s); c.arc(x + p[0] * s, y + p[1] * s, p[2] * s, 0, 7); }); c.fill();
      c.restore();
    },
    tree: function (c, x, y, s) {
      K.draw.shadow(c, x, y + s * .05, s * .7, s * .15);
      c.fillStyle = '#7a4a2a'; c.fillRect(x - s * .06, y - s * .35, s * .12, s * .38);
      [['#2c5e3f', -.5, .42], ['#3b7a4e', -.72, .34], ['#4f9360', -.9, .24]].forEach(function (l) { c.fillStyle = l[0]; c.beginPath(); c.arc(x, y + l[1] * s, l[2] * s, 0, 7); c.fill(); });
    },
    rock: function (c, x, y, s, color) {
      color = color || '#8a8fa3'; K.draw.shadow(c, x, y + s * .4, s * 1.1, s * .2);
      c.fillStyle = color; c.beginPath(); c.moveTo(x - s * .55, y + s * .4); c.lineTo(x - s * .4, y - s * .25); c.lineTo(x - s * .05, y - s * .5); c.lineTo(x + s * .4, y - s * .3); c.lineTo(x + s * .55, y + s * .4); c.closePath(); c.fill(); ink(c, s * .06);
      c.fillStyle = K.shade(color, -40); c.beginPath(); c.moveTo(x + s * .02, y + s * .37); c.lineTo(x + s * .12, y - s * .1); c.lineTo(x + s * .38, y - s * .24); c.lineTo(x + s * .5, y + s * .37); c.closePath(); c.fill();
    },
    building: function (c, x, y, w, h, color, t) {
      color = color || '#3d4a50';
      c.fillStyle = color; c.fillRect(x, y - h, w, h); c.fillStyle = K.shade(color, -25); c.fillRect(x + w * .78, y - h, w * .22, h);
      for (var r = 0; r < Math.floor(h / 22); r++) for (var q = 0; q < Math.floor(w / 18); q++) {
        var on = ((r * 7 + q * 13 + Math.floor(x)) % 5) > 1;
        c.fillStyle = on ? '#e9c46a' : K.shade(color, -18); c.fillRect(x + 6 + q * 18, y - h + 8 + r * 22, 8, 10);
      }
    },
    bowl: function (c, x, y, s, food) {
      K.draw.shadow(c, x, y + s * .35, s * 1.1, s * .2);
      c.fillStyle = food || '#e8432b'; c.beginPath(); c.ellipse(x, y - s * .1, s * .48, s * .18, 0, 0, 7); c.fill();
      for (var i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fff3e0' : K.shade(food || '#e8432b', 30); c.beginPath(); c.ellipse(x + (i - 2.5) * s * .13, y - s * .13 + (i % 2) * s * .04, s * .07, s * .04, .4, 0, 7); c.fill(); }
      c.fillStyle = '#f4ecd8'; c.beginPath(); c.moveTo(x - s * .5, y - s * .1); c.quadraticCurveTo(x - s * .45, y + s * .35, x, y + s * .35); c.quadraticCurveTo(x + s * .45, y + s * .35, x + s * .5, y - s * .1); c.closePath(); c.fill(); ink(c, s * .05);
    },
    gem: function (c, x, y, s, color) {
      color = color || '#3f9c96'; c.save();
      c.fillStyle = color; c.beginPath(); c.moveTo(x, y - s * .5); c.lineTo(x + s * .4, y - s * .1); c.lineTo(x, y + s * .5); c.lineTo(x - s * .4, y - s * .1); c.closePath(); c.fill(); ink(c, s * .07);
      c.fillStyle = K.shade(color, 60); c.beginPath(); c.moveTo(x, y - s * .5); c.lineTo(x + s * .15, y - s * .1); c.lineTo(x, y + s * .1); c.lineTo(x - s * .15, y - s * .1); c.closePath(); c.fill(); c.restore();
    },
    emoji: function () {},
    icon: function (c, x, y, s, color, letter) { K.draw.ball(c, x, y, s * .45, color || '#4f7cff'); if (letter) K.draw.text(c, String(letter).slice(0, 1), x, y + 1, { size: s * .45, weight: 900 }); },
    bar: function (c, x, y, w, h, v, color) {
      c.fillStyle = INK; c.fillRect(x, y, w, h); c.fillStyle = color || K.pal[2]; c.fillRect(x + 2, y + 2, Math.max(0, (w - 4) * K.clamp(v, 0, 1)), h - 4);
    }
  };

  var clouds = [], stars = [], artImg = null;
  if (A.art && /^data:image\//.test(A.art)) { artImg = new Image(); artImg.src = A.art; }
  K.art = !!artImg;
  function hex(v) { return /^#[0-9a-f]{6}$/i.test(v); }
  function bands(c, cols, h) { h = h || K.h; cols.forEach(function (x, i) { c.fillStyle = x; c.fillRect(0, h * i / cols.length, K.w, h / cols.length + 1); }); }
  K.bg = {
    art: function (c, dim) {
      if (!artImg || !artImg.complete || !artImg.naturalWidth) return false;
      var s = Math.max(K.w / artImg.naturalWidth, K.h / artImg.naturalHeight), w = artImg.naturalWidth * s, h = artImg.naturalHeight * s;
      c.drawImage(artImg, (K.w - w) / 2, (K.h - h) / 2, w, h);
      c.fillStyle = 'rgba(20,18,15,' + (dim == null ? .25 : dim) + ')'; c.fillRect(0, 0, K.w, K.h); return true;
    },
    sky: function (c, top, bottom, scroll) {
      top = top || '#7fb3c8'; bottom = bottom || '#dfe6d3'; bands(c, [0, .25, .5, .75, 1].map(function (a) { return hex(top) && hex(bottom) ? mix(top, bottom, a) : top; }));
      if (!clouds.length) for (var i = 0; i < 7; i++) clouds.push({ x: Math.random(), y: Math.random(), s: K.rand(30, 70), v: K.rand(.3, 1) });
      clouds.forEach(function (cl) { var y = ((cl.y * K.h + (scroll || 0) * cl.v * .5) % (K.h + 150)) - 75; K.draw.cloud(c, cl.x * K.w, y, cl.s, .55 + cl.v * .3); });
    },
    space: function (c, scroll) {
      c.fillStyle = mix(K.pal[0], '#000000', .55); c.fillRect(0, 0, K.w, K.h);
      if (!stars.length) for (var i = 0; i < 90; i++) stars.push({ x: Math.random(), y: Math.random(), r: K.rand(.5, 2), v: K.rand(.2, 1) });
      stars.forEach(function (s) { var y = (s.y * K.h + (scroll || 0) * s.v * .4) % K.h; c.globalAlpha = .4 + s.v * .6; c.fillStyle = '#fffaf0'; var q = s.r * 1.6; c.fillRect(s.x * K.w, y, q, q); });
      c.globalAlpha = 1;
    },
    road: function (c, lanes, scroll, o) {
      o = o || {}; var w = K.w * (o.width || .7), x0 = (K.w - w) / 2;
      c.fillStyle = o.grass || '#7d9b5b'; c.fillRect(0, 0, K.w, K.h);
      for (var i = 0; i < 14; i++) { var ty = ((i * 120 + (scroll || 0) * .9) % (K.h + 120)) - 60; K.draw.tree(c, x0 * .5, ty, 58); K.draw.tree(c, K.w - x0 * .5, ty + 60, 58); }
      c.fillStyle = '#4b4a47'; c.fillRect(x0, 0, w, K.h);
      c.fillStyle = '#f5f5f5'; for (var y = -40 + ((scroll || 0) % 40); y < K.h; y += 40) { c.fillRect(x0 - 6, y, 6, 20); c.fillRect(x0 + w, y, 6, 20); c.fillStyle = y % 80 ? '#c8452d' : '#f5f5f5'; }
      c.fillStyle = 'rgba(255,255,255,.75)';
      for (var l = 1; l < lanes; l++) for (var yy = -60 + ((scroll || 0) % 60); yy < K.h; yy += 60) c.fillRect(x0 + w * l / lanes - 3, yy, 6, 30);
      return { x: x0, w: w, lane: function (n) { return x0 + w * (n + .5) / lanes; } };
    },
    room: function (c, wall, floor) {
      wall = wall || '#d9b98c'; c.fillStyle = wall; c.fillRect(0, 0, K.w, K.h * .62); c.fillStyle = K.shade(wall, -14); for (var sx = 0; sx < K.w; sx += 56) c.fillRect(sx, 0, 28, K.h * .62);
      c.fillStyle = floor || '#b5713f'; c.fillRect(0, K.h * .62, K.w, K.h * .38);
      c.fillStyle = 'rgba(0,0,0,.08)'; for (var x = 0; x < K.w; x += 48) c.fillRect(x, K.h * .62, 2, K.h * .38);
      c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, K.h * .62, K.w, 8);
    },
    city: function (c, scroll) {
      bands(c, [mix(K.pal[0], '#000000', .2), K.pal[0], mix(K.pal[0], K.pal[1], .3), mix(K.pal[0], K.pal[1], .6)]);
      var off = -((scroll || 0) * .3 % 60);
      for (var x = off - 60, i = 0; x < K.w + 60; x += 58, i++) K.draw.building(c, x, K.h * .72, 50, 90 + (i * 37 % 140), mix(K.pal[0], '#000000', .4));
    }
  };

  K.screen = function (o) {
    build();
    plog('SCREEN: ' + clean(o.title) + (o.sub ? ' / ' + clean(o.sub) : '') + (o.score != null ? ' / score ' + clean(o.score) : ''));
    return new Promise(function (res) {
      var ov = document.createElement('div'); ov.className = 'k-ov';
      paint(ov, (A.pal || []).length ? P[1] : o.color);
      var ctl = (o.controls || []).map(function (x) { var k = x[0] === 'Space' || x[0] === ' ' ? TX.space : (SVG[x[0]] || clean(x[0])); return '<div><span class="k-key">' + k + '</span>' + clean(x[1]) + '</div>'; }).join('');
      var title = clean(o.title), sub = clean(o.sub);
      var stats = '', isNew = false;
      if (o.score != null) {
        var sv = parseFloat(String(o.score).replace(/[^0-9.\-]/g, '')) || 0, prev = PREV.v;
        isNew = sv > 0 && sv >= prev && PREV.played; var first = !PREV.played;
        var ratio = prev > 0 ? sv / prev : (sv > 0 ? 1 : 0);
        var g = first ? null : isNew ? 'S' : ratio >= .75 ? 'A' : ratio >= .45 ? 'B' : 'C';
        var unit = String(o.score).replace(/[0-9.,\-\s]/g, '');
        stats = '<div class="k-res"><div class="k-big">' + clean(o.score) + '</div>' + (g ? '<div class="k-grade" style="--g1:' + (g === 'S' || g === 'A' ? 'var(--pop)' : 'var(--dim)') + '">' + g + '</div>' : '') + '</div>' + (first ? '<div class="k-new">' + TX.first + '</div>' : isNew ? '<div class="k-new">' + TX.newbest + '</div>' : (prev > sv ? '<div class="k-gap">' + TX.toBest + ' ' + Math.round((prev - sv) * 10) / 10 + unit + '</div>' : '')) + '<div class="k-row">' + TX.best + '<b>' + clean(o.best != null ? o.best : o.score) + '</b> ' + clean(o.extra || '') + '</div>';
      }
      var artUrl = A.art && /^data:image\//.test(A.art) ? A.art : '';
      ov.innerHTML = '<div class="k-card">' + (artUrl ? '<div class="k-art" style="background-image:url(' + artUrl + ')"></div>' : '') + '<div class="k-title">' + title + '</div>' + (sub ? '<div class="k-sub">' + sub + '</div>' : '') + stats + (ctl ? '<div class="k-ctl">' + ctl + '</div>' : '') + '<button class="k-go">' + (clean(o.button) || (o.score != null ? TX.more : TX.start)) + ' (' + TX.space + ')</button><div class="k-hint">' + TX.tap + '</div></div>';
      stage.appendChild(ov);
      if (isNew) K.sfx.win(TX.newbest);
      var done = false;
      function go() { if (done) return; done = true; document.removeEventListener('keydown', kd); ov.remove(); K.sfx.click(); held = {}; hit1 = {}; res(); }
      function kd(e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); go(); } }
      setTimeout(function () { document.addEventListener('keydown', kd); ov.addEventListener('pointerdown', go); }, 350);
    });
  };

  // 카드 고르기: 무기 사기, 레벨업, 주인공 고르기, 갈림길. 좌우로 옮기고 스페이스로 고른다. 번호를 돌려준다
  K.choose = function (o) {
    build();
    if (!K.choose.css) { K.choose.css = 1; var st = document.createElement('style'); st.textContent = ".k-pick{position:absolute;inset:0;z-index:9;display:flex;flex-direction:column;justify-content:flex-end;background:rgba(20,18,15,.5);padding:0 14px 104px}.k-pick h3{font-weight:400;font-size:30px;color:#fffaf0;text-shadow:0 2px 0 #1d1b18}.k-pick p{font-size:21px;color:var(--pop);text-shadow:0 2px 0 #1d1b18;margin-bottom:10px}.k-pick button{display:flex;align-items:center;gap:12px;width:100%;min-height:74px;margin-top:8px;padding:10px 14px;border:0;border-left:8px solid var(--line);border-radius:4px;background:var(--bg);color:var(--ink);font-family:inherit;text-align:left}.k-pick button>span{flex:1;min-width:0}.k-pick b{display:block;font-weight:400;font-size:24px;word-break:keep-all}.k-pick small{display:block;font-size:17px;color:var(--dim);word-break:keep-all}.k-pick em{font-style:normal;font-size:22px;color:var(--pop)}.k-pick .on{border-left-color:var(--main-ink);background:var(--main);color:var(--main-ink)}.k-pick .on small,.k-pick .on em{color:var(--main-ink)}.k-pick .no{opacity:.45}"; document.head.appendChild(st); }
    var cards = (o.cards || []).slice(0, 5); if (!cards.length) return Promise.resolve(0);
    return new Promise(function (res) {
      var el = document.createElement('div'), at = Math.max(0, cards.findIndex(function (c) { return !c.off; })), t0 = performance.now(), done = false;
      el.className = 'k-pick'; paint(el);
      el.innerHTML = '<h3>' + clean(o.title) + '</h3>' + (o.sub ? '<p>' + clean(o.sub) + '</p>' : '') + cards.map(function (c, i) { return '<button type="button" data-i="' + i + '" class="' + (c.off ? 'no' : '') + '"><span><b>' + clean(c.name) + '</b><small>' + clean(c.text) + '</small></span>' + (c.price ? '<em>' + clean(c.price) + '</em>' : '') + '</button>'; }).join('');
      stage.appendChild(el); plog('CHOICE ' + clean(o.title) + ': ' + cards.map(function (c) { return clean(c.name); }).join(' / '));
      var bs = el.querySelectorAll('button');
      function show() { [].forEach.call(bs, function (b, i) { b.classList.toggle('on', i === at); }); }
      function move(d) { do { at = (at + d + cards.length) % cards.length; } while (cards[at].off && cards.some(function (c) { return !c.off; })); K.sfx.click(); show(); }
      function pick(i) { if (done || cards[i].off) return; done = true; document.removeEventListener('keydown', kd, true); el.remove(); held = {}; hit1 = {}; K.sfx.click(); plog('CHOSE ' + clean(cards[i].name)); res(i); }
      function kd(e) { if (e.repeat) return; if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') move(-1); else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') move(1); else if (e.key === ' ' || e.key === 'Enter') { if (performance.now() - t0 > 450) pick(at); } else return; e.preventDefault(); }
      document.addEventListener('keydown', kd, true);
      [].forEach.call(bs, function (b, i) { b.addEventListener('pointerdown', function (e) { e.preventDefault(); if (!cards[i].off) { at = i; show(); pick(i); } }); });
      show();
    });
  };

  var best = {}, saved = (A.best && typeof A.best === 'object') ? A.best : {};
  var PREV = { v: 0, played: false };
  K.best = function (score, id) {
    id = id || 'main'; var n = parseFloat(String(score).replace(/[^0-9.\-]/g, '')) || 0;
    var before = best[id] != null ? best[id] : (saved[id] != null ? saved[id] : null);
    PREV.v = before == null ? 0 : before; PREV.played = before != null;
    best[id] = Math.max(before == null ? -Infinity : before, n);
    if (best[id] === n) { try { parent.postMessage({ ap: 1, type: 'best', id: id, v: n }, '*'); } catch (e) {} }
    var unit = typeof score === 'string' ? String(score).replace(/[0-9.,\-\s]/g, '') : '';
    return unit ? best[id] + ' ' + unit : best[id];
  };

  var reported = {};
  function report(e) { var m = String(e && e.message || e); if (reported[m]) return; reported[m] = 1; setTimeout(function () { throw e; }); }
  var running = false, last = 0;
  K.loop = function (update, draw) {
    build();
    K.update = update; K.render = draw;
    if (running) return; running = true; last = performance.now();
    function frame(now) {
      var dt = Math.min(.05, (now - last) / 1000); last = now;
      K.speed = (window.ANYPLAY && window.ANYPLAY.speed) || K.speed; K.reduceMotion = !!(window.ANYPLAY && window.ANYPLAY.reduceMotion);
      if (cv.width !== Math.round(stage.clientWidth * dpr) || cv.height !== Math.round(stage.clientHeight * dpr)) resize();
      K.time += dt; var sdt = dt * K.speed;
      requestAnimationFrame(frame);
      try { if (K.update) K.update(sdt, dt); } catch (e) { report(e); }
      fxUpdate(dt);
      ctx.save();
      ctx.clearRect(0, 0, K.w, K.h);
      if (shakeT > 0 && !K.reduceMotion) ctx.translate(K.rand(-shakeA, shakeA) * shakeT * 3, K.rand(-shakeA, shakeA) * shakeT * 3);
      try { if (K.render) K.render(ctx); } catch (e) { report(e); }
      try { fxDraw(ctx); } catch (e) {}
      ctx.restore();
    }
    requestAnimationFrame(frame);
  };
  K.init = function () { build(); return K; };
})();
(function () {
  var K = window.K; if (!K) return;
  var css = document.createElement('style');
  css.textContent = [
    ".k-ui{position:absolute;inset:0;overflow-y:auto;overflow-x:hidden;z-index:3;color:var(--ink);padding:14px 16px 130px;-webkit-overflow-scrolling:touch;scrollbar-width:none;background:var(--bg)}",
    ".k-ui::-webkit-scrollbar,.u-tabs-h::-webkit-scrollbar{display:none}.k-ui *{box-sizing:border-box}.k-ui b,.k-ui h3,.k-ui button{font-weight:400}",
    ".u-top{display:flex;align-items:center;gap:12px;padding-bottom:12px}",
    ".u-logo{width:44px;height:44px;flex:0 0 auto;display:flex;align-items:center;justify-content:center;font-size:26px;color:var(--main-ink);background:var(--main)}",
    ".u-title{flex:1;min-width:0}.u-title b{display:block;font-size:24px}.u-title small{display:block;font-size:15px;color:var(--dim)}",
    ".u-prog{height:8px;background:var(--line);overflow:hidden;margin-top:6px}.u-prog i{display:block;height:100%;background:var(--pop);transition:width .3s}",
    ".u-pill{flex:0 0 auto;display:flex;align-items:center;gap:7px;padding:9px 13px;border:2px solid var(--line);border-radius:6px;background:none;font:inherit;font-size:17px;color:inherit}",
    ".u-coin{width:15px;height:15px;border-radius:50%;background:#f2b632;border:2px solid #8f5a10}",
    ".u-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(0,1fr));border-top:2px solid var(--line);border-bottom:2px solid var(--line);margin-bottom:12px}",
    ".u-stat{min-width:0;padding:9px 10px}.u-stat+.u-stat{border-left:2px solid var(--line)}.u-stat small{display:block;font-size:14px;color:var(--dim);white-space:nowrap}.u-stat b{display:block;font-size:21px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}",
    ".u-up{color:#f0695a!important}.u-down{color:#6fa8dc!important}.u-good{color:#7fb069!important}.u-dim{color:var(--dim)}",
    ".u-goal{display:flex;align-items:center;gap:12px;margin-bottom:12px;font-size:18px}.u-goal b{color:var(--pop)}.u-goal .u-prog{flex:0 0 96px;margin:0}",
    ".u-card{position:relative;padding:15px;border-radius:6px;background:var(--soft);margin-bottom:12px}.u-card h3{font-size:25px;margin:0 0 2px}.u-card .u-sub{font-size:16px;color:var(--dim)}",
    ".u-row{display:flex;align-items:center;gap:12px}.u-between{justify-content:space-between}.u-grow{flex:1;min-width:0}",
    ".u-big{font-size:46px;letter-spacing:-1px;line-height:1;font-variant-numeric:tabular-nums}",
    ".u-tag{display:inline-block;padding:2px 7px;font-size:14px;background:var(--line)}",
    ".u-news{display:flex;align-items:center;gap:9px;margin:10px 0;font-size:17px;overflow:hidden;white-space:nowrap}.u-news .u-tag{background:var(--pop);color:var(--pop-ink);flex:0 0 auto}.u-news span{overflow:hidden;text-overflow:ellipsis}",
    ".u-tabs-h{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;margin-bottom:12px;padding:2px}",
    ".u-item{flex:0 0 auto;display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:6px;background:var(--soft);border:3px solid transparent;color:inherit;text-align:left;font:inherit;font-size:18px;min-width:150px}.u-item.on{border-color:var(--main)}",
    ".u-ico{width:36px;height:36px;flex:0 0 auto;display:flex;align-items:center;justify-content:center;font-size:18px;color:#fffaf0}",
    ".u-list{display:flex;flex-direction:column;gap:8px}.u-list .u-item{min-width:0;width:100%}",
    ".u-seg{display:grid;grid-template-columns:repeat(auto-fit,minmax(0,1fr));margin:10px 0;border:2px solid var(--line);border-radius:6px;overflow:hidden}.u-seg button{height:50px;border:0;background:none;color:inherit;font:inherit;font-size:19px}.u-seg button+button{border-left:2px solid var(--line)}.u-seg button.on{background:var(--pop);color:var(--pop-ink)}",
    ".u-btns{display:grid;grid-template-columns:repeat(auto-fit,minmax(0,1fr));gap:10px;margin-top:10px}",
    ".u-btn{min-height:66px;border:0;border-bottom:7px solid rgba(0,0,0,.35);border-radius:10px;font:inherit;font-size:25px;color:#fffaf0;background:#6b6a63;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:8px}.u-btn small{font-size:15px}",
    ".u-btn.pri{background:#c8452d}.u-btn.blue{background:#3a6ea5}.u-btn.go{background:#4c7a47}.u-btn.gold{background:var(--pop);color:var(--pop-ink)}.u-btn:disabled{opacity:.4}.u-btn:active{border-bottom-width:2px;transform:translateY(4px)}",
    ".u-face{width:54px;height:54px;border-radius:50%;flex:0 0 auto;position:relative;background:#f0c79a;border:3px solid #1d1b18}",
    ".u-face:before,.u-face:after{content:'';position:absolute;top:17px;width:5px;height:8px;background:#1d1b18}.u-face:before{left:13px}.u-face:after{right:13px}",
    ".u-face i{position:absolute;left:50%;bottom:10px;width:16px;height:8px;margin-left:-8px;border:3px solid #1d1b18;border-top:0;border-radius:0 0 12px 12px}.u-face.sad i{border:3px solid #1d1b18;border-bottom:0;border-radius:12px 12px 0 0}.u-face.wow i{width:10px;height:10px;margin-left:-5px;border:3px solid #1d1b18;border-radius:50%}",
    ".u-say{flex:1;min-width:0}.u-say b{display:block;font-size:20px;line-height:1.3;word-break:keep-all}.u-say small{display:block;font-size:15px;color:var(--dim);margin-top:3px}",
    ".u-story{padding:4px 0 4px 14px;border-left:5px solid var(--main);font-size:21px;line-height:1.5;margin-bottom:14px;min-height:64px;word-break:keep-all}",
    ".u-coach{padding:11px 14px;background:var(--pop);color:var(--pop-ink);font-size:18px;margin:10px 0;word-break:keep-all}.u-hl{outline:4px solid var(--pop)!important;outline-offset:2px}",
    ".u-tabs{position:absolute;left:0;right:0;bottom:0;z-index:7;display:flex;padding-bottom:env(safe-area-inset-bottom);background:var(--bg);border-top:2px solid var(--line)}",
    ".u-tabs button{flex:1;position:relative;border:0;border-top:5px solid transparent;background:none;color:var(--dim);font:inherit;font-size:15px;padding:8px 2px 10px;display:flex;flex-direction:column;align-items:center;gap:4px}.u-tabs button:before{content:'';width:22px;height:22px;background:currentColor;-webkit-mask:var(--m) center/contain no-repeat;mask:var(--m) center/contain no-repeat}",
    ".u-tabs button.on{color:var(--ink);border-top-color:var(--main)}.u-tabs button.lock{opacity:.55}.u-tabs em{display:none;position:absolute;top:2px;right:8%;font-size:12px;font-style:normal}.u-tabs button.lock em{display:block}",
    ".u-chart{width:100%;height:190px;display:block;margin-top:8px}",
    ".u-hero{height:170px;margin:0 -16px 12px;background:var(--main);color:#fffaf0;background-size:cover;background-position:center;display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-start}.u-hero>*{background:#1d1b18;padding:4px 16px}.u-hero b{font-size:26px}.u-hero small{font-size:16px}",
    ".k-ui :focus{outline:none}.u-focus{outline:5px solid var(--pop)!important;outline-offset:2px}"
  ].join('');
  document.head.appendChild(css);

  var TABICON = {
    chart: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M3 20h18v2H3zM5 12h3v7H5zm5-5h3v12h-3zm5 3h3v9h-3z'/%3E%3C/svg%3E\")",
    home: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 3l9 8h-3v9h-5v-6h-2v6H6v-9H3z'/%3E%3C/svg%3E\")",
    book: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M4 4h7a3 3 0 013 3v13a2 2 0 00-2-2H4zm16 0h-4a2 2 0 00-2 2v12a3 3 0 012-1h4z'/%3E%3C/svg%3E\")",
    chat: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M4 4h16v12H8l-4 4z'/%3E%3C/svg%3E\")",
    trophy: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M7 3h10v3h4v3a4 4 0 01-4 4 5 5 0 01-4 3v3h4v2H7v-2h4v-3a5 5 0 01-4-3 4 4 0 01-4-4V6h4z'/%3E%3C/svg%3E\")",
    shop: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M6 7V6a6 6 0 0112 0v1h3l-1 14H4L3 7zm2 0h8V6a4 4 0 00-8 0z'/%3E%3C/svg%3E\")",
    star: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 2l3 7h7l-5.5 4.5L18 21l-6-4-6 4 1.5-7.5L2 9h7z'/%3E%3C/svg%3E\")",
    user: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Ccircle cx='12' cy='8' r='5'/%3E%3Cpath d='M3 22a9 7 0 0118 0z'/%3E%3C/svg%3E\")"
  };
  var root = null, tabsEl = null, focusEl = null, uiOn = false;
  function focusables() { return [].slice.call(root.querySelectorAll('button:not(:disabled),[data-act]')).concat(tabsEl ? [].slice.call(tabsEl.querySelectorAll('button')) : []).filter(function (e) { return e.offsetParent !== null; }); }
  function setFocus(el) { if (focusEl) focusEl.classList.remove('u-focus'); focusEl = el; if (el) { el.classList.add('u-focus'); if (root.contains(el)) el.scrollIntoView({ block: 'nearest', behavior: K.reduceMotion ? 'auto' : 'smooth' }); } }
  function move(dir) {
    var list = focusables(); if (!list.length) return;
    if (!focusEl || list.indexOf(focusEl) < 0) { setFocus(list[0]); return; }
    var a = focusEl.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2, best = null, bd = 1e9;
    list.forEach(function (e) {
      if (e === focusEl) return; var b = e.getBoundingClientRect(), bx = b.left + b.width / 2, by = b.top + b.height / 2, dx = bx - ax, dy = by - ay;
      var ok = dir === 'ArrowLeft' ? dx < -4 && Math.abs(dy) < Math.abs(dx) * 1.6 + 20 : dir === 'ArrowRight' ? dx > 4 && Math.abs(dy) < Math.abs(dx) * 1.6 + 20 : dir === 'ArrowUp' ? dy < -4 : dy > 4;
      if (!ok) return; var d = (dir === 'ArrowLeft' || dir === 'ArrowRight') ? Math.abs(dx) + Math.abs(dy) * 3 : Math.abs(dy) + Math.abs(dx) * .6;
      if (d < bd) { bd = d; best = e; }
    });
    if (best) { setFocus(best); K.sfx.click(); }
  }
  document.addEventListener('keydown', function (e) {
    if (!uiOn || document.querySelector('.k-ov')) return;
    if (/^Arrow/.test(e.key)) { e.preventDefault(); var now = performance.now(); if (e.repeat && now - (K._lastMove || 0) < 450) return; K._lastMove = now; move(e.key); }
    else if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); if (!focusEl || focusables().indexOf(focusEl) < 0) { move('ArrowDown'); return; } focusEl.click(); }
  }, true);

  K.ui = {
    mount: function (o) {
      o = o || {}; K.init(); uiOn = true;
      K.canvas.style.display = 'none';
      var pad = K.stage.querySelector('.k-pad'); if (pad) pad.style.display = 'none';
      if (!root) { root = document.createElement('div'); root.className = 'k-ui'; K.stage.insertBefore(root, K.canvas); }
      var A2 = window.ANYPLAY || {};
      K.paint(K.stage, (A2.pal || []).length ? K.pal[1] : o.color);
      if (o.html != null) root.innerHTML = K.clean(o.html).length ? o.html : '';
      if (A2.art && /^data:image\//.test(A2.art)) [].forEach.call(root.querySelectorAll('.u-hero'), function (h) { h.style.backgroundImage = 'url(' + A2.art + ')'; });
      root.style.paddingBottom = o.tabs ? '110px' : '24px';
      if (o.tabs) {
        if (!tabsEl) { tabsEl = document.createElement('div'); tabsEl.className = 'u-tabs'; K.stage.appendChild(tabsEl); }
        tabsEl.innerHTML = o.tabs.map(function (t, i) { return '<button data-tab="' + (t.id || i) + '" class="' + (t.on ? 'on ' : '') + (t.lock ? 'lock' : '') + '"><span>' + K.clean(t.label) + '</span><em>' + K.t.lock + '</em></button>'; }).join('');
        [].forEach.call(tabsEl.querySelectorAll('button'), function (b, i) { b.style.setProperty('--m', TABICON[o.tabs[i].icon] || TABICON.star); });
        [].forEach.call(tabsEl.querySelectorAll('button'), function (b) { b.onclick = function () { if (o.onTab) o.onTab(b.getAttribute('data-tab'), b.classList.contains('lock')); }; });
      }
      return root;
    },
    root: function () { return root; },
    html: function (sel, h) { var el = typeof sel === 'string' ? root.querySelector(sel) : sel; if (el) el.innerHTML = h; return el; },
    text: function (sel, t) { var el = typeof sel === 'string' ? root.querySelector(sel) : sel; if (el) el.textContent = K.clean(t); return el; },
    tab: function (id) { if (!tabsEl) return; [].forEach.call(tabsEl.querySelectorAll('button'), function (b) { b.classList.toggle('on', b.getAttribute('data-tab') === String(id)); }); },
    unlock: function (id) { if (!tabsEl) return; var b = tabsEl.querySelector('[data-tab="' + id + '"]'); if (b) b.classList.remove('lock'); },
    focus: function (sel) { var el = typeof sel === 'string' ? root.querySelector(sel) : sel; if (el) setFocus(el); },
    count: function (sel, to, o) {
      o = o || {}; var el = typeof sel === 'string' ? root.querySelector(sel) : sel; if (!el) return;
      var from = parseFloat(el.getAttribute('data-n')) || 0, t0 = performance.now(), d = K.reduceMotion ? 0 : (o.ms || 450);
      el.setAttribute('data-n', to);
      (function step(now) { var p = d ? Math.min(1, (now - t0) / d) : 1, v = from + (to - from) * (1 - Math.pow(1 - p, 3)); el.textContent = (o.pre || '') + Math.round(v).toLocaleString() + (o.suf || ''); if (p < 1) requestAnimationFrame(step); })(t0);
    },
    coach: function (sel, text) {
      [].forEach.call(root.querySelectorAll('.u-hl'), function (e) { e.classList.remove('u-hl'); });
      var box = root.querySelector('.u-coach'); if (!text) { if (box) box.remove(); return; }
      if (!box) { box = document.createElement('div'); box.className = 'u-coach'; root.insertBefore(box, root.children[2] || null); }
      box.textContent = K.clean(text);
      var el = sel && root.querySelector(sel); if (el) { el.classList.add('u-hl'); setFocus(el); }
    },
    say: function (sel, text, ms) {
      var el = typeof sel === 'string' ? root.querySelector(sel) : sel; if (!el) return; text = K.clean(text);
      if (K.reduceMotion) { el.textContent = text; return; }
      var i = 0; clearInterval(el._tw); el.textContent = '';
      el._tw = setInterval(function () { el.textContent = text.slice(0, ++i); if (i >= text.length) clearInterval(el._tw); }, ms || 28);
    },
    face: function (sel, mood) { var el = typeof sel === 'string' ? root.querySelector(sel) : sel; if (el) { el.className = 'u-face ' + (mood || ''); if (!el.firstChild) el.appendChild(document.createElement('i')); } },
    chart: function (cv, data, o) {
      o = o || {}; if (typeof cv === 'string') cv = root.querySelector(cv); if (!cv || !data || !data.length) return;
      var dpr = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth || 300, h = cv.clientHeight || 180; cv.width = w * dpr; cv.height = h * dpr;
      var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
      var candle = o.type === 'candle', pts = candle ? data : data.map(function (v) { return typeof v === 'number' ? { o: v, h: v, l: v, c: v } : v; });
      var hi = Math.max.apply(null, pts.map(function (p) { return p.h; })), lo = Math.min.apply(null, pts.map(function (p) { return p.l; })), pad = (hi - lo) * .12 || 1; hi += pad; lo -= pad;
      var R = w - 52, y = function (v) { return 8 + (h - 16) * (1 - (v - lo) / (hi - lo)); };
      c.strokeStyle = 'rgba(128,128,128,.25)'; c.lineWidth = 1; c.fillStyle = 'rgba(160,160,160,.9)'; c.font = '600 11px ' + K.font; c.textAlign = 'left'; c.textBaseline = 'middle';
      for (var g = 0; g < 4; g++) { var gv = lo + (hi - lo) * g / 3, gy = y(gv); c.beginPath(); c.moveTo(0, gy); c.lineTo(R, gy); c.stroke(); c.fillText(Math.round(gv).toLocaleString(), R + 6, gy); }
      var n = pts.length, bw = R / n;
      if (candle) pts.forEach(function (p, i) { var up = p.c >= p.o, col = up ? '#f0695a' : '#6fa8dc', x = i * bw + bw / 2; c.strokeStyle = col; c.beginPath(); c.moveTo(x, y(p.h)); c.lineTo(x, y(p.l)); c.stroke(); c.fillStyle = col; var t = y(Math.max(p.o, p.c)), b = y(Math.min(p.o, p.c)); c.fillRect(x - bw * .32, t, bw * .64, Math.max(2, b - t)); });
      else { var col = pts[n - 1].c >= pts[0].c ? '#f0695a' : '#6fa8dc'; c.beginPath(); pts.forEach(function (p, i) { var x = i * bw + bw / 2; i ? c.lineTo(x, y(p.c)) : c.moveTo(x, y(p.c)); }); c.strokeStyle = col; c.lineWidth = 2.5; c.stroke(); c.lineTo((n - .5) * bw, h); c.lineTo(bw / 2, h); c.fillStyle = col + '30'; c.fill(); }
      if (o.avg) { c.strokeStyle = '#ff9f43'; c.lineWidth = 2; c.beginPath(); var s = 0; pts.forEach(function (p, i) { s += p.c; var k = Math.max(0, i - 4), m = pts.slice(k, i + 1).reduce(function (a, q) { return a + q.c; }, 0) / (i - k + 1), x = i * bw + bw / 2; i ? c.lineTo(x, y(m)) : c.moveTo(x, y(m)); }); c.stroke(); }
      if (o.line != null) { var ly = y(o.line); c.setLineDash([4, 4]); c.strokeStyle = 'rgba(255,90,110,.7)'; c.beginPath(); c.moveTo(0, ly); c.lineTo(R, ly); c.stroke(); c.setLineDash([]); }
      var last = pts[n - 1].c, ly2 = y(last); c.fillStyle = pts[n - 1].c >= pts[n - 1].o ? '#f0695a' : '#6fa8dc'; K.draw.rr(c, R + 2, ly2 - 11, 50, 22, 6); c.fill(); c.fillStyle = '#fff'; c.font = '800 12px ' + K.font; c.fillText(Math.round(last).toLocaleString(), R + 7, ly2);
    }
  };
})();