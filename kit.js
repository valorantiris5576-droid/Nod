(function () {
  var A = window.ANYPLAY || { speed: 1, reduceMotion: false, lang: 'ko' };
  var L = {
    ko: { goal: '목표', start: '시작', again: '다시 하기', best: '최고 기록', score: '점수', space: '스페이스', tap: '또는 화면 터치', win: '성공!', lose: '게임 오버', coin: '획득', jump: '점프', hit: '쾅', power: '파워업', wn: '성공', ls: '실패', newbest: '신기록!', toBest: '최고 기록까지', more: '한 판 더', grade: '등급', first: '첫 기록!', lock: '잠금' },
    en: { goal: 'GOAL', start: 'Start', again: 'Play again', best: 'Best', score: 'Score', space: 'Space', tap: 'or tap the screen', win: 'You win!', lose: 'Game over', coin: 'Get', jump: 'Jump', hit: 'Bang', power: 'Power up', wn: 'Win', ls: 'Lose', newbest: 'New record!', toBest: 'to your best', more: 'One more', grade: 'Grade', first: 'First record!', lock: 'Locked' },
    es: { goal: 'META', start: 'Empezar', again: 'Otra vez', best: 'Récord', score: 'Puntos', space: 'Espacio', tap: 'o toca la pantalla', win: '¡Ganaste!', lose: 'Fin del juego', coin: 'Bien', jump: 'Salto', hit: 'Choque', power: 'Poder', wn: 'Victoria', ls: 'Derrota', newbest: '¡Nuevo récord!', toBest: 'para tu récord', more: 'Otra más', grade: 'Nivel', first: '¡Primer récord!', lock: 'Bloqueado' },
    ja: { goal: '目標', start: 'スタート', again: 'もう一回', best: 'ベスト', score: 'スコア', space: 'スペース', tap: 'または画面タッチ', win: 'クリア！', lose: 'ゲームオーバー', coin: 'ゲット', jump: 'ジャンプ', hit: 'ドカン', power: 'パワーアップ', wn: '成功', ls: '失敗', newbest: '新記録！', toBest: 'ベストまで', more: 'もう一回', grade: 'ランク', first: '初記録！', lock: 'ロック' }
  };
  var TX = L[A.lang] || L.ko;
  var FONT = "system-ui,-apple-system,'Apple SD Gothic Neo','Malgun Gothic','Noto Sans KR','Hiragino Sans',sans-serif";
  var EMO = /(\p{Extended_Pictographic}|\p{Regional_Indicator})(\uFE0F|\u200D\p{Extended_Pictographic}|\p{Emoji_Modifier})*|\uFE0F|\u20E3/gu;
  function clean(s) { return String(s == null ? '' : s).replace(EMO, '').replace(/\s{2,}/g, ' ').trim(); }
  var K = window.K = { speed: A.speed || 1, reduceMotion: !!A.reduceMotion, t: TX, font: FONT, w: 0, h: 0, time: 0, clean: clean };

  var css = document.createElement('style');
  css.textContent = "*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent;user-select:none}html,body{width:100%;height:100%;overflow:hidden;background:#0b0d14;font-family:" + FONT + "}#k-wrap{position:fixed;inset:0;display:flex;justify-content:center;background:radial-gradient(ellipse at top,#1b2140,#07080d)}#k-stage{position:relative;width:100%;max-width:520px;height:100%;overflow:hidden;box-shadow:0 0 60px rgba(0,0,0,.6)}#k-cv{position:absolute;inset:0;width:100%;height:100%;display:block}.k-hud{position:absolute;left:10px;right:10px;top:10px;display:flex;gap:6px;flex-wrap:nowrap;pointer-events:none;z-index:5}.k-chip{flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:1px;background:rgba(10,12,24,.6);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.12);color:#fff;border-radius:14px;padding:7px 10px;box-shadow:0 4px 14px rgba(0,0,0,.25);transition:transform .2s}.k-chip small{display:flex;align-items:center;gap:5px;font-size:12px;font-weight:700;opacity:.7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.k-chip b{font-size:18px;font-weight:900;letter-spacing:-.3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}.k-chip.up{transform:scale(1.07)}.k-hud[data-n='4'] .k-chip{padding:6px 8px}.k-hud[data-n='4'] .k-chip b{font-size:15px}.k-hud[data-n='4'] .k-chip small{font-size:11px}.k-pad{position:absolute;left:0;right:0;bottom:0;padding:12px 14px calc(14px + env(safe-area-inset-bottom));display:flex;justify-content:space-between;align-items:flex-end;gap:10px;z-index:6;pointer-events:none}.k-grp{display:flex;gap:10px;pointer-events:auto}.k-btn{min-width:72px;height:72px;border-radius:22px;border:1px solid rgba(255,255,255,.25);background:linear-gradient(180deg,rgba(255,255,255,.22),rgba(255,255,255,.08));backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:26px;font-weight:800;box-shadow:0 6px 18px rgba(0,0,0,.3),inset 0 1px 0 rgba(255,255,255,.35);touch-action:none;font-family:inherit;padding:0 10px}.k-btn span{font-size:12px;font-weight:700;opacity:.9}.k-btn.on{transform:scale(.93);background:linear-gradient(180deg,rgba(255,255,255,.4),rgba(255,255,255,.18))}.k-ov{position:absolute;inset:0;z-index:10;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:28px;color:#fff;background:linear-gradient(180deg,rgba(6,8,18,.35),rgba(6,8,18,.85));backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}.k-card{width:100%;max-width:380px;background:linear-gradient(180deg,rgba(32,36,64,.92),rgba(16,18,34,.95));border:1px solid rgba(255,255,255,.14);border-radius:28px;padding:26px 22px;box-shadow:0 20px 60px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.12)}.k-art{height:190px;margin:-26px -22px 16px;border-radius:28px 28px 0 0;background:center 35%/cover no-repeat;position:relative}.k-art:after{content:'';position:absolute;inset:0;border-radius:inherit;background:linear-gradient(180deg,transparent 50%,rgba(16,18,34,.95))}.k-badge{width:76px;height:76px;margin:0 auto 14px;border-radius:22px;display:flex;align-items:center;justify-content:center;font-size:38px;font-weight:900;color:#fff;background:linear-gradient(145deg,var(--k-acc,#ff7a45),var(--k-acc2,#e0462a));box-shadow:0 10px 24px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.45)}.k-btn svg{width:30px;height:30px;fill:#fff}.k-dot{width:8px;height:8px;border-radius:50%;background:var(--c,#ffb238);box-shadow:0 0 8px var(--c,#ffb238)}.k-title{word-break:keep-all;font-size:30px;font-weight:900;letter-spacing:-.5px;line-height:1.15;background:linear-gradient(180deg,#fff,#c9d2ff);-webkit-background-clip:text;background-clip:text;color:transparent}.k-sub{font-size:18px;opacity:.85;margin-top:8px;line-height:1.4}.k-ctl{margin-top:18px;display:flex;flex-direction:column;gap:8px;text-align:left}.k-ctl div{word-break:keep-all;display:flex;align-items:center;gap:10px;font-size:18px;background:rgba(255,255,255,.07);border-radius:12px;padding:8px 10px}.k-key{white-space:nowrap;flex:0 0 auto;min-width:44px;height:34px;padding:0 8px;border-radius:9px;background:#fff;color:#141414;font-weight:800;font-size:16px;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 0 #9aa0b8}.k-go{margin-top:22px;width:100%;height:62px;border:0;border-radius:18px;font-size:22px;font-weight:900;color:#fff;font-family:inherit;background:linear-gradient(180deg,var(--k-acc,#ff7a45),var(--k-acc2,#e0462a));box-shadow:0 8px 24px rgba(224,70,42,.45),inset 0 1px 0 rgba(255,255,255,.4)}.k-hint{margin-top:10px;font-size:14px;opacity:.6}.k-big{font-size:64px;font-weight:900;margin-top:4px;letter-spacing:-1px;font-variant-numeric:tabular-nums}.k-grade{width:84px;height:84px;margin:0 auto 6px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:46px;font-weight:900;color:#fff;background:conic-gradient(from 200deg,var(--g1),var(--g2),var(--g1));box-shadow:0 0 0 6px rgba(255,255,255,.08),0 10px 30px var(--g1);animation:kpop .5s cubic-bezier(.2,1.6,.4,1)}.k-new{display:inline-block;margin-top:8px;padding:6px 14px;border-radius:999px;background:linear-gradient(90deg,#ffd23f,#ff8a00);color:#2a1600;font-weight:900;font-size:16px;animation:kpop .6s .15s both cubic-bezier(.2,1.6,.4,1)}.k-gap{margin-top:8px;font-size:15px;opacity:.75}@keyframes kpop{0%{transform:scale(0)}100%{transform:scale(1)}}.k-cf{position:absolute;top:-10px;width:9px;height:14px;border-radius:2px;animation:kcf linear forwards}@keyframes kcf{to{transform:translateY(110vh) rotate(720deg)}}.k-card{animation:kin .35s cubic-bezier(.2,1.2,.4,1)}@keyframes kin{0%{transform:translateY(24px) scale(.96);opacity:0}100%{transform:none;opacity:1}}@media (prefers-reduced-motion:reduce){.k-card,.k-grade,.k-new{animation:none}.k-cf{display:none}}.k-row{display:flex;justify-content:center;gap:10px;margin-top:10px}.k-row div{background:rgba(255,255,255,.08);border-radius:14px;padding:10px 16px;font-size:16px}.k-row b{display:block;font-size:24px;margin-top:2px}.k-cap{position:absolute;right:12px;top:64px;z-index:7;display:flex;flex-direction:column;gap:6px;align-items:flex-end;pointer-events:none}.k-cap div{background:rgba(10,12,24,.7);color:#fff;border-radius:10px;padding:5px 10px;font-size:15px;font-weight:700;animation:kcap 1.1s forwards}@keyframes kcap{0%{opacity:0;transform:translateY(-6px)}15%{opacity:1;transform:none}80%{opacity:1}100%{opacity:0}}.k-pulse{animation:kp 1.6s ease-in-out infinite}@keyframes kp{50%{transform:scale(1.04)}}@media (prefers-reduced-motion:reduce){.k-pulse{animation:none}}";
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

  var KEYICON = { ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', ' ': '␣', Space: '␣' };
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
    gcss.textContent = ".k-goal{position:absolute;left:10px;right:10px;z-index:5;pointer-events:none;background:rgba(10,12,24,.66);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1px solid rgba(255,210,90,.35);border-radius:14px;padding:7px 12px 9px;color:#fff;transition:top .2s}.k-goal .kg-r{display:flex;align-items:center;gap:8px;font-size:14px;font-weight:800}.k-goal .kg-l{flex:0 0 auto;font-size:11px;font-weight:900;letter-spacing:.06em;color:#1a1200;background:#ffd25a;border-radius:6px;padding:2px 6px}.k-goal .kg-t{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.k-goal .kg-n{font-variant-numeric:tabular-nums;font-size:15px}.k-goal .kg-tm{font-variant-numeric:tabular-nums;font-size:13px;opacity:.85;margin-left:4px}.k-goal .kg-tm.low{color:#ff6b6b;opacity:1}.k-goal .kg-bar{height:7px;border-radius:7px;background:rgba(255,255,255,.12);margin-top:6px;overflow:hidden}.k-goal .kg-bar i{display:block;height:100%;width:0;border-radius:7px;background:linear-gradient(90deg,#ffd25a,#4ade80);transition:width .25s}.k-goal.done{border-color:#4ade80}.k-hintb{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);z-index:8;pointer-events:none;max-width:86%;text-align:center;word-break:keep-all;background:rgba(10,12,24,.82);border:2px solid #ffd25a;color:#fff;border-radius:18px;padding:12px 18px;font-size:20px;font-weight:900;line-height:1.35;box-shadow:0 10px 30px rgba(0,0,0,.45);animation:khint var(--d,2.6s) forwards}@keyframes khint{0%{opacity:0;transform:translate(-50%,-40%) scale(.9)}10%{opacity:1;transform:translate(-50%,-50%) scale(1)}85%{opacity:1}100%{opacity:0}}@media (prefers-reduced-motion:reduce){.k-hintb{animation:none}}";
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
    function place() { el.style.top = (hud && hud.children.length ? 70 : 10) + 'px'; }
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
    var cols = ['#ffb238', '#4ade80', '#60a5fa', '#f472b6'];
    var old = [].map.call(hud.children, function (c) { return c.getAttribute('data-v'); });
    hud.setAttribute('data-n', Math.min(4, items.length));
    hud.innerHTML = items.slice(0, 4).map(function (it, i) { var v = clean(it.value); return '<div class="k-chip' + (old[i] != null && old[i] !== v ? ' up' : '') + '" data-v="' + v.replace(/"/g, '') + '"><small><span class="k-dot" style="--c:' + (it.color || cols[i % 4]) + '"></span>' + clean(it.label) + '</small><b>' + v + '</b></div>'; }).join('');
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
  function caption(txt) { txt = clean(txt); if (txt) plog('  caption shown: ' + txt); if (!cap || !txt) return; var d = document.createElement('div'); d.textContent = txt.indexOf('♪') === 0 ? txt : '♪ ' + txt; cap.appendChild(d); setTimeout(function () { d.remove(); }, 1200); }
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
      c.globalAlpha = Math.max(0, a); K.draw.text(c, p.text, p.x, y, { size: 24, color: p.c, weight: 900, stroke: 'rgba(0,0,0,.55)' });
    });
    c.globalAlpha = 1;
    if (flashA > 0) { c.globalAlpha = flashA; c.fillStyle = flashC; c.fillRect(0, 0, K.w, K.h); c.globalAlpha = 1; }
  }

  K.draw = {
    rr: function (c, x, y, w, h, r) { w = Math.max(0, w); h = Math.max(0, h); r = Math.max(0, Math.min(r || 0, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); },
    shadow: function (c, x, y, w, h) { c.save(); c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x, y, w / 2, h / 2, 0, 0, 7); c.fill(); c.restore(); },
    text: function (c, s, x, y, o) {
      s = clean(s); if (!s) return; o = o || {}; c.save(); c.font = (o.weight || 800) + ' ' + (o.size || 20) + 'px ' + FONT; c.textAlign = o.align || 'center'; c.textBaseline = 'middle';
      if (o.stroke) { c.lineWidth = Math.max(3, (o.size || 20) / 6); c.strokeStyle = o.stroke; c.lineJoin = 'round'; c.strokeText(s, x, y); }
      c.fillStyle = o.color || '#fff'; c.fillText(s, x, y); c.restore();
    },
    panel: function (c, x, y, w, h, o) {
      o = o || {}; c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 18; c.shadowOffsetY = 6;
      var g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, o.top || '#ffffff'); g.addColorStop(1, o.bottom || '#e9ecf5');
      c.fillStyle = g; K.draw.rr(c, x, y, w, h, o.r || 16); c.fill(); c.shadowColor = 'transparent';
      c.strokeStyle = o.line || 'rgba(0,0,0,.08)'; c.lineWidth = 1.5; c.stroke(); c.restore();
    },
    ball: function (c, x, y, r, color) {
      var g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r);
      g.addColorStop(0, K.shade(color, 70)); g.addColorStop(.55, color); g.addColorStop(1, K.shade(color, -60));
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
      c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(x - r * .35, y - r * .45, r * .28, r * .16, -.6, 0, 7); c.fill();
    },
    coin: function (c, x, y, r, t) {
      var s = Math.abs(Math.cos((t || K.time) * 3)) * .75 + .25;
      c.save(); c.translate(x, y); c.scale(s, 1);
      c.shadowColor = 'rgba(255,200,40,.6)'; c.shadowBlur = 14;
      var g = c.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#fff3a8'); g.addColorStop(.5, '#ffc928'); g.addColorStop(1, '#d98a00');
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.shadowBlur = 0;
      c.strokeStyle = '#b86e00'; c.lineWidth = 2; c.stroke();
      K.draw.star(c, 0, 0, r * .5, '#b86e00');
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
      var g = c.createLinearGradient(-hw, 0, hw, 0); g.addColorStop(0, K.shade(color, -40)); g.addColorStop(.5, K.shade(color, 30)); g.addColorStop(1, K.shade(color, -40));
      c.fillStyle = '#1b1b22'; [-1, 1].forEach(function (sx) { [-1, 1].forEach(function (sy) { K.draw.rr(c, sx * hw - (sx > 0 ? w * .16 : 0), sy * hh * .55 - h * .1, w * .16, h * .2, 4); c.fill(); }); });
      c.fillStyle = g; K.draw.rr(c, -hw * .86, -hh, w * .86, h, w * .3); c.fill();
      c.fillStyle = 'rgba(160,220,255,.9)'; K.draw.rr(c, -hw * .6, (o.down ? hh * .05 : -hh * .55), w * .6, h * .22, 6); c.fill();
      c.fillStyle = 'rgba(0,0,0,.25)'; K.draw.rr(c, -hw * .55, -hh * .2, w * .55, h * .35, 6); c.fill();
      c.fillStyle = 'rgba(255,255,255,.35)'; K.draw.rr(c, -hw * .1, -hh * .95, w * .1, h * .9, 3); c.fill();
      c.fillStyle = o.down ? '#ff3b3b' : '#fff7c2'; [-1, 1].forEach(function (s) { c.beginPath(); c.arc(s * hw * .55, o.down ? hh * .9 : -hh * .92, w * .08, 0, 7); c.fill(); });
      c.restore();
    },
    character: function () {},
    blob: function (c, x, y, r, color, t) {
      color = color || '#8e5cff'; t = t != null ? t : K.time; var sq = Math.sin(t * 6) * .08;
      K.draw.shadow(c, x, y + r * .9, r * 1.8, r * .35);
      c.save(); c.translate(x, y); c.scale(1 + sq, 1 - sq);
      var g = c.createRadialGradient(-r * .3, -r * .4, r * .1, 0, 0, r * 1.1); g.addColorStop(0, K.shade(color, 70)); g.addColorStop(1, K.shade(color, -40));
      c.fillStyle = g; c.beginPath(); c.moveTo(-r, r * .8); c.quadraticCurveTo(-r * 1.05, -r, 0, -r); c.quadraticCurveTo(r * 1.05, -r, r, r * .8); c.closePath(); c.fill();
      c.fillStyle = '#fff'; [-1, 1].forEach(function (k) { c.beginPath(); c.ellipse(k * r * .32, -r * .15, r * .2, r * .24, 0, 0, 7); c.fill(); });
      c.fillStyle = '#16121f'; [-1, 1].forEach(function (k) { c.beginPath(); c.arc(k * r * .3, -r * .1, r * .1, 0, 7); c.fill(); });
      c.restore();
    },
    plane: function (c, x, y, s, color) {
      color = color || '#ffffff'; c.save(); c.translate(x, y);
      K.draw.shadow(c, 0, s * .7, s * .9, s * .12);
      c.fillStyle = K.shade(color, -40); c.beginPath(); c.moveTo(-s * .6, s * .1); c.lineTo(s * .6, s * .1); c.lineTo(0, -s * .15); c.closePath(); c.fill();
      var g = c.createLinearGradient(-s * .1, 0, s * .1, 0); g.addColorStop(0, K.shade(color, -30)); g.addColorStop(.5, color); g.addColorStop(1, K.shade(color, -30));
      c.fillStyle = g; K.draw.rr(c, -s * .1, -s * .5, s * .2, s * .9, s * .1); c.fill();
      c.fillStyle = '#ff6b4a'; c.beginPath(); c.moveTo(-s * .25, s * .4); c.lineTo(s * .25, s * .4); c.lineTo(0, s * .25); c.closePath(); c.fill();
      c.fillStyle = 'rgba(120,200,255,.95)'; c.beginPath(); c.ellipse(0, -s * .28, s * .06, s * .1, 0, 0, 7); c.fill();
      c.restore();
    },
    cloud: function (c, x, y, s, a) {
      c.save(); c.globalAlpha = a == null ? .9 : a; c.fillStyle = '#fff';
      [[0, 0, .5], [.45, .1, .38], [-.45, .12, .36], [.2, -.25, .36], [-.2, -.2, .32]].forEach(function (p) { c.beginPath(); c.arc(x + p[0] * s, y + p[1] * s, p[2] * s, 0, 7); c.fill(); });
      c.restore();
    },
    tree: function (c, x, y, s) {
      K.draw.shadow(c, x, y + s * .05, s * .7, s * .15);
      c.fillStyle = '#7a4a2a'; c.fillRect(x - s * .06, y - s * .35, s * .12, s * .38);
      [['#2f9e55', -.5, .42], ['#3dbb68', -.72, .34], ['#5fd585', -.9, .24]].forEach(function (l) { c.fillStyle = l[0]; c.beginPath(); c.arc(x, y + l[1] * s, l[2] * s, 0, 7); c.fill(); });
    },
    rock: function (c, x, y, s, color) {
      color = color || '#8a8fa3'; K.draw.shadow(c, x, y + s * .4, s * 1.1, s * .2);
      var g = c.createLinearGradient(x, y - s * .5, x, y + s * .5); g.addColorStop(0, K.shade(color, 40)); g.addColorStop(1, K.shade(color, -40));
      c.fillStyle = g; c.beginPath(); c.moveTo(x - s * .55, y + s * .4); c.lineTo(x - s * .4, y - s * .25); c.lineTo(x - s * .05, y - s * .5); c.lineTo(x + s * .4, y - s * .3); c.lineTo(x + s * .55, y + s * .4); c.closePath(); c.fill();
    },
    building: function (c, x, y, w, h, color, t) {
      color = color || '#2c3e66'; var g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, K.shade(color, 15)); g.addColorStop(1, K.shade(color, -25));
      c.fillStyle = g; c.fillRect(x, y - h, w, h);
      for (var r = 0; r < Math.floor(h / 22); r++) for (var q = 0; q < Math.floor(w / 18); q++) {
        var on = ((r * 7 + q * 13 + Math.floor(x)) % 5) > 1;
        c.fillStyle = on ? 'rgba(255,220,130,.85)' : 'rgba(255,255,255,.08)'; c.fillRect(x + 6 + q * 18, y - h + 8 + r * 22, 8, 10);
      }
    },
    bowl: function (c, x, y, s, food) {
      K.draw.shadow(c, x, y + s * .35, s * 1.1, s * .2);
      c.fillStyle = food || '#e8432b'; c.beginPath(); c.ellipse(x, y - s * .1, s * .48, s * .18, 0, 0, 7); c.fill();
      for (var i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fff3e0' : K.shade(food || '#e8432b', 30); c.beginPath(); c.ellipse(x + (i - 2.5) * s * .13, y - s * .13 + (i % 2) * s * .04, s * .07, s * .04, .4, 0, 7); c.fill(); }
      var g = c.createLinearGradient(x - s * .5, 0, x + s * .5, 0); g.addColorStop(0, '#d9dde8'); g.addColorStop(.5, '#ffffff'); g.addColorStop(1, '#b9bfce');
      c.fillStyle = g; c.beginPath(); c.moveTo(x - s * .5, y - s * .1); c.quadraticCurveTo(x - s * .45, y + s * .35, x, y + s * .35); c.quadraticCurveTo(x + s * .45, y + s * .35, x + s * .5, y - s * .1); c.closePath(); c.fill();
    },
    gem: function (c, x, y, s, color) {
      color = color || '#41d1ff'; c.save(); c.shadowColor = color; c.shadowBlur = 12;
      c.fillStyle = color; c.beginPath(); c.moveTo(x, y - s * .5); c.lineTo(x + s * .4, y - s * .1); c.lineTo(x, y + s * .5); c.lineTo(x - s * .4, y - s * .1); c.closePath(); c.fill();
      c.shadowBlur = 0; c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(x, y - s * .5); c.lineTo(x + s * .15, y - s * .1); c.lineTo(x, y + s * .1); c.lineTo(x - s * .15, y - s * .1); c.closePath(); c.fill(); c.restore();
    },
    emoji: function () {},
    icon: function (c, x, y, s, color, letter) { K.draw.ball(c, x, y, s * .45, color || '#4f7cff'); if (letter) K.draw.text(c, String(letter).slice(0, 1), x, y + 1, { size: s * .45, weight: 900 }); },
    bar: function (c, x, y, w, h, v, color) {
      c.fillStyle = 'rgba(0,0,0,.35)'; K.draw.rr(c, x, y, w, h, h / 2); c.fill();
      var g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, K.shade(color || '#4ade80', 40)); g.addColorStop(1, color || '#4ade80');
      c.fillStyle = g; K.draw.rr(c, x, y, Math.max(h, w * K.clamp(v, 0, 1)), h, h / 2); c.fill();
    }
  };

  var clouds = [], stars = [], artImg = null;
  if (A.art && /^data:image\//.test(A.art)) { artImg = new Image(); artImg.src = A.art; }
  K.art = !!artImg;
  K.bg = {
    art: function (c, dim) {
      if (!artImg || !artImg.complete || !artImg.naturalWidth) return false;
      var s = Math.max(K.w / artImg.naturalWidth, K.h / artImg.naturalHeight), w = artImg.naturalWidth * s, h = artImg.naturalHeight * s;
      c.drawImage(artImg, (K.w - w) / 2, (K.h - h) / 2, w, h);
      c.fillStyle = 'rgba(8,10,20,' + (dim == null ? .25 : dim) + ')'; c.fillRect(0, 0, K.w, K.h); return true;
    },
    sky: function (c, top, bottom, scroll) {
      var g = c.createLinearGradient(0, 0, 0, K.h); g.addColorStop(0, top || '#4aa8ff'); g.addColorStop(1, bottom || '#bfe6ff'); c.fillStyle = g; c.fillRect(0, 0, K.w, K.h);
      if (!clouds.length) for (var i = 0; i < 7; i++) clouds.push({ x: Math.random(), y: Math.random(), s: K.rand(30, 70), v: K.rand(.3, 1) });
      clouds.forEach(function (cl) { var y = ((cl.y * K.h + (scroll || 0) * cl.v * .5) % (K.h + 150)) - 75; K.draw.cloud(c, cl.x * K.w, y, cl.s, .55 + cl.v * .3); });
    },
    space: function (c, scroll) {
      var g = c.createLinearGradient(0, 0, 0, K.h); g.addColorStop(0, '#05061a'); g.addColorStop(1, '#1a1147'); c.fillStyle = g; c.fillRect(0, 0, K.w, K.h);
      if (!stars.length) for (var i = 0; i < 90; i++) stars.push({ x: Math.random(), y: Math.random(), r: K.rand(.5, 2), v: K.rand(.2, 1) });
      stars.forEach(function (s) { var y = (s.y * K.h + (scroll || 0) * s.v * .4) % K.h; c.globalAlpha = .4 + s.v * .6; c.fillStyle = '#fff'; c.beginPath(); c.arc(s.x * K.w, y, s.r, 0, 7); c.fill(); });
      c.globalAlpha = 1;
    },
    road: function (c, lanes, scroll, o) {
      o = o || {}; var w = K.w * (o.width || .7), x0 = (K.w - w) / 2;
      c.fillStyle = o.grass || '#3fae5a'; c.fillRect(0, 0, K.w, K.h);
      for (var i = 0; i < 14; i++) { var ty = ((i * 120 + (scroll || 0) * .9) % (K.h + 120)) - 60; K.draw.tree(c, x0 * .5, ty, 58); K.draw.tree(c, K.w - x0 * .5, ty + 60, 58); }
      var g = c.createLinearGradient(x0, 0, x0 + w, 0); g.addColorStop(0, '#3a3d4a'); g.addColorStop(.5, '#4a4e5e'); g.addColorStop(1, '#3a3d4a');
      c.fillStyle = g; c.fillRect(x0, 0, w, K.h);
      c.fillStyle = '#f5f5f5'; for (var y = -40 + ((scroll || 0) % 40); y < K.h; y += 40) { c.fillRect(x0 - 6, y, 6, 20); c.fillRect(x0 + w, y, 6, 20); c.fillStyle = y % 80 ? '#ff4d4d' : '#f5f5f5'; }
      c.fillStyle = 'rgba(255,255,255,.75)';
      for (var l = 1; l < lanes; l++) for (var yy = -60 + ((scroll || 0) % 60); yy < K.h; yy += 60) c.fillRect(x0 + w * l / lanes - 3, yy, 6, 30);
      return { x: x0, w: w, lane: function (n) { return x0 + w * (n + .5) / lanes; } };
    },
    room: function (c, wall, floor) {
      var g = c.createLinearGradient(0, 0, 0, K.h * .62); g.addColorStop(0, K.shade(wall || '#ffcf9e', 20)); g.addColorStop(1, wall || '#ffcf9e'); c.fillStyle = g; c.fillRect(0, 0, K.w, K.h * .62);
      c.fillStyle = floor || '#b5713f'; c.fillRect(0, K.h * .62, K.w, K.h * .38);
      c.fillStyle = 'rgba(0,0,0,.08)'; for (var x = 0; x < K.w; x += 48) c.fillRect(x, K.h * .62, 2, K.h * .38);
      c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, K.h * .62, K.w, 8);
    },
    city: function (c, scroll) {
      var g = c.createLinearGradient(0, 0, 0, K.h); g.addColorStop(0, '#1d1b4b'); g.addColorStop(.6, '#7a3f7d'); g.addColorStop(1, '#ff9a6b'); c.fillStyle = g; c.fillRect(0, 0, K.w, K.h);
      var off = -((scroll || 0) * .3 % 60);
      for (var x = off - 60, i = 0; x < K.w + 60; x += 58, i++) K.draw.building(c, x, K.h * .72, 50, 90 + (i * 37 % 140), '#2a2550');
    }
  };

  K.screen = function (o) {
    build();
    plog('SCREEN: ' + clean(o.title) + (o.sub ? ' / ' + clean(o.sub) : '') + (o.score != null ? ' / score ' + clean(o.score) : ''));
    return new Promise(function (res) {
      var ov = document.createElement('div'); ov.className = 'k-ov';
      if (o.color) { ov.style.setProperty('--k-acc', K.shade(o.color, 30)); ov.style.setProperty('--k-acc2', o.color); }
      var ctl = (o.controls || []).map(function (x) { var k = x[0] === 'Space' || x[0] === ' ' ? TX.space : (KEYICON[x[0]] || clean(x[0])); return '<div><span class="k-key">' + k + '</span>' + clean(x[1]) + '</div>'; }).join('');
      var title = clean(o.title), sub = clean(o.sub), badge = Array.from(title.replace(/[^\p{L}\p{N}]/gu, ''))[0] || 'N';
      var stats = '', isNew = false;
      if (o.score != null) {
        var sv = parseFloat(String(o.score).replace(/[^0-9.\-]/g, '')) || 0, prev = PREV.v;
        isNew = sv > 0 && sv >= prev && PREV.played; var first = !PREV.played;
        var ratio = prev > 0 ? sv / prev : (sv > 0 ? 1 : 0);
        var g = first ? null : isNew ? ['S', '#ffb800', '#ff5e3a'] : ratio >= .75 ? ['A', '#22c55e', '#0ea5e9'] : ratio >= .45 ? ['B', '#6366f1', '#a855f7'] : ['C', '#64748b', '#334155'];
        var unit = String(o.score).replace(/[0-9.,\-\s]/g, '');
        stats = (g ? '<div class="k-grade" style="--g1:' + g[1] + ';--g2:' + g[2] + '">' + g[0] + '</div>' : '') + '<div class="k-big">' + clean(o.score) + '</div>' + (first ? '<div class="k-new">' + TX.first + '</div>' : isNew ? '<div class="k-new">' + TX.newbest + '</div>' : (prev > sv ? '<div class="k-gap">' + TX.toBest + ' <b>' + Math.round((prev - sv) * 10) / 10 + unit + '</b></div>' : '')) + '<div class="k-row"><div>' + TX.best + '<b>' + clean(o.best != null ? o.best : o.score) + '</b></div>' + clean(o.extra || '') + '</div>';
      }
      var artUrl = A.art && /^data:image\//.test(A.art) ? A.art : '';
      ov.innerHTML = '<div class="k-card">' + (artUrl ? '<div class="k-art" style="background-image:url(' + artUrl + ')"></div>' : (o.score == null ? '<div class="k-badge">' + badge + '</div>' : '')) + '<div class="k-title">' + title + '</div>' + (sub ? '<div class="k-sub">' + sub + '</div>' : '') + stats + (ctl ? '<div class="k-ctl">' + ctl + '</div>' : '') + '<button class="k-go k-pulse">' + (clean(o.button) || (o.score != null ? TX.more : TX.start)) + ' (' + TX.space + ')</button><div class="k-hint">' + TX.tap + '</div></div>';
      stage.appendChild(ov);
      if (isNew && !K.reduceMotion) { var cc = ['#ffd23f', '#ff5e3a', '#22c55e', '#38bdf8', '#a855f7', '#f472b6']; for (var q = 0; q < 70; q++) { var p = document.createElement('i'); p.className = 'k-cf'; p.style.left = Math.random() * 100 + '%'; p.style.background = cc[q % cc.length]; p.style.animationDuration = (1.4 + Math.random() * 1.6) + 's'; p.style.animationDelay = Math.random() * .5 + 's'; ov.appendChild(p); } K.sfx.win(TX.newbest); }
      var done = false;
      function go() { if (done) return; done = true; document.removeEventListener('keydown', kd); ov.remove(); K.sfx.click(); held = {}; hit1 = {}; res(); }
      function kd(e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); go(); } }
      setTimeout(function () { document.addEventListener('keydown', kd); ov.addEventListener('pointerdown', go); }, 350);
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
    ".k-ui{position:absolute;inset:0;overflow-y:auto;overflow-x:hidden;z-index:3;color:#f1f3f9;padding:12px 12px 130px;-webkit-overflow-scrolling:touch;scrollbar-width:none;background:radial-gradient(120% 60% at 50% 0,rgba(var(--acc-rgb,255,122,69),.16),transparent 60%),linear-gradient(180deg,#141a2e,#0b0f1c)}",
    ".k-ui::-webkit-scrollbar{display:none}",
    ".k-ui *{box-sizing:border-box}",
    ".u-top{display:flex;align-items:center;gap:10px;margin-bottom:10px}",
    ".u-logo{width:46px;height:46px;border-radius:14px;flex:0 0 auto;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:22px;color:#1b1206;background:linear-gradient(145deg,#ffd36a,var(--acc,#ff8a3d));box-shadow:0 6px 16px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.6)}",
    ".u-title{flex:1;min-width:0}.u-title b{display:block;font-size:20px;font-weight:900;letter-spacing:.3px}.u-title small{display:block;font-size:13px;opacity:.6;margin-top:2px}",
    ".u-prog{height:7px;border-radius:7px;background:rgba(255,255,255,.1);overflow:hidden;margin-top:6px}.u-prog i{display:block;height:100%;border-radius:7px;background:linear-gradient(90deg,#4ade80,#facc15,#fb7185);transition:width .4s}",
    ".u-pill{flex:0 0 auto;display:flex;align-items:center;gap:6px;padding:9px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);font-weight:800;font-size:15px;color:#fff}",
    ".u-coin{width:16px;height:16px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff3a8,#ffc928 55%,#d98a00);box-shadow:0 0 6px rgba(255,200,40,.6)}",
    ".u-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(0,1fr));gap:8px;margin-bottom:10px}",
    ".u-stat{min-width:0;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09)}.u-stat small{display:block;font-size:12px;opacity:.6;white-space:nowrap}.u-stat b{display:block;font-size:18px;font-weight:900;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}",
    ".u-up{color:#ff5a6e!important}.u-down{color:#4f9bff!important}.u-good{color:#4ade80!important}.u-dim{opacity:.6}",
    ".u-goal{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.04);margin-bottom:10px;font-weight:700;font-size:15px}.u-goal .u-prog{flex:0 0 90px;margin:0}",
    ".u-card{position:relative;padding:14px;border-radius:20px;background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,.035));border:1px solid rgba(255,255,255,.1);box-shadow:0 10px 30px rgba(0,0,0,.25);margin-bottom:10px}",
    ".u-card h3{font-size:22px;font-weight:900;margin:0 0 2px}.u-card .u-sub{font-size:14px;opacity:.6}",
    ".u-row{display:flex;align-items:center;gap:10px}.u-between{justify-content:space-between}.u-grow{flex:1;min-width:0}",
    ".u-big{font-size:42px;font-weight:900;letter-spacing:-1px;line-height:1;font-variant-numeric:tabular-nums}",
    ".u-tag{display:inline-flex;align-items:center;padding:3px 9px;border-radius:999px;font-size:12px;font-weight:800;border:1px solid rgba(255,255,255,.2)}",
    ".u-news{display:flex;align-items:center;gap:8px;margin:10px 0;font-size:14px;font-weight:700;overflow:hidden;white-space:nowrap}.u-news .u-tag{background:#facc15;color:#1b1206;border:0;flex:0 0 auto}.u-news span{overflow:hidden;text-overflow:ellipsis;color:#fda4af}",
    ".u-tabs-h{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;margin-bottom:10px;padding:2px}.u-tabs-h::-webkit-scrollbar{display:none}",
    ".u-item{flex:0 0 auto;display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:16px;background:rgba(255,255,255,.05);border:1.5px solid rgba(255,255,255,.08);color:#fff;text-align:left;font:inherit;min-width:150px}",
    ".u-item.on{border-color:var(--acc,#ff8a3d);background:rgba(255,255,255,.09)}",
    ".u-ico{width:38px;height:38px;border-radius:12px;flex:0 0 auto;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:16px;color:#fff}",
    ".u-list{display:flex;flex-direction:column;gap:8px}.u-list .u-item{min-width:0;width:100%}",
    ".u-seg{display:grid;grid-template-columns:repeat(auto-fit,minmax(0,1fr));gap:8px;margin:10px 0}",
    ".u-seg button{height:50px;border-radius:14px;border:1.5px solid rgba(255,255,255,.12);background:rgba(255,255,255,.04);color:#fff;font:inherit;font-weight:800;font-size:16px}",
    ".u-seg button.on{border-color:#facc15;color:#facc15;background:rgba(250,204,21,.08)}",
    ".u-btns{display:grid;grid-template-columns:repeat(auto-fit,minmax(0,1fr));gap:10px;margin-top:10px}",
    ".u-btn{position:relative;min-height:64px;border:0;border-radius:18px;font:inherit;font-weight:900;font-size:22px;color:#fff;background:linear-gradient(180deg,#3a4158,#262c40);box-shadow:inset 0 1px 0 rgba(255,255,255,.15),0 6px 16px rgba(0,0,0,.3);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:8px}",
    ".u-btn small{font-size:12px;font-weight:700;opacity:.8}",
    ".u-btn.pri{background:linear-gradient(180deg,#ff6b81,#e5304d)}.u-btn.blue{background:linear-gradient(180deg,#5b9dff,#2f6fe0)}.u-btn.go{background:linear-gradient(180deg,#34d399,#0f9f6e)}.u-btn.gold{background:linear-gradient(180deg,#ffd36a,#f59e0b);color:#2a1600}",
    ".u-btn:disabled{opacity:.45}",
    ".u-btn:active,.u-item:active,.u-seg button:active{transform:scale(.97)}",
    ".u-face{width:54px;height:54px;border-radius:18px;flex:0 0 auto;position:relative;background:radial-gradient(circle at 40% 35%,#ffe2bd,#f5b97a);box-shadow:inset 0 -4px 0 rgba(0,0,0,.08),0 4px 10px rgba(0,0,0,.25)}",
    ".u-face:before,.u-face:after{content:'';position:absolute;top:21px;width:6px;height:8px;border-radius:4px;background:#3a2414}.u-face:before{left:16px}.u-face:after{right:16px}",
    ".u-face i{position:absolute;left:50%;bottom:12px;width:16px;height:8px;margin-left:-8px;border:3px solid #6b3418;border-top:0;border-radius:0 0 12px 12px}",
    ".u-face.sad i{bottom:10px;border:3px solid #6b3418;border-bottom:0;border-radius:12px 12px 0 0}",
    ".u-face.wow i{width:10px;height:10px;margin-left:-5px;border:3px solid #6b3418;border-radius:50%}",
    
    ".u-say{flex:1;min-width:0}.u-say b{display:block;font-size:17px;font-weight:900}.u-say small{display:block;font-size:13px;opacity:.6;margin-top:3px}",
    ".u-story{padding:16px;border-radius:20px;background:rgba(20,14,30,.82);border:1px solid rgba(255,255,255,.12);font-size:19px;font-weight:800;line-height:1.5;margin-bottom:10px;min-height:64px}",
    ".u-coach{position:relative;display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:16px;background:rgba(250,204,21,.08);border:1.5px solid rgba(250,204,21,.5);font-weight:700;font-size:15px;margin:10px 0;animation:ucoach 1.6s ease-in-out infinite}",
    ".u-coach:before{content:'';flex:0 0 auto;width:26px;height:26px;border-radius:50%;background:radial-gradient(circle,#facc15 30%,rgba(250,204,21,.25) 32%,transparent 70%);animation:uring 1.2s ease-out infinite}",
    "@keyframes ucoach{50%{border-color:rgba(250,204,21,.95)}}@keyframes uring{0%{transform:scale(.7)}100%{transform:scale(1.15)}}",
    ".u-hl{outline:3px solid #facc15!important;outline-offset:3px;animation:uhl 1s ease-in-out infinite}@keyframes uhl{50%{outline-color:rgba(250,204,21,.3)}}",
    ".u-tabs{position:absolute;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:7;display:flex;gap:4px;padding:6px;border-radius:999px;background:rgba(22,26,40,.9);border:1px solid rgba(255,255,255,.09);box-shadow:0 12px 30px rgba(0,0,0,.45);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}",
    ".u-tabs button{flex:1;position:relative;border:0;background:none;border-radius:999px;color:rgba(255,255,255,.55);font:inherit;font-size:12px;font-weight:800;padding:7px 2px;display:flex;flex-direction:column;align-items:center;gap:3px;transition:background .2s}",
    ".u-tabs button:before{content:'';width:22px;height:22px;border-radius:7px;background:currentColor;opacity:.9;-webkit-mask:var(--m) center/contain no-repeat;mask:var(--m) center/contain no-repeat}",
    ".u-tabs button.on{color:#fff;background:rgba(255,255,255,.1)}",
    ".u-tabs button.lock{opacity:.5}.u-tabs em{display:none;position:absolute;top:0;right:14%;font-size:10px;font-style:normal;font-weight:800;background:rgba(255,255,255,.16);padding:1px 5px;border-radius:6px}.u-tabs button.lock em{display:block}",
    ".u-chart{width:100%;height:190px;display:block;margin-top:8px}",
    ".u-hero{position:relative;height:170px;border-radius:22px;margin-bottom:10px;background:linear-gradient(135deg,var(--acc,#ff8a3d),#6d28d9);background-size:cover;background-position:center;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;padding:16px;box-shadow:0 10px 30px rgba(0,0,0,.3)}.u-hero:after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,transparent 35%,rgba(0,0,0,.65))}.u-hero>*{position:relative;z-index:1}.u-hero b{font-size:24px;font-weight:900;text-shadow:0 2px 10px rgba(0,0,0,.5)}.u-hero small{font-size:14px;opacity:.85;margin-top:4px}",
    ".k-ui :focus{outline:none}.u-focus{outline:4px solid var(--acc,#ff8a3d)!important;outline-offset:3px;box-shadow:0 0 0 8px rgba(255,138,61,.18)!important}",
    ".u-pop{animation:upop .35s cubic-bezier(.2,1.6,.4,1)}@keyframes upop{0%{transform:scale(.85)}100%{transform:scale(1)}}",
    "@media (prefers-reduced-motion:reduce){.u-coach,.u-coach:before,.u-hl,.u-pop{animation:none}}"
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
  function hexRgb(h) { h = String(h || '#ff8a3d').replace('#', ''); if (h.length === 3) h = h.split('').map(function (x) { return x + x; }).join(''); var n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255].join(','); }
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
    else if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); if (!focusEl || focusables().indexOf(focusEl) < 0) { move('ArrowDown'); return; } focusEl.click(); focusEl.classList.remove('u-pop'); void focusEl.offsetWidth; focusEl.classList.add('u-pop'); }
  }, true);

  K.ui = {
    mount: function (o) {
      o = o || {}; K.init(); uiOn = true;
      K.canvas.style.display = 'none';
      var pad = K.stage.querySelector('.k-pad'); if (pad) pad.style.display = 'none';
      if (!root) { root = document.createElement('div'); root.className = 'k-ui'; K.stage.insertBefore(root, K.canvas); }
      var A2 = window.ANYPLAY || {};
      if (A2.art && /^data:image\//.test(A2.art)) root.style.background = 'linear-gradient(180deg,rgba(11,15,28,.5) 0,rgba(11,15,28,.82) 260px,#0b0f1c 420px),url(' + A2.art + ') top center/100% auto no-repeat,#0b0f1c';
      K.stage.style.setProperty('--acc', o.color || '#ff8a3d'); K.stage.style.setProperty('--acc-rgb', hexRgb(o.color));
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
      c.strokeStyle = 'rgba(255,255,255,.07)'; c.lineWidth = 1; c.fillStyle = 'rgba(255,255,255,.4)'; c.font = '600 11px ' + K.font; c.textAlign = 'left'; c.textBaseline = 'middle';
      for (var g = 0; g < 4; g++) { var gv = lo + (hi - lo) * g / 3, gy = y(gv); c.beginPath(); c.moveTo(0, gy); c.lineTo(R, gy); c.stroke(); c.fillText(Math.round(gv).toLocaleString(), R + 6, gy); }
      var n = pts.length, bw = R / n;
      if (candle) pts.forEach(function (p, i) { var up = p.c >= p.o, col = up ? '#ff4d63' : '#3d8bff', x = i * bw + bw / 2; c.strokeStyle = col; c.beginPath(); c.moveTo(x, y(p.h)); c.lineTo(x, y(p.l)); c.stroke(); c.fillStyle = col; var t = y(Math.max(p.o, p.c)), b = y(Math.min(p.o, p.c)); c.fillRect(x - bw * .32, t, bw * .64, Math.max(2, b - t)); });
      else { var col = pts[n - 1].c >= pts[0].c ? '#ff4d63' : '#3d8bff', gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, col + '55'); gr.addColorStop(1, col + '00'); c.beginPath(); pts.forEach(function (p, i) { var x = i * bw + bw / 2; i ? c.lineTo(x, y(p.c)) : c.moveTo(x, y(p.c)); }); c.strokeStyle = col; c.lineWidth = 2.5; c.stroke(); c.lineTo((n - .5) * bw, h); c.lineTo(bw / 2, h); c.fillStyle = gr; c.fill(); }
      if (o.avg) { c.strokeStyle = '#ff9f43'; c.lineWidth = 2; c.beginPath(); var s = 0; pts.forEach(function (p, i) { s += p.c; var k = Math.max(0, i - 4), m = pts.slice(k, i + 1).reduce(function (a, q) { return a + q.c; }, 0) / (i - k + 1), x = i * bw + bw / 2; i ? c.lineTo(x, y(m)) : c.moveTo(x, y(m)); }); c.stroke(); }
      if (o.line != null) { var ly = y(o.line); c.setLineDash([4, 4]); c.strokeStyle = 'rgba(255,90,110,.7)'; c.beginPath(); c.moveTo(0, ly); c.lineTo(R, ly); c.stroke(); c.setLineDash([]); }
      var last = pts[n - 1].c, ly2 = y(last); c.fillStyle = pts[n - 1].c >= pts[n - 1].o ? '#ff4d63' : '#3d8bff'; K.draw.rr(c, R + 2, ly2 - 11, 50, 22, 6); c.fill(); c.fillStyle = '#fff'; c.font = '800 12px ' + K.font; c.fillText(Math.round(last).toLocaleString(), R + 7, ly2);
    }
  };
})();