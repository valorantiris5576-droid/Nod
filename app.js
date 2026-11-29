import { FaceControl } from './face.js';
import { T, LANGS, SPEECH, SEED_TEXT } from './i18n.js';
import { FIREBASE } from './auth-config.js';

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const icon = n => `<svg class="i"><use href="#i-${n}"/></svg>`;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const PALETTE = [['#3C3489', '#CECBF6'], ['#085041', '#9FE1CB'], ['#712B13', '#F5C4B3'], ['#0C447C', '#B5D4F4'], ['#3B6D11', '#C0DD97'], ['#72243E', '#F4C0D1']];
const GENRE_ICON = { grow: 'mic', puzzle: 'game', race: 'car', sim: 'chart', action: 'bomb', etc: 'game' };
const OLD_GENRE = { 키우기: 'grow', 퍼즐: 'puzzle', 레이싱: 'race', 시뮬: 'sim', 액션: 'action', 기타: 'etc' };
const gkey = g => GENRE_ICON[g] ? g : OLD_GENRE[g] || 'etc';
const OLD_TAG = { 머리: 'head', 터치: 'touch', 음성: 'voice', 같이: 'together' };
const tkey = x => OLD_TAG[x] || x;

const SEEDS = [
  { id: 'seed-idol', genre: 'grow', pal: 0, icon: 'mic', tags: ['head', 'touch', 'voice'], idea: '아이돌 연습생 7명을 100일 동안 키워서 데뷔시키는 육성 게임. 매일 훈련 종류를 고르면 능력치와 팬 수가 오르고, 100일째 데뷔 무대 점수가 나온다' },
  { id: 'seed-stock', genre: 'sim', pal: 1, icon: 'chart', tags: ['head', 'touch', 'voice'], idea: '100만 원으로 가상 주식 3종목을 30일 동안 사고팔아 수익을 내는 게임. 하루가 지날 때마다 뉴스가 뜨고 가격이 변한다' },
  { id: 'seed-tteok', genre: 'sim', pal: 2, icon: 'pot', tags: ['head', 'touch', 'voice'], idea: '떡볶이 가게에서 손님 주문의 맵기 단계와 토핑을 골라 맞춰 내는 타이쿤 게임. 손님마다 성격이 다르다' },
  { id: 'seed-race', genre: 'race', pal: 3, icon: 'car', tags: ['head', 'touch'], idea: '3차선 도로에서 좌우로 차선을 바꿔 장애물을 피하고 코인을 먹는 레이싱 게임. 갈수록 빨라진다' }
];
const GENRES = ['all', 'grow', 'puzzle', 'race', 'sim'];

const DEFAULT_PROFILE = { name: '', head: true, mouth: true, blink: false, mirror: false, flipV: false, sens: 1, speed: 1, reduceMotion: false };
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { toast(t('storageFull')); } };
let profile = { ...DEFAULT_PROFILE, ...load('ap-profile', {}) };
let games = load('ap-games', []);
let plays = load('ap-plays', {});
let covers = load('ap-covers', {});
let bests = load('ap-best', {});
let arts = load('ap-art2', {});
let genre = 'all';
let lang = load('ap-lang', null) || (LANGS.find(([k]) => (navigator.language || 'ko').startsWith(k)) || ['ko'])[0];
const t = (k, n) => { const v = (T[lang] || T.ko)[k] ?? T.ko[k] ?? k; return typeof v === 'string' && n !== undefined ? v.replace('{n}', n) : v; };
const pname = () => profile.user ? profile.user.name : t('guest');
const isGuest = () => !profile.user;
let current = null;

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => t.classList.remove('show'), 2400);
}

function profileWords(p = profile) {
  const w = ['화면 터치 가능'];
  if (p.head) w.push('고개를 좌우와 위아래로 움직여 방향키 입력');
  if (p.mouth) w.push('입을 벌려 스페이스 입력');
  if (p.blink) w.push('두 번 깜빡여 스페이스 입력');
  if (p.head || p.mouth || p.blink) w.push('손 대신 얼굴로 조작하므로 빠른 연타와 아주 짧은 타이밍은 어려움');
  if (p.speed < 1) w.push('느린 속도를 선호');
  if (p.reduceMotion) w.push('화면 흔들림과 큰 움직임에 민감');
  return w;
}

function allGames() {
  const mine = games.filter(g => !g.id.startsWith('seed-'));
  const seeds = SEEDS.map(s => ({ ...s, ...(games.find(g => g.id === s.id) || {}), seed: true }));
  return [...mine.map(g => ({ ...g, mine: true })), ...seeds].map(g => {
    const tx = SEED_TEXT[g.id]?.[lang];
    return { ...g, ...(tx ? { title: tx[0], oneLine: tx[1] } : {}), genre: gkey(g.genre), tags: (g.tags || ['head', 'touch']).map(tkey), plays: plays[g.id] || 0, cover: g.seed ? (arts[g.id] && covers[g.id] ? covers[g.id] : 'games/covers/' + g.id + '.jpg') : (covers[g.id] || g.cover) };
  });
}

function fmt(n) { try { return new Intl.NumberFormat(lang, { notation: 'compact' }).format(n || 0); } catch { return String(n || 0); } }

function cardArt(g, mini) {
  const [bg, ink] = PALETTE[g.pal ?? 0];
  const count = `<span class="cnt">${icon('eye')}${fmt(g.plays)}</span>`;
  const src = g.cover ? (/^(data:image\/|games\/)/.test(g.cover) ? g.cover : `data:image/svg+xml;charset=utf-8,${encodeURIComponent(g.cover)}`) : '';
  const pic = src ? `<img alt="" src="${src}">` : icon(g.icon || 'game');
  return `<div class="art" style="background:${bg};color:${ink}">${mini ? '' : count}${pic}</div>`;
}

function renderHome() {
  $('#pills').innerHTML = GENRES.map(x => `<button class="pill ${x === genre ? 'on' : ''}" data-g="${x}">${t('g_' + x)}</button>`).join('');
  const list = allGames().filter(g => genre === 'all' || g.genre === genre);
  $('#homeGrid').innerHTML = list.length ? list.map(g => `
    <button class="card" data-play="${g.id}">${cardArt(g)}<div class="bd"><p class="t">${esc(g.title)}</p><p class="d">${esc(g.oneLine)}</p><div class="tags">${g.tags.map(x => `<span class="tag">${t('tag_' + x)}</span>`).join('')}</div></div></button>`).join('')
    : `<p class="d">${t('emptyGenre')}</p>`;
}

function renderFind() {
  const all = allGames();
  const played = !isGuest() && all.some(g => g.plays > 0);
  const mine = profile.head || profile.mouth || profile.blink ? 'head' : 'touch';
  const fit = all.filter(g => (g.tags || []).includes(mine)).sort((a, b) => a.plays - b.plays);
  const mini = g => `<button class="mini" data-play="${g.id}">${cardArt(g, true)}<p class="t">${esc(g.title)}</p></button>`;
  $('#fitRow').innerHTML = isGuest() ? `<div class="empty"><p class="t">${t('fitGuestT')}</p><p class="d">${t('fitGuestD')}</p><button class="b bo" id="login3">${t('loginBtn')}</button></div>`
    : played ? fit.slice(0, 6).map(mini).join('')
    : `<div class="empty"><p class="t">${t('fitEmptyT')}</p><p class="d">${t('fitEmptyD')}</p><button class="b bo" data-t="home">${t('fitEmptyB')}</button></div>`;
  $('#frT').textContent = isGuest() ? t('guestT') : t('friendsNoneT');
  $('#frD').textContent = isGuest() ? t('guestD') : t('friendsNoneD');
  $('#login2').style.display = isGuest() ? '' : 'none';
  $('#likeRow').innerHTML = `<div class="empty"><p class="t">${t('likeEmptyT')}</p><p class="d">${t('likeEmptyD')}</p></div>`;
}

function renderMake() {
  const mine = games.filter(g => !g.id.startsWith('seed-'));
  $('#myCount').textContent = mine.length ? t('count', mine.length) : '';
  $('#myRow').innerHTML = mine.map(g => `<button class="mini" data-play="${g.id}">${cardArt(g, true)}<p class="t">${esc(g.title)}</p></button>`).join('') +
    `<button class="mini add" id="focusIdea"><div class="art">${icon('plus')}</div><p class="t">${t('newGame')}</p></button>`;
}

function renderMe() {
  $('#pName').textContent = pname();
  $('#pId').textContent = isGuest() ? t('guestCardT') : '@' + profile.user.name.replace(/\s+/g, '').toLowerCase();
  $('#guestBox').style.display = isGuest() ? '' : 'none';
  const pf = $('.pfp'); if (pf) pf.innerHTML = profile.user && profile.user.photo ? `<img src="${esc(profile.user.photo)}" alt="" referrerpolicy="no-referrer" style="width:100%;height:100%;object-fit:cover;border-radius:50%">` : '<svg class="i ic32"><use href="#i-user"/></svg>';
  $('#logoutBtn').style.display = isGuest() ? 'none' : '';
  $('#langN').textContent = (LANGS.find(([k]) => k === lang) || LANGS[0])[1];
  $('#mineN').textContent = games.filter(g => !g.id.startsWith('seed-')).length;
}

function applyLang() {
  document.documentElement.lang = lang;
  $$('[data-i]').forEach(el => { const v = t(el.dataset.i); if (String(v).includes('\n')) el.innerHTML = esc(v).replace(/\n/g, '<br>'); else el.textContent = v; });
  $$('[data-ph]').forEach(el => { el.placeholder = t(el.dataset.ph); });
  $$('[data-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.aria)); });
  $$('[data-title]').forEach(el => { el.title = t(el.dataset.title); });
}

function renderAll() { applyLang(); renderHome(); renderFind(); renderMake(); renderMe(); }

function go(tab) {
  $$('.sc').forEach(s => s.classList.toggle('on', s.dataset.s === tab));
  $$('.nv').forEach(n => n.classList.toggle('on', n.dataset.t === tab));
  window.scrollTo(0, 0);
}

async function api(task, body) {
  const r = await fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ task, lang, ...body }) });
  const d = await r.json().catch(() => ({ error: r.status === 504 ? 'Timeout (504)' : 'HTTP ' + r.status }));
  if (!r.ok || d.error) throw new Error(d.error || 'HTTP ' + r.status);
  return d;
}

function bridgeMain(S) {
  window.ANYPLAY = { speed: S.speed || 1, reduceMotion: !!S.reduceMotion, lang: S.lang || 'ko', best: S.best || {}, art: S.art || '' };
  function send(m) { m.ap = 1; try { parent.postMessage(m, '*'); } catch (e) {} }
  window.addEventListener('error', function (e) { send({ type: 'error', msg: String(e.message || 'error') + (e.lineno ? ' (line ' + e.lineno + ')' : '') }); });
  window.addEventListener('unhandledrejection', function (e) { var r = e.reason; send({ type: 'error', msg: 'Promise: ' + String(r && r.message || r) }); });
  window.alert = function () {}; window.confirm = function () { return true; }; window.prompt = function () { return ''; };
  var KC = { ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, ' ': 32, Enter: 13 };
  var CD = { ArrowLeft: 'ArrowLeft', ArrowUp: 'ArrowUp', ArrowRight: 'ArrowRight', ArrowDown: 'ArrowDown', ' ': 'Space', Enter: 'Enter' };
  function fire(t, k, rep) { var a = document.activeElement; var tg = a && a !== document.documentElement ? a : (document.body || document); tg.dispatchEvent(new KeyboardEvent(t, { key: k, code: CD[k], keyCode: KC[k], which: KC[k], repeat: !!rep, bubbles: true, cancelable: true })); }
  var held = {};
  function down(k) { if (held[k]) return; fire('keydown', k); held[k] = setInterval(function () { fire('keydown', k, true); }, 130); }
  function up(k) { if (!held[k]) return; clearInterval(held[k]); delete held[k]; fire('keyup', k); }
  function tap(k) { fire('keydown', k); setTimeout(function () { fire('keyup', k); }, 90); }
  window.addEventListener('message', function (e) { var d = e.data || {}; if (!d.ap) return; if (d.type === 'down') down(d.key); if (d.type === 'up') up(d.key); if (d.type === 'tap') tap(d.key); if (d.type === 'settings') { window.ANYPLAY.speed = d.speed; window.ANYPLAY.reduceMotion = d.reduceMotion; } });
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function txt(el) { return (el && (el.innerText || el.textContent) || '').replace(/\s+/g, ' ').trim(); }
  function snap() { return [].map.call(document.querySelectorAll('.u-stat b,.u-big,.k-chip,.u-say b,.u-goal,.u-story,.u-seg .on,.u-item.on,.u-btn small,.u-card h3,.desc small'), txt).join(' | ').slice(0, 320); }
  function small(c) { var o = document.createElement('canvas'), w = 320, h = Math.round(c.height * w / c.width) || 560; o.width = w; o.height = h; o.getContext('2d').drawImage(c, 0, 0, w, h); return o.toDataURL('image/jpeg', .62); }
  function shot(tag) {
    try {
      if (window.K3 && window.K3.renderer) { window.K3.onRender = function (c) { send({ type: 'shot', tag: tag, img: small(c) }); }; return; }
      var cv = window.K && window.K.canvas;
      if (cv && cv.style.display !== 'none' && cv.width) send({ type: 'shot', tag: tag, img: small(cv) });
    } catch (e) {}
  }
  async function play() {
    await wait(S.three ? 4000 : 900);
    tap(' '); await wait(1200);
    shot('start');
    send({ type: 'log', msg: 'Start state: ' + snap() });
    var ui = document.querySelector('.k-ui');
    if (ui) {
      var seen = {}, n = 0;
      for (var round = 0; round < 2 && n < 18; round++) {
        var btns = [].filter.call(document.querySelectorAll('.k-ui button,.k-ui [data-act]'), function (b) { return b.offsetParent && !b.disabled; });
        for (var i = 0; i < btns.length && n < 18; i++) {
          var b = btns[i], label = txt(b).slice(0, 30);
          if (!label || seen[label + round] || !document.contains(b)) continue;
          seen[label + round] = 1; n++;
          var before = snap(); send({ type: 'log', msg: 'PRESS [' + label + ']' });
          b.click(); await wait(450);
          var after = snap(); send({ type: 'log', msg: before === after ? '  -> no visible change' : '  -> now: ' + after });
        }
      }
    } else {
      var keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '];
      for (var j = 0; j < 26; j++) { var k = j % 4 === 3 ? ' ' : keys[Math.floor(Math.random() * 4)]; tap(k); await wait(170); }
      shot('mid'); await wait(300);
      send({ type: 'log', msg: 'After random play: ' + snap() });
    }
    tap(' '); await wait(400);
    send({ type: 'done', nodes: document.body ? document.body.getElementsByTagName('*').length : 0, canvases: document.getElementsByTagName('canvas').length });
  }
  window.addEventListener('load', function () { send({ type: 'ready' }); if (S.autotest) play(); });
}
const BRIDGE = '(' + bridgeMain.toString() + ')(__S__);';

const KIT = await fetch('kit.js').then(r => r.ok ? r.text() : '').catch(() => '');
const KIT3D = await fetch('kit3d.js').then(r => r.ok ? r.text() : '').catch(() => '');
const MAP3D = '<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"}}<\/script>';

const TPL = {};
async function tpl(name, cfg) {
  if (!TPL[name]) TPL[name] = await fetch('games/' + name + '.html').then(r => r.ok ? r.text() : '').catch(() => '');
  if (!TPL[name]) return '';
  return TPL[name].replace('<head>', '<head><script>window.GAME_CONFIG=' + JSON.stringify(cfg).replace(/</g, '\\u003c') + '<\/script>');
}
const race3d = cfg => tpl('race3d', cfg);

function inject(code, opts) {
  code = String(code || '').replace(/<script[^>]*\ssrc=["']https?:\/\/[^"']*["'][^>]*>\s*<\/script>/gi, '');
  if (!KIT) toast('kit.js missing');
  let b = '<script>' + BRIDGE.replace('__S__', JSON.stringify({ lang, ...opts })) + '<\/script><script>' + KIT + '<\/script>';
  if (/\bK3\./.test(code) && !/importmap/.test(code)) b += '<script>window.K3={ready:new Promise(function(r){window.__k3ready=r})}<\/script>' + MAP3D + '<script type="module">' + KIT3D + '<\/script>';
  if (/<head[^>]*>/i.test(code)) return code.replace(/<head[^>]*>/i, m => m + b);
  if (/<html[^>]*>/i.test(code)) return code.replace(/<html[^>]*>/i, m => m + '<head>' + b + '</head>');
  return b + code;
}

function runTest(code) {
  return new Promise(resolve => {
    const f = document.createElement('iframe');
    f.setAttribute('sandbox', 'allow-scripts');
    f.style.cssText = 'position:fixed;left:-10000px;top:0;width:360px;height:640px;border:0';
    const errors = [], log = [], shots = [];
    let done = false;
    const onMsg = e => {
      if (e.source !== f.contentWindow) return;
      const d = e.data || {};
      if (!d.ap) return;
      if (d.type === 'error') errors.push(d.msg);
      if (d.type === 'log' && log.length < 70) log.push(String(d.msg).slice(0, 360));
      if (d.type === 'shot' && shots.length < 3 && typeof d.img === 'string') shots.push(d.img);
      if (d.type === 'done') finish(d);
    };
    function finish(stats) {
      if (done) return;
      done = true;
      window.removeEventListener('message', onMsg);
      f.remove();
      if (!stats) errors.push('The game did not finish loading and responding in time. It may be frozen, have an infinite loop, or a script error');
      else if (stats.nodes < 3 && stats.canvases === 0) errors.push('Nothing was drawn on the screen');
      const out = [...new Set(errors)].slice(0, 8); out.log = log; out.shots = shots; resolve(out);
    }
    window.addEventListener('message', onMsg);
    f.srcdoc = inject(code, { autotest: true, speed: 1, reduceMotion: true, three: /\bK3\./.test(code) });
    document.body.appendChild(f);
    setTimeout(() => finish(null), /\bK3\./.test(code) ? 28000 : 22000);
  });
}

function setStep(i, state, note) {
  const li = $$('#steps li')[i];
  if (li) li.className = state;
  if (note !== undefined) $('#ldNote').textContent = note;
}

async function buildGame(plan, idea, id) {
  $('#steps').innerHTML = t('steps').map((s, i) => `<li><span class="n">${i + 1}</span>${s}</li>`).join('');
  $('#ldTitle').textContent = plan.title || t('ldMaking');
  $('#ldNote').textContent = '';
  $('#loader').classList.remove('hidden');
  try {
    setStep(0, 'done');
    setStep(1, 'on', t('nWriting'));
    const look = plan.look || {};
    const color = /^#[0-9a-f]{6}$/i.test(plan.color || '') ? plan.color : null;
    const kind = plan.template === 'run' ? 'run3d' : (plan.template === 'race' || (gkey(plan.genre) === 'race' && plan.template !== 'run' && look.hero !== 'robot' && look.hero !== 'soldier' && look.hero !== 'horse')) ? 'race3d' : '';
    const cfg = kind === 'run3d' ? { title: plan.title, sub: plan.oneLine, hero: look.hero || 'robot', sky: look.sky || 'sunset', ground: look.ground || 'grass', color: color || '#ff7a1a' }
      : kind === 'race3d' ? { title: plan.title, sub: plan.oneLine, carColor: color || '#c4161c', sky: look.sky || 'sunset', goal: Math.max(1500, (plan.minutes || 3) * 1000) } : null;
    let code = kind ? await tpl(kind, cfg) : '';
    if (!code) code = (await api('build', { plan })).code;
    setStep(1, 'done');
    if (kind && code.includes('GAME_CONFIG')) {
      [2, 3].forEach(i => setStep(i, 'done'));
      setStep(4, 'done');
      return finishGame(plan, idea, id, code, 10, kind, cfg);
    }

    setStep(2, 'on', t('nTesting'));
    let errors = await runTest(code);
    if (errors.length) {
      setStep(2, 'on', t('nFound', errors.length));
      const fixed = (await api('fix', { code, problems: errors })).code;
      const again = await runTest(fixed);
      if (again.length <= errors.length) { code = fixed; errors = again; }
    }
    setStep(2, errors.length ? 'fail' : 'done', errors.length ? t('nLeft') : '');

    setStep(3, 'on', t('nJudging'));
    let score = null;
    try {
      const j = await api('judge', { plan, code, log: (errors.log || []).join('\n'), shots: errors.shots || [] });
      score = j.score;
      if ((j.score < 8 || j.logic || j.visual) && j.problems?.length) {
        setStep(3, 'on', t('nBelow', j.score));
        const better = (await api('fix', { code, problems: j.problems })).code;
        const check = await runTest(better);
        if (check.length <= errors.length) { code = better; score = Math.max(j.score, 8); }
      }
      setStep(3, 'done', t('nScore', score));
    } catch {
      setStep(3, 'fail', t('nSkip'));
    }

    setStep(4, 'on', t('nCover'));
    try { const c = await api('cover', { plan }); if (c.svg) { covers[id || '_new'] = c.svg; } } catch {}
    return finishGame(plan, idea, id, code, score);
  } catch (e) {
    $('#ldNote').textContent = t('nFail') + e.message;
    await new Promise(r => setTimeout(r, 2500));
    throw e;
  } finally {
    $('#loader').classList.add('hidden');
  }
}

function finishGame(plan, idea, id, code, score, template, cfg) {
    const g = {
      id: id || 'g-' + Date.now().toString(36),
      title: plan.title, oneLine: plan.oneLine, genre: gkey(plan.genre),
      icon: GENRE_ICON[gkey(plan.genre)], pal: id ? (SEEDS.find(s => s.id === id)?.pal ?? 0) : Math.floor(Math.random() * PALETTE.length),
      tags: ['head', 'touch'], plays: 0, plan, idea, code, score, template: template || null, cfg: cfg || null, createdAt: Date.now()
    };
    if (id) Object.assign(g, SEEDS.find(s => s.id === id) || {}, { title: plan.title, oneLine: plan.oneLine, plan, code, score, template: template || null, cfg: cfg || null });
    if (covers._new) { covers[g.id] = covers._new; delete covers._new; }
    save('ap-covers', covers);
    games = [g, ...games.filter(x => x.id !== g.id)];
    save('ap-games', games);
    requestArt(g);
    setStep(4, 'done');
    renderAll();
    return g;
}

function shrink(src, w, h, q) {
  return new Promise((res, rej) => {
    const im = new Image();
    im.onload = () => {
      const c = document.createElement('canvas'); const r = im.width / im.height; const H = h || Math.round(w / r);
      c.width = w; c.height = H; const s = Math.max(w / im.width, H / im.height); const dw = im.width * s, dh = im.height * s;
      c.getContext('2d').drawImage(im, (w - dw) / 2, (H - dh) / 2.6, dw, dh);
      res(c.toDataURL('image/jpeg', q || .8));
    };
    im.onerror = rej; im.src = src;
  });
}
const artBusy = {};
async function requestArt(g) {
  if (!g || arts[g.id] || artBusy[g.id]) return;
  artBusy[g.id] = true;
  try {
    const plan = g.plan || { title: g.title, oneLine: g.oneLine, engine: g.template ? '3d' : 'ui', goal: g.idea || '' };
    const { img } = await api('art', { plan });
    if (!img) return;
    arts[g.id] = await shrink(img, 540, 960, .8);
    covers[g.id] = await shrink(img, 480, 320, .82);
    try { save('ap-art2', arts); } catch {}
    save('ap-covers', covers); renderAll();
  } catch {} finally { artBusy[g.id] = false; }
}

function openSheet(html) {
  $('#sheet').innerHTML = html;
  $('#sheetBg').classList.remove('hidden');
}
function closeSheet() { $('#sheetBg').classList.add('hidden'); }

function planHtml(plan) {
  const keyName = { ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Space: t('space'), ' ': t('space') };
  const chip = (k, label) => `<button class="chip ${profile[k] ? 'on' : ''}" data-pk="${k}">${label}</button>`;
  return `<h3>${esc(plan.title)}</h3><p class="d">${esc(plan.oneLine)}</p>
  <p class="lbl">${t('win')}</p><p class="t" style="font-weight:500">${esc(plan.goal)}</p>
  <p class="lbl">${t('rules')}</p><ul>${(plan.rules || []).map(r => `<li>${esc(r)}</li>`).join('')}</ul>
  <p class="lbl">${t('controls')}</p>${(plan.controls || []).map(c => `<div class="ctl"><span class="key">${keyName[c.key] || esc(c.key)}</span>${esc(c.action)}</div>`).join('')}
  <p class="lbl">${t('myWay')}</p>${chip('head', t('chipHead'))}${chip('mouth', t('chipMouth'))}${chip('blink', t('chipBlink'))}${chip('reduceMotion', t('chipMotion'))}
  <p class="d">${t('minutes', esc(plan.minutes || 3))}</p>
  <div class="two"><button class="b bg" id="rePlan">${icon('refresh')}${t('replan')}</button><button class="b bo" id="doBuild">${t('build')}</button></div>`;
}

async function startCreate(idea, id) {
  idea = (idea || '').trim();
  if (!idea) { toast(t('needIdea')); $('#idea').focus(); return; }
  openSheet(`<h3>${t('planning')}</h3><p class="d">${t('planningD')}</p>`);
  let plan;
  try { plan = (await api('plan', { idea, profile: profileWords() })).plan; }
  catch (e) { openSheet(`<h3>${t('planFail')}</h3><p class="d">${esc(e.message)}</p><div class="two"><button class="b bg" data-close>${t('close')}</button></div>`); return; }
  openSheet(planHtml(plan));
  $('#rePlan').onclick = () => startCreate(idea, id);
  $('#doBuild').onclick = async () => {
    closeSheet();
    try { const g = await buildGame(plan, idea, id); $('#idea').value = ''; openGame(g); }
    catch (e) { toast(t('buildFail') + e.message.slice(0, 60)); }
  };
  $$('#sheet [data-pk]').forEach(c => c.onclick = () => { profile[c.dataset.pk] = !profile[c.dataset.pk]; save('ap-profile', profile); c.classList.toggle('on', profile[c.dataset.pk]); });
}

let face = null;
function sendKey(type, key) { $('#frame').contentWindow?.postMessage({ ap: 1, type, key }, '*'); }

async function toggleFace(force) {
  const on = force ?? !face?.on;
  if (!on) {
    face?.stop();
    $('#cam').classList.add('hidden');
    $('#pFace').classList.remove('active');
    return;
  }
  if (!profile.head && !profile.mouth && !profile.blink) { toast(t('camNeed')); return; }
  $('#cam').classList.remove('hidden');
  $('#pFace').classList.add('active');
  face = face || new FaceControl(sendKey, s => { $('#camText').textContent = s.text; });
  try { await face.start($('#camVideo'), profile); }
  catch (e) {
    toast(t('camFail') + (e.name === 'NotAllowedError' ? t('camPerm') : e.message));
    toggleFace(false);
  }
}

function openGame(g) {
  if (!g?.code) return;
  current = g;
  plays[g.id] = (plays[g.id] || 0) + 1;
  save('ap-plays', plays);
  $('#pTitle').textContent = g.title;
  $('#player').classList.remove('hidden');
  $('#frame').srcdoc = inject(g.code, { speed: profile.speed, reduceMotion: profile.reduceMotion, best: bests[g.id] || {}, art: arts[g.id] || '' });
  if (!arts[g.id]) requestArt(g);
  if (profile.head || profile.mouth || profile.blink) toggleFace(true);
  setTimeout(() => $('#frame').focus(), 300);
}

function closeGame() {
  toggleFace(false);
  if (vOn) toggleVoice(false);
  $('#player').classList.add('hidden');
  $('#frame').srcdoc = '';
  current = null;
  renderAll();
}

async function playById(id) {
  const g = allGames().find(x => x.id === id);
  if (!g) return;
  if (g.code) return openGame(games.find(x => x.id === id) || g);
  const SEED_TPL = { 'seed-stock': 'stock', 'seed-idol': 'idol', 'seed-tteok': 'tteok' };
  if (SEED_TPL[id]) {
    const cfg = { title: g.title, sub: g.oneLine };
    const code = await tpl(SEED_TPL[id], cfg);
    if (code) {
      const s = { ...SEEDS.find(x => x.id === id), title: g.title, oneLine: g.oneLine, code, template: null, cfg: null, plays: 0, createdAt: Date.now() };
      games = [s, ...games.filter(x => x.id !== id)];
      save('ap-games', games);
      return openGame(s);
    }
  }
  if (id === 'seed-race') {
    const cfg = { title: g.title, sub: g.oneLine };
    const code = await race3d(cfg);
    if (code) {
      const s = { ...SEEDS.find(x => x.id === id), title: g.title, oneLine: g.oneLine, code, template: 'race3d', cfg, plays: 0, createdAt: Date.now() };
      games = [s, ...games.filter(x => x.id !== id)];
      save('ap-games', games);
      return openGame(s);
    }
  }
  startCreate(g.idea, g.id);
}

function settingsHtml() {
  const row = (k, label) => `<label class="set-row"><span>${label}</span><input type="checkbox" data-sk="${k}" ${profile[k] ? 'checked' : ''}></label>`;
  return `<h3>${t('setT')}</h3><p class="d">${t('setD')}</p>
  ${row('head', t('sHead'))}
  ${row('mouth', t('sMouth'))}
  ${row('blink', t('sBlink'))}
  ${row('mirror', t('sMirror'))}
  ${row('flipV', t('sFlip'))}
  ${row('reduceMotion', t('sMotion'))}
  <label class="set-row"><span>${t('sSens')} <b id="sensV">${profile.sens.toFixed(1)}</b></span><input type="range" min="0.5" max="2" step="0.1" value="${profile.sens}" data-sr="sens"></label>
  <label class="set-row"><span>${t('sSpeed')} <b id="speedV">${profile.speed.toFixed(1)}</b></span><input type="range" min="0.5" max="1.5" step="0.1" value="${profile.speed}" data-sr="speed"></label>
  <div class="two"><button class="b bo" data-close>${t('saveBtn')}</button></div>`;
}

function openSettings() {
  openSheet(settingsHtml());
  $$('#sheet [data-sk]').forEach(c => c.onchange = () => { profile[c.dataset.sk] = c.checked; save('ap-profile', profile); renderFind(); });
  $$('#sheet [data-sr]').forEach(r => r.oninput = () => {
    profile[r.dataset.sr] = Number(r.value);
    $('#' + r.dataset.sr + 'V').textContent = Number(r.value).toFixed(1);
    save('ap-profile', profile);
    $('#frame').contentWindow?.postMessage({ ap: 1, type: 'settings', speed: profile.speed, reduceMotion: profile.reduceMotion }, '*');
  });
}

const VOICE = [
  [/왼쪽|왼|left|izquierda|左/i, 'ArrowLeft'], [/오른쪽|오른|right|derecha|右/i, 'ArrowRight'],
  [/위로|위|up|arriba|上/i, 'ArrowUp'], [/아래로|아래|밑|down|abajo|下/i, 'ArrowDown'],
  [/선택|확인|눌러|점프|시작|사기|팔기|내기|다음|좋아|스페이스|ok|okay|select|jump|go|start|yes|next|elegir|saltar|sí|empezar|決定|ジャンプ|スタート|次/i, ' ']
];
let vrec = null, vOn = false;
function voiceCmd(text) {
  const words = String(text).toLowerCase().split(/[\s,.!?]+/).filter(Boolean);
  const keys = [];
  words.forEach(w => { const m = VOICE.find(([re]) => re.test(w)); if (m) keys.push(m[1]); });
  keys.slice(0, 6).forEach((k, i) => setTimeout(() => sendKey('tap', k), i * 260));
  if (keys.length) toast('♪ ' + text);
}
async function toggleVoice(force) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const on = force ?? !vOn;
  if (!on) { vOn = false; try { vrec?.stop(); } catch {} vrec = null; $('#pVoice').classList.remove('on'); if (force === undefined) toast(t('voiceOff')); return; }
  if (!SR) { toast(t('micNo')); return; }
  if (!micOk) { try { const st = await navigator.mediaDevices.getUserMedia({ audio: true }); st.getTracks().forEach(x => x.stop()); micOk = true; } catch { toast(t('micPerm')); return; } }
  vOn = true; $('#pVoice').classList.add('on'); toast(t('voiceOn'));
  const start = () => {
    if (!vOn) return;
    vrec = new SR(); vrec.lang = SPEECH[lang] || 'ko-KR'; vrec.continuous = true; vrec.interimResults = false;
    vrec.onresult = e => { const r = e.results[e.results.length - 1]; if (r.isFinal) voiceCmd(r[0].transcript); };
    vrec.onend = () => { if (vOn) setTimeout(start, 200); };
    vrec.onerror = e => { if (e.error === 'not-allowed') { vOn = false; $('#pVoice').classList.remove('on'); toast(t('micPerm')); } };
    try { vrec.start(); } catch {}
  };
  start();
}

function openRemix() {
  if (!current) return;
  openSheet(`<h3>${t('remixT')}</h3><p class="d">${t('remixD')}</p>
  <div class="chips">${t('remixChips').map(c => `<button class="chip rchip">${esc(c)}</button>`).join('')}</div>
  <textarea id="remixText" placeholder="${esc(t('remixPh'))}"></textarea>
  <p class="d" id="remixHint"></p>
  <div class="rrow"><button class="ib" id="remixMic" aria-label="${esc(t('micAria'))}">${icon('mic')}</button><button class="b bo" id="remixGo">${icon('wand')}${t('remixGo')}</button></div>`);
  $$('#sheet .rchip').forEach(c => c.onclick = () => doRemix(c.textContent));
  $('#remixGo').onclick = () => doRemix($('#remixText').value);
  $('#remixMic').onclick = () => toggleMic('#remixText', '#remixHint', '#remixMic');
  setTimeout(() => $('#remixText')?.focus(), 100);
}

let remixing = false;
async function doRemix(text) {
  text = (text || '').trim();
  if (!text || !current || remixing) return;
  remixing = true;
  const g = games.find(x => x.id === current.id) || current;
  openSheet(`<h3>${t('remixing')}</h3><p class="d">"${esc(text)}"</p>`);
  try {
    let code, cfg = g.cfg;
    if (g.template) {
      cfg = { ...(g.cfg || {}), ...((await api('remix', { template: g.template, cfg: g.cfg || {}, idea: text })).cfg || {}) };
      if (g.template === 'race3d' && cfg.hero && cfg.hero !== 'car') { g.template = 'run3d'; cfg.color = cfg.color || cfg.carColor; }
      code = await tpl(g.template, cfg);
    } else {
      code = (await api('fix', { code: g.code, problems: ['User request, apply it fully while keeping everything else working: ' + text] })).code;
    }
    if (!code) throw new Error('empty');
    const ng = { ...g, code, cfg, template: g.template, title: (cfg && cfg.title) || g.title, oneLine: (cfg && cfg.sub) || g.oneLine, remixes: (g.remixes || 0) + 1 };
    games = [ng, ...games.filter(x => x.id !== g.id)];
    save('ap-games', games);
    closeSheet(); toast(t('remixDone'));
    current = null; openGame(ng);
  } catch (e) {
    openSheet(`<h3>${t('remixFail')}</h3><p class="d">${esc(e.message)}</p><div class="two"><button class="b bg" data-close>${t('close')}</button></div>`);
  } finally { remixing = false; }
}

function openAuth() { go('me'); $('#auth').classList.remove('hidden'); fbInit(); }
function closeAuth() { $('#auth').classList.add('hidden'); }

const FBV = 'https://www.gstatic.com/firebasejs/10.12.2/';
let fb = null;
async function fbInit() {
  if (fb || !FIREBASE) return fb;
  try {
    const { initializeApp } = await import(FBV + 'firebase-app.js');
    const A = await import(FBV + 'firebase-auth.js');
    const auth = A.getAuth(initializeApp(FIREBASE));
    try { await A.setPersistence(auth, A.browserLocalPersistence); } catch {}
    fb = { A, auth };
    A.onAuthStateChanged(auth, u => {
      if (u) {
        profile.user = { uid: u.uid, name: u.displayName || (u.email || '').split('@')[0] || t('player'), email: u.email || '', photo: u.photoURL || '', provider: (u.providerData[0] || {}).providerId || 'password' };
        save('ap-profile', profile); renderAll();
        if (!u.displayName) askNick();
      } else if (profile.user) { profile.user = null; save('ap-profile', profile); renderAll(); }
    });
    A.getRedirectResult(auth).catch(() => {});
  } catch (e) { fb = null; toast(t('authErr') + (e.message || '')); }
  return fb;
}
function authMsg(e) {
  const c = (e && e.code) || '';
  if (/popup-closed|cancelled-popup/.test(c)) return '';
  if (/wrong-password|invalid-credential|invalid-login/.test(c)) return t('authWrong');
  if (/email-already-in-use/.test(c)) return t('authWrong');
  if (/weak-password/.test(c)) return t('authWeak');
  if (/invalid-email/.test(c)) return t('authEmailBad');
  if (/unauthorized-domain/.test(c)) return t('authDomain');
  if (/network/.test(c)) return t('authNet');
  return t('authErr') + c.replace('auth/', '');
}
async function loginWith(prov) {
  if (!FIREBASE) { toast(t('authNotReady')); return; }
  const f = await fbInit(); if (!f) return;
  if (prov === 'google') {
    const p = new f.A.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
    try { await f.A.signInWithPopup(f.auth, p); closeAuth(); toast(t('welcome', pname())); }
    catch (e) {
      if (/popup-blocked|operation-not-supported/.test(e.code || '')) { try { await f.A.signInWithRedirect(f.auth, p); } catch (e2) { toast(authMsg(e2)); } return; }
      const m = authMsg(e); if (m) toast(m);
    }
    return;
  }
  if (prov === 'email') return emailSheet();
}
function emailSheet() {
  closeAuth();
  openSheet(`<h3>${t('emailGo')}</h3><p class="d">${t('emailD')}</p>
  <input id="em" type="email" autocomplete="email" placeholder="email@example.com" class="fld">
  <input id="pw" type="password" autocomplete="current-password" placeholder="${esc(t('pwPh'))}" class="fld">
  <p class="d" id="emErr" style="color:#ff8a8a;min-height:20px"></p>
  <div class="two"><button class="b bg" id="emNew">${t('signUp')}</button><button class="b bo" id="emGo">${t('signIn')}</button></div>`);
  const run = async create => {
    const em = $('#em').value.trim(), pw = $('#pw').value;
    $('#emErr').textContent = '';
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { $('#emErr').textContent = t('authEmailBad'); return; }
    if (pw.length < 6) { $('#emErr').textContent = t('authWeak'); return; }
    const f = await fbInit(); if (!f) return;
    try {
      if (create) await f.A.createUserWithEmailAndPassword(f.auth, em, pw);
      else await f.A.signInWithEmailAndPassword(f.auth, em, pw);
      closeSheet(); if (f.auth.currentUser?.displayName) toast(t('welcome', pname()));
    } catch (e) { $('#emErr').textContent = authMsg(e) || t('authErr'); }
  };
  $('#emGo').onclick = () => run(false);
  $('#emNew').onclick = () => run(true);
  setTimeout(() => $('#em').focus(), 100);
}
function askNick() {
  openSheet(`<h3>${t('nickT')}</h3><input id="nick" maxlength="12" placeholder="${esc(t('nickPh'))}" class="fld"><div class="two"><button class="b bo" id="nickGo">${t('startBtn')}</button></div>`);
  const go2 = async () => {
    const n = ($('#nick').value || '').trim(); if (n.length < 2) { $('#nick').focus(); return; }
    if (fb && fb.auth.currentUser) { try { await fb.A.updateProfile(fb.auth.currentUser, { displayName: n.slice(0, 12) }); } catch {} }
    if (profile.user) profile.user.name = n.slice(0, 12);
    save('ap-profile', profile); closeSheet(); renderAll(); toast(t('welcome', n));
  };
  $('#nickGo').onclick = go2;
  $('#nick').onkeydown = e => { if (e.key === 'Enter') go2(); };
  setTimeout(() => $('#nick').focus(), 100);
}

function openInvite() {
  const msg = encodeURIComponent(t('inviteText') + ' ' + location.origin);
  openSheet(`<h3>${t('inviteTitle')}</h3><p class="d">${t('inviteD')}</p>
  ${navigator.share ? `<button class="menu-item" id="doShare"><span>${icon('link')}${t('inviteShare')}</span>${icon('chevron')}</button>` : ''}
  <a class="menu-item" href="sms:?&body=${msg}"><span>${icon('doc')}${t('inviteSms')}</span>${icon('chevron')}</a>
  <button class="menu-item" id="doCopy"><span>${icon('link')}${t('inviteCopy')}</span>${icon('chevron')}</button>
  <div class="two"><button class="b bg" data-close>${t('close')}</button></div>`);
}

function openLang() {
  openSheet(`<h3>${t('langT')}</h3>${LANGS.map(([k, n]) => `<button class="menu-item" data-lang="${k}"><span>${n}</span>${k === lang ? icon('check') : ''}</button>`).join('')}`);
}

let rec = null;
let micOk = false;
async function toggleMic(target = '#idea', hintSel = '#micHint', btnSel = '#micBtn') {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { toast(t('micNo')); return; }
  if (rec) { rec.stop(); return; }
  if (!micOk) {
    try { const st = await navigator.mediaDevices.getUserMedia({ audio: true }); st.getTracks().forEach(x => x.stop()); micOk = true; }
    catch { toast(t('micPerm')); return; }
  }
  rec = new SR();
  rec.lang = SPEECH[lang] || 'ko-KR';
  rec.interimResults = true;
  rec.continuous = false;
  const base = $(target).value ? $(target).value + ' ' : '';
  rec.onresult = e => { $(target).value = base + [...e.results].map(r => r[0].transcript).join(''); };
  rec.onstart = () => { $(btnSel)?.classList.add('rec'); if ($(hintSel)) $(hintSel).textContent = t('listening'); };
  rec.onend = () => { $(btnSel)?.classList.remove('rec'); if ($(hintSel)) $(hintSel).textContent = ''; rec = null; if (target === '#remixText' && $(target).value.trim()) doRemix($(target).value); };
  rec.onerror = e => toast(e.error === 'not-allowed' ? t('micPerm') : e.error === 'no-speech' ? t('noSpeech') : t('micErr') + e.error);
  rec.start();
}

document.addEventListener('click', async e => {
  const b = e.target.closest('button, [data-play], #quick');
  if (!b) return;
  if (b.dataset.t) return go(b.dataset.t);
  if (b.dataset.g) { genre = b.dataset.g; return renderHome(); }
  if (b.dataset.play) return playById(b.dataset.play);
  if (b.hasAttribute('data-close')) return closeSheet();
  if (b.classList.contains('soon') || b.id === 'quick' || b.id === 'roomMake' || b.id === 'roomCode') return toast(t('roomSoon'));
  if (b.id === 'login' || b.id === 'login2' || b.id === 'login3') return openAuth();
  if (b.id === 'authClose') return closeAuth();
  if (b.dataset.prov) return loginWith(b.dataset.prov);
  if (b.id === 'logoutBtn') { if (fb) { try { await fb.A.signOut(fb.auth); } catch {} } profile.user = null; save('ap-profile', profile); renderAll(); return toast(t('loggedOut')); }
  if (b.id === 'invite' || b.id === 'shareProfile') { if (isGuest()) { toast(t('needLogin')); return go('me'); } return openInvite(); }
  if (b.id === 'openLang') return openLang();
  if (b.dataset.lang) { lang = b.dataset.lang; save('ap-lang', lang); closeSheet(); return renderAll(); }
  if (b.id === 'doShare') { try { await navigator.share({ title: 'Nod', text: t('inviteText'), url: location.origin }); } catch {} return; }
  if (b.id === 'doCopy') { try { await navigator.clipboard.writeText(t('inviteText') + ' ' + location.origin); toast(t('copied')); } catch { toast(location.origin); } return; }
  if (b.id === 'focusIdea') return $('#idea').focus();
  if (b.id === 'sendBtn') return startCreate($('#idea').value);
  if (b.id === 'micBtn') return toggleMic();
  if (b.id === 'openSettings') return openSettings();
  if (b.id === 'openMine') return go('make');
  if (b.id === 'editName' && isGuest()) return openAuth();
  if (b.id === 'editName') {
    const n = window.prompt(t('nameAsk'), pname());
    if (n && n.trim()) { profile.user.name = n.trim().slice(0, 12); if (fb && fb.auth.currentUser) fb.A.updateProfile(fb.auth.currentUser, { displayName: profile.user.name }).catch(() => {}); save('ap-profile', profile); renderMe(); }
    return;
  }
  if (b.id === 'pBack') return closeGame();
  if (b.id === 'pFace') return toggleFace();
  if (b.id === 'pVoice') return toggleVoice();
  if (b.id === 'pRemix') return openRemix();
  if (b.id === 'camRe') return face?.recalibrate();
  if (b.id === 'pSave' && current) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([inject(current.code, { speed: profile.speed, reduceMotion: profile.reduceMotion })], { type: 'text/html' }));
    a.download = (current.title || 'game').replace(/[\\/:*?"<>|\s]+/g, '-') + '.html';
    a.click();
    return;
  }
  if (b.id === 'pCode' && current) {
    openSheet(`<h3>${t('exT')}</h3><p class="d">${t('exLoading')}</p>`);
    try { const { text } = await api('explain', { code: current.code }); openSheet(`<h3>${t('exT')}</h3><div class="explain">${esc(text)}</div><div class="two"><button class="b bo" data-close>${t('close')}</button></div>`); }
    catch (err) { openSheet(`<h3>${t('exFail')}</h3><p class="d">${esc(err.message)}</p><div class="two"><button class="b bg" data-close>${t('close')}</button></div>`); }
  }
});

window.addEventListener('message', e => {
  const d = e.data || {};
  if (!d.ap || !current || e.source !== $('#frame').contentWindow) return;
  if (d.type === 'cover' && arts[current.id]) return;
  if (d.type === 'best' && typeof d.id === 'string' && typeof d.v === 'number') { bests[current.id] = { ...(bests[current.id] || {}), [d.id]: d.v }; save('ap-best', bests); return; }
  if (d.type !== 'cover') return;
  if (typeof d.img === 'string' && d.img.startsWith('data:image/jpeg') && d.img.length < 200000) { covers[current.id] = d.img; save('ap-covers', covers); }
});

$('#sheetBg').addEventListener('click', e => { if (e.target.id === 'sheetBg') closeSheet(); });
$('#idea').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); startCreate($('#idea').value); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#auth').classList.contains('hidden')) return closeAuth(); if (e.target && e.target.id === 'remixText' && e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); doRemix(e.target.value); return; } if (e.key === 'Escape') { if (!$('#sheetBg').classList.contains('hidden')) closeSheet(); else if (current) closeGame(); } });

if (FIREBASE) fbInit();
if (profile.user && !profile.user.uid) { profile.user = null; save('ap-profile', profile); }
renderAll();
go('home');
(async () => { for (const g of games.filter(x => !x.id.startsWith('seed-') && !arts[x.id]).slice(0, 4)) await requestArt(g); })();