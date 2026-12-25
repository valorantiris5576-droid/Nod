// 바탕: 모든 게임에 똑같이 필요한 연결만 있다. 고개, 입, 목소리, 키보드, 화면 버튼을 세 신호로 모으고 기록을 저장한다.
// 그림, 적, 규칙, 화면, 소리처럼 재미를 만드는 것은 여기 없다. 그건 AI가 게임마다 처음부터 짠다.
(function () {
  var A = window.ANYPLAY || {}, held = {}, taps = 0, bar = null, best = null;
  var KEY = { ArrowLeft: 'left', ArrowRight: 'right' };
  function fire(t, k) { document.dispatchEvent(new KeyboardEvent(t, { key: k, code: k === ' ' ? 'Space' : k, bubbles: true, cancelable: true })); }
  addEventListener('keydown', function (e) {
    if (KEY[e.key]) { e.preventDefault(); N.used = true; if (!held[KEY[e.key]]) N[KEY[e.key] + 'Tap']++; held[KEY[e.key]] = true; }
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) taps++; }
  }, true);
  addEventListener('keyup', function (e) { if (KEY[e.key]) held[KEY[e.key]] = false; }, true);
  addEventListener('blur', function () { held = {}; });
  function once(name) { return function () { if (N[name] > 0) { N[name]--; return true; } return false; }; }
  var N = window.Nod = {
    leftTap: 0, rightTap: 0,
    get left() { return !!held.left; }, get right() { return !!held.right; },
    get dir() { return (held.right ? 1 : 0) - (held.left ? 1 : 0); },
    press: function () { if (taps > 0) { taps = 0; return true; } return false; },
    goLeft: once('leftTap'), goRight: once('rightTap'),
    // 재밌는 일이 언제 얼마나 자주 생기는지 테스터가 세는 표시. 실제로 놀 때는 아무 일도 하지 않는다
    mark: function (kind) { if (window.__marks && __marks.length < 4000) __marks.push([performance.now(), String(kind)]); },
    clear: function () { taps = 0; N.leftTap = N.rightTap = 0; },
    get speed() { return (window.ANYPLAY && window.ANYPLAY.speed) || 1; }, get calm() { return !!(window.ANYPLAY && window.ANYPLAY.reduceMotion); },
    lang: A.lang || 'ko', colors: A.pal || [],
    best: function (score) {
      score = Number(score) || 0; if (best == null) best = Number((A.best || {}).main) || 0;
      if (score > best) { best = score; try { parent.postMessage({ ap: 1, type: 'best', id: 'main', v: score }, '*'); } catch (e) {} }
      return best;
    },
    // 손으로 하는 사람을 위한 화면 아래 버튼 세 개. 글자와 색은 게임이 정한다
    buttons: function (left, right, press, o) {
      o = o || {}; if (bar) bar.remove(); bar = document.createElement('div'); bar.id = 'nod-pad';
      bar.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:0;width:100%;max-width:520px;box-sizing:border-box;padding:10px 12px calc(14px + env(safe-area-inset-bottom));display:flex;gap:8px;z-index:50;touch-action:none;pointer-events:none';
      [['ArrowLeft', left, 1], ['ArrowRight', right, 1], [' ', press, 1.3]].forEach(function (x) {
        if (!x[1]) return; var b = document.createElement('button'), k = x[0]; b.type = 'button'; b.textContent = x[1]; b.tabIndex = -1;
        b.style.cssText = 'flex:' + x[2] + ';height:64px;border:0;border-radius:' + (o.radius == null ? 10 : o.radius) + 'px;font:inherit;font-size:17px;pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none;background:' + ((k === ' ' ? o.pressColor : o.color) || o.color || '#2a2a28') + ';color:' + (o.ink || '#fff');
        var on = function (e) { e.preventDefault(); e.stopPropagation(); b.style.filter = 'brightness(1.25)'; fire('keydown', k); }, off = function (e) { e.preventDefault(); b.style.filter = ''; fire('keyup', k); };
        b.addEventListener('pointerdown', on); ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (t) { b.addEventListener(t, off); }); bar.appendChild(b);
      });
      document.body.appendChild(bar);
    }
  };
  // 시작, 고르기, 결과 화면에서는 아무 데나 눌러도 된다
  addEventListener('pointerdown', function (e) {
    if (e.target.closest && e.target.closest('button,a,input')) return;
    var s = ''; try { s = typeof GAME !== 'undefined' && GAME.state(); } catch (x) {}
    if (s === 'start' || s === 'win' || s === 'lose') { fire('keydown', ' '); fire('keyup', ' '); }
  });
  var st = document.createElement('style');
  st.textContent = '*{box-sizing:border-box;margin:0;-webkit-tap-highlight-color:transparent}html,body{width:100%;height:100%;overflow:hidden;background:' + (N.colors[0] || '#1d1f21') + '}canvas{display:block;touch-action:none}';
  document.head.appendChild(st);
})();
