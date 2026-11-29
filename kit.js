(function () {
  var A = window.ANYPLAY || { speed: 1, reduceMotion: false, lang: 'ko' };
  var L = {
    ko: { start: '시작', again: '다시 하기', best: '최고 기록', score: '점수', space: '스페이스', tap: '또는 화면 터치', win: '성공!', lose: '게임 오버' },
    en: { start: 'Start', again: 'Play again', best: 'Best', score: 'Score', space: 'Space', tap: 'or tap the screen', win: 'You win!', lose: 'Game over' },
    es: { start: 'Empezar', again: 'Otra vez', best: 'Récord', score: 'Puntos', space: 'Espacio', tap: 'o toca la pantalla', win: '¡Ganaste!', lose: 'Fin del juego' },
    ja: { start: 'スタート', again: 'もう一回', best: 'ベスト', score: 'スコア', space: 'スペース', tap: 'または画面タッチ', win: 'クリア！', lose: 'ゲームオーバー' }
  };
  var TX = L[A.lang] || L.ko;
  var FONT = "system-ui,-apple-system,'Apple SD Gothic Neo','Malgun Gothic','Noto Sans KR','Hiragino Sans',sans-serif";
  var K = window.K = { speed: A.speed || 1, reduceMotion: !!A.reduceMotion, t: TX, font: FONT, w: 0, h: 0, time: 0 };

  var css = document.createElement('style');
  css.textContent = "*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent;user-select:none}html,body{width:100%;height:100%;overflow:hidden;background:#0b0d14;font-family:" + FONT + "}#k-wrap{position:fixed;inset:0;display:flex;justify-content:center;background:radial-gradient(ellipse at top,#1b2140,#07080d)}#k-stage{position:relative;width:100%;max-width:520px;height:100%;overflow:hidden;box-shadow:0 0 60px rgba(0,0,0,.6)}#k-cv{position:absolute;inset:0;width:100%;height:100%;display:block}.k-hud{position:absolute;left:12px;right:12px;top:12px;display:flex;gap:8px;flex-wrap:wrap;pointer-events:none;z-index:5}.k-chip{display:flex;align-items:center;gap:6px;background:rgba(10,12,24,.55);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.14);color:#fff;border-radius:14px;padding:7px 12px;font-size:18px;font-weight:700;box-shadow:0 4px 14px rgba(0,0,0,.25)}.k-chip small{font-size:13px;font-weight:600;opacity:.75}.k-pad{position:absolute;left:0;right:0;bottom:0;padding:12px 14px calc(14px + env(safe-area-inset-bottom));display:flex;justify-content:space-between;align-items:flex-end;gap:10px;z-index:6;pointer-events:none}.k-grp{display:flex;gap:10px;pointer-events:auto}.k-btn{min-width:72px;height:72px;border-radius:22px;border:1px solid rgba(255,255,255,.25);background:linear-gradient(180deg,rgba(255,255,255,.22),rgba(255,255,255,.08));backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:26px;font-weight:800;box-shadow:0 6px 18px rgba(0,0,0,.3),inset 0 1px 0 rgba(255,255,255,.35);touch-action:none;font-family:inherit;padding:0 10px}.k-btn span{font-size:12px;font-weight:700;opacity:.9}.k-btn.on{transform:scale(.93);background:linear-gradient(180deg,rgba(255,255,255,.4),rgba(255,255,255,.18))}.k-ov{position:absolute;inset:0;z-index:10;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:28px;color:#fff;background:linear-gradient(180deg,rgba(6,8,18,.35),rgba(6,8,18,.85));backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}.k-card{width:100%;max-width:380px;background:linear-gradient(180deg,rgba(32,36,64,.92),rgba(16,18,34,.95));border:1px solid rgba(255,255,255,.14);border-radius:28px;padding:26px 22px;box-shadow:0 20px 60px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.12)}.k-emoji{font-size:64px;line-height:1;margin-bottom:10px;filter:drop-shadow(0 6px 12px rgba(0,0,0,.4))}.k-title{font-size:32px;font-weight:900;letter-spacing:-.5px;line-height:1.15;background:linear-gradient(180deg,#fff,#c9d2ff);-webkit-background-clip:text;background-clip:text;color:transparent}.k-sub{font-size:18px;opacity:.85;margin-top:8px;line-height:1.4}.k-ctl{margin-top:18px;display:flex;flex-direction:column;gap:8px;text-align:left}.k-ctl div{display:flex;align-items:center;gap:10px;font-size:18px;background:rgba(255,255,255,.07);border-radius:12px;padding:8px 10px}.k-key{min-width:44px;height:34px;padding:0 8px;border-radius:9px;background:#fff;color:#141414;font-weight:800;font-size:16px;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 0 #9aa0b8}.k-go{margin-top:22px;width:100%;height:62px;border:0;border-radius:18px;font-size:22px;font-weight:900;color:#fff;font-family:inherit;background:linear-gradient(180deg,var(--k-acc,#ff7a45),var(--k-acc2,#e0462a));box-shadow:0 8px 24px rgba(224,70,42,.45),inset 0 1px 0 rgba(255,255,255,.4)}.k-hint{margin-top:10px;font-size:14px;opacity:.6}.k-big{font-size:64px;font-weight:900;margin-top:6px;letter-spacing:-1px}.k-row{display:flex;justify-content:center;gap:10px;margin-top:10px}.k-row div{background:rgba(255,255,255,.08);border-radius:14px;padding:10px 16px;font-size:16px}.k-row b{display:block;font-size:24px;margin-top:2px}.k-cap{position:absolute;right:12px;top:64px;z-index:7;display:flex;flex-direction:column;gap:6px;align-items:flex-end;pointer-events:none}.k-cap div{background:rgba(10,12,24,.7);color:#fff;border-radius:10px;padding:5px 10px;font-size:15px;font-weight:700;animation:kcap 1.1s forwards}@keyframes kcap{0%{opacity:0;transform:translateY(-6px)}15%{opacity:1;transform:none}80%{opacity:1}100%{opacity:0}}.k-pulse{animation:kp 1.6s ease-in-out infinite}@keyframes kp{50%{transform:scale(1.04)}}@media (prefers-reduced-motion:reduce){.k-pulse{animation:none}}";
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

  var KEYICON = { ArrowLeft: '◀', ArrowRight: '▶', ArrowUp: '▲', ArrowDown: '▼', ' ': '●', Space: '●' };
  K.buttons = function (list) {
    build();
    if (pad) pad.remove();
    pad = document.createElement('div'); pad.className = 'k-pad';
    var left = document.createElement('div'); left.className = 'k-grp';
    var right = document.createElement('div'); right.className = 'k-grp';
    list.forEach(function (b) {
      var k = b.key === 'Space' ? ' ' : b.key;
      var el = document.createElement('button'); el.className = 'k-btn';
      el.innerHTML = (b.icon || KEYICON[k] || '●') + (b.label ? '<span>' + b.label + '</span>' : '');
      el.setAttribute('aria-label', b.label || k);
      var on = function (e) { e.preventDefault(); el.classList.add('on'); key('keydown', k); };
      var off = function (e) { e.preventDefault(); if (!el.classList.contains('on')) return; el.classList.remove('on'); key('keyup', k); };
      el.addEventListener('pointerdown', on); el.addEventListener('pointerup', off); el.addEventListener('pointerleave', off); el.addEventListener('pointercancel', off);
      (k === ' ' || k === 'ArrowUp' || k === 'ArrowDown' ? right : left).appendChild(el);
    });
    pad.appendChild(left); pad.appendChild(right); stage.appendChild(pad);
  };

  K.hud = function (items) {
    build();
    hud.innerHTML = items.map(function (it) { return '<div class="k-chip">' + (it.icon || '') + ' <small>' + (it.label || '') + '</small> ' + it.value + '</div>'; }).join('');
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
  function caption(txt) { if (!cap || !txt) return; var d = document.createElement('div'); d.textContent = txt; cap.appendChild(d); setTimeout(function () { d.remove(); }, 1200); }
  K.sfx = {
    coin: function (c) { tone(880, .08, 'square', .08); setTimeout(function () { tone(1320, .12, 'square', .08); }, 60); caption(c || '♪ ✨'); },
    jump: function (c) { tone(300, .18, 'triangle', .15, 700); caption(c || '♪ ↑'); },
    hit: function (c) { tone(160, .25, 'sawtooth', .15, 60); caption(c || '♪ 💥'); },
    click: function (c) { tone(600, .05, 'square', .06); if (c) caption(c); },
    power: function (c) { [440, 660, 880, 1100].forEach(function (f, i) { setTimeout(function () { tone(f, .1, 'triangle', .1); }, i * 60); }); caption(c || '♪ ⚡'); },
    win: function (c) { [523, 659, 784, 1046].forEach(function (f, i) { setTimeout(function () { tone(f, .2, 'triangle', .14); }, i * 110); }); caption(c || '♪ 🎉'); },
    lose: function (c) { [392, 330, 262].forEach(function (f, i) { setTimeout(function () { tone(f, .3, 'sine', .14); }, i * 160); }); caption(c || '♪ 💧'); }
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
    shake: function (a) { if (K.reduceMotion) return; shakeA = a || 8; shakeT = .3; },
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
    rr: function (c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); },
    shadow: function (c, x, y, w, h) { c.save(); c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x, y, w / 2, h / 2, 0, 0, 7); c.fill(); c.restore(); },
    text: function (c, s, x, y, o) {
      o = o || {}; c.save(); c.font = (o.weight || 800) + ' ' + (o.size || 20) + 'px ' + FONT; c.textAlign = o.align || 'center'; c.textBaseline = 'middle';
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
      c.fillStyle = '#b86e00'; c.font = '900 ' + r * 1.1 + 'px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('★', 0, 1);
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
    character: function (c, x, y, s, o) {
      o = o || {}; var skin = o.skin || '#ffd7b5', shirt = o.shirt || '#4f7cff', hair = o.hair || '#2b2230', bob = Math.sin((o.t != null ? o.t : K.time) * 8) * s * .03 * (o.walk ? 1 : 0);
      K.draw.shadow(c, x, y + s * .5, s * .7, s * .14);
      c.save(); c.translate(x, y + bob);
      c.fillStyle = K.shade(shirt, -30); K.draw.rr(c, -s * .2, s * .2, s * .16, s * .28, 6); c.fill(); K.draw.rr(c, s * .04, s * .2, s * .16, s * .28, 6); c.fill();
      var g = c.createLinearGradient(0, -s * .05, 0, s * .35); g.addColorStop(0, K.shade(shirt, 30)); g.addColorStop(1, shirt);
      c.fillStyle = g; K.draw.rr(c, -s * .26, -s * .05, s * .52, s * .38, s * .14); c.fill();
      var hg = c.createRadialGradient(-s * .08, -s * .38, s * .05, 0, -s * .3, s * .3); hg.addColorStop(0, K.shade(skin, 20)); hg.addColorStop(1, K.shade(skin, -20));
      c.fillStyle = hg; c.beginPath(); c.arc(0, -s * .3, s * .27, 0, 7); c.fill();
      c.fillStyle = hair; c.beginPath(); c.arc(0, -s * .36, s * .28, Math.PI * 1.05, Math.PI * 1.95); c.quadraticCurveTo(s * .1, -s * .45, -s * .26, -s * .32); c.fill();
      c.fillStyle = '#1d1d24'; var ey = -s * .28;
      if (o.mood === 'happy') { c.lineWidth = s * .035; c.strokeStyle = '#1d1d24'; [-1, 1].forEach(function (k) { c.beginPath(); c.arc(k * s * .1, ey + s * .02, s * .045, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }); }
      else { [-1, 1].forEach(function (k) { c.beginPath(); c.ellipse(k * s * .1, ey, s * .035, s * .05, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(k * s * .1 + s * .012, ey - s * .02, s * .013, 0, 7); c.fill(); c.fillStyle = '#1d1d24'; }); }
      c.fillStyle = 'rgba(255,120,120,.45)'; [-1, 1].forEach(function (k) { c.beginPath(); c.ellipse(k * s * .17, -s * .2, s * .05, s * .03, 0, 0, 7); c.fill(); });
      c.strokeStyle = '#7a3b2e'; c.lineWidth = s * .03; c.lineCap = 'round'; c.beginPath();
      if (o.mood === 'sad') c.arc(0, -s * .12, s * .06, Math.PI * 1.15, Math.PI * 1.85); else c.arc(0, -s * .2, s * .07, Math.PI * .15, Math.PI * .85);
      c.stroke(); c.restore();
    },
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
    emoji: function (c, e, x, y, s) { c.save(); c.font = s + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 8; c.shadowOffsetY = 4; c.fillText(e, x, y); c.restore(); },
    bar: function (c, x, y, w, h, v, color) {
      c.fillStyle = 'rgba(0,0,0,.35)'; K.draw.rr(c, x, y, w, h, h / 2); c.fill();
      var g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, K.shade(color || '#4ade80', 40)); g.addColorStop(1, color || '#4ade80');
      c.fillStyle = g; K.draw.rr(c, x, y, Math.max(h, w * K.clamp(v, 0, 1)), h, h / 2); c.fill();
    }
  };

  var clouds = [], stars = [];
  K.bg = {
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
    return new Promise(function (res) {
      var ov = document.createElement('div'); ov.className = 'k-ov';
      if (o.color) { ov.style.setProperty('--k-acc', K.shade(o.color, 30)); ov.style.setProperty('--k-acc2', o.color); }
      var ctl = (o.controls || []).map(function (x) { var k = x[0] === 'Space' || x[0] === ' ' ? TX.space : (KEYICON[x[0]] || x[0]); return '<div><span class="k-key">' + k + '</span>' + x[1] + '</div>'; }).join('');
      var stats = o.score != null ? '<div class="k-big">' + o.score + '</div><div class="k-row"><div>' + TX.best + '<b>' + (o.best != null ? o.best : o.score) + '</b></div>' + (o.extra || '') + '</div>' : '';
      ov.innerHTML = '<div class="k-card">' + (o.emoji ? '<div class="k-emoji">' + o.emoji + '</div>' : '') + '<div class="k-title">' + (o.title || '') + '</div>' + (o.sub ? '<div class="k-sub">' + o.sub + '</div>' : '') + stats + (ctl ? '<div class="k-ctl">' + ctl + '</div>' : '') + '<button class="k-go k-pulse">' + (o.button || (o.score != null ? TX.again : TX.start)) + ' (' + TX.space + ')</button><div class="k-hint">' + TX.tap + '</div></div>';
      stage.appendChild(ov);
      var done = false;
      function go() { if (done) return; done = true; document.removeEventListener('keydown', kd); ov.remove(); K.sfx.click(); held = {}; hit1 = {}; res(); }
      function kd(e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); go(); } }
      setTimeout(function () { document.addEventListener('keydown', kd); ov.addEventListener('pointerdown', go); }, 350);
    });
  };

  var best = {};
  K.best = function (score, id) { id = id || 'main'; best[id] = Math.max(best[id] || 0, score); return best[id]; };

  var running = false, last = 0;
  K.loop = function (update, draw) {
    build();
    K.update = update; K.render = draw;
    if (running) return; running = true; last = performance.now();
    function frame(now) {
      var dt = Math.min(.05, (now - last) / 1000); last = now;
      K.speed = (window.ANYPLAY && window.ANYPLAY.speed) || K.speed; K.reduceMotion = !!(window.ANYPLAY && window.ANYPLAY.reduceMotion);
      K.time += dt; var sdt = dt * K.speed;
      if (K.update) K.update(sdt, dt);
      fxUpdate(dt);
      ctx.save();
      if (shakeT > 0 && !K.reduceMotion) ctx.translate(K.rand(-shakeA, shakeA) * shakeT * 3, K.rand(-shakeA, shakeA) * shakeT * 3);
      if (K.render) K.render(ctx);
      fxDraw(ctx);
      ctx.restore();
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  };
  K.init = function () { build(); return K; };
})();