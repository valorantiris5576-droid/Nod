// AI 테스터: 게임을 숨은 창에서 켜고, 고개/입 신호를 넣고, 사진 3장을 찍는다.
// testerMain은 게임 창 안에서, runTest는 Nod 화면 쪽에서 돈다.

export function testerMain() {
  var B = window.__bridge, send = B.send, wait = B.wait;
  var three = B.three, effects = 0, asked = {}, bugs = {};
  // 시험 중에는 스피커로 소리가 나가지 않게 한다
  window.AudioContext = window.webkitAudioContext = undefined;

  function bug(msg) { if (bugs[msg]) return; bugs[msg] = 1; send({ type: 'error', msg: msg }); }
  function log(msg) { send({ type: 'log', msg: msg }); }
  function txt(el) { return (el && (el.innerText || el.textContent) || '').replace(/\s+/g, ' ').trim(); }
  function over() { return document.querySelector('.k-ov'); }
  function snap() {
    var s = [].map.call(document.querySelectorAll('.k-chip,.k-goal,.u-stat,.u-big,.u-say b,.u-goal,.u-news,.u-story,.u-seg .on,.u-item.on,.u-btn small,.u-card h3,.k-pick .on b'), txt).join(' | ');
    if (/\bNaN\b|\bundefined\b|\[object /.test(s)) bug('Broken value on screen (NaN / undefined): ' + s.slice(0, 160));
    return s.slice(0, 320);
  }
  // 남은 시간은 가만히 있어도 바뀌니까 비교할 때는 뺀다
  function still() { return snap().replace(/\d+:\d\d/g, ''); }
  async function until(fn, ms) { var end = performance.now() + ms; while (performance.now() < end) { if (fn()) return true; await wait(50); } return !!fn(); }

  // 게임이 어떤 키를 읽는지, 반응(효과음, 파티클)이 나오는지 센다
  function spy(o, names, before) { names.forEach(function (n) { var f = o[n]; if (typeof f === 'function') o[n] = function () { before.apply(null, arguments); return f.apply(this, arguments); }; }); }
  spy(K, ['down', 'pressed'], function (k) { asked[k === 'Space' ? ' ' : k] = 1; });
  spy(K.sfx, Object.keys(K.sfx), function () { effects++; });
  spy(K.fx, Object.keys(K.fx), function () { effects++; });

  // 한 프레임 동안 무엇이 어디에 그려졌는지 적는다 (주인공이 움직이는지 보려고)
  var rec = null, onFrame = null;
  function watchCanvas() {
    var c = K.ctx; if (!c || c.__seen) return; c.__seen = 1;
    var clear = c.clearRect;
    c.clearRect = function () { if (rec && onFrame) { var f = onFrame, r = rec; onFrame = rec = null; f(r); } else if (onFrame) rec = {}; return clear.apply(c, arguments); };
    ['translate', 'arc', 'ellipse', 'fillRect', 'moveTo', 'drawImage', 'fillText'].forEach(function (n) {
      var f = c[n];
      c[n] = function (a, b, d, e) {
        if (rec) {
          var at = n === 'drawImage' || n === 'fillText' ? [b, d] : [a, b];
          var key = n + (n === 'arc' ? Math.round(d) : n === 'fillRect' || n === 'ellipse' ? Math.round(d) + 'x' + Math.round(e) : '') + (typeof c.fillStyle === 'string' ? c.fillStyle : '');
          var i = 0; while (rec[key + '#' + i] !== undefined) i++;
          var m = c.getTransform(); rec[key + '#' + i] = (m.a * at[0] + m.c * at[1] + m.e) / (window.devicePixelRatio || 1);
        }
        return f.apply(c, arguments);
      };
    });
  }
  function positions() {
    if (three) { var out = {}; if (window.K3 && K3.scene) K3.scene.children.forEach(function (o) { out[o.uuid] = o.position.x * 40; }); return Promise.resolve(out); }
    watchCanvas();
    return new Promise(function (r) { onFrame = r; setTimeout(function () { if (onFrame === r) { onFrame = rec = null; r({}); } }, 400); });
  }
  // 카드 고르기(무기, 레벨업)가 떠 있으면 골라서 넘기고, 걷는 장면이면 싸움이 시작될 때까지 기다린다
  async function ready() {
    for (var i = 0; i < 3 && document.querySelector('.k-pick'); i++) { await wait(520); B.tap(' '); await wait(120); if (i === 2 && document.querySelector('.k-pick')) bug('The choice cards (K.choose) do not close with Space'); }
    await until(function () { return !K.busy || over() || document.querySelector('.k-pick'); }, 5000);
  }
  async function steer() {
    var went = {}, order = ['ArrowRight', 'ArrowLeft', 'ArrowRight', 'ArrowLeft'], before = still();
    for (var i = 0; i < order.length; i++) {
      if (over()) return true;
      var a = await positions(); B.down(order[i]); await wait(380); var b = await positions(); B.up(order[i]);
      for (var k in a) { var d = b[k] - a[k]; if (Math.abs(d) > 6) { went[k] = went[k] || {}; went[k][order[i] + (d > 0 ? '+' : '-')] = 1; } }
      await wait(60);
    }
    // 고개 방향에 따라 반대쪽으로 움직인 것이 하나라도 있으면 조작이 먹힌 것
    var moved = Object.keys(went).some(function (k) { var w = went[k]; return (w['ArrowLeft-'] && w['ArrowRight+']) || (w['ArrowLeft+'] && w['ArrowRight-']); });
    log('HEAD left/right: ' + (moved ? 'something on screen follows the head' : 'nothing moved with the head') + ' | state: ' + snap());
    return moved || still() !== before;
  }
  async function mouth() {
    if (over()) return true;
    var before = still(), fx = effects;
    B.tap(' '); await wait(420);
    var ok = still() !== before || effects > fx;
    log('MOUTH (Space): ' + (ok ? 'reacts, state: ' + snap() : 'no visible reaction'));
    return ok;
  }

  // 사진: 캔버스뿐 아니라 점수판, 버튼, 앱 화면까지 사람이 보는 그대로 찍는다
  function grab3d() { return new Promise(function (r) { var t = setTimeout(function () { K3.onRender = null; r(''); }, 800); K3.onRender = function (c) { clearTimeout(t); r(c.toDataURL('image/jpeg', .7)); }; }); }
  function load(src) { return new Promise(function (r, no) { var im = new Image(); im.onload = function () { r(im); }; im.onerror = no; im.src = src; }); }
  async function shot(tag) {
    try {
      var stage = K.stage, w = stage.clientWidth, h = stage.clientHeight, gl = three && K3.renderer && K3.renderer.domElement;
      var glImg = gl ? await grab3d() : '';
      var o = document.createElement('canvas'); o.width = w; o.height = h; var c = o.getContext('2d');
      c.fillStyle = getComputedStyle(document.body).backgroundColor; c.fillRect(0, 0, w, h);
      var olds = stage.querySelectorAll('canvas'), copy = stage.cloneNode(true);
      [].forEach.call(copy.querySelectorAll('canvas'), function (cv, i) {
        var im = document.createElement('img'), src = olds[i];
        im.src = src === gl ? glImg : src.width && src.style.display !== 'none' ? src.toDataURL() : '';
        im.id = cv.id; im.className = cv.className; im.style.cssText = cv.style.cssText;
        if (im.getAttribute('src')) cv.replaceWith(im); else cv.remove();
      });
      copy.style.cssText += ';width:' + w + 'px;height:' + h + 'px;max-width:none';
      var css = [].map.call(document.querySelectorAll('style'), function (s) { return s.textContent.replace(/@font-face\s*{[^}]*}/g, ''); }).join('\n') + '*{animation:none!important;transition:none!important}';
      var box = document.createElement('div'), st = document.createElement('style'); st.textContent = css; box.appendChild(st); box.appendChild(copy);
      box.style.cssText = document.documentElement.style.cssText + ';width:' + w + 'px;height:' + h + 'px;font-family:' + K.font;
      var xml = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '"><foreignObject width="100%" height="100%">' + new XMLSerializer().serializeToString(box) + '</foreignObject></svg>';
      try { c.drawImage(await load('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml)), 0, 0); o.toDataURL(); }
      catch (e) { o = document.createElement('canvas'); o.width = w; o.height = h; var raw = gl ? await load(glImg) : K.canvas; o.getContext('2d').drawImage(raw, 0, 0, w, h); }
      send({ type: 'shot', tag: tag, img: o.toDataURL('image/jpeg', .7) });
    } catch (e) { log('screenshot failed: ' + (e && e.message)); }
  }

  async function pressAll() {
    var seen = {}, n = 0, alive = 0;
    for (var round = 0; round < 2 && n < 16; round++) {
      var btns = [].filter.call(document.querySelectorAll('.k-ui button,.k-ui [data-act]'), function (b) { return b.offsetParent && !b.disabled; });
      for (var i = 0; i < btns.length && n < 16; i++) {
        var b = btns[i], label = txt(b).slice(0, 30);
        if (!label || seen[label + round] || !document.contains(b) || over()) continue;
        seen[label + round] = 1; n++;
        var before = snap(), html = K.ui.root().innerHTML; log('PRESS [' + label + ']');
        b.click(); await wait(200);
        var after = snap(), changed = after !== before || K.ui.root().innerHTML !== html; if (changed) alive++;
        log(changed ? '  -> now: ' + after : '  -> no visible change');
      }
    }
    if (n && !alive) bug('None of the ' + n + ' buttons changes anything on the screen');
    if (!n) bug('No usable button on the screen');
  }

  // 키트에 없는 기능을 지어내서 부르는 실수 찾기 (AI가 자주 한다)
  function inventions() {
    var src = [].map.call(document.scripts, function (x) { return x.textContent; }).filter(function (x) { return !/__bridge/.test(x) && !/window\.K = |K3\.setup = |K\.swarm = /.test(x); }).join('\n');
    var seen = {}, m, re = /\b(K3?)\.(?:(draw|fx|sfx|bg|ui)\.)?([A-Za-z_]\w*)\s*\(/g;
    while ((m = re.exec(src))) {
      var base = window[m[1]], o = m[2] ? base && base[m[2]] : base, name = m[0].replace(/\s*\($/, '');
      if (!base || seen[name]) continue; seen[name] = 1;
      if ((!o || typeof o[m[3]] !== 'function') && !new RegExp(name.replace(/\./g, '\\.') + '\\s*=[^=]').test(src)) bug(name + '() does not exist in the kit. Use a function that the kit has');
    }
  }

  async function play() {
    var up = await until(function () { return over() || (three ? window.K3 && K3.renderer : K.render || document.querySelector('.k-ui')); }, three ? 9000 : 3000);
    if (!three || window.K3 && K3.setup) inventions();
    if (!up) { bug('Nothing was drawn on the screen'); return; }
    if (!await until(over, three ? 5000 : 1200)) log('No start screen appeared');
    await wait(450); await shot('start');
    if (over()) {
      B.tap(' '); await wait(450);
      if (over()) { B.tap(' '); await wait(450); }
      if (over()) { bug('The start screen does not close with Space (mouth open)'); return; }
    }
    if (!K.goal.now) { await wait(500); if (!K.goal.now) bug('K.goal() was never called after the start screen, so the player sees no goal'); }
    log('Start state: ' + snap());
    var ui = document.querySelector('.k-ui');
    if (ui) { await pressAll(); await shot('playing'); }
    else {
      await ready();
      var headOk = await steer(), mouthOk = await mouth();
      var own = [].some.call(document.scripts, function (x) { return x !== document.scripts[0] && !/__bridge/.test(x.textContent) && !/window\.K = /.test(x.textContent) && /keydown/.test(x.textContent); });
      if (!own && !Object.keys(asked).length) bug('The game never reads any key: use K.down / K.pressed so the head (ArrowLeft/ArrowRight) and mouth (Space) can play it');
      else if (!headOk && !mouthOk) bug('The controls do nothing: turning the head (ArrowLeft/ArrowRight) and opening the mouth (Space) change nothing on the screen');
      else if (!headOk && (asked.ArrowLeft || asked.ArrowRight)) bug('ArrowLeft/ArrowRight are read by the code but nothing on the screen reacts to them');
      // 부품으로 만든 게임은 부품이 아는 방법으로 사람처럼 6초쯤 싸워 본다
      for (var end = performance.now() + 6000, held = '', shotAt = end - 2500; typeof K.bot === 'function' && performance.now() < end && !over();) {
        if (document.querySelector('.k-pick')) await ready();
        var want = K.bot() || '';
        if (want !== held) { if (held) B.up(held); held = want === ' ' ? '' : want; if (want === ' ') B.tap(' '); else if (want) B.down(want); }
        if (shotAt && performance.now() > shotAt) { shotAt = 0; await shot('playing'); }
        await wait(60);
        if (performance.now() >= end && held) B.up(held);
      }
      window.ANYPLAY.speed = 2;
      for (var j = 0; j < 9 && !over() && !K.bot; j++) { var k = j % 3 === 2 ? ' ' : Math.random() < .5 ? 'ArrowLeft' : 'ArrowRight'; B.tap(k); await wait(230); if (j === 5) await shot('playing'); if (document.querySelector('.k-pick')) await ready(); }
      window.ANYPLAY.speed = 1;
      log('After play: ' + snap());
    }
    // 끝까지 가 보기: 목표를 채웠을 때 결과 화면이 나오고 다시 시작되는지
    if (K.goal.now && !over()) { K.goal.now.set(K.goal.now.target); if (!await until(over, 2200)) bug('The goal was reached but no result screen (K.screen) appeared'); }
    if (over()) {
      await wait(420); await shot('end');
      var old = over(); B.tap(' ');
      if (!await until(function () { return over() !== old; }, 900)) bug('The result screen does not restart the game with Space');
      await wait(200); snap();
    }
  }
  window.addEventListener('load', function () {
    play().catch(function (e) { log('tester stopped: ' + (e && e.message)); }).then(function () { send({ type: 'done' }); });
  });
}

export function runTest(html, three, limit) {
  return new Promise(resolve => {
    const f = document.createElement('iframe');
    f.setAttribute('sandbox', 'allow-scripts');
    f.setAttribute('aria-hidden', 'true');
    f.tabIndex = -1;
    // 화면 밖(-10000px)에 두면 브라우저가 그리기를 멈춘다. 그래서 화면 안, 맨 뒤에 거의 투명하게 둔다.
    f.style.cssText = 'position:fixed;left:0;top:0;width:360px;height:640px;border:0;opacity:.01;z-index:-1;pointer-events:none';
    const errors = [], log = [], shots = {};
    let done = false, sum = null;
    const onMsg = e => {
      if (e.source !== f.contentWindow) return;
      const d = e.data || {};
      if (!d.ap) return;
      if (d.type === 'error') errors.push(String(d.msg).slice(0, 300));
      if (d.type === 'log' && log.length < 70) log.push(String(d.msg).slice(0, 360));
      if (d.type === 'shot' && typeof d.img === 'string') shots[d.tag] = d.img;
      if (d.type === 'sum') sum = d.sum;
      if (d.type === 'done') finish(true);
    };
    function finish(ok) {
      if (done) return;
      done = true;
      window.removeEventListener('message', onMsg);
      f.remove();
      // 사용자가 다른 탭을 보고 있으면 게임이 멈추므로, 그건 게임 잘못이 아니다
      if (!ok && document.hidden) log.push('Test was cut short because the tab was in the background');
      else if (!ok) errors.push('The game did not finish loading and responding in time. It may be frozen, have an infinite loop, or a script error');
      const out = [...new Set(errors)].slice(0, 8);
      out.log = log; out.sum = sum; out.shots = ['start', 'playing', 'later', 'end'].map(k => shots[k]).filter(Boolean);
      resolve(out);
    }
    window.addEventListener('message', onMsg);
    f.srcdoc = html;
    document.body.appendChild(f);
    setTimeout(() => finish(false), limit || (three ? 24000 : 16000));
  });
}

// 키트 없이 만든 게임을 직접 해 본다. 같은 게임을 두 창에서 켜서, 한쪽은 잘하는 사람처럼 하고 한쪽은 가만히 있는다.
export function soloMain() {
  var B = window.__bridge, send = B.send, wait = B.wait, idle = B.role === 'idle', SPEED = 2, bugs = {}, frames = 0;
  window.AudioContext = window.webkitAudioContext = undefined;
  // 3D 화면도 사진에 찍히게 한다
  var get = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (t, o) { return get.call(this, t, /webgl/.test(t) ? Object.assign({}, o, { preserveDrawingBuffer: true }) : o); };
  (function f() { frames++; requestAnimationFrame(f); })();
  function bug(msg) { if (bugs[msg]) return; bugs[msg] = 1; send({ type: 'error', msg: msg }); }
  function log(msg) { send({ type: 'log', msg: msg }); }
  async function until(fn, ms) { var end = performance.now() + ms; while (performance.now() < end) { if (fn()) return true; await wait(40); } return !!fn(); }
  function state() { try { return String(GAME.state()); } catch (e) { bug('GAME.state() fails: ' + e.message); return ''; } }
  function info() { try { var i = GAME.info() || {}; if ([i.progress, i.score].some(function (v) { return v != null && !isFinite(Number(v)); })) bug('GAME.info() has a broken number (NaN): ' + JSON.stringify(i)); return { p: Math.max(0, Math.min(1, Number(i.progress) || 0)), s: Number(i.score) || 0, hp: i.hp == null ? 1 : Number(i.hp) || 0, note: String(i.note || '').slice(0, 60) }; } catch (e) { bug('GAME.info() fails: ' + e.message); return { p: 0, s: 0, hp: 1, note: '' }; } }
  var playing = function () { var s = state(); return s === 'play' || s === 'pick'; }, over = function () { var s = state(); return s === 'win' || s === 'lose'; };

  function load(src) { return new Promise(function (r, no) { var im = new Image(); im.onload = function () { r(im); }; im.onerror = no; im.src = src; }); }
  async function shot(tag) {
    if (idle) return;
    var w = innerWidth, h = innerHeight, o = document.createElement('canvas'); o.width = w; o.height = h; var c = o.getContext('2d');
    c.fillStyle = getComputedStyle(document.body).backgroundColor; c.fillRect(0, 0, w, h);
    var cvs = [].slice.call(document.querySelectorAll('canvas'));
    try {
      var copy = document.body.cloneNode(true), twins = [].slice.call(copy.querySelectorAll('canvas'));
      twins.forEach(function (cv, i) { var im = document.createElement('img'); im.src = cvs[i].width ? cvs[i].toDataURL() : ''; im.id = cv.id; im.className = cv.className; im.style.cssText = getComputedStyle(cvs[i]).cssText || cv.style.cssText; im.style.width = cvs[i].clientWidth + 'px'; im.style.height = cvs[i].clientHeight + 'px'; if (im.getAttribute('src')) cv.replaceWith(im); else cv.remove(); });
      [].forEach.call(copy.querySelectorAll('script,link'), function (x) { x.remove(); });
      var css = [].map.call(document.querySelectorAll('style'), function (x) { return x.textContent.replace(/@import[^;]+;|@font-face\s*{[^}]*}/g, ''); }).join('\n') + '*{animation:none!important;transition:none!important}';
      var box = document.createElement('div'), st = document.createElement('style'); st.textContent = css; box.appendChild(st); while (copy.firstChild) box.appendChild(copy.firstChild);
      box.style.cssText = 'position:relative;width:' + w + 'px;height:' + h + 'px;font-family:' + getComputedStyle(document.body).fontFamily + ';color:' + getComputedStyle(document.body).color;
      var xml = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '"><foreignObject width="100%" height="100%">' + new XMLSerializer().serializeToString(box) + '</foreignObject></svg>';
      c.drawImage(await load('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml)), 0, 0); o.toDataURL();
    } catch (e) {
      o = document.createElement('canvas'); o.width = w; o.height = h; c = o.getContext('2d');
      cvs.forEach(function (v) { var q = v.getBoundingClientRect(); try { c.drawImage(v, q.left, q.top, q.width, q.height); } catch (x) {} });
    }
    try {
      var t = document.createElement('canvas'); t.width = t.height = 24; var q = t.getContext('2d'); q.drawImage(o, 0, 0, 24, 24); var d = q.getImageData(0, 0, 24, 24).data, seen = {};
      for (var i = 0; i < d.length; i += 4) seen[(d[i] >> 4) + ',' + (d[i + 1] >> 4) + ',' + (d[i + 2] >> 4)] = 1;
      if (tag !== 'end' && Object.keys(seen).length < 4) bug('The ' + tag + ' screen is almost empty: draw the world, the player and the text');
      send({ type: 'shot', tag: tag, img: o.toDataURL('image/jpeg', .7) });
    } catch (e) { log('screenshot failed: ' + e.message); }
  }

  async function play() {
    if (!await until(function () { return typeof GAME !== 'undefined' && typeof GAME.state === 'function'; }, 6000)) { bug('window.GAME with state(), info(), bot(), end() is missing, so the game cannot be tested. It may have crashed while loading'); return; }
    await wait(500); await shot('start');
    if (state() === 'start') { B.tap(' '); if (!await until(playing, 1800)) { bug('The start screen does not go to play when the mouth opens (Nod.press)'); return; } }
    window.ANYPLAY.speed = SPEED;
    var a = info(), first = a, t0 = performance.now(), f0 = frames, span = idle ? 15000 : 17000, held = '', heldAt = 0, picks = 0, wasPick = false, same = '', sameAt = t0, quiet = 0, quietAt = 0, next = 0, line = [], early = t0 + 4000, late = t0 + span - 3000, low = 1, endAt = 0, result = '', best = 0, top = 0, gt = function (x) { return Math.round((x - t0) / 1000 * SPEED); };
    while (performance.now() - t0 < span) {
      var now = performance.now(), s = state();
      if (over()) { result = s; endAt = now; break; }
      if (s === 'pick' && !wasPick) picks++; wasPick = s === 'pick';
      a = info(); low = Math.min(low, a.hp); best = Math.max(best, a.p); top = Math.max(top, a.s);
      var key = a.p.toFixed(3) + '|' + a.s + '|' + a.hp.toFixed(2) + '|' + s; if (key !== same) { if (now - sameAt > quiet) { quiet = now - sameAt; quietAt = sameAt; } same = key; sameAt = now; }
      if (now >= next) { next = now + 2000; line.push(gt(now) + 's: progress ' + Math.round(a.p * 100) + '% score ' + a.s + ' hp ' + Math.round(a.hp * 100) + '%' + (a.note ? ' ' + a.note : '')); }
      if (early && now > early) { early = 0; await shot('playing'); } if (late && now > late) { late = 0; await shot('later'); }
      var want = ''; if (idle) want = s === 'pick' && Math.floor(now / 700) % 2 ? ' ' : ''; else { try { var k = GAME.bot(); want = k === 'left' ? 'ArrowLeft' : k === 'right' ? 'ArrowRight' : k === 'press' ? ' ' : ''; } catch (e) { bug('GAME.bot() fails: ' + e.message); } }
      if (held && (want !== held || now - heldAt > 380)) { B.up(held); held = ''; await wait(25); }
      if (want === ' ') { B.tap(' '); await wait(130); } else if (want && !held) { B.down(want); held = want; heldAt = now; }
      await wait(45);
    }
    if (held) B.up(held); if (performance.now() - sameAt > quiet) { quiet = performance.now() - sameAt; quietAt = sameAt; }
    window.ANYPLAY.speed = 1;
    var secs = gt(endAt || performance.now()), sum = { p: best, s: top - first.s, hp: low, end: result, secs: secs, picks: picks, quiet: Math.round(quiet / 1000 * SPEED) };
    if (!idle) { line.forEach(log); log('Longest quiet time (nothing changes): ' + sum.quiet + 's, from ' + gt(quietAt) + 's'); log('Upgrade choices in ' + secs + 's: ' + picks); log('Frames per second: ' + Math.round((frames - f0) / ((performance.now() - t0) / 1000))); }
    send({ type: 'sum', sum: sum });
    if (idle) return;
    if (!over()) { try { GAME.end(false); } catch (e) { bug('GAME.end() fails: ' + e.message); } if (!await until(over, 2500)) { bug('GAME.end(false) does not show the lose screen'); return; } }
    await wait(700); await shot('end'); B.tap(' ');
    if (!await until(function () { return !over(); }, 1500)) { bug('The result screen does not start a new game when the mouth opens (Nod.press)'); return; }
    if (state() === 'start') { await wait(400); B.tap(' '); await until(playing, 1200); }
    await wait(150); var b = info(); if (best > .3 && b.p > .25) bug('After a restart the progress is still ' + Math.round(b.p * 100) + '%. Reset every value for a new game');
  }
  window.addEventListener('load', function () { play().catch(function (e) { log('tester stopped: ' + (e && e.message)); }).then(function () { send({ type: 'done' }); }); });
}

// make(role)는 그 역할로 켤 게임 HTML을 돌려준다
export async function runSolo(make, three) {
  const [out, still] = await Promise.all([runTest(make('bot'), three, 42000), runTest(make('idle'), three, 42000)]);
  const a = out.sum, b = still.sum;
  if (a && b) {
    const say = x => `${x.end ? (x.end === 'win' ? 'won' : 'lost') + ' at ' + x.secs + 's' : 'still alive after ' + x.secs + 's'}, progress ${Math.round(x.p * 100)}%, score +${x.s}, lowest hp ${Math.round(x.hp * 100)}%`;
    out.log.push('GOOD PLAYER (잘하는 사람): ' + say(a), 'IDLE PLAYER (가만히 있는 사람): ' + say(b));
    if (b.end === 'win' || (b.end !== 'lose' && b.p > .04 && b.p >= a.p * .8 && b.s >= a.s * .8)) out.push('Doing nothing gets as far as playing well. The player\'s choices must decide the result: idle play has to lose');
    else if (!a.end && a.p <= .005 && a.s <= 0) out.push('In ' + a.secs + ' seconds of play neither the score nor the goal moved. The main loop does not work, or GAME.bot() / GAME.info() do not match the game');
    if (b.end !== 'lose') out.log.push('DULL: an idle player does not lose within ' + b.secs + 's');
  }
  still.filter(x => !out.includes(x)).slice(0, 2).forEach(x => out.push(x));
  return out;
}
