// 생존 전투 부품: K.swarm({...}). kit.js 바로 뒤에 붙어서 같이 켜진다.
// 몰려오는 적 사이를 누비며 강해지고 마지막에 대장을 잡는 손맛만 맡는다. 주인공, 적, 무기, 규칙, 그림은 AI가 정한다.
(function () {
  const K = window.K; if (!K) return;
  const L = {
    ko: { left: '왼쪽으로 돌기', right: '오른쪽으로 돌기', skill: '필살기', auto: '무기는 저절로 나가요. 방향만 잡으세요', up: '무엇을 고를까?', lv: '레벨', boss: '대장 등장', cool: '충전 중', near: '아슬아슬', kills: '처치', left1: '대장까지', combo: '연속' },
    en: { left: 'Turn left', right: 'Turn right', skill: 'Special', auto: 'Weapons fire by themselves. You steer', up: 'Pick one', lv: 'Level', boss: 'The boss is here', cool: 'Charging', near: 'Close call', kills: 'Kills', left1: 'Boss in', combo: 'streak' },
    es: { left: 'Girar izq.', right: 'Girar der.', skill: 'Especial', auto: 'Las armas disparan solas. Tú diriges', up: 'Elige uno', lv: 'Nivel', boss: 'Llega el jefe', cool: 'Cargando', near: 'Por poco', kills: 'Bajas', left1: 'Jefe en', combo: 'seguidas' },
    ja: { left: '左に回る', right: '右に回る', skill: '必殺技', auto: '武器は自動。向きだけ決めよう', up: 'どれにする？', lv: 'レベル', boss: 'ボス登場', cool: 'チャージ中', near: 'ギリギリ', kills: '撃破', left1: 'ボスまで', combo: '連続' }
  }[(window.ANYPLAY || {}).lang] || {};
  const INK = '#1d1b18', TAU = Math.PI * 2, R = Math.random, HEX = /^#[0-9a-f]{6}$/i, col = (c, d) => HEX.test(c || '') ? c : d;
  const turnTo = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
  function line(c, w) { c.strokeStyle = INK; c.lineWidth = w || 3; c.lineJoin = 'round'; c.stroke(); }
  function oval(c, x, y, a, b, f, w) { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fillStyle = f; c.fill(); if (w !== 0) line(c, w); }
  function rrect(c, x, y, w, h, r, f, lw) { K.draw.rr(c, x, y, w, h, r); c.fillStyle = f; c.fill(); if (lw !== 0) line(c, lw); }

  // 걷는 몸. 옷 색, 머리 모양, 손에 든 것으로 누구인지 구분된다. face는 1이면 오른쪽
  const looks = {
    person: (c, e, s, f) => { const w = Math.sin(e.step) * 6; rrect(c, -9 + w * .5, 8, 8, 15, 3, K.shade(f, -60), 3); rrect(c, 1 - w * .5, 8, 8, 15, 3, K.shade(f, -60), 3); rrect(c, -13, -12, 26, 24, 8, f); c.fillStyle = K.shade(f, 28); c.fillRect(-10, -4, 20, 4); oval(c, 0, -22, 12, 12, col(e.skin, '#e2b48c')); c.fillStyle = K.shade(f, -35); c.beginPath(); c.arc(0, -24, 12, Math.PI, TAU); c.fill(); line(c); if (e.hat === 'cap') rrect(c, 2, -27, 16, 5, 2, K.shade(f, -35)); if (e.hat === 'horn') { c.beginPath(); c.moveTo(-10, -30); c.lineTo(-14, -42); c.lineTo(-3, -34); c.moveTo(10, -30); c.lineTo(14, -42); c.lineTo(3, -34); c.fillStyle = '#efe2c4'; c.fill(); line(c); } c.fillStyle = INK; c.fillRect(3, -22, 3, 5); c.fillRect(9, -22, 3, 5); oval(c, 14, 0 + w * .4, 5, 5, col(e.skin, '#e2b48c')); },
    beast: (c, e, s, f) => { const w = Math.sin(e.step) * 5; [-12, -3, 6, 14].forEach((x, i) => rrect(c, x - 3, 6 + (i % 2 ? w : -w) * .6, 6, 13, 3, K.shade(f, -45), 3)); rrect(c, -20, -12, 38, 22, 11, f); oval(c, 19, -12, 12, 10, f); c.beginPath(); c.moveTo(12, -20); c.lineTo(14, -31); c.lineTo(21, -21); c.fillStyle = K.shade(f, -30); c.fill(); line(c); c.fillStyle = INK; c.fillRect(20, -15, 4, 5); c.beginPath(); c.moveTo(23, -6); c.lineTo(26, -1); c.lineTo(29, -7); c.fillStyle = '#fffaf0'; c.fill(); line(c, 2); c.beginPath(); c.moveTo(-19, -5); c.quadraticCurveTo(-32, -14 + w, -28, -22 + w); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); },
    bug: (c, e, s, f) => { const w = Math.sin(e.step * 1.4) * 4; c.lineWidth = 4; c.strokeStyle = INK; [-9, 0, 9].forEach((x, i) => { c.beginPath(); c.moveTo(x, 0); c.lineTo(x - 7 + (i % 2 ? w : -w), 17); c.moveTo(x, 0); c.lineTo(x + 7 + (i % 2 ? -w : w), 17); c.stroke(); }); oval(c, -3, -3, 19, 14, f); c.beginPath(); c.moveTo(-3, -17); c.lineTo(-3, 11); line(c, 3); [[-11, -7], [5, 2], [-9, 4]].forEach(p => oval(c, p[0], p[1], 3, 3, K.shade(f, -50), 0)); oval(c, 16, -4, 8, 8, K.shade(f, -40)); c.fillStyle = '#fffaf0'; c.fillRect(17, -8, 4, 4); },
    robot: (c, e, s, f) => { const w = Math.sin(e.step) * 4; rrect(c, -14, 9 + w * .5, 11, 10, 2, '#565a60', 3); rrect(c, 3, 9 - w * .5, 11, 10, 2, '#565a60', 3); rrect(c, -17, -16, 34, 27, 5, f); rrect(c, -4, -9, 17, 10, 3, INK, 0); c.fillStyle = '#ffe08a'; c.fillRect(0, -7, 4, 5); c.fillRect(7, -7, 4, 5); c.beginPath(); c.moveTo(0, -16); c.lineTo(0, -27); line(c, 4); oval(c, 0, -29, 4, 4, '#ffe08a'); },
    ghost: (c, e, s, f) => { const w = Math.sin(e.step * .7) * 3; c.beginPath(); c.moveTo(-16, 16 + w); c.lineTo(-16, -8); c.arc(0, -8, 16, Math.PI, 0); c.lineTo(16, 16 - w); c.lineTo(8, 9 + w); c.lineTo(0, 17); c.lineTo(-8, 9 - w); c.closePath(); c.fillStyle = f; c.fill(); line(c); oval(c, 3, -9, 3, 5, INK, 0); oval(c, 11, -9, 3, 5, INK, 0); },
    car: (c, e, s, f) => { rrect(c, -22, -6, 44, 17, 5, f); rrect(c, -12, -17, 23, 13, 4, '#b9d3d8'); oval(c, -12, 12, 6, 6, '#33343a'); oval(c, 13, 12, 6, 6, '#33343a'); c.fillStyle = '#ffe08a'; c.fillRect(17, -2, 5, 5); }
  };
  const floors = {
    grass: (c, x, y, r, f) => { c.strokeStyle = K.shade(f, r > .5 ? -16 : 14); c.lineWidth = 3; c.beginPath(); [-5, 0, 5].forEach(i => { c.moveTo(x + i, y); c.lineTo(x + i * 1.8, y - 9 - r * 5); }); c.stroke(); },
    stones: (c, x, y, r, f) => { c.fillStyle = K.shade(f, -14); c.beginPath(); c.ellipse(x, y, 9 + r * 15, 6 + r * 8, r * 3, 0, TAU); c.fill(); c.fillStyle = K.shade(f, 12); c.beginPath(); c.ellipse(x - 2, y - 3, 6 + r * 11, 3 + r * 5, r * 3, 0, TAU); c.fill(); },
    cracks: (c, x, y, r, f) => { c.strokeStyle = K.shade(f, -20); c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 14 * r + 6, y + 9); c.lineTo(x + 22, y + 4 + r * 20); c.moveTo(x + 14 * r + 6, y + 9); c.lineTo(x + 4, y + 22); c.stroke(); },
    tiles: (c, x, y, r, f) => { c.fillStyle = K.shade(f, r > .5 ? -9 : 7); c.fillRect(Math.floor(x / 64) * 64, Math.floor(y / 64) * 64, 62, 62); },
    waves: (c, x, y, r, f) => { c.strokeStyle = K.shade(f, 18); c.lineWidth = 4; c.beginPath(); const s = Math.sin(K.time * 1.5 + r * 9) * 5; c.moveTo(x - 16, y + s); c.quadraticCurveTo(x - 8, y - 8 + s, x, y + s); c.quadraticCurveTo(x + 8, y - 8 + s, x + 16, y + s); c.stroke(); }
  };
  const hash = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };

  K.swarm = function (o) {
    o = o || {}; const pal = K.pal, place = o.place || {}, floorC = col(place.floor, K.mix(pal[0], '#cbb98f', .35)), popC = col(place.accent, pal[2]), level = { easy: .75, normal: 1, hard: 1.3 }[o.level] || 1;
    const bossAt = K.clamp(Number(o.bossAt) || 80, 30, 200), hero = Object.assign({ look: 'person', color: pal[1], speed: 128, hp: 100 }, o.hero);
    const types = (o.enemies && o.enemies.length ? o.enemies : [{ name: 'A' }]).map(e => Object.assign({ look: 'bug', color: '#8a5a44', hp: 22, speed: 66, damage: 9, style: 'chase', size: 1, from: 0, xp: 1 }, e)), mobs = types.filter(t => t.style !== 'boss'), bossT = types.find(t => t.style === 'boss');
    const weapons = o.weapons && o.weapons.length ? o.weapons : [{ name: '1', kind: 'bolt' }], perks = o.perks || [], skill = Object.assign({ name: L.skill, kind: 'blast' }, o.skill);
    const S = { state: 'menu', x: 0, y: 0, dir: -Math.PI / 2, hp: 100, max: 100, t: 0, lv: 1, xp: 0, need: 5, kills: 0, combo: 0, comboT: 0, score: 0, charge: 1, own: [], power: 1, haste: 1, speed: 1, magnet: 70, regen: 0, inv: 0, slow: 0, dash: 0, spawn: 0, flash: 0, boss: null, stop: 0, step: 0 };
    let foes = [], shots = [], orbs = [], fx = [], G = null, run = null, big = null, hist = [];
    const sx = x => x - S.cx + K.w / 2, sy = y => y - S.cy + K.h * .47;

    const add = w => { const have = S.own.find(x => x.w === w); if (have) { have.lv++; } else S.own.push({ w, lv: 1, cd: .2, a: 0 }); };
    const shout = (a, b) => { big = { a: K.clean(a), b: K.clean(b || ''), t: 1.9 }; K.log('SHOUT ' + a + ' ' + (b || '')); };
    const near = (x, y, max, skip) => { let best = null, d = max || 9e9; foes.forEach(e => { if (e.dead || (skip && skip.includes(e))) return; const q = Math.hypot(e.x - x, e.y - y); if (q < d) { d = q; best = e; } }); return best; };
    function put(d, x, y) { if (x == null) { const a = R() < .55 ? S.dir + (R() - .5) * 1.7 : R() * TAU, r = Math.hypot(K.w, K.h) * .55 + 30; x = S.x + Math.cos(a) * r; y = S.y + Math.sin(a) * r; } const grow = 1 + S.t / 110, e = { d, x, y, hp: d.hp * (d.style === 'boss' ? 1 : grow) * (.7 + .3 * level), step: R() * 6, t: R() * 2, state: 'go', hurt: 0, kx: 0, ky: 0, face: 1, size: d.size * (d.style === 'boss' ? 2.4 : 1), skin: d.skin, hat: d.hat }; e.max = e.hp; foes.push(e); return e; }
    function hit(e, d, x, y, k) {
      if (!e || e.dead) return; const crit = R() < .12; d *= S.power * (crit ? 2 : 1); e.hp -= d; e.hurt = 1; const a = Math.atan2(e.y - y, e.x - x), f = (k == null ? 90 : k) / (e.size * e.size); e.kx += Math.cos(a) * f; e.ky += Math.sin(a) * f; if (fx.length < 60) fx.push({ s: String(Math.round(d)), x: e.x + (R() - .5) * 14, y: e.y - 24 * e.size, t: .6, c: crit ? popC : '#fffaf0', z: crit ? 24 : 16 });
      if (e.hp <= 0) kill(e);
    }
    function kill(e) {
      e.dead = true; S.kills++; S.combo++; S.comboT = 2.2; S.score += Math.round((e.d.score || 10 * e.size) * (1 + Math.min(2, S.combo / 25))); K.fx.burst(sx(e.x), sy(e.y), col(e.d.color, pal[1]), e.d.style === 'boss' ? 60 : 7); if (S.kills % 3 === 0) pop(320, 90);
      for (let i = 0; i < (e.d.style === 'boss' ? 0 : e.d.xp); i++) orbs.push({ x: e.x + (R() - .5) * 20, y: e.y + (R() - .5) * 20, heal: R() < .025 }); if (e.d.style === 'split') for (let i = 0; i < 2; i++) { const b = put(Object.assign({}, e.d, { style: 'chase', size: e.d.size * .62, hp: e.d.hp * .4, speed: e.d.speed * 1.35, xp: 1 }), e.x + (i ? 16 : -16), e.y); b.kx = i ? 160 : -160; }
      S.charge = Math.min(1, S.charge + 1 / (skill.kills || 28)); if (o.onKill) o.onKill(e, api);
      if (e === S.boss) { K.fx.shake(10); foes.forEach(x => { x.dead = true; }); G.set(G.target || 1); }
    }
    let ac = null; function pop(f, d) { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const q = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; q.type = 'triangle'; q.frequency.setValueAtTime(f + R() * 60, t); q.frequency.exponentialRampToValueAtTime(d, t + .09); g.gain.setValueAtTime(.09, t); g.gain.exponentialRampToValueAtTime(.001, t + .09); q.connect(g); g.connect(ac.destination); q.start(t); q.stop(t + .1); } catch (e) {} }
    function harm(d, from) { if (S.inv > 0 || S.state !== 'play') return; S.hp -= d * (.7 + .3 * level); S.inv = .7; S.flash = 1; K.fx.shake(6); K.sfx.hit(' '); K.log('PLAYER HIT hp ' + Math.round(S.hp)); if (o.onHurt) o.onHurt(d, api); if (S.hp <= 0) { S.hp = 0; over(false); } }

    // ---------- 무기 ----------
    function useWeapon(w, dt) {
      const k = w.w, n = w.lv, dm = (Number(k.damage) || 12) * (1 + (n - 1) * .35), every = (Number(k.every) || 1) / (S.haste * (1 + (n - 1) * .1)); w.a += dt * (Number(k.spin) || 3);
      if (typeof k.use === 'function') { if ((w.cd -= dt) <= 0) { w.cd = every; k.use(api, n); } return; }
      if (k.kind === 'orbit') { const m = 1 + n, r = Number(k.range) || 74; for (let i = 0; i < m; i++) { const x = S.x + Math.cos(w.a + i * TAU / m) * r, y = S.y + Math.sin(w.a + i * TAU / m) * r; foes.forEach(e => { if (!e.dead && Math.hypot(e.x - x, e.y - y) < 17 + 13 * e.size && !(e.orb > S.t)) { e.orb = S.t + .35; hit(e, dm, S.x, S.y, 130); } }); } return; }
      if ((w.cd -= dt) > 0) return; w.cd = every;
      if (k.kind === 'wave') { const r = (Number(k.range) || 120) + n * 12; shots.push({ kind: 'wave', x: S.x, y: S.y, a: S.dir, r, t: .22, c: col(k.color, popC) }); foes.forEach(e => { if (!e.dead && Math.hypot(e.x - S.x, e.y - S.y) < r + 10 * e.size && Math.abs(turnTo(S.dir, Math.atan2(e.y - S.y, e.x - S.x))) < .95) hit(e, dm, S.x, S.y, 220); }); pop(170, 420); }
      else if (k.kind === 'mine') { shots.push({ kind: 'mine', x: S.x - Math.cos(S.dir) * 22, y: S.y - Math.sin(S.dir) * 22, t: 9, arm: .4, d: dm, r: 62 + n * 9, c: col(k.color, popC) }); }
      else if (k.kind === 'chain') { let from = { x: S.x, y: S.y }, seen = []; for (let i = 0; i < 2 + n; i++) { const e = near(from.x, from.y, i ? 130 : 250, seen); if (!e) break; seen.push(e); shots.push({ kind: 'arc', x: from.x, y: from.y, x2: e.x, y2: e.y, t: .16, c: col(k.color, popC) }); from = { x: e.x, y: e.y }; hit(e, dm, from.x, from.y, 20); } if (seen.length) pop(900, 200); else w.cd = .2; }
      else { const e = near(S.x, S.y, 330); if (!e) { w.cd = .15; return; } const a = Math.atan2(e.y - S.y, e.x - S.x), m = Math.min(5, n); for (let i = 0; i < m; i++) { const b = a + (i - (m - 1) / 2) * .17; shots.push({ kind: 'bolt', x: S.x, y: S.y - 8, vx: Math.cos(b) * 400, vy: Math.sin(b) * 400, a: b, t: 1.1, d: dm, hit: [], pierce: (Number(k.pierce) || 0) + (n > 3 ? 1 : 0), c: col(k.color, popC) }); } pop(640, 240); }
    }
    function useSkill() {
      if (S.charge < 1) { K.sfx.click(L.cool); return; } S.charge = 0; K.sfx.power(skill.name); K.log('SKILL ' + skill.name); if (o.onSkill) o.onSkill(api); if (typeof skill.use === 'function') return skill.use(api);
      if (skill.kind === 'dash') { S.dash = .55; S.inv = 1; } else if (skill.kind === 'slow') S.slow = 5; else if (skill.kind === 'heal') { S.hp = Math.min(S.max, S.hp + S.max * .45); } else { shots.push({ kind: 'ring', x: S.x, y: S.y, r: 10, t: .5, c: popC }); K.fx.shake(8); foes.forEach(e => { if (Math.hypot(e.x - S.x, e.y - S.y) < 270) hit(e, 70 * (skill.power || 1), S.x, S.y, 420); }); shots = shots.filter(s => s.kind !== 'foe'); }
    }

    // ---------- 레벨업 ----------
    async function levelUp() {
      S.state = 'pick'; const r = run; S.lv++; S.xp = Math.max(0, S.xp - S.need); S.need = Math.round(5 + S.lv * 3.4); K.sfx.power(L.lv + ' ' + S.lv);
      const pool = weapons.map(w => { const h = S.own.find(x => x.w === w); return h && h.lv >= 5 ? null : { name: w.name + (h ? ' ' + (h.lv + 1) : ''), text: h ? (w.next || w.text || '') : (w.text || ''), do: () => add(w) }; }).filter(Boolean).concat(perks.map(p => ({ name: p.name, text: p.text || '', do: () => { if (typeof p.use === 'function') p.use(api); const q = p.give || {}; S.power *= 1 + (q.power || 0); S.haste *= 1 + (q.haste || 0); S.speed *= 1 + (q.speed || 0); S.magnet *= 1 + (q.magnet || 0); S.regen += q.regen || 0; if (q.hp) { S.max += q.hp; S.hp += q.hp; } if (q.heal) S.hp = Math.min(S.max, S.hp + q.heal); } })));
      const cards = []; while (cards.length < 3 && pool.length) cards.push(pool.splice(K.randi(0, pool.length - 1), 1)[0]); if (!cards.length) { S.state = 'play'; return; }
      const i = await K.choose({ title: L.up, sub: L.lv + ' ' + S.lv, cards }); if (r !== run) return; cards[i].do(); K.log('LEVEL ' + S.lv + ' ' + cards[i].name); S.inv = 1; S.state = 'play'; hud();
    }
    function hud() { const l = Math.max(0, Math.ceil(bossAt - S.t)); K.hud([{ label: L.lv, value: S.lv }, { label: L.kills, value: S.kills }, S.boss ? { label: K.clean(S.boss.d.name), value: Math.max(0, Math.ceil(100 * S.boss.hp / S.boss.max)) + '%' } : { label: L.left1, value: Math.floor(l / 60) + ':' + String(l % 60).padStart(2, '0') }]); }
    async function over(won) { if (S.state === 'over') return; S.state = 'over'; run = {}; if (G.stop) G.stop(); won ? K.sfx.win() : K.sfx.lose(); if (won) S.score += 500 + Math.round(S.hp * 5); await new Promise(r => setTimeout(r, 500)); await K.screen({ title: won ? K.t.win : K.t.lose, sub: L.kills + ' ' + S.kills + '   ' + L.lv + ' ' + S.lv, score: S.score, best: K.best(S.score), color: pal[1] }); play(); }
    function play() {
      run = {}; foes = []; shots = []; orbs = []; fx = []; hist = []; big = null; Object.assign(S, { x: 0, y: 0, cx: 0, cy: 0, dir: -Math.PI / 2, max: hero.hp, hp: hero.hp, t: 0, lv: 1, xp: 0, need: 5, kills: 0, combo: 0, comboT: 0, score: 0, charge: 1, own: [], power: 1, haste: 1, speed: 1, magnet: 70, regen: 0, inv: 0, slow: 0, dash: 0, spawn: 0, flash: 0, boss: null, bossed: false, event: 0, state: 'play' });
      add(weapons[0]); hud(); G = K.goal({ text: o.goal || '', target: 1, unit: '', time: 0, stages: [], win: () => over(true), lose: () => over(false) }); G.target = 1; K.hint(L.auto, 3); for (let i = 0; i < 7; i++) put(mobs[0] || types[0]); if (o.onStart) o.onStart(api);
    }
    const api = { state: S, get enemies() { return foes.filter(e => !e.dead); }, hurt: (e, d) => hit(e, d / S.power, S.x, S.y), spawn: (n, x, y) => put(typeof n === 'number' ? types[n] || types[0] : types.find(t => t.name === n) || types[0], x, y), near: r => near(S.x, S.y, r), heal: n => { S.hp = Math.min(S.max, S.hp + n); }, slow: s => { S.slow = s; }, charge: n => { S.charge = Math.min(1, S.charge + n); }, say: shout, xp: n => { S.xp += n; }, shot: (a, p) => { p = p || {}; shots.push({ kind: 'bolt', x: S.x, y: S.y, vx: Math.cos(a) * (p.speed || 400), vy: Math.sin(a) * (p.speed || 400), a, t: p.life || 1.1, d: p.damage || 12, hit: [], pierce: p.pierce || 0, c: col(p.color, popC) }); }, blast: (x, y, r, d) => { shots.push({ kind: 'ring', x, y, r: 6, max: r, t: .4, c: popC }); foes.forEach(e => { if (Math.hypot(e.x - x, e.y - y) < r) hit(e, d, x, y, 200); }); }, burst: (x, y, c2, n) => K.fx.burst(sx(x), sy(y), c2 || popC, n || 14) };
    K.game = api;
    K.bot = () => { let ax = 0, ay = 0; foes.forEach(e => { const dx = S.x - e.x, dy = S.y - e.y, d = Math.hypot(dx, dy) || 1; if (d < 170) { ax += dx / d * (170 - d) / 50; ay += dy / d * (170 - d) / 50; } }); shots.forEach(s => { if (s.kind === 'foe') { const dx = S.x - s.x, dy = S.y - s.y, d = Math.hypot(dx, dy) || 1; if (d < 110) { ax += dx / d * 2; ay += dy / d * 2; } } }); const q = orbs.slice().sort((a, b) => Math.hypot(a.x - S.x, a.y - S.y) - Math.hypot(b.x - S.x, b.y - S.y))[0]; if (q) { const d = Math.hypot(q.x - S.x, q.y - S.y) || 1; ax += (q.x - S.x) / d * 1.5; ay += (q.y - S.y) / d * 1.5; } if (S.charge >= 1 && foes.length > 9) return ' '; if (!ax && !ay) return ''; const d = turnTo(S.dir, Math.atan2(ay, ax)); return d > .15 ? 'ArrowRight' : d < -.15 ? 'ArrowLeft' : ''; };

    function moveFoe(e, dt) {
      const d = e.d, dx = S.x - e.x, dy = S.y - e.y, l = Math.hypot(dx, dy) || 1; e.t += dt; e.hurt = Math.max(0, e.hurt - dt * 6); e.face = dx > 0 ? 1 : -1; let v = d.speed * (1 + S.t / 260), a = Math.atan2(dy, dx); e.x += e.kx * dt; e.y += e.ky * dt; e.kx *= 1 - Math.min(1, dt * 7); e.ky *= 1 - Math.min(1, dt * 7);
      if (o.think && o.think(e, dt, api) === true) return;
      if (d.style === 'charge') { if (e.state === 'go' && l < 230 && e.t > 1.6) { e.state = 'aim'; e.t = 0; e.a = a; } if (e.state === 'aim') { v = 0; if (e.t < .6) e.a = a; if (e.t > .95) { e.state = 'run'; e.t = 0; } } if (e.state === 'run') { a = e.a; v = 380; if (e.t > .65) { e.state = 'go'; e.t = 0; } } }
      if (d.style === 'shoot') { if (l < 210) v = -d.speed * .5; else if (l < 260) v = 0; if (e.t > 2.6 && l < 340) { e.state = 'aim'; v = 0; if (e.t > 3.4) { e.state = 'go'; e.t = 0; spit(e, a); } } }
      if (d.style === 'boss') {
        const rage = e.hp < e.max * .5; if (e.state === 'go' && e.t > (rage ? 1.7 : 2.4)) { e.state = 'aim'; e.t = 0; e.n = ((e.n || 0) + 1) % 3; e.a = a; }
        if (e.state === 'aim') { v = 0; if (e.n === 1 && e.t < .7) e.a = a; if (e.t > 1.05) { e.t = 0; if (e.n === 0) { const m = rage ? 16 : 11; for (let i = 0; i < m; i++) spit(e, i * TAU / m + e.step, .75); e.state = 'go'; } else if (e.n === 1) e.state = 'run'; else { for (let i = 0; i < (rage ? 6 : 4); i++) put(mobs[K.randi(0, mobs.length - 1)] || types[0], e.x + (R() - .5) * 120, e.y + (R() - .5) * 120); e.state = 'go'; } K.fx.shake(4); } }
        if (e.state === 'run') { a = e.a; v = rage ? 470 : 400; if (e.t > .8) { e.state = 'go'; e.t = 0; } }
      }
      e.x += Math.cos(a) * v * dt; e.y += Math.sin(a) * v * dt; e.step += dt * (4 + Math.abs(v) * .07); const rr = 12 * e.size + 9; if (l < rr) harm(d.damage * (e.state === 'run' ? 1.4 : 1), e); if (l > Math.hypot(K.w, K.h) * 1.15 && d.style !== 'boss') { e.x = S.x + dx * .8; e.y = S.y + dy * .8; }
    }
    const spit = (e, a, k) => shots.push({ kind: 'foe', x: e.x, y: e.y, vx: Math.cos(a) * 170 * (k || 1), vy: Math.sin(a) * 170 * (k || 1), t: 4.5, d: e.d.damage, near: 0 });

    function update(dt) {
      K.busy = S.state !== 'play'; if (big && (big.t -= dt) <= 0) big = null; S.flash = Math.max(0, S.flash - dt * 2.5); for (let i = fx.length - 1; i >= 0; i--) if ((fx[i].t -= dt) <= 0) fx.splice(i, 1);
      if (S.state !== 'play') { if (S.state !== 'pick') K.pressed('Space'); return; }
      S.t += dt; ['inv', 'slow', 'dash'].forEach(k => { S[k] = Math.max(0, S[k] - dt); }); const wd = S.slow > 0 ? dt * .35 : dt; if ((S.comboT -= dt) < 0) S.combo = 0; S.hp = Math.min(S.max, S.hp + S.regen * dt);
      const turn = (K.down('ArrowRight') ? 1 : 0) - (K.down('ArrowLeft') ? 1 : 0); S.dir += turn * 3.3 * dt; const v = hero.speed * S.speed * (S.dash > 0 ? 3.6 : 1); S.x += Math.cos(S.dir) * v * dt; S.y += Math.sin(S.dir) * v * dt; S.step += dt * 11; S.cx = K.lerp(S.cx, S.x + Math.cos(S.dir) * 34, Math.min(1, dt * 5)); S.cy = K.lerp(S.cy, S.y + Math.sin(S.dir) * 34, Math.min(1, dt * 5));
      if (S.dash > 0) foes.forEach(e => { if (!e.dead && Math.hypot(e.x - S.x, e.y - S.y) < 40 && !(e.orb > S.t)) { e.orb = S.t + .4; hit(e, 60, S.x, S.y, 300); } });
      if (K.pressed('Space')) useSkill(); S.own.forEach(w => useWeapon(w, dt));
      // 적 내보내기: 파도처럼 몰려왔다가 숨 돌릴 틈이 생긴다
      const live = foes.length, tide = .65 + .5 * Math.sin(S.t / 7), cap = Math.min(70, 12 + S.t * .55) * (S.boss ? .35 : 1) * (.8 + .2 * level); if ((S.spawn -= dt) <= 0 && live < cap) { S.spawn = Math.max(.12, (.95 - S.t * .006) / Math.max(.45, tide * level)); const ok = mobs.filter(m => m.from <= S.t); const d = R() < .4 ? ok[ok.length - 1] : K.pick(ok.length ? ok : mobs.length ? mobs : types); if (d) put(d); }
      (o.events || []).forEach((ev, i) => { if (S.event === i && S.t >= ev.at) { S.event++; shout(ev.say || '', ev.sub); if (ev.spawn) (Array.isArray(ev.spawn) ? ev.spawn : [ev.spawn]).forEach(n => api.spawn(n)); if (ev.ring != null) for (let k = 0; k < 14; k++) api.spawn(ev.ring, S.x + Math.cos(k * TAU / 14) * 270, S.y + Math.sin(k * TAU / 14) * 270); if (ev.use) ev.use(api); } });
      if (!S.bossed && S.t >= bossAt) { S.bossed = true; S.boss = put(bossT || Object.assign({}, types[types.length - 1], { style: 'boss', hp: 900, damage: 18, name: L.boss })); shout(S.boss.d.name, S.boss.d.say || L.boss); K.sfx.lose(' '); }
      foes.forEach(e => { if (!e.dead) moveFoe(e, wd); }); for (let i = 0; i < foes.length; i++) for (let j = i + 1; j < Math.min(foes.length, i + 9); j++) { const a = foes[i], b = foes[j], dx = b.x - a.x, dy = b.y - a.y, m = 12 * (a.size + b.size), l = Math.hypot(dx, dy) || 1; if (l < m) { const q = (m - l) / l * .25; a.x -= dx * q; a.y -= dy * q; b.x += dx * q; b.y += dy * q; } }
      shots.forEach(s => {
        const q = s.kind === 'foe' ? wd : dt; s.t -= q; if (s.vx != null) { s.x += s.vx * q; s.y += s.vy * q; }
        if (s.kind === 'bolt') foes.forEach(e => { if (s.t > 0 && !e.dead && !s.hit.includes(e) && Math.hypot(e.x - s.x, e.y - s.y) < 8 + 14 * e.size) { s.hit.push(e); hit(e, s.d, s.x - s.vx, s.y - s.vy); if (s.pierce-- <= 0) s.t = 0; } });
        else if (s.kind === 'mine') { s.arm -= dt; const e = near(s.x, s.y, 34); if ((s.arm <= 0 && e) || s.t <= 0) { s.t = 0; api.blast(s.x, s.y, s.r, s.d); pop(120, 45); } }
        else if (s.kind === 'ring') s.r += (s.max || 270) / .4 * dt;
        else if (s.kind === 'foe') { const l = Math.hypot(s.x - S.x, s.y - S.y); if (l < 15) { s.t = 0; harm(s.d); } else if (l < 30 && !s.near && S.inv <= 0) { s.near = 1; S.score += 25; S.charge = Math.min(1, S.charge + .06); fx.push({ s: L.near + ' +25', x: S.x, y: S.y - 42, t: .8, c: popC, z: 17 }); } }
      });
      shots = shots.filter(s => s.t > 0); foes = foes.filter(e => !e.dead);
      orbs = orbs.filter(q => { const l = Math.hypot(q.x - S.x, q.y - S.y); if (l < S.magnet) { const p = Math.min(l, (190 + (S.magnet - l) * 6) * dt); q.x += (S.x - q.x) / l * p; q.y += (S.y - q.y) / l * p; } if (l < 20) { if (q.heal) { S.hp = Math.min(S.max, S.hp + 20); K.sfx.coin('+20'); } else { S.xp++; S.score += 2; if (S.xp % 2) pop(880, 1250); } return false; } return l < 900; });
      if (S.state === 'play' && S.xp >= S.need) levelUp(); S.hudT = (S.hudT || 0) - dt; if (S.hudT <= 0) { S.hudT = .25; hud(); } if (o.update) o.update(dt, api);
    }

    function body(c, e, look, color, x, y, size, face, draw) { c.save(); c.translate(x, y); c.fillStyle = 'rgba(29,27,24,.28)'; c.beginPath(); c.ellipse(0, 21 * size, 17 * size, 6 * size, 0, 0, TAU); c.fill(); c.scale(face * size, size); c.translate(0, -Math.abs(Math.sin(e.step)) * 3); if (e.hurt > 0) c.scale(1 + e.hurt * .16, 1 - e.hurt * .12); if (typeof draw === 'function') { try { draw(c, e, api); } catch (x2) { if (!o._bad) { o._bad = 1; setTimeout(() => { throw x2; }); } } } else (looks[look] || looks.bug)(c, e, size, e.hurt > .5 ? '#fffaf0' : color); c.restore(); }
    function draw(c) {
      if (S.cx == null) { S.cx = S.cy = 0; } c.fillStyle = floorC; c.fillRect(-20, -20, K.w + 40, K.h + 40); const fl = floors[place.pattern] || floors.stones, cell = place.pattern === 'tiles' ? 64 : 84, x0 = Math.floor((S.cx - K.w / 2) / cell) - 1, y0 = Math.floor((S.cy - K.h * .47) / cell) - 1;
      c.save(); c.translate(K.w / 2 - S.cx, K.h * .47 - S.cy); const props = [];
      for (let i = x0; i < x0 + K.w / cell + 3; i++) for (let j = y0; j < y0 + K.h / cell + 3; j++) { const r = hash(i, j); if (r > .35) fl(c, i * cell + (place.pattern === 'tiles' ? 4 : r * 60), j * cell + (place.pattern === 'tiles' ? 4 : hash(j, i) * 60), r, floorC); const q = hash(i + 91, j - 37); if (q > .93 && (Math.abs(i) > 1 || Math.abs(j) > 1)) props.push({ x: i * cell, y: j * cell, r: q }); }
      props.forEach(p => { if (typeof place.prop === 'function') { c.save(); c.translate(p.x, p.y); try { place.prop(c, (p.r - .93) / .07); } catch (e) {} c.restore(); } else K.draw.rock(c, p.x, p.y, 40, K.shade(floorC, -34)); });
      if (o.drawGround) o.drawGround(c, api);
      orbs.forEach(q => { const b = Math.sin(K.time * 5 + q.x) * 2; if (q.heal) { c.fillStyle = INK; c.fillRect(q.x - 10, q.y - 10 + b, 20, 20); c.fillStyle = '#e8574a'; c.fillRect(q.x - 3, q.y - 7 + b, 6, 14); c.fillRect(q.x - 7, q.y - 3 + b, 14, 6); } else { c.beginPath(); c.moveTo(q.x, q.y - 8 + b); c.lineTo(q.x + 6, q.y + b); c.lineTo(q.x, q.y + 8 + b); c.lineTo(q.x - 6, q.y + b); c.closePath(); c.fillStyle = popC; c.fill(); line(c, 2.5); } });
      shots.forEach(s => { if (s.kind === 'mine') { oval(c, s.x, s.y, 11, 9, s.c); oval(c, s.x, s.y - 3, 4, 3, INK, 0); } else if (s.kind === 'ring') { c.beginPath(); c.arc(s.x, s.y, s.r, 0, TAU); c.globalAlpha = Math.min(1, s.t * 3); c.strokeStyle = s.c; c.lineWidth = 14; c.stroke(); c.globalAlpha = 1; } });
      // 위험 표시: 돌진할 길과 쏠 방향을 미리 보여 준다
      foes.forEach(e => { if (e.state !== 'aim') return; const run2 = e.d.style === 'charge' || (e.d.style === 'boss' && e.n === 1); c.fillStyle = 'rgba(214,64,48,.32)'; if (run2) { c.save(); c.translate(e.x, e.y + 8); c.rotate(e.a); c.fillRect(0, -14 * e.size, e.d.style === 'boss' ? 330 : 240, 28 * e.size); c.restore(); } else { c.beginPath(); c.arc(e.x, e.y + 8, (26 + e.t * 14) * e.size, 0, TAU); c.fill(); } });
      const all = foes.map(e => ({ y: e.y, f: () => { body(c, e, e.d.look, col(e.d.color, '#8a5a44'), e.x, e.y, e.size, e.face, e.d.draw); if (e.state === 'aim') K.draw.text(c, '!', e.x, e.y - 48 * e.size, { size: 26, color: '#ff6a5a', stroke: INK }); if (e.d.style === 'boss' || e.hp < e.max * .7) { const w = 30 * e.size; c.fillStyle = INK; c.fillRect(e.x - w / 2 - 2, e.y - 40 * e.size, w + 4, 7); c.fillStyle = '#e8574a'; c.fillRect(e.x - w / 2, e.y - 40 * e.size + 2, w * Math.max(0, e.hp / e.max), 3); } } }));
      if (S.state !== 'menu') all.push({ y: S.y, f: () => { if (S.inv > 0 && S.state === 'play' && Math.floor(K.time * 9) % 2) c.globalAlpha = .55; const face = Math.cos(S.dir) >= 0 ? 1 : -1; body(c, { step: S.step, hurt: 0, skin: hero.skin, hat: hero.hat, hero: true }, hero.look, col(hero.color, pal[1]), S.x, S.y, 1.12, face, hero.draw); c.globalAlpha = 1; c.save(); c.translate(S.x, S.y + 4); c.rotate(S.dir); c.beginPath(); c.moveTo(52, 0); c.lineTo(38, -9); c.lineTo(38, 9); c.closePath(); c.fillStyle = '#fffaf0'; c.fill(); line(c, 3); c.restore(); } });
      all.sort((a, b) => a.y - b.y).forEach(a => a.f());
      S.own.forEach(w => { if (w.w.kind === 'orbit') { const m = 1 + w.lv, r = Number(w.w.range) || 74; for (let i = 0; i < m; i++) { const a = w.a + i * TAU / m, x = S.x + Math.cos(a) * r, y = S.y + Math.sin(a) * r; if (typeof w.w.draw === 'function') { c.save(); c.translate(x, y); c.rotate(a); w.w.draw(c); c.restore(); } else { c.save(); c.translate(x, y); c.rotate(a * 2); rrect(c, -11, -5, 22, 10, 4, col(w.w.color, popC)); c.restore(); } } } });
      shots.forEach(s => { if (s.kind === 'bolt') { c.save(); c.translate(s.x, s.y); c.rotate(s.a); rrect(c, -10, -4, 20, 8, 4, s.c); c.restore(); } else if (s.kind === 'foe') { oval(c, s.x, s.y, 9, 9, '#e8574a'); oval(c, s.x - 2, s.y - 2, 3, 3, '#fffaf0', 0); } else if (s.kind === 'wave') { c.beginPath(); c.arc(s.x, s.y, s.r * (1.1 - s.t * 2), s.a - .95, s.a + .95); c.strokeStyle = INK; c.lineWidth = 20; c.stroke(); c.strokeStyle = s.c; c.lineWidth = 13; c.stroke(); } else if (s.kind === 'arc') { c.beginPath(); c.moveTo(s.x, s.y); for (let i = 1; i < 5; i++) c.lineTo(K.lerp(s.x, s.x2, i / 5) + (R() - .5) * 22, K.lerp(s.y, s.y2, i / 5) + (R() - .5) * 22); c.lineTo(s.x2, s.y2); c.strokeStyle = INK; c.lineWidth = 9; c.stroke(); c.strokeStyle = s.c; c.lineWidth = 4; c.stroke(); } });
      fx.forEach(f => K.draw.text(c, f.s, f.x, f.y - (.6 - f.t) * 46, { size: f.z, color: f.c, stroke: INK })); c.restore();
      if (S.slow > 0) { c.fillStyle = 'rgba(80,150,180,.16)'; c.fillRect(0, 0, K.w, K.h); } if (S.flash > 0 && !K.reduceMotion) { c.strokeStyle = 'rgba(206,48,36,' + S.flash * .7 + ')'; c.lineWidth = 34; c.strokeRect(0, 0, K.w, K.h); }
      if (o.drawOver) o.drawOver(c, api); if (S.state === 'menu') return;
      const by = K.h - 128; c.fillStyle = INK; c.fillRect(14, by, 140, 16); c.fillStyle = S.hp > S.max * .35 ? '#fffaf0' : '#ff6a5a'; c.fillRect(17, by + 3, 134 * S.hp / S.max, 10); c.fillStyle = INK; c.fillRect(0, 0, K.w, 6); c.fillStyle = popC; c.fillRect(0, 0, K.w * Math.min(1, S.xp / S.need), 6);
      const w = 128, x = K.w - w - 14; c.fillStyle = INK; c.fillRect(x, by - 5, w, 26); c.fillStyle = S.charge >= 1 ? popC : K.mix(popC, INK, .5); c.fillRect(x + 3, by - 2, (w - 6) * S.charge, 20); K.draw.text(c, skill.name, x + w / 2, by + 9, { size: 16, color: S.charge >= 1 ? K.ink(popC) : '#fffaf0' }); if (S.combo > 9) K.draw.text(c, S.combo + ' ' + L.combo, 18, by - 20, { size: 22, color: popC, stroke: INK, align: 'left' });
      if (S.boss && !S.boss.dead) { const bx = sx(S.boss.x), b2 = sy(S.boss.y); if (bx < 0 || bx > K.w || b2 < 60 || b2 > K.h - 130) { const a = Math.atan2(S.boss.y - S.y, S.boss.x - S.x); c.save(); c.translate(K.w / 2 + Math.cos(a) * K.w * .42, K.h * .47 + Math.sin(a) * K.h * .28); c.rotate(a); c.beginPath(); c.moveTo(16, 0); c.lineTo(-10, -13); c.lineTo(-10, 13); c.closePath(); c.fillStyle = '#ff6a5a'; c.fill(); line(c, 4); c.restore(); } }
      if (big) { c.globalAlpha = Math.min(1, big.t * 3); c.fillStyle = 'rgba(29,27,24,.82)'; const h = big.b ? 92 : 64, y = K.h * .2; c.fillRect(0, y, K.w, h); c.fillStyle = popC; c.fillRect(0, y, K.w, 5); K.draw.text(c, big.a, K.w / 2, y + 37, { size: Math.min(36, K.w * 1.5 / Math.max(5, big.a.length)), color: popC }); if (big.b) K.draw.text(c, big.b, K.w / 2, y + 70, { size: Math.min(19, K.w * 1.75 / big.b.length), color: '#fffaf0' }); c.globalAlpha = 1; }
    }
    K.init(); K.buttons([{ key: 'ArrowLeft', label: L.left }, { key: 'ArrowRight', label: L.right }, { key: 'Space', label: skill.name }]);
    S.cx = S.cy = 0; types.slice(0, 5).forEach((d, i) => { const e = put(d, (i - 2) * 66, -K.h * .3 + (i % 2) * 46); e.size = Math.min(1.7, e.size); e.face = i < 2 ? 1 : -1; });
    K.loop((sdt, dt) => { if (S.state === 'menu') foes.forEach(e => { e.step += dt * 5; }); update(sdt); }, draw);
    (async () => { await K.screen({ title: o.title, sub: o.sub || o.goal, controls: [['ArrowLeft', L.left], ['ArrowRight', L.right], ['Space', skill.name]], color: pal[1] }); play(); })();
    return api;
  };
})();
