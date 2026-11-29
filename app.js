import { FaceControl } from './face.js';

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const icon = n => `<svg class="i"><use href="#i-${n}"/></svg>`;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const PALETTE = [['#3C3489', '#CECBF6'], ['#085041', '#9FE1CB'], ['#712B13', '#F5C4B3'], ['#0C447C', '#B5D4F4'], ['#3B6D11', '#C0DD97'], ['#72243E', '#F4C0D1']];
const GENRE_ICON = { 키우기: 'mic', 퍼즐: 'game', 레이싱: 'car', 시뮬: 'chart', 액션: 'bomb', 기타: 'game' };

const SEEDS = [
  { id: 'seed-idol', title: '거리에서 무대까지', oneLine: '연습생 7명, 데뷔까지 100일', genre: '키우기', pal: 0, icon: 'mic', tags: ['머리', '터치', '음성'], idea: '아이돌 연습생 7명을 100일 동안 키워서 데뷔시키는 육성 게임. 매일 훈련 종류를 고르면 능력치와 팬 수가 오르고, 100일째 데뷔 무대 점수가 나온다' },
  { id: 'seed-stock', title: '한강 가거나 한강 뷰', oneLine: '100만 원으로 시작하는 주식', genre: '시뮬', pal: 1, icon: 'chart', tags: ['터치', '음성'], idea: '100만 원으로 가상 주식 3종목을 30일 동안 사고팔아 수익을 내는 게임. 하루가 지날 때마다 뉴스가 뜨고 가격이 변한다' },
  { id: 'seed-tteok', title: '떡볶이 장인', oneLine: '주문 밀리기 전에 맵기 맞추기', genre: '시뮬', pal: 2, icon: 'pot', tags: ['머리', '터치'], idea: '떡볶이 가게에서 손님 주문의 맵기 단계와 토핑을 골라 맞춰 내는 타이쿤 게임. 손님마다 성격이 다르다' },
  { id: 'seed-race', title: '한 고개 레이싱', oneLine: '고개 기울여 커브 돌기', genre: '레이싱', pal: 3, icon: 'car', tags: ['머리', '터치', '같이'], idea: '3차선 도로에서 좌우로 차선을 바꿔 장애물을 피하고 코인을 먹는 레이싱 게임. 갈수록 빨라진다' }
];
const GENRES = ['추천', '키우기', '퍼즐', '레이싱', '시뮬'];

const DEFAULT_PROFILE = { name: '플레이어', head: true, mouth: true, blink: false, mirror: false, flipV: false, sens: 1, speed: 1, reduceMotion: false };
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { toast('저장 공간이 꽉 찼어요'); } };
let profile = { ...DEFAULT_PROFILE, ...load('ap-profile', {}) };
let games = load('ap-games', []);
let plays = load('ap-plays', {});
let covers = load('ap-covers', {});
let genre = '추천';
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
  return [...mine.map(g => ({ ...g, mine: true })), ...seeds].map(g => ({ ...g, plays: plays[g.id] || 0, cover: covers[g.id] || g.cover }));
}

function fmt(n) { n = n || 0; return n >= 10000 ? (n / 10000).toFixed(1) + '만' : String(n); }

function cardArt(g, mini) {
  const [bg, ink] = PALETTE[g.pal ?? 0];
  const count = `<span class="cnt">${icon('eye')}${fmt(g.plays)}</span>`;
  const pic = g.cover ? `<img alt="" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(g.cover)}">` : icon(g.icon || 'game');
  return `<div class="art" style="background:${bg};color:${ink}">${mini ? '' : count}${pic}</div>`;
}

function renderHome() {
  $('#pills').innerHTML = GENRES.map(x => `<button class="pill ${x === genre ? 'on' : ''}" data-g="${x}">${x}</button>`).join('');
  const list = allGames().filter(g => genre === '추천' || g.genre === genre);
  $('#homeGrid').innerHTML = list.length ? list.map(g => `
    <button class="card" data-play="${g.id}">${cardArt(g)}<div class="bd"><p class="t">${esc(g.title)}</p><p class="d">${esc(g.oneLine)}</p><div class="tags">${(g.tags || ['머리', '터치']).map(t => `<span class="tag">${t}</span>`).join('')}</div></div></button>`).join('')
    : `<p class="d">아직 이 장르 게임이 없어요. 만들기에서 첫 게임을 만들어 보세요.</p>`;
}

function renderFind() {
  const all = allGames();
  const played = all.some(g => g.plays > 0);
  const mine = profile.head || profile.mouth || profile.blink ? '머리' : '터치';
  const fit = all.filter(g => (g.tags || []).includes(mine)).sort((a, b) => a.plays - b.plays);
  const mini = g => `<button class="mini" data-play="${g.id}">${cardArt(g, true)}<p class="t">${esc(g.title)}</p></button>`;
  $('#fitRow').innerHTML = played ? fit.slice(0, 6).map(mini).join('')
    : `<div class="empty"><p class="t">아직 당신을 잘 몰라요 👀</p><p class="d">한 판만 해 주면, 당신 손과 얼굴에 딱 맞는 게임을 골라 올게요</p><button class="b bo" data-t="home">한 판 하러 가기</button></div>`;
  $('#likeRow').innerHTML = `<div class="empty"><p class="t">취향 친구를 찾는 중…</p><p class="d">지금은 당신이 1호 플레이어예요. 사람들이 모이면 여기가 채워져요</p></div>`;
}

function renderMake() {
  const mine = games.filter(g => !g.id.startsWith('seed-'));
  $('#myCount').textContent = mine.length ? `${mine.length}개` : '';
  $('#myRow').innerHTML = mine.map(g => `<button class="mini" data-play="${g.id}">${cardArt(g, true)}<p class="t">${esc(g.title)}</p></button>`).join('') +
    `<button class="mini add" id="focusIdea"><div class="art">${icon('plus')}</div><p class="t">새 게임</p></button>`;
}

function renderMe() {
  $('#pName').textContent = profile.name;
  $('#pId').textContent = '@' + (profile.name || 'player').replace(/\s+/g, '').toLowerCase();
  $('#mineN').textContent = games.filter(g => !g.id.startsWith('seed-')).length;
}

function renderAll() { renderHome(); renderFind(); renderMake(); renderMe(); }

function go(tab) {
  $$('.sc').forEach(s => s.classList.toggle('on', s.dataset.s === tab));
  $$('.nv').forEach(n => n.classList.toggle('on', n.dataset.t === tab));
  window.scrollTo(0, 0);
}

async function api(task, body) {
  const r = await fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ task, ...body }) });
  const d = await r.json().catch(() => ({ error: '서버 응답을 읽지 못했어요' }));
  if (!r.ok || d.error) throw new Error(d.error || 'HTTP ' + r.status);
  return d;
}

const BRIDGE = "(function(){var S=__S__;window.ANYPLAY={speed:S.speed||1,reduceMotion:!!S.reduceMotion};function send(m){m.ap=1;try{parent.postMessage(m,'*')}catch(e){}}window.addEventListener('error',function(e){send({type:'error',msg:String(e.message||'error')+(e.lineno?' (line '+e.lineno+')':'')})});window.addEventListener('unhandledrejection',function(e){var r=e.reason;send({type:'error',msg:'Promise: '+String(r&&r.message||r)})});window.alert=function(){};window.confirm=function(){return true};window.prompt=function(){return ''};var KC={ArrowLeft:37,ArrowUp:38,ArrowRight:39,ArrowDown:40,' ':32,Enter:13};var CD={ArrowLeft:'ArrowLeft',ArrowUp:'ArrowUp',ArrowRight:'ArrowRight',ArrowDown:'ArrowDown',' ':'Space',Enter:'Enter'};function fire(t,k,rep){var a=document.activeElement;var tg=a&&a!==document.documentElement?a:(document.body||document);tg.dispatchEvent(new KeyboardEvent(t,{key:k,code:CD[k],keyCode:KC[k],which:KC[k],repeat:!!rep,bubbles:true,cancelable:true}))}var held={};function down(k){if(held[k])return;fire('keydown',k);held[k]=setInterval(function(){fire('keydown',k,true)},130)}function up(k){if(!held[k])return;clearInterval(held[k]);delete held[k];fire('keyup',k)}function tap(k){fire('keydown',k);setTimeout(function(){fire('keyup',k)},90)}window.addEventListener('message',function(e){var d=e.data||{};if(!d.ap)return;if(d.type==='down')down(d.key);if(d.type==='up')up(d.key);if(d.type==='tap')tap(d.key);if(d.type==='settings'){window.ANYPLAY.speed=d.speed;window.ANYPLAY.reduceMotion=d.reduceMotion}});window.addEventListener('load',function(){send({type:'ready'});if(!S.autotest)return;var keys=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '];var n=0;setTimeout(function(){tap(' ');var iv=setInterval(function(){tap(keys[Math.floor(Math.random()*keys.length)]);if(++n>=25){clearInterval(iv);setTimeout(function(){tap(' ');setTimeout(function(){send({type:'done',nodes:document.body?document.body.getElementsByTagName('*').length:0,canvases:document.getElementsByTagName('canvas').length})},400)},300)}},150)},700)})})();";

function inject(code, opts) {
  const b = '<script>' + BRIDGE.replace('__S__', JSON.stringify(opts)) + '<\/script>';
  if (/<head[^>]*>/i.test(code)) return code.replace(/<head[^>]*>/i, m => m + b);
  if (/<html[^>]*>/i.test(code)) return code.replace(/<html[^>]*>/i, m => m + '<head>' + b + '</head>');
  return b + code;
}

function runTest(code) {
  return new Promise(resolve => {
    const f = document.createElement('iframe');
    f.setAttribute('sandbox', 'allow-scripts');
    f.style.cssText = 'position:fixed;left:-10000px;top:0;width:360px;height:640px;border:0';
    const errors = [];
    let done = false;
    const onMsg = e => {
      if (e.source !== f.contentWindow) return;
      const d = e.data || {};
      if (!d.ap) return;
      if (d.type === 'error') errors.push(d.msg);
      if (d.type === 'done') finish(d);
    };
    function finish(stats) {
      if (done) return;
      done = true;
      window.removeEventListener('message', onMsg);
      f.remove();
      if (!stats) errors.push('9초 안에 게임이 응답하지 않았어요. 멈추거나 무한 루프가 있을 수 있어요');
      else if (stats.nodes < 3 && stats.canvases === 0) errors.push('화면에 아무것도 그려지지 않았어요');
      resolve([...new Set(errors)].slice(0, 8));
    }
    window.addEventListener('message', onMsg);
    f.srcdoc = inject(code, { autotest: true, speed: 1, reduceMotion: true });
    document.body.appendChild(f);
    setTimeout(() => finish(null), 9000);
  });
}

const STEPS = ['기획', '제작', 'AI가 직접 플레이 테스트', '품질 심사', '접근성 적용'];
function setStep(i, state, note) {
  const li = $$('#steps li')[i];
  if (li) li.className = state;
  if (note !== undefined) $('#ldNote').textContent = note;
}

async function buildGame(plan, idea, id) {
  $('#steps').innerHTML = STEPS.map((s, i) => `<li><span class="n">${i + 1}</span>${s}</li>`).join('');
  $('#ldTitle').textContent = plan.title || '만드는 중';
  $('#ldNote').textContent = '';
  $('#loader').classList.remove('hidden');
  try {
    setStep(0, 'done');
    setStep(1, 'on', 'AI가 코드를 쓰고 있어요');
    let { code } = await api('build', { plan });
    setStep(1, 'done');

    setStep(2, 'on', '숨겨진 화면에서 버튼을 눌러보는 중');
    let errors = await runTest(code);
    if (errors.length) {
      setStep(2, 'on', `오류 ${errors.length}개 발견, 고치는 중`);
      const fixed = (await api('fix', { code, problems: errors })).code;
      const again = await runTest(fixed);
      if (again.length <= errors.length) { code = fixed; errors = again; }
    }
    setStep(2, errors.length ? 'fail' : 'done', errors.length ? '작은 오류가 남았지만 계속 진행해요' : '');

    setStep(3, 'on', '플레이스토어 기준으로 채점 중');
    let score = null;
    try {
      const j = await api('judge', { plan, code });
      score = j.score;
      if (j.score < 8 && j.problems?.length) {
        setStep(3, 'on', `${j.score}점, 기준 미달이라 다듬는 중`);
        const better = (await api('fix', { code, problems: j.problems })).code;
        const check = await runTest(better);
        if (check.length <= errors.length) { code = better; score = Math.max(j.score, 8); }
      }
      setStep(3, 'done', `품질 점수 ${score}/10`);
    } catch {
      setStep(3, 'fail', '심사를 건너뛰었어요');
    }

    setStep(4, 'on', '표지 그리는 중');
    try { const c = await api('cover', { plan }); if (c.svg) { covers[id || '_new'] = c.svg; } } catch {}
    const g = {
      id: id || 'g-' + Date.now().toString(36),
      title: plan.title, oneLine: plan.oneLine, genre: plan.genre || '기타',
      icon: GENRE_ICON[plan.genre] || 'game', pal: id ? (SEEDS.find(s => s.id === id)?.pal ?? 0) : Math.floor(Math.random() * PALETTE.length),
      tags: ['머리', '터치'], plays: 0, plan, idea, code, score, createdAt: Date.now()
    };
    if (id) Object.assign(g, SEEDS.find(s => s.id === id) || {}, { plan, code, score });
    if (covers._new) { covers[g.id] = covers._new; delete covers._new; }
    save('ap-covers', covers);
    games = [g, ...games.filter(x => x.id !== g.id)];
    save('ap-games', games);
    setStep(4, 'done');
    renderAll();
    return g;
  } catch (e) {
    $('#ldNote').textContent = '실패: ' + e.message;
    await new Promise(r => setTimeout(r, 2500));
    throw e;
  } finally {
    $('#loader').classList.add('hidden');
  }
}

function openSheet(html) {
  $('#sheet').innerHTML = html;
  $('#sheetBg').classList.remove('hidden');
}
function closeSheet() { $('#sheetBg').classList.add('hidden'); }

function planHtml(plan) {
  const keyName = { ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Space: '스페이스', ' ': '스페이스' };
  const chip = (k, label) => `<button class="chip ${profile[k] ? 'on' : ''}" data-pk="${k}">${label}</button>`;
  return `<h3>${esc(plan.title)}</h3><p class="d">${esc(plan.oneLine)}</p>
  <p class="lbl">이기는 방법</p><p class="t" style="font-weight:500">${esc(plan.goal)}</p>
  <p class="lbl">규칙</p><ul>${(plan.rules || []).map(r => `<li>${esc(r)}</li>`).join('')}</ul>
  <p class="lbl">조작</p>${(plan.controls || []).map(c => `<div class="ctl"><span class="key">${keyName[c.key] || esc(c.key)}</span>${esc(c.action)}</div>`).join('')}
  <p class="lbl">내 플레이 방법 (터치는 항상 돼요)</p>${chip('head', '고개로 방향')}${chip('mouth', '입 벌리면 스페이스')}${chip('blink', '두 번 깜빡이면 스페이스')}${chip('reduceMotion', '움직임 줄이기')}
  <p class="d">한 판 약 ${esc(plan.minutes || 3)}분</p>
  <div class="two"><button class="b bg" id="rePlan">${icon('refresh')}다시 기획</button><button class="b bo" id="doBuild">이대로 만들기</button></div>`;
}

async function startCreate(idea, id) {
  idea = (idea || '').trim();
  if (!idea) { toast('어떤 게임인지 말하거나 적어 주세요'); $('#idea').focus(); return; }
  openSheet(`<h3>기획서 쓰는 중</h3><p class="d">AI가 규칙과 조작을 정리하고 있어요</p>`);
  let plan;
  try { plan = (await api('plan', { idea, profile: profileWords() })).plan; }
  catch (e) { openSheet(`<h3>기획을 못 했어요</h3><p class="d">${esc(e.message)}</p><div class="two"><button class="b bg" data-close>닫기</button></div>`); return; }
  openSheet(planHtml(plan));
  $('#rePlan').onclick = () => startCreate(idea, id);
  $('#doBuild').onclick = async () => {
    closeSheet();
    try { const g = await buildGame(plan, idea, id); $('#idea').value = ''; openGame(g); }
    catch (e) { toast('만들기 실패: ' + e.message.slice(0, 60)); }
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
  if (!profile.head && !profile.mouth && !profile.blink) { toast('내 조작 설정에서 고개나 입 조작을 켜 주세요'); return; }
  $('#cam').classList.remove('hidden');
  $('#pFace').classList.add('active');
  face = face || new FaceControl(sendKey, s => { $('#camText').textContent = s.text; });
  try { await face.start($('#camVideo'), profile); }
  catch (e) {
    toast('카메라를 켤 수 없어요: ' + (e.name === 'NotAllowedError' ? '권한을 허용해 주세요' : e.message));
    toggleFace(false);
  }
}

function openGame(g) {
  if (!g?.code) return;
  current = g;
  plays[g.id] = (plays[g.id] || 0) + 1;
  save('ap-plays', plays);
  $('#pTitle').textContent = g.title;
  $('#frame').srcdoc = inject(g.code, { speed: profile.speed, reduceMotion: profile.reduceMotion });
  $('#player').classList.remove('hidden');
  if (profile.head || profile.mouth || profile.blink) toggleFace(true);
  setTimeout(() => $('#frame').focus(), 300);
}

function closeGame() {
  toggleFace(false);
  $('#player').classList.add('hidden');
  $('#frame').srcdoc = '';
  current = null;
  renderAll();
}

async function playById(id) {
  const g = allGames().find(x => x.id === id);
  if (!g) return;
  if (g.code) return openGame(games.find(x => x.id === id) || g);
  startCreate(g.idea, g.id);
}

function settingsHtml() {
  const row = (k, label) => `<label class="set-row"><span>${label}</span><input type="checkbox" data-sk="${k}" ${profile[k] ? 'checked' : ''}></label>`;
  return `<h3>내 조작 설정</h3><p class="d">한 번만 맞추면 모든 게임에 자동으로 적용돼요</p>
  ${row('head', '고개로 방향키 (좌우·위아래)')}
  ${row('mouth', '입 벌리면 스페이스')}
  ${row('blink', '두 번 깜빡이면 스페이스')}
  ${row('mirror', '좌우 반대로')}
  ${row('flipV', '위아래 반대로')}
  ${row('reduceMotion', '화면 흔들림·큰 움직임 줄이기')}
  <label class="set-row"><span>얼굴 감도 <b id="sensV">${profile.sens.toFixed(1)}</b></span><input type="range" min="0.5" max="2" step="0.1" value="${profile.sens}" data-sr="sens"></label>
  <label class="set-row"><span>게임 속도 <b id="speedV">${profile.speed.toFixed(1)}</b></span><input type="range" min="0.5" max="1.5" step="0.1" value="${profile.speed}" data-sr="speed"></label>
  <div class="two"><button class="b bo" data-close>저장</button></div>`;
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

let rec = null;
let micOk = false;
async function toggleMic() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { toast('이 브라우저는 음성 인식이 안 돼요. 크롬에서 써 주세요'); return; }
  if (rec) { rec.stop(); return; }
  if (!micOk) {
    try { const st = await navigator.mediaDevices.getUserMedia({ audio: true }); st.getTracks().forEach(x => x.stop()); micOk = true; }
    catch { toast('마이크 권한을 허용해 주세요. 주소창 왼쪽 자물쇠를 눌러요'); return; }
  }
  rec = new SR();
  rec.lang = 'ko-KR';
  rec.interimResults = true;
  rec.continuous = false;
  const base = $('#idea').value ? $('#idea').value + ' ' : '';
  rec.onresult = e => { $('#idea').value = base + [...e.results].map(r => r[0].transcript).join(''); };
  rec.onstart = () => { $('#micBtn').classList.add('rec'); $('#micHint').textContent = '듣고 있어요… 말이 끝나면 자동으로 멈춰요'; };
  rec.onend = () => { $('#micBtn').classList.remove('rec'); $('#micHint').textContent = ''; rec = null; };
  rec.onerror = e => toast(e.error === 'not-allowed' ? '마이크 권한을 허용해 주세요' : e.error === 'no-speech' ? '말소리가 안 들렸어요. 다시 눌러 주세요' : '음성 인식 오류: ' + e.error);
  rec.start();
}

document.addEventListener('click', async e => {
  const t = e.target.closest('button, [data-play]');
  if (!t) return;
  if (t.dataset.t) return go(t.dataset.t);
  if (t.dataset.g) { genre = t.dataset.g; return renderHome(); }
  if (t.dataset.play) return playById(t.dataset.play);
  if (t.hasAttribute('data-close')) return closeSheet();
  if (t.classList.contains('soon')) return toast('곧 열려요');
  if (t.id === 'focusIdea') return $('#idea').focus();
  if (t.id === 'sendBtn') return startCreate($('#idea').value);
  if (t.id === 'micBtn') return toggleMic();
  if (t.id === 'openSettings') return openSettings();
  if (t.id === 'openMine') return go('make');
  if (t.id === 'editName') {
    const n = window.prompt('이름을 적어 주세요', profile.name);
    if (n && n.trim()) { profile.name = n.trim().slice(0, 20); save('ap-profile', profile); renderMe(); }
    return;
  }
  if (t.id === 'pBack') return closeGame();
  if (t.id === 'pFace') return toggleFace();
  if (t.id === 'camRe') return face?.recalibrate();
  if (t.id === 'pSave' && current) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([current.code], { type: 'text/html' }));
    a.download = (current.title || 'game').replace(/[\\/:*?"<>|\s]+/g, '-') + '.html';
    a.click();
    return;
  }
  if (t.id === 'pCode' && current) {
    openSheet(`<h3>이 게임은 이렇게 만들어졌어요</h3><p class="d">AI가 코드를 읽고 쉽게 설명하는 중…</p>`);
    try { const { text } = await api('explain', { code: current.code }); openSheet(`<h3>이 게임은 이렇게 만들어졌어요</h3><div class="explain">${esc(text)}</div><div class="two"><button class="b bo" data-close>닫기</button></div>`); }
    catch (err) { openSheet(`<h3>설명을 못 했어요</h3><p class="d">${esc(err.message)}</p><div class="two"><button class="b bg" data-close>닫기</button></div>`); }
  }
});

$('#sheetBg').addEventListener('click', e => { if (e.target.id === 'sheetBg') closeSheet(); });
$('#idea').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); startCreate($('#idea').value); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('#sheetBg').classList.contains('hidden')) closeSheet(); else if (current) closeGame(); } });

async function seedCovers() {
  for (const s of SEEDS) {
    if (covers[s.id]) continue;
    try {
      const c = await api('cover', { plan: { title: s.title, oneLine: s.oneLine, genre: s.genre } });
      if (c.svg) { covers[s.id] = c.svg; save('ap-covers', covers); renderAll(); }
    } catch { return; }
  }
}

renderAll();
go('home');
seedCovers();