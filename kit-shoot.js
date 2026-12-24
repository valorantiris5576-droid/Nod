// 총싸움 부품: K3.shooter({...}). kit3d.js 바로 뒤에 붙어서 같이 켜진다.
// 여기에는 조준, 엄폐, 라운드, 돈, 스킬처럼 손맛이 필요한 것만 있다.
// 세계, 적, 무기, 스킬, 대사, 특별 규칙은 게임마다 AI가 정해서 넣는다.
(function () {
  const T3 = THREE, V = (x, y, z) => new T3.Vector3(x, y, z), R = Math.random;
  const TX = {
    ko: { left: '왼쪽 조준', right: '오른쪽 조준', skill: '스킬', auto: '적을 겨누면 저절로 쏴요', round: '라운드', win: '라운드 승리', lose: '라운드 패배', head: '헤드샷', shop: '무엇을 살까?', keep: '아끼기', keepD: '돈을 모아 다음에 산다', armor: '방탄복', armorD: '방어 +50', last: '마지막 한 판', left1: '남은 적', cool: '충전 중', ready: '스킬 준비', agent: '누구로 싸울까?', reload: '장전', hold: '지켜라', boss: '대장 등장', multi: ['', '', '두 명 처치', '세 명 처치', '네 명 처치', '전원 처치'], fuel: '스킬 연료', fuelD: '스킬이 바로 충전된다', close: '조금만 더' },
    en: { left: 'Aim left', right: 'Aim right', skill: 'Skill', auto: 'You fire when you aim at an enemy', round: 'Round', win: 'Round won', lose: 'Round lost', head: 'Headshot', shop: 'What will you buy?', keep: 'Save', keepD: 'Keep the money for later', armor: 'Armor', armorD: '+50 armor', last: 'Last round', left1: 'Enemies', cool: 'Charging', ready: 'Skill ready', agent: 'Who will you play?', reload: 'Reload', hold: 'Hold', boss: 'The boss is here', multi: ['', '', 'Double', 'Triple', 'Quad', 'Team wiped'], fuel: 'Skill fuel', fuelD: 'Skill is ready at once', close: 'So close' },
    es: { left: 'Apuntar izq.', right: 'Apuntar der.', skill: 'Poder', auto: 'Disparas al apuntar a un enemigo', round: 'Ronda', win: 'Ronda ganada', lose: 'Ronda perdida', head: 'A la cabeza', shop: '¿Qué compras?', keep: 'Ahorrar', keepD: 'Guarda el dinero', armor: 'Chaleco', armorD: '+50 de armadura', last: 'Última ronda', left1: 'Enemigos', cool: 'Cargando', ready: 'Poder listo', agent: '¿Con quién juegas?', reload: 'Recarga', hold: 'Resiste', boss: 'Llega el jefe', multi: ['', '', 'Doble', 'Triple', 'Cuádruple', 'Equipo eliminado'], fuel: 'Carga', fuelD: 'El poder queda listo', close: 'Casi' },
    ja: { left: '左を狙う', right: '右を狙う', skill: 'スキル', auto: '敵を狙うと自動で撃つ', round: 'ラウンド', win: 'ラウンド勝利', lose: 'ラウンド敗北', head: 'ヘッドショット', shop: '何を買う？', keep: '貯金', keepD: 'お金を次に残す', armor: '防弾ベスト', armorD: '防御 +50', last: '最後の一戦', left1: '残りの敵', cool: 'チャージ中', ready: 'スキル準備完了', agent: '誰で戦う？', reload: 'リロード', hold: '守れ', boss: 'ボス登場', multi: ['', '', '2人撃破', '3人撃破', '4人撃破', '全員撃破'], fuel: 'スキル燃料', fuelD: 'すぐに使える', close: 'あと少し' }
  }[(window.ANYPLAY || {}).lang] || null;
  const L = TX || {};
  const HEX = /^#[0-9a-f]{6}$/i, col = (c, d) => HEX.test(c || '') ? c : d;

  // ---------- 소리 ----------
  let AC = null, buf = null;
  function noiseHit(f, d, vol, q) {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (!buf) { buf = AC.createBuffer(1, AC.sampleRate * .6, AC.sampleRate); const a = buf.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = R() * 2 - 1; }
      const s = AC.createBufferSource(), fl = AC.createBiquadFilter(), g = AC.createGain(), t = AC.currentTime;
      s.buffer = buf; fl.type = 'lowpass'; fl.frequency.setValueAtTime(f, t); fl.frequency.exponentialRampToValueAtTime(Math.max(80, f * .12), t + d); fl.Q.value = q || 1;
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
      s.connect(fl); fl.connect(g); g.connect(AC.destination); s.start(t); s.stop(t + d);
    } catch (e) {}
  }
  function beep(f, d, vol, to, type) {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime;
      o.type = type || 'triangle'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d);
    } catch (e) {}
  }
  const snd = {
    shot: w => { noiseHit(w.damage > 60 ? 2600 : 4200, w.damage > 60 ? .42 : .14, .32); beep(w.damage > 60 ? 130 : 210, .1, .2, 50, 'square'); },
    foe: () => noiseHit(1500, .22, .22), hurt: () => { noiseHit(500, .3, .5); beep(110, .25, .25, 50, 'sawtooth'); },
    head: () => { beep(1500, .12, .16, 2300); beep(2300, .2, .1); }, body: () => beep(700, .05, .1, 500), kill: () => { beep(520, .09, .14); setTimeout(() => beep(780, .14, .14), 70); },
    warn: () => beep(950, .07, .06, 1150, 'square'), skill: () => { beep(260, .4, .2, 1100, 'sawtooth'); noiseHit(3000, .5, .15); }, step: () => noiseHit(420, .07, .1)
  };

  // ---------- 모양 ----------
  function flat(color, o) { return new T3.MeshLambertMaterial(Object.assign({ color, flatShading: true }, o)); }
  function bx(w, h, d, m, x, y, z, p) { const b = new T3.Mesh(new T3.BoxGeometry(w, h, d), m); b.position.set(x || 0, y || 0, z || 0); b.castShadow = true; b.receiveShadow = true; if (p) p.add(b); return b; }
  function cy(a, b, h, n, m, x, y, z, p) { const c = new T3.Mesh(new T3.CylinderGeometry(a, b, h, n), m); c.position.set(x || 0, y || 0, z || 0); c.castShadow = true; c.receiveShadow = true; if (p) p.add(c); return c; }
  function rim(p, mat) { p.traverse(o => { if (o.isMesh && !o.userData.no && !o.userData.rim) { const h = new T3.Mesh(o.geometry, mat); h.userData.rim = 1; o.geometry.computeBoundingBox(); const s = o.geometry.boundingBox.getSize(V(0, 0, 0)); h.scale.set(1 + .05 / Math.max(.08, s.x), 1 + .05 / Math.max(.08, s.y), 1 + .05 / Math.max(.08, s.z)); o.userData.h = h; } }); const all = []; p.traverse(o => { if (o.userData.h) all.push(o); }); all.forEach(o => { o.add(o.userData.h); delete o.userData.h; }); }
  const RIM = new T3.MeshBasicMaterial({ color: '#ff4a3d', side: T3.BackSide });

  // 적 한 명. 색, 머리 모양, 덩치로 종류가 구분된다
  function agent(d) {
    const g = new T3.Group(), body = new T3.Group(); g.add(body);
    const coat = flat(col(d.color, '#b5483a')), dark = flat(K.shade(col(d.color, '#b5483a'), -45)), skin = flat(col(d.skin, '#c98f68')), black = flat('#22242a'), glow = new T3.MeshBasicMaterial({ color: col(d.eye, '#fff2b0') });
    const legs = [-1, 1].map(s => { const l = new T3.Group(); l.position.set(s * .15, .86, 0); bx(.2, .46, .24, dark, 0, -.23, 0, l); bx(.18, .42, .2, black, 0, -.62, 0, l); bx(.2, .1, .32, black, 0, -.81, .05, l); body.add(l); return l; });
    const top = new T3.Group(); top.position.y = .86; body.add(top);
    bx(.5, .2, .3, black, 0, .06, 0, top);
    cy(.36, .25, .56, 6, coat, 0, .42, 0, top).scale.z = .68;
    bx(.4, .3, .12, dark, 0, .45, .2, top); [-.12, 0, .12].forEach(x => bx(.09, .13, .06, black, x, .3, .28, top));
    const head = new T3.Group(); head.position.y = .9; top.add(head);
    cy(.09, .1, .12, 6, skin, 0, -.14, 0, head);
    bx(.27, .3, .29, skin, 0, .05, 0, head);
    const hat = d.hat || 'helmet';
    if (hat === 'helmet') { cy(.12, .22, .2, 8, coat, 0, .21, 0, head); bx(.32, .12, .04, black, 0, .08, .15, head); bx(.26, .05, .02, glow, 0, .08, .175, head).userData.no = 1; }
    else if (hat === 'hood') { const h = cy(.04, .27, .46, 6, dark, 0, .16, -.05, head); h.rotation.x = -.15; bx(.2, .05, .02, glow, 0, .06, .16, head).userData.no = 1; }
    else if (hat === 'cap') { cy(.17, .18, .13, 8, coat, 0, .23, 0, head); bx(.24, .03, .2, coat, 0, .18, .2, head); bx(.26, .09, .03, black, 0, .07, .15, head); }
    else if (hat === 'mask') { bx(.31, .34, .33, black, 0, .05, 0, head); [-.07, .07].forEach(x => bx(.07, .05, .02, glow, x, .09, .17, head).userData.no = 1); }
    else if (hat === 'robot') { bx(.36, .32, .34, coat, 0, .08, 0, head); cy(.01, .02, .26, 4, black, .1, .35, 0, head); bx(.24, .08, .02, glow, 0, .1, .18, head).userData.no = 1; }
    else { cy(.05, .2, .22, 7, dark, 0, .24, 0, head); bx(.2, .03, .02, black, 0, .08, .15, head); }
    const arms = new T3.Group(); arms.position.set(0, .56, 0); top.add(arms);
    [[-1, .34], [1, .2]].forEach(([s, r]) => { const a = bx(.14, .5, .16, coat, s * .3, -.1, .16, arms); a.rotation.x = -1.1; a.rotation.z = s * -r; });
    const gun = new T3.Group(); gun.position.set(0, -.08, .5); arms.add(gun);
    const long = d.style === 'sniper' ? 1.1 : d.style === 'rush' ? .4 : .7;
    bx(.07, .12, .34, black, 0, 0, 0, gun); bx(.04, .04, long, black, 0, .02, .1 + long / 2, gun); bx(.05, .18, .07, dark, 0, -.13, .02, gun); if (d.style === 'sniper') cy(.035, .035, .22, 6, dark, 0, .11, 0, gun).rotation.x = Math.PI / 2;
    const muzzle = new T3.Mesh(new T3.OctahedronGeometry(.16), new T3.MeshBasicMaterial({ color: '#ffd46b' })); muzzle.userData.no = 1; muzzle.position.set(0, .02, .2 + long); muzzle.visible = false; gun.add(muzzle);
    let plate = null; if (d.style === 'shield') { plate = bx(.85, 1.25, .07, flat(K.shade(col(d.color, '#b5483a'), 25)), 0, .28, .72, top); bx(.4, .1, .02, black, 0, .3, .05, plate).userData.no = 1; }
    rim(body, RIM);
    const s = d.style === 'boss' ? 1.55 : d.size || 1; g.scale.setScalar(s);
    return { g, body, top, head, legs, arms, muzzle, plate, scale: s };
  }

  const PROPS = {
    crate: (p, c) => { const m = flat(c), d = flat(K.shade(c, -30)); bx(1.9, 1.15, 1.1, m, 0, .575, 0, p); [[-.88, 0], [.88, 0]].forEach(([x]) => bx(.16, 1.2, 1.16, d, x, .6, 0, p)); bx(1.94, .12, 1.14, d, 0, 1.1, 0, p); return { w: 1.9, h: 1.15 }; },
    container: (p, c) => { const m = flat(c), d = flat(K.shade(c, -22)); bx(2.5, 2.5, 2, m, 0, 1.25, 0, p); for (let i = -5; i <= 5; i++) bx(.09, 2.3, .05, d, i * .225, 1.25, 1.01, p); bx(2.56, .14, 2.06, d, 0, 2.5, 0, p); return { w: 2.5, h: 2.5 }; },
    barrel: (p, c) => { const m = flat(c), d = flat(K.shade(c, -35)); [[-.5, 0], [.5, .1], [0, .55]].forEach(([x, z]) => { cy(.42, .42, 1.2, 10, m, x, .6, z, p); cy(.44, .44, .08, 10, d, x, .4, z, p); cy(.44, .44, .08, 10, d, x, .85, z, p); }); return { w: 1.9, h: 1.2 }; },
    sandbag: (p, c) => { const m = flat(c); for (let r = 0; r < 4; r++) for (let i = 0; i < 4 - (r % 2); i++) { const b = bx(.56, .27, .5, m, -.84 + i * .56 + (r % 2) * .28, .14 + r * .27, 0, p); b.rotation.y = (R() - .5) * .2; } return { w: 2.2, h: 1.1 }; },
    rock: (p, c) => { const m = flat(c); [[-.5, .6, .9], [.45, .5, .75], [0, .9, .7]].forEach(([x, y, s]) => { const r = new T3.Mesh(new T3.DodecahedronGeometry(s, 0), m); r.position.set(x, y * .7, 0); r.rotation.set(R() * 3, R() * 3, 0); r.castShadow = r.receiveShadow = true; p.add(r); }); return { w: 2.1, h: 1.3 }; },
    pillar: (p, c) => { const m = flat(c), d = flat(K.shade(c, -20)); cy(.55, .62, 3.4, 8, m, 0, 1.7, 0, p); cy(.8, .8, .22, 8, d, 0, .11, 0, p); cy(.8, .7, .3, 8, d, 0, 3.4, 0, p); return { w: 1.3, h: 3.4 }; },
    car: (p, c) => { const m = flat(c), k = flat('#25272d'); bx(2.9, .6, 1.35, m, 0, .62, 0, p); bx(1.6, .52, 1.2, k, -.1, 1.15, 0, p); bx(1.5, .1, 1.24, m, -.1, 1.43, 0, p); [[-.95, .68], [.95, .68]].forEach(([x, z]) => { const w = cy(.33, .33, .2, 10, k, x, .33, z, p); w.rotation.x = Math.PI / 2; }); return { w: 2.9, h: 1.3 }; },
    shelf: (p, c) => { const m = flat(c), d = flat(K.shade(c, -30)); [.1, .85, 1.6, 2.3].forEach(y => bx(2.2, .09, .8, d, 0, y, 0, p)); [-1.06, 1.06].forEach(x => bx(.1, 2.4, .8, d, x, 1.2, 0, p)); for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) bx(.38 + R() * .1, .35 + R() * .25, .6, i % 2 ? m : flat(K.shade(c, 25)), -.78 + i * .52, .4 + r * .75, 0, p); return { w: 2.2, h: 2.35 }; }
  };

  K3.shooter = function (o) {
    o = o || {};
    const place = o.place || {}, pal = K.pal;
    const wallC = col(place.wall, K.mix(pal[0], '#e8dcc4', .55)), floorC = col(place.floor, K.mix(pal[0], '#d8c9a8', .4)), signC = col(place.sign, pal[1]), popC = col(place.accent, pal[2]);
    const level = { easy: .72, normal: 1, hard: 1.3 }[o.level] || 1;
    const need = K.clamp(Number(o.winsNeeded) || 3, 1, 5);
    const types = (o.enemies && o.enemies.length ? o.enemies : [{ name: 'A', style: 'peek' }]).map(e => Object.assign({ hp: 100, damage: 22, aim: 1.5, speed: 1, style: 'peek' }, e));
    const guns = (o.weapons && o.weapons.length ? o.weapons : [{ name: 'P-9' }]).map(w => { w = Object.assign({ price: 0, damage: 34, rate: 4, mag: 12, reload: 1.1, focus: .45 }, w); w.rate = K.clamp(+w.rate || 4, .6, 14); w.damage = K.clamp(+w.damage || 34, 5, 200); w.mag = Math.max(1, Math.round(+w.mag || 12)); return w; });
    const agents = o.agents && o.agents.length ? o.agents : [{ name: L.skill, skill: { name: L.skill, kind: 'storm' } }];
    const S = { hp: 100, armor: 0, money: 0, kills: 0, heads: 0, us: 0, them: 0, round: 0, score: 0, state: 'menu', aim: 0, aimV: 0, charge: 0, gun: guns[0], ammo: guns[0].mag, reload: 0, cd: 0, focus: 0, slow: 0, wall: 0, scan: 0, storm: 0, dark: 0, kick: 0, hurt: 0, shake: 0, streak: 0, streakT: 0, time: 0, x: 0, z: 0 };
    const foes = [], fly = [], marks = [], feed = []; let G = null, me = agents[0], stations = [], station = 0, walk = null, queue = [], roundT = 0, roundDef = {}, big = null, hitT = 0, hitHead = false, stopT = 0, booted = false;

    K3.setup({ sky: place.sky || 'day', ground: 'none', fog: false });
    const cam = K3.camera, scene = K3.scene, sky = { day: '#bfd3da', sunset: '#e8b48a', night: '#1c2740', space: '#0d1020' }[place.sky || 'day'];
    scene.fog = new T3.Fog(col(place.fog, sky), 26, 95); cam.fov = 62; cam.near = .05; cam.updateProjectionMatrix(); scene.add(cam);
    // 해를 등지고 서야 적과 벽의 앞면이 밝다. 그래서 기본 해를 끄고 뒤쪽 위에서 비춘다
    const night = place.sky === 'night' || place.sky === 'space'; K3.sun.visible = false; scene.traverse(x => { if (x.isHemisphereLight) x.intensity = night ? 1.5 : 1.7; });
    const lamp = new T3.DirectionalLight(night ? '#aebcf0' : place.sky === 'sunset' ? '#ffc48a' : '#fff1d6', night ? 2 : 3.1); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); Object.assign(lamp.shadow.camera, { left: -22, right: 22, top: 26, bottom: -26, near: 1, far: 90 }); lamp.shadow.bias = -.0012; lamp.shadow.normalBias = .03; scene.add(lamp, lamp.target);

    // ---------- 맵: 방 여러 개가 이어진 길. 라운드가 바뀌면 다음 방으로 걸어간다 ----------
    const GAP = 34, HALF = 11, kinds = (place.covers || ['crate', 'container', 'barrel']).filter(k => PROPS[k]); if (!kinds.length) kinds.push('crate', 'container');
    const coverC = (place.coverColors || [pal[1], K.mix(pal[0], '#c9a26a', .6), K.mix(pal[1], '#6b7c85', .6)]).map(c => col(c, pal[1]));
    const wallM = flat(wallC), trimM = flat(K.shade(wallC, -38)), signM = flat(signC), popM = flat(popC), dustM = flat(K.shade(floorC, -9));
    function sign(txt, w, h) { const t = tex(256, Math.round(256 * h / w), (g, W, H) => { g.fillStyle = signC; g.fillRect(0, 0, W, H); g.fillStyle = K.ink(signC); g.textAlign = 'center'; g.textBaseline = 'middle'; let s = H * .62; g.font = s + 'px ' + K.font; const m = g.measureText(txt).width; if (m > W * .86) { s *= W * .86 / m; g.font = s + 'px ' + K.font; } g.fillText(txt, W / 2, H * .54); }); return new T3.Mesh(new T3.PlaneGeometry(w, h), new T3.MeshBasicMaterial({ map: t })); }
    const floor = new T3.Mesh(new T3.PlaneGeometry(HALF * 2 + 30, GAP * 5 + 80), flat(floorC)); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -GAP * 2); floor.receiveShadow = true; scene.add(floor);
    const names = place.rooms || ['A', 'B', 'C', 'D', 'E'];
    for (let n = 0; n < 5; n++) {
      const z0 = -n * GAP, room = new T3.Group(); room.position.z = z0; scene.add(room);
      [-1, 1].forEach(s => {
        const open = n % 2 ? -10 : -17;
        [[2, open + 2.2], [open - 2.2, -GAP + 2]].forEach(([a, b]) => { bx(.7, 4.6, a - b, wallM, s * HALF, 2.3, (a + b) / 2, room); bx(.86, .35, a - b, trimM, s * HALF, 4.6, (a + b) / 2, room); bx(.8, .5, a - b, trimM, s * HALF, .25, (a + b) / 2, room); });
        bx(.9, .7, 4.6, signM, s * HALF, 4.2, open, room);
        for (let i = 0; i < 4; i++) { const h = 7 + R() * 9, b = bx(5 + R() * 3, h, 6, i % 2 ? wallM : trimM, s * (HALF + 5 + R() * 3), h / 2, -4 - i * 8, room); for (let k = 0; k < 3; k++) bx(.1, 1, .9, dustM, s * -(b.geometry.parameters.width / 2 + .02), h / 2 - 2.6, -1.8 + k * 1.8, b); }
      });
      // 방 끝 문
      [[-7.6, 7.2], [7.6, 7.2]].forEach(([x, w]) => { bx(w, 5, .8, wallM, x, 2.5, -GAP + 2, room); bx(w, .5, .95, trimM, x, .25, -GAP + 2, room); });
      bx(HALF * 2 + 1, 1.5, .95, trimM, 0, 5.5, -GAP + 2, room); bx(8.2, .2, 1, popM, 0, 4.72, -GAP + 2, room);
      const sg = sign(K.clean(names[n % names.length]), 5.4, 1.15); sg.position.set(0, 5.5, -GAP + 2.5); room.add(sg);
      for (let i = 0; i < 12; i++) { const q = new T3.Mesh(new T3.CircleGeometry(.4 + R() * 1.1, 7), dustM); q.rotation.x = -Math.PI / 2; q.scale.y = .5; q.position.set((R() - .5) * 18, .012 + i * .0005, -2 - R() * 28); q.receiveShadow = true; room.add(q); }
      // 벽 띠, 전봇대, 줄에 매단 깃발
      [-1, 1].forEach(s => { const g1 = bx(.1, .34, 9, signM, s * (HALF - .36), 2.6, -5, room), g2 = bx(.1, .34, 7, popM, s * (HALF - .36), 2.6, -26, room); g1.castShadow = g2.castShadow = false; });
      [-21].forEach((z, k) => { const y = 7.4 - k * .4; [-1, 1].forEach(s => cy(.1, .14, y + .3, 6, trimM, s * (HALF - .7), (y + .3) / 2, z, room)); for (let i = 0; i < 13; i++) { const t = i / 12, x = (t - .5) * (HALF * 2 - 1.4), dy = Math.pow(t * 2 - 1, 2) * 1.3; const f = new T3.Mesh(new T3.CircleGeometry(.36, 3, -Math.PI / 2), new T3.MeshLambertMaterial({ color: i % 2 ? signC : popC, side: T3.DoubleSide })); f.position.set(x, y - 1.5 + dy, z); f.castShadow = true; room.add(f); const w = bx((HALF * 2 - 1.4) / 12, .03, .03, trimM, x, y - 1.2 + dy, z, room); w.rotation.z = (t * 2 - 1) * .24; w.castShadow = false; } });
      // 엄폐물. 가운데 길은 비워 둔다
      const rows = n % 2 ? [[-4.6, -9], [4.2, -11], [-3.2, -16.5], [6.6, -18], [0, -23], [-7, -24], [4.4, -26]] : [[4.4, -8.5], [-4, -11.5], [7, -14.5], [2.6, -18], [-6.4, -18.5], [-1.6, -24], [5.6, -25.5]];
      const covers = rows.map(([x, z], i) => { const g = new T3.Group(), k = kinds[(i + n) % kinds.length]; const m = PROPS[k](g, coverC[(i + n) % coverC.length]); g.position.set(x, 0, z); g.rotation.y = (R() - .5) * .16; room.add(g); return { x, z: z + z0, w: m.w, h: m.h }; });
      stations.push({ z: z0, covers });
    }
    if (o.decor) { try { o.decor({ add: (m, x, y, z) => K3.add(m, x, y, z), box: (w, h, d, c, x, y, z) => { const b = bx(w, h, d, flat(c), x, y, z); scene.add(b); return b; } }); } catch (e) { setTimeout(() => { throw e; }); } }

    // 적이 나올 수 있는 자리 중 앞이 가리지 않는 곳만 쓴다
    const ray = new T3.Raycaster();
    stations.forEach((st, n) => {
      st.spots = []; const eye = V(0, 1.62, st.z + 1.5);
      const hits = (x, z, h) => st.covers.some(c => { const t = (z - eye.z) === 0 ? 1 : (c.z - eye.z) / (z - eye.z); if (t <= 0 || t >= .985) return false; const px = eye.x + (x - eye.x) * t, py = eye.y + (h - eye.y) * t; return Math.abs(px - c.x) < c.w / 2 + .32 && py < c.h; });
      st.covers.forEach((c, i) => {
        if (c.h < 1.6) { if (!hits(c.x, c.z - 1, 1.5)) st.spots.push({ i, hx: c.x, x: c.x, z: c.z - .95, low: true }); }
        [-1, 1].forEach(s => { const x = c.x + s * (c.w / 2 + .5); if (Math.abs(x) < HALF - 1.2 && !hits(x, c.z - .9, 1.2)) st.spots.push({ i, hx: c.x, x, z: c.z - .9, low: false, side: s }); });
      });
      if (st.spots.length < 4) st.spots.push({ i: -1, hx: -HALF, x: -3, z: st.z - 14 }, { i: -2, hx: HALF, x: 3, z: st.z - 14 });
    });

    // ---------- 내 총 ----------
    const gunG = new T3.Group(); cam.add(gunG); gunG.scale.setScalar(.7); const flash = new T3.Mesh(new T3.OctahedronGeometry(.07), new T3.MeshBasicMaterial({ color: '#ffe08a', fog: false })); flash.visible = false;
    function buildGun() {
      gunG.clear(); const w = S.gun, c = flat(col(w.color, pal[1])), k = flat('#2a2c33'), s = flat(popC), glove = flat(col(me.color, K.shade(pal[1], -30))), heavy = w.damage > 60, quick = w.rate > 7, len = heavy ? .62 : quick ? .3 : w === guns[0] ? .2 : .42;
      bx(.055, .075, .3, k, 0, 0, 0, gunG); bx(.06, .045, .22, c, 0, .045, -.02, gunG); const b = cy(.013, .013, len, 7, k, 0, .018, -.15 - len / 2, gunG); b.rotation.x = Math.PI / 2; bx(.03, .03, .05, s, 0, .018, -.15 - len, gunG);
      bx(.04, .13, .05, k, 0, -.09, .09, gunG).rotation.x = .3; bx(.036, quick ? .17 : .1, .055, c, 0, -.09, -.05, gunG); if (heavy) { const z = cy(.026, .03, .17, 8, k, 0, .1, 0, gunG); z.rotation.x = Math.PI / 2; } else bx(.012, .035, .02, s, 0, .085, -.1, gunG);
      if (len > .25) bx(.05, .07, .16, k, 0, -.01, .22, gunG);
      const h1 = bx(.075, .08, .1, glove, .005, -.09, .11, gunG); h1.rotation.x = .3; bx(.085, .085, .34, glove, .05, -.17, .3, gunG).rotation.set(.45, .2, 0); if (len > .25) { bx(.08, .06, .1, glove, -.01, -.04, -.17, gunG); const a = bx(.08, .08, .4, glove, -.12, -.14, .02, gunG); a.rotation.set(.5, -.6, 0); }
      gunG.traverse(m => { m.castShadow = false; m.receiveShadow = false; }); gunG.add(flash); flash.position.set(0, .018, -.2 - len);
    }

    // ---------- 화면 위 그림: 조준점, 위험 표시, 체력 ----------
    const ov = document.createElement('canvas'), c = ov.getContext('2d'); ov.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none'; K.stage.insertBefore(ov, K.canvas);
    const dot = new T3.Mesh(new T3.SphereGeometry(.03, 6, 5), new T3.MeshBasicMaterial({ color: popC })); scene.add(dot);
    const P = v => { const q = v.clone().project(cam); return { x: (q.x + 1) / 2 * K.w, y: (1 - q.y) / 2 * K.h, z: q.z }; };
    const cross = { x: 0, y: 0 };
    function drawOver() {
      const w = K.stage.clientWidth, h = K.stage.clientHeight, dp = Math.min(devicePixelRatio || 1, 2); K.w = w; K.h = h;
      if (ov.width !== Math.round(w * dp) || ov.height !== Math.round(h * dp)) { ov.width = Math.round(w * dp); ov.height = Math.round(h * dp); }
      c.setTransform(dp, 0, 0, dp, 0, 0); c.clearRect(0, 0, w, h); if (S.state === 'menu') return;
      const txt = (s, x, y, size, color, al) => K.draw.text(c, s, x, y, { size, color, align: al, stroke: '#1d1b18' });
      if (S.dark > 0) { const g = c.createRadialGradient(cross.x, cross.y, 70, cross.x, cross.y, h * .55); g.addColorStop(0, 'rgba(8,9,14,0)'); g.addColorStop(1, 'rgba(8,9,14,.9)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }
      if (S.slow > 0) { c.fillStyle = K.mix(popC, '#4aa3c7', .5) + '26'; c.fillRect(0, 0, w, h); }
      if (S.wall > 0) { c.strokeStyle = popC; c.lineWidth = 5; c.globalAlpha = Math.min(1, S.wall) * .8; for (let i = 0; i < 9; i++) { const x = w * (i + .5) / 9; c.beginPath(); c.moveTo(x - 24, h * .56); c.lineTo(x, h * .5 + 8 * Math.sin(K.time * 5 + i)); c.lineTo(x + 24, h * .56); c.stroke(); } c.globalAlpha = 1; }
      // 적의 조준 표시: 원이 다 차면 쏜다
      foes.forEach(e => {
        if (e.dead) return; const p = P(e.headPos()); const danger = e.state === 'aim' ? K.clamp(e.t / e.aimT, 0, 1) : 0;
        const off = p.z > 1 || p.x < 18 || p.x > w - 18;
        if (S.scan > 0 && e.state === 'hide' && !off) { c.strokeStyle = popC; c.lineWidth = 3; c.strokeRect(p.x - 13, p.y - 8, 26, 56); }
        if (off) { const s = e.angle() > S.aim ? 1 : -1, x = s > 0 ? w - 24 : 24, y = h * .45; if (e.state === 'hide') return; c.fillStyle = danger > .55 ? '#ff4a3d' : '#fffaf0'; c.strokeStyle = '#1d1b18'; c.lineWidth = 4; c.beginPath(); c.moveTo(x + s * 14, y); c.lineTo(x - s * 8, y - 16); c.lineTo(x - s * 8, y + 16); c.closePath(); c.stroke(); c.fill(); if (danger) { c.beginPath(); c.arc(x, y, 25, -1.57, -1.57 + danger * 6.28); c.strokeStyle = '#ff4a3d'; c.lineWidth = 5; c.stroke(); } return; }
        if (e.exposed() && e.hp < e.max) { const bw = e.d.style === 'boss' ? 90 : 38; c.fillStyle = '#1d1b18'; c.fillRect(p.x - bw / 2 - 2, p.y - 42, bw + 4, 8); c.fillStyle = '#ff4a3d'; c.fillRect(p.x - bw / 2, p.y - 40, bw * K.clamp(e.hp / e.max, 0, 1), 4); }
        if (danger > 0) { const r = 20 - danger * 6; c.beginPath(); c.arc(p.x, p.y - 58, 11, 0, 7); c.fillStyle = '#1d1b18'; c.fill(); c.beginPath(); c.moveTo(p.x, p.y - 58); c.arc(p.x, p.y - 58, 9, -1.57, -1.57 + danger * 6.28); c.closePath(); c.fillStyle = danger > .6 ? '#ff4a3d' : '#ffd46b'; c.fill(); if (danger > .6) txt('!', p.x, p.y - 57, 15, '#fffaf0'); if (e.d.style === 'sniper') { c.strokeStyle = 'rgba(255,74,61,' + (.35 + danger * .6) + ')'; c.lineWidth = 2; c.beginPath(); c.moveTo(p.x, p.y + 16); c.lineTo(w / 2, h * .8); c.stroke(); } if (r < 0) return; }
      });
      marks.forEach(m => { const p = P(m.p); c.globalAlpha = K.clamp(m.life * 2, 0, 1); txt(m.s, p.x + m.dx * (1 - m.life), p.y - (1 - m.life) * 46, m.big ? 26 : 18, m.color); c.globalAlpha = 1; });
      // 조준점
      const x = cross.x, y = cross.y, gap = 7 + (1 - S.focus) * 13 + S.kick * 14; c.lineCap = 'butt';
      [['#1d1b18', 6], [S.target ? (S.focus >= 1 ? popC : '#ff6a5a') : '#fffaf0', 3]].forEach(([cc, lw]) => { c.strokeStyle = cc; c.lineWidth = lw; c.beginPath(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { c.moveTo(x + a * gap, y + b * gap); c.lineTo(x + a * (gap + 9), y + b * (gap + 9)); }); c.stroke(); });
      c.fillStyle = '#fffaf0'; c.fillRect(x - 1.5, y - 1.5, 3, 3);
      if (hitT > 0) { c.strokeStyle = hitHead ? popC : '#fffaf0'; c.lineWidth = hitHead ? 5 : 3; const a = 9 + (1 - hitT) * 7; c.beginPath(); [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([i, j]) => { c.moveTo(x + i * a, y + j * a); c.lineTo(x + i * (a + 9), y + j * (a + 9)); }); c.stroke(); }
      if (S.reload > 0) { c.strokeStyle = '#fffaf0'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 30, -1.57, -1.57 + (1 - S.reload / S.gun.reload) * 6.28); c.stroke(); txt(L.reload, x, y + 48, 16, '#fffaf0'); }
      if (S.hurt > 0 && !K.reduceMotion) { const g = c.createRadialGradient(w / 2, h / 2, h * .25, w / 2, h / 2, h * .62); g.addColorStop(0, 'rgba(200,30,20,0)'); g.addColorStop(1, 'rgba(200,30,20,' + S.hurt * .65 + ')'); c.fillStyle = g; c.fillRect(0, 0, w, h); }
      // 아래 상태: 체력, 총알, 스킬
      const by = h - 128; c.fillStyle = '#1d1b18'; c.fillRect(14, by, 134, 16); c.fillStyle = S.hp > 35 ? '#fffaf0' : '#ff4a3d'; c.fillRect(17, by + 3, 128 * S.hp / 100, 10); if (S.armor > 0) { c.fillStyle = '#6fb3d6'; c.fillRect(17, by + 3, 128 * S.armor / 100, 4); }
      txt(Math.ceil(S.hp) + '', 18, by - 15, 24, S.hp > 35 ? '#fffaf0' : '#ff4a3d', 'left'); txt(S.gun.name, w - 16, by - 15, 17, '#fffaf0', 'right'); txt(S.ammo + ' / ' + S.gun.mag, w - 16, by + 9, 24, S.ammo <= 3 ? '#ff4a3d' : '#fffaf0', 'right');
      const sk = me.skill || {}, full = S.charge >= 1, sw = 128, sx = w / 2 - sw / 2, sy = by - 52; c.fillStyle = '#1d1b18'; c.fillRect(sx, sy, sw, 26); c.fillStyle = full ? popC : K.mix(popC, '#1d1b18', .5); c.fillRect(sx + 3, sy + 3, (sw - 6) * Math.min(1, S.charge), 20); K.draw.text(c, sk.name || L.skill, w / 2, sy + 14, { size: 16, color: full ? K.ink(popC) : '#fffaf0' });
      feed.forEach((f, i) => { c.globalAlpha = K.clamp(f.life, 0, 1); txt(f.s, w - 14, 124 + i * 24, 17, f.head ? popC : '#fffaf0', 'right'); c.globalAlpha = 1; });
      if (big) { const a = big.life, k = K.clamp((big.max - a) * 7, 0, 1); c.globalAlpha = K.clamp(a * 3, 0, 1); c.fillStyle = 'rgba(29,27,24,.82)'; const bh = big.sub ? 94 : 66; c.fillRect(0, h * .27, w * k, bh); c.fillStyle = big.color; c.fillRect(0, h * .27, w * k, 5); if (k > .9) { K.draw.text(c, big.s, w / 2, h * .27 + 38, { size: Math.min(38, w * 1.5 / Math.max(5, big.s.length)), color: big.color }); if (big.sub) K.draw.text(c, big.sub, w / 2, h * .27 + 72, { size: Math.min(18, w * 1.75 / big.sub.length), color: '#fffaf0' }); } c.globalAlpha = 1; }
    }
    const shout = (s, sub, color, sec) => { big = { s: K.clean(s), sub: K.clean(sub || ''), color: color || popC, life: sec || 1.8, max: sec || 1.8 }; K.log('SHOUT ' + s + ' ' + (sub || '')); };
    const mark = (p, s, color, bigger) => marks.push({ p: p.clone(), s, color: color || '#fffaf0', life: 1, dx: (R() - .5) * 40, big: bigger });
    function hud() { K.hud([{ label: '', value: S.us + ' : ' + S.them }, { label: L.left1, value: queue.length + foes.filter(e => !e.dead).length }, { label: '$', value: S.money }]); }

    // ---------- 적 ----------
    function spawn(ti, spot) {
      const d = types[ti] || types[0], st = stations[station], used = foes.filter(e => !e.dead).map(e => e.spot);
      spot = spot || K.pick(st.spots.filter(s => !used.some(u => u.i === s.i)).concat([])) || K.pick(st.spots);
      const m = agent(d), e = { d, m, spot, hp: d.hp * (d.style === 'boss' ? 1 : .8 + .2 * level), t: 0, state: 'hide', wait: .25 + R() * .7, x: spot.hx, z: spot.z, y: 0, step: 0, flash: 0, shots: 0 };
      e.max = e.hp; m.g.position.set(e.x, 0, e.z); scene.add(m.g); foes.push(e);
      e.aimT = () => 0; e.aimT = Math.max(.75, d.aim / (.85 + .15 * level) - Math.min(.35, S.round * .05));
      e.exposed = () => !e.dead && (e.state !== 'hide' || S.scan > 0);
      e.headPos = () => V(e.m.g.position.x, e.m.g.position.y + 1.8 * m.scale, e.m.g.position.z);
      e.angle = () => Math.atan2(e.m.g.position.x - S.x, S.z - e.m.g.position.z);
      e.dist = () => Math.hypot(e.m.g.position.x - S.x, S.z - e.m.g.position.z);
      return e;
    }
    function think(e, dt) {
      const m = e.m, p = m.g.position, sp = e.d.speed * 3.1; e.flash = Math.max(0, e.flash - dt * 7); e.t += dt;
      if (e.dead) { e.fall = Math.min(1, e.fall + dt * 3.2); m.body.rotation.x = -e.fall * 1.5; m.body.position.y = -.05 + Math.sin(e.fall * 3.14) * .25; m.g.rotation.y += e.spin * dt * (1 - e.fall); if (e.t > 1.1) { p.y -= dt * 1.4; } if (e.t > 2) { scene.remove(m.g); e.gone = true; } return; }
      if (o.think) { try { if (o.think(e, dt, api) === true) return; } catch (x) { if (!o._bad) { o._bad = 1; setTimeout(() => { throw x; }); } } }
      m.g.rotation.y = K.lerp(m.g.rotation.y, Math.atan2(S.x - p.x, S.z - p.z), .2);
      const go = (x, z) => { const dx = x - p.x, dz = z - p.z, l = Math.hypot(dx, dz), s = sp * dt; if (l <= s) { p.x = x; p.z = z; return true; } p.x += dx / l * s; p.z += dz / l * s; e.step += dt * 9 * e.d.speed; m.legs[0].rotation.x = Math.sin(e.step) * .7; m.legs[1].rotation.x = -Math.sin(e.step) * .7; m.top.rotation.z = Math.sin(e.step) * .05; return false; };
      const rest = () => { m.legs.forEach(l => { l.rotation.x *= .8; }); };
      if (e.d.style === 'rush' || e.charge) {
        if (e.state === 'hide') { if (e.t > e.wait) { e.state = 'run'; e.t = 0; } return; }
        const gz = S.z - 3.4; if (e.state === 'run') { if (go(p.x * .985 + Math.sin(e.t * 3 + e.wait * 9) * .02, gz)) { e.state = 'aim'; e.t = 0; e.aimT = .8; } else if (p.x > 2.2 || p.x < -2.2) p.x *= 1 - dt * .5; }
        else { rest(); if (e.t > e.aimT) { shoot(e, 1.4); e.t = 0; } } return;
      }
      if (e.state === 'hide') { const low = e.spot.low; m.g.position.y = K.lerp(p.y, low ? -.85 : 0, .25); rest(); if (e.t > e.wait) { e.state = 'out'; e.t = 0; } }
      else if (e.state === 'out') { p.y = K.lerp(p.y, 0, .2); if (go(e.spot.x, e.spot.z) && p.y > -.1) { e.state = 'aim'; e.t = 0; if (e.d.style === 'sniper') snd.warn(); } }
      else if (e.state === 'aim') { rest(); p.y = 0; m.arms.rotation.x = K.lerp(m.arms.rotation.x, -.06, .2); if (e.t > e.aimT) { shoot(e, 1); e.shots++; e.t = 0; if (e.d.style !== 'boss' && e.shots >= 2) { e.shots = 0; e.state = 'back'; } else e.t = e.aimT * .35; } }
      else if (go(e.spot.hx, e.spot.z)) { e.state = 'hide'; e.t = 0; e.wait = .5 + R() * .9; if (R() < .6) { const free = stations[station].spots.filter(s => !foes.some(f => !f.dead && f !== e && f.spot.i === s.i) && Math.abs(s.x - p.x) < 7); if (free.length) { e.spot = K.pick(free); } } }
      if (m.plate) m.plate.position.y = K.lerp(m.plate.position.y, e.state === 'aim' && e.t > e.aimT * .35 ? -.45 : .28, .15);
    }
    function shoot(e, k) {
      snd.foe(); e.m.muzzle.visible = true; setTimeout(() => { e.m.muzzle.visible = false; }, 70); e.m.arms.rotation.x = -.3;
      if (S.wall > 0) { mark(e.headPos(), '×', popC); return; }
      let d = e.d.damage * k * (.7 + .3 * level); if (S.armor > 0) { const a = Math.min(S.armor, d * .6); S.armor -= a; d -= a; }
      S.hp = Math.max(0, S.hp - d); S.hurt = 1; S.shake = K.reduceMotion ? 0 : .35; S.focus = 0; snd.hurt(); K.log('PLAYER HIT hp ' + Math.round(S.hp)); if (o.onHurt) o.onHurt(d, api);
      if (S.hp <= 0) endRound(false);
    }
    function hurt(e, d, head) {
      if (!e || e.dead) return; const shut = e.d.style === 'shield' && !(e.state === 'aim' && e.t > e.aimT * .35) && !head && d < 100; if (shut) { d *= .15; beep(1900, .05, .08); }
      e.hp -= d; e.flash = 1; hitT = 1; hitHead = !!head; const hp = e.headPos(); mark(hp, shut ? '-' : String(Math.round(d)), head ? popC : '#fffaf0', head); head ? snd.head() : snd.body();
      if (e.state === 'aim' && e.d.style !== 'boss') e.t = Math.max(0, e.t - .12);
      for (let i = 0; i < (head ? 7 : 3); i++) chip(hp.clone().setY(hp.y - (head ? 0 : .5)), head ? popC : col(e.d.color, '#b5483a'), 3);
      if (e.hp <= 0) { e.dead = true; e.t = 0; e.fall = 0; e.spin = (R() - .5) * 5; S.kills++; if (head) S.heads++; S.streak++; S.streakT = 3.2; const pay = (e.d.pay || 100) + (head ? 50 : 0); S.money += pay; S.score += pay; S.charge = Math.min(1, S.charge + (head ? .34 : .22)); stopT = K.reduceMotion ? 0 : .06; snd.kill(); feed.unshift({ s: (head ? L.head + '  ' : '') + e.d.name, head, life: 3 }); feed.length = Math.min(4, feed.length); if (S.streak > 1) shout(L.multi[Math.min(5, S.streak)], '', popC, 1); K.log('KILL ' + e.d.name + (head ? ' headshot' : '') + ' money ' + S.money); hud(); if (o.onKill) o.onKill(e, api); }
    }
    const bits = []; const bitG = new T3.TetrahedronGeometry(.07);
    function chip(p, color, sp) { if (bits.length > 80) return; const b = new T3.Mesh(bitG, new T3.MeshBasicMaterial({ color })); b.position.copy(p); scene.add(b); bits.push({ b, v: V((R() - .5) * sp, R() * sp, (R() - .5) * sp), life: .6 }); }
    const beam = (a, b, color, r) => { const d = a.distanceTo(b), m = new T3.Mesh(new T3.CylinderGeometry(r || .012, r || .012, d, 4), new T3.MeshBasicMaterial({ color, transparent: true, opacity: .8, fog: false })); m.position.copy(a).add(b).multiplyScalar(.5); m.lookAt(b); m.rotateX(Math.PI / 2); scene.add(m); fly.push({ m, life: .09 }); };

    // ---------- 내 사격 ----------
    function fire(e) {
      const w = S.gun, head = S.focus >= 1, hp = e.headPos(); S.cd = 1 / w.rate; S.ammo--; S.kick = 1; snd.shot(w); flash.visible = true; flash.rotation.z = R() * 3; setTimeout(() => { flash.visible = false; }, 45);
      const mz = flash.getWorldPosition(V(0, 0, 0)), at = hp.clone(); at.y -= head ? 0 : .45; at.x += (R() - .5) * .15; beam(mz, at, popC);
      hurt(e, w.damage * (head ? 2.2 : 1) * (.92 + R() * .16), head); S.focus = head ? .35 : S.focus; if (S.ammo <= 0) { S.reload = w.reload; snd.step(); }
      if (o.onShoot) o.onShoot(e, api);
    }
    function useSkill() {
      const s = me.skill || {}; if (S.charge < 1) { K.sfx.click(L.cool); return; }
      S.charge = 0; snd.skill(); K.sfx.power(s.name || L.skill); K.log('SKILL ' + s.name); S.kick = 1.5; if (o.onSkill) o.onSkill(s, api);
      if (typeof s.use === 'function') { s.use(api); return; }
      const live = foes.filter(e => !e.dead), pw = Number(s.power) || 1;
      if (s.kind === 'slow') S.slow = 4 * pw; else if (s.kind === 'wall') S.wall = 5 * pw; else if (s.kind === 'scan') S.scan = 5 * pw; else if (s.kind === 'heal') { S.hp = Math.min(100, S.hp + 55 * pw); mark(V(S.x, 1.4, S.z - 2), '+55', popC, true); }
      else if (s.kind === 'blast') { const f = live.filter(e => e.exposed()).sort((a, b) => Math.abs(a.angle() - S.aim) - Math.abs(b.angle() - S.aim))[0], p = f ? f.m.g.position.clone() : V(S.x + Math.sin(S.aim) * 12, 0, S.z - Math.cos(S.aim) * 12); live.forEach(e => { if (e.m.g.position.distanceTo(p) < 6.5) hurt(e, 130 * pw); }); for (let i = 0; i < 40; i++) chip(p.clone().setY(.8), i % 2 ? popC : signC, 9); const b = new T3.Mesh(new T3.IcosahedronGeometry(1, 1), new T3.MeshBasicMaterial({ color: popC, transparent: true, opacity: .85 })); b.position.copy(p).setY(1); scene.add(b); fly.push({ m: b, life: .35, grow: 15 }); noiseHit(900, .55, .6); S.shake = K.reduceMotion ? 0 : .5; }
      else S.storm = 5;
    }

    // ---------- 라운드 ----------
    const RD = o.rounds || [];
    function squad(n) { const r = RD[n % Math.max(1, RD.length)] || {}; roundDef = r; let list = (r.squad || []).map(x => typeof x === 'number' ? x : types.findIndex(t => t.name === x)).filter(x => types[x]); if (!list.length) { const k = Math.min(9, 4 + n); for (let i = 0; i < k; i++) list.push(K.randi(0, Math.min(types.length - 1, 1 + n))); } return list.slice(0, 14); }
    async function begin() {
      S.state = 'move'; S.round++; station = (S.round - 1) % stations.length; foes.forEach(e => scene.remove(e.m.g)); foes.length = 0; queue = squad(S.round - 1); hud();
      const st = stations[station], from = V(S.x, 0, S.z), to = V(0, 0, st.z + 1.5); if (station === 0) { S.x = 0; S.z = to.z + 9; from.copy(V(0, 0, S.z)); }
      const lastOne = S.us === need - 1 || S.them === need - 1; shout((roundDef.name || L.round + ' ' + S.round), roundDef.say || (lastOne ? L.last : ''), popC, 2.4);
      walk = { from, to, t: 0, d: K.clamp(from.distanceTo(to) / 9, 1.2, 3.2) }; S.focus = 0; S.reload = 0; S.ammo = S.gun.mag; S.slow = S.wall = S.scan = S.storm = 0; S.dark = roundDef.dark ? 1 : 0;
      if (o.onRound) o.onRound(S.round, api);
    }
    function fight() { S.state = 'play'; roundT = roundDef.time || 0; const n = K.clamp(roundDef.together || 1 + Math.ceil(S.round / 2), 1, 5); for (let i = 0; i < n && queue.length; i++) spawn(queue.shift()); if (S.round === 1) K.hint(L.auto, 3); }
    async function endRound(won) {
      if (S.state !== 'play') return; S.state = 'end'; won ? S.us++ : S.them++; S.money += won ? 300 : 200; S.score += won ? 500 : 0; if (won) S.charge = Math.min(1, S.charge + .2);
      shout(won ? L.win : L.lose, S.us + ' : ' + S.them, won ? popC : '#ff6a5a', 1.7); won ? K.sfx.win(L.win) : K.sfx.lose(L.lose); hud(); K.log('ROUND ' + (won ? 'WON ' : 'LOST ') + S.us + ':' + S.them); const run = S.run;
      await new Promise(r => setTimeout(r, 1700)); if (run !== S.run) return;
      if (S.us >= need) { if (S.us > 0) G.set(S.us); return; } G.set(S.us); if (S.them >= need) return over(false);
      S.hp = won ? Math.min(100, S.hp + 40) : 100; await shop(); if (run !== S.run) return; begin();
    }
    async function shop() {
      S.state = 'shop'; const cards = []; const better = guns.filter(w => w !== S.gun && w.price > 0).sort((a, b) => (Math.abs(a.price - S.money)) - (Math.abs(b.price - S.money))).slice(0, 2);
      const run = S.run; better.forEach(w => cards.push({ name: w.name, text: w.text || '', price: w.price, off: w.price > S.money, do: () => { S.gun = w; S.ammo = w.mag; buildGun(); } }));
      (o.items || []).slice(0, 2).forEach(i => cards.push({ name: i.name, text: i.text || '', price: i.price || 0, off: (i.price || 0) > S.money, do: () => i.use && i.use(api) }));
      if (cards.length < 3) cards.push({ name: L.armor, text: L.armorD, price: 300, off: S.money < 300, do: () => { S.armor = Math.min(100, S.armor + 50); } });
      if (cards.length < 3) cards.push({ name: L.fuel, text: L.fuelD, price: 200, off: S.money < 200, do: () => { S.charge = 1; } });
      cards.push({ name: L.keep, text: L.keepD, price: 0, do: () => {} });
      const i = await K.choose({ title: L.shop, sub: '$ ' + S.money, cards }); if (run !== S.run) return; S.money -= cards[i].price; cards[i].do(); K.log('BUY ' + cards[i].name + ' left ' + S.money); hud();
    }
    async function over(won) {
      S.state = 'over'; S.run = {}; if (G && G.stop) G.stop(); if (won) K.sfx.win(); else K.sfx.lose();
      await K.screen({ title: won ? K.t.win : K.t.lose, sub: S.us + ' : ' + S.them + '   ' + L.head + ' ' + S.heads + (won ? '' : S.them - S.us === 1 ? '   ' + L.close : ''), score: S.score, best: K.best(S.score), color: pal[1] }); play();
    }
    async function play() {
      const run = S.run = {}; lineup.forEach(m => scene.remove(m.g)); foes.forEach(e => scene.remove(e.m.g)); foes.length = 0; feed.length = marks.length = 0; Object.assign(S, { hp: 100, armor: 0, money: Number(o.money) || 0, kills: 0, heads: 0, us: 0, them: 0, round: 0, score: 0, aim: 0, aimV: 0, charge: 1, gun: guns[0], ammo: guns[0].mag, state: 'pick', x: 0, z: 10 });
      cam.position.set(0, 1.62, 10); buildGun(); hud();
      G = K.goal({ text: o.goal || L.win, target: need, unit: o.goalUnit || '', time: 0, stages: o.stages || [], win: () => over(true), lose: () => over(false) }); hud();
      if (agents.length > 1) { const i = await K.choose({ title: o.pickTitle || L.agent, cards: agents.slice(0, 4).map(a => ({ name: a.name, text: (a.skill?.name ? a.skill.name + ': ' : '') + (a.skill?.text || a.text || '') })) }); if (run !== S.run) return; me = agents[i]; buildGun(); }
      if (o.onStart) o.onStart(api); begin();
    }

    // AI가 특별 규칙을 만들 때 쓰는 손잡이
    const api = { state: S, get enemies() { return foes.filter(e => !e.dead); }, hurt: (e, d) => hurt(e, d), slow: s => { S.slow = s; }, wall: s => { S.wall = s; }, scan: s => { S.scan = s; }, storm: s => { S.storm = s; }, dark: b => { S.dark = b ? 1 : 0; }, heal: n => { S.hp = Math.min(100, S.hp + n); }, armor: n => { S.armor = Math.min(100, S.armor + n); }, charge: n => { S.charge = Math.min(1, S.charge + n); }, money: n => { S.money = Math.max(0, S.money + n); hud(); }, say: (a, b) => shout(a, b, popC, 1.8), spawn: n => spawn(typeof n === 'number' ? n : Math.max(0, types.findIndex(t => t.name === n))), burst: (e, cc) => { const p = e.headPos ? e.headPos() : e; for (let i = 0; i < 18; i++) chip(p, cc || popC, 6); }, add: (m, x, y, z) => K3.add(m, x, y, z) };

    // 손으로 쓰는 사람은 화면을 끌어서 조준해도 된다
    let drag = null; K.stage.addEventListener('pointerdown', e => { if (!e.target.closest('button,.k-ov')) drag = e.clientX; }); addEventListener('pointermove', e => { if (drag != null && S.state === 'play') { S.aim = K.clamp(S.aim + (e.clientX - drag) * .0032, -.75, .75); drag = e.clientX; } }); addEventListener('pointerup', () => { drag = null; });

    K.buttons([{ key: 'ArrowLeft', label: L.left }, { key: 'ArrowRight', label: L.right }, { key: 'Space', label: L.skill }]);
    let clock = 0;
    K3.loop((dt, real) => {
      K.busy = S.state !== 'play'; clock += real; if (stopT > 0) { stopT -= real; dt = 0; } const wd = S.slow > 0 ? dt * .3 : dt;
      ['slow', 'wall', 'scan', 'storm'].forEach(k => { S[k] = Math.max(0, S[k] - dt); }); S.hurt = Math.max(0, S.hurt - real * 2); S.kick = Math.max(0, S.kick - real * 9); S.shake = Math.max(0, S.shake - real * 1.6); hitT = Math.max(0, hitT - real * 5);
      if ((S.streakT -= dt) < 0) S.streak = 0; if (big && (big.life -= real) <= 0) big = null;
      for (let i = marks.length - 1; i >= 0; i--) if ((marks[i].life -= real * 1.3) <= 0) marks.splice(i, 1);
      for (let i = feed.length - 1; i >= 0; i--) if ((feed[i].life -= real) <= 0) feed.splice(i, 1);
      for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.life -= dt; b.v.y -= 9 * dt; b.b.position.addScaledVector(b.v, dt); b.b.rotation.x += dt * 9; if (b.life <= 0) { scene.remove(b.b); b.b.material.dispose(); bits.splice(i, 1); } }
      for (let i = fly.length - 1; i >= 0; i--) { const f = fly[i]; f.life -= real; if (f.grow) { f.m.scale.addScalar(f.grow * real); f.m.material.opacity = Math.max(0, f.life * 2.4); } if (f.life <= 0) { scene.remove(f.m); f.m.geometry.dispose(); f.m.material.dispose(); fly.splice(i, 1); } }
      let bob = 0;
      if (S.state === 'move' && walk) { walk.t += dt / walk.d; const k = Math.min(1, walk.t), s = k * k * (3 - 2 * k); S.x = K.lerp(walk.from.x, walk.to.x, s); S.z = K.lerp(walk.from.z, walk.to.z, s); S.aim *= 1 - Math.min(1, dt * 3); bob = K.reduceMotion ? 0 : Math.sin(clock * 11) * .035; if (Math.floor(clock * 3.4) !== Math.floor((clock - real) * 3.4)) snd.step(); if (k >= 1) { walk = null; fight(); } }
      foes.forEach(e => think(e, wd)); for (let i = foes.length - 1; i >= 0; i--) if (foes[i].gone) foes.splice(i, 1);
      foes.forEach(e => e.m.body.scale.setScalar(1 + e.flash * .06));
      S.target = null;
      if (S.state === 'play') {
        const dir = (K.down('ArrowRight') ? 1 : 0) - (K.down('ArrowLeft') ? 1 : 0), seen = foes.filter(e => !e.dead && e.exposed()).map(e => ({ e, a: e.angle(), w: Math.atan2(.5 * e.m.scale, e.dist()) })).sort((a, b) => Math.abs(a.a - S.aim) - Math.abs(b.a - S.aim)), near = seen[0], off = near ? near.a - S.aim : 9;
        // 고개는 손보다 느리니까, 적 근처에서는 조준이 천천히 움직이고 살짝 끌린다
        const soft = near && Math.abs(off) < near.w * 2.6 + .03; S.aimV = dir ? K.lerp(S.aimV, dir * 1.15, Math.min(1, dt * 5)) : S.aimV * (1 - Math.min(1, dt * 14)); S.aim = K.clamp(S.aim + S.aimV * dt * (soft ? (Math.sign(off) === dir ? .8 : .42) : 1), -.75, .75); if (soft && !dir) S.aim += off * Math.min(1, dt * 6);
        const on = near && Math.abs(near.a - S.aim) < near.w + .012; S.target = on ? near.e : null; S.focus = on ? Math.min(1, S.focus + dt / S.gun.focus) : Math.max(0, S.focus - dt * 3);
        S.cd -= dt; if (S.reload > 0) { S.reload -= dt; if (S.reload <= 0) { S.ammo = S.gun.mag; snd.step(); } } else if (on && S.cd <= 0) fire(near.e);
        if (S.storm > 0 && seen.length && Math.floor(clock * 7) !== Math.floor((clock - real) * 7)) { const e = K.pick(seen).e; beam(V(S.x, 2.6, S.z - 1), e.headPos(), signC, .03); hurt(e, 26); }
        if (K.pressed('Space')) useSkill(); S.charge = Math.min(1, S.charge + dt / 24);
        const live = foes.filter(e => !e.dead).length, cap = K.clamp(roundDef.together || 1 + Math.ceil(S.round / 2), 1, 5); if (queue.length && live < cap) { spawn(queue.shift()); hud(); }
        if (!queue.length && !live && S.state === 'play') endRound(true); if (roundT > 0 && S.state === 'play' && (roundT -= dt) <= 0) endRound(!!roundDef.survive);
        if (o.update) o.update(dt, api);
      } else K.pressed('Space');
      const sh = S.shake; cam.position.set(S.x + (R() - .5) * sh * .2, 1.62 + bob + (R() - .5) * sh * .2, S.z); const tp = S.target ? S.target.headPos() : null, pit = tp ? Math.atan2(tp.y - (S.focus > .6 ? .05 : .4) - 1.62, S.target.dist()) : -.035; S.pit = K.lerp(S.pit || 0, pit, .14); cam.rotation.order = 'YXZ'; cam.rotation.set(S.pit * .55 + S.kick * .006, -S.aim * .86, 0);
      lamp.position.set(S.x + 9, 24, S.z + 8); lamp.target.position.set(S.x, 0, S.z - 15);
      const ap = V(S.x + Math.sin(S.aim) * 10, 1.62 + Math.tan(S.pit) * 10, S.z - Math.cos(S.aim) * 10); cam.updateMatrixWorld(); const cp = P(ap); cross.x = cp.x; cross.y = cp.y; dot.position.copy(ap); dot.visible = false;
      const dip = S.reload > 0 ? Math.sin((1 - S.reload / S.gun.reload) * Math.PI) : 0; gunG.position.set(.13 - (S.aim * .03) + Math.sin(clock * 1.7) * .003, -.2 - dip * .13 + Math.sin(clock * 2.3) * .003 + bob * .4, -.5 + S.kick * .05); gunG.rotation.set(S.kick * .13 - dip * .6 + .06, .13 - S.aim * .06, dip * .3); gunG.visible = S.state !== 'menu';
      if (S.state === 'menu') { cam.position.set(Math.sin(clock * .35) * .25, 1.75, 6.4); cam.rotation.set(-.3, 0, 0); lineup.forEach((m, i) => { m.top.rotation.y = Math.sin(clock * 1.1 + i * 2) * .12; m.top.position.y = .86 + Math.sin(clock * 2 + i) * .012; }); }
      drawOver();
    });
    // 시작 화면 뒤에는 오늘 만날 적들이 서 있다
    const lineup = types.slice(0, 3).map((d, i, a) => { const m = agent(d); m.g.position.set((i - (a.length - 1) / 2) * 1.15, 0, i === 1 ? 2.6 : 2.1); m.g.rotation.y = (1 - i) * .25; scene.add(m.g); return m; });
    (async () => { S.x = 0; S.z = 9; await K.screen({ title: o.title, sub: o.sub || o.goal, controls: [['ArrowLeft', L.left], ['ArrowRight', L.right], ['Space', L.skill]], color: pal[1] }); play(); })();
    K3.game = api;
    // 테스터가 사람처럼 플레이해 볼 때 쓴다: 지금 누를 키를 알려 준다
    K.bot = () => { const e = api.enemies.filter(e => e.state !== 'hide').sort((a, b) => b.t / b.aimT - a.t / a.aimT)[0]; if (!e) return ''; const d = e.angle() - S.aim; return S.charge >= 1 && foes.length > 1 ? ' ' : d > .03 ? 'ArrowRight' : d < -.03 ? 'ArrowLeft' : ''; };
    return api;
  };
})();
