import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { Sky } from 'three/addons/objects/Sky.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const ROOT = window.K3_ROOT || 'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r170/examples/models/gltf/';
const DRACO = window.K3_DRACO || 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/libs/draco/gltf/';
const MODELS = {
  car: { file: 'ferrari.glb', size: 4.6, turn: 0, paint: 'Body_Color' },
  robot: { file: 'RobotExpressive/RobotExpressive.glb', size: 2, turn: Math.PI, idle: 'Idle' },
  soldier: { file: 'Soldier.glb', size: 1.8, turn: 0, idle: 'Idle' },
  horse: { file: 'Horse.glb', size: 2.4, turn: Math.PI, idle: 'horse_A_' },
  parrot: { file: 'Parrot.glb', size: 1.2, turn: 0, idle: 'parrot_A_' },
  flamingo: { file: 'Flamingo.glb', size: 1.6, turn: 0, idle: 'flamingo_flyA_' },
  stork: { file: 'Stork.glb', size: 1.6, turn: 0, idle: 'storkFly_B_' }
};

const K3 = window.K3 = window.K3 || {};
K3.THREE = THREE;
const mixers = [], spinners = [], parts = [];
let renderer, scene, camera, sun, hemi, groundTex, groundMesh, followT = null, followO = {}, shakeA = 0;
const camTarget = new THREE.Vector3(), camPos = new THREE.Vector3();
const loader = new GLTFLoader(); const draco = new DRACOLoader(); draco.setDecoderPath(DRACO); loader.setDRACOLoader(draco);
const cache = {};

function tex(w, h, draw, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  return t;
}
function noise(g, w, h, base, spread, n) { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { const v = Math.random() * spread - spread / 2; g.fillStyle = v > 0 ? `rgba(255,255,255,${v / 255})` : `rgba(0,0,0,${-v / 255})`; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); } }
const GROUNDS = {
  grass: () => tex(512, 512, (g, w, h) => { noise(g, w, h, '#5c9e3c', 60, 14000); g.fillStyle = 'rgba(255,255,255,.05)'; for (let y = 0; y < h; y += 128) g.fillRect(0, y, w, 64); }, [160, 160]),
  sand: () => tex(512, 512, (g, w, h) => noise(g, w, h, '#e3c48c', 50, 16000), [160, 160]),
  snow: () => tex(512, 512, (g, w, h) => noise(g, w, h, '#eef3fa', 30, 9000), [160, 160]),
  dirt: () => tex(512, 512, (g, w, h) => noise(g, w, h, '#8a6a4a', 60, 16000), [160, 160]),
  city: () => tex(512, 512, (g, w, h) => { noise(g, w, h, '#4a4a52', 40, 12000); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 4; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, h); g.stroke(); } }, [40, 40]),
  road: () => tex(512, 512, (g, w, h) => { noise(g, w, h, '#3b3a40', 40, 9000); g.fillStyle = '#e9edf2'; g.fillRect(6, 0, 10, h); g.fillRect(w - 16, 0, 10, h); g.fillStyle = '#f3c623'; g.fillRect(w / 2 - 10, 0, 6, h); g.fillRect(w / 2 + 4, 0, 6, h); g.fillStyle = '#eef1f5'; [0.25, 0.75].forEach(p => g.fillRect(w * p - 4, 0, 8, h * 0.45)); }, [1, 60])
};
const SKIES = { sunset: [10, 2.5, 0.006, 0.86, 3, 0xf2a66b, 0xffb27a, 2.4], day: [2, 1, 0.003, 0.8, 45, 0xcfe3ff, 0xfff4e0, 2.6], night: [20, 0.2, 0.01, 0.9, -3, 0x141a33, 0x8899ff, 0.8], space: null };

K3.setup = function (o) {
  o = o || {};
  K.init(); K.canvas.style.display = 'none';
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = o.sky === 'night' ? 0.45 : 0.9;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
  K.stage.insertBefore(renderer.domElement, K.canvas);
  scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(60, 1, 0.1, 1500);
  const resize = () => { const r = K.stage.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); camera.aspect = r.width / r.height; camera.updateProjectionMatrix(); };
  resize(); addEventListener('resize', resize); if (window.ResizeObserver) new ResizeObserver(resize).observe(K.stage);
  K3._resize = resize;
  const sk = SKIES[o.sky || 'day'];
  const pmrem = new THREE.PMREMGenerator(renderer);
  if (sk) {
    const mk = () => { const s = new Sky(); s.scale.setScalar(4000); const u = s.material.uniforms; u.turbidity.value = sk[0]; u.rayleigh.value = sk[1]; u.mieCoefficient.value = sk[2]; u.mieDirectionalG.value = sk[3]; u.sunPosition.value.setFromSphericalCoords(1, THREE.MathUtils.degToRad(90 - sk[4]), THREE.MathUtils.degToRad(180)); return s; };
    scene.add(mk()); const es = new THREE.Scene(); es.add(mk()); scene.environment = pmrem.fromScene(es, 0.02).texture;
    if (o.fog !== false) scene.fog = new THREE.Fog(sk[5], o.fogNear || 80, o.fogFar || 420);
  } else {
    scene.background = new THREE.Color(0x05061a);
    const g = new THREE.BufferGeometry(); const p = new Float32Array(3000 * 3); for (let i = 0; i < p.length; i++) p[i] = (Math.random() - .5) * 1600; g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false })));
    const es = new THREE.Scene(); es.background = new THREE.Color(0x3a3f7a); scene.environment = pmrem.fromScene(es).texture;
  }
  hemi = new THREE.HemisphereLight(0xffffff, 0x3a3028, sk ? (o.sky === 'night' ? .35 : .8) : .5); scene.add(hemi);
  sun = new THREE.DirectionalLight(sk ? sk[6] : 0xbfd0ff, sk ? sk[7] : 2);
  sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 200 }); sun.shadow.bias = -0.0005;
  scene.add(sun); scene.add(sun.target);
  const gk = o.ground === undefined ? 'grass' : o.ground;
  if (gk && gk !== 'none') {
    if (gk === 'water') { groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(2000, 2000), new THREE.MeshPhysicalMaterial({ color: 0x1b6fa8, roughness: .08, metalness: .1, clearcoat: 1 })); }
    else { groundTex = (GROUNDS[gk] || GROUNDS.grass)(); groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(gk === 'road' ? (o.roadWidth || 16) : 2000, 2000), new THREE.MeshStandardMaterial({ map: groundTex, roughness: .95 })); if (gk === 'road') { const side = new THREE.Mesh(new THREE.PlaneGeometry(2000, 2000), new THREE.MeshStandardMaterial({ map: GROUNDS[o.side || 'grass'](), roughness: 1 })); side.rotation.x = -Math.PI / 2; side.position.y = -0.02; side.receiveShadow = true; scene.add(side); } }
    groundMesh.rotation.x = -Math.PI / 2; groundMesh.receiveShadow = true; scene.add(groundMesh);
  }
  camera.position.set(0, 6, 12); camera.lookAt(0, 0, 0);
  K3.scene = scene; K3.camera = camera; K3.renderer = renderer; K3.sun = sun; K3.ground = groundMesh;
  return K3;
};

K3.scrollGround = function (d) { if (groundTex) groundTex.offset.y += d / (groundMesh.geometry.parameters.height / groundTex.repeat.y); };

function mat(color, o) { o = o || {}; return new THREE.MeshPhysicalMaterial({ color: color || '#cccccc', metalness: o.metal || 0, roughness: o.rough == null ? .55 : o.rough, clearcoat: o.shiny ? 1 : 0, emissive: o.glow ? new THREE.Color(o.glow) : 0x000000, emissiveIntensity: o.glow ? 1.5 : 0, transparent: o.opacity != null, opacity: o.opacity == null ? 1 : o.opacity, flatShading: !!o.flat }); }
function mesh(geo, color, o) { const m = new THREE.Mesh(geo, mat(color, o)); m.castShadow = true; m.receiveShadow = true; return m; }
K3.mat = mat;
K3.box = (w, h, d, color, o) => { const m = mesh(new THREE.BoxGeometry(w, h, d), color, o); return m; };
K3.rbox = (w, h, d, color, o) => { const s = new THREE.Shape(); const r = Math.min(w, h) * .2; s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: r * .3, bevelThickness: r * .3, bevelSegments: 3 }); g.translate(0, 0, -d / 2); return mesh(g, color, o); };
K3.ball = (r, color, o) => mesh(new THREE.SphereGeometry(r, 32, 20), color, o);
K3.cyl = (rt, rb, h, color, o) => mesh(new THREE.CylinderGeometry(rt, rb, h, 24), color, o);
K3.cone = (r, h, color, o) => mesh(new THREE.ConeGeometry(r, h, 24), color, o);
K3.ring = (r, color) => { const m = mesh(new THREE.TorusGeometry(r, r * .12, 16, 48), color || '#ffd23f', { metal: .8, rough: .25, glow: color || '#ffb300' }); return m; };
K3.coin = (r) => { r = r || .5; const g = new THREE.Group(); const c = mesh(new THREE.CylinderGeometry(r, r, r * .18, 32), '#ffc928', { metal: 1, rough: .2 }); c.rotation.x = Math.PI / 2; g.add(c); const s = mesh(new THREE.CylinderGeometry(r * .7, r * .7, r * .2, 5), '#ffdf6b', { metal: 1, rough: .15 }); s.rotation.x = Math.PI / 2; g.add(s); g.userData.spin = 3; spinners.push(g); return g; };
K3.gem = (s, color) => { const m = mesh(new THREE.OctahedronGeometry(s || .5), color || '#41d1ff', { metal: .2, rough: .05, shiny: true, glow: color || '#1aa3ff' }); m.userData.spin = 2; spinners.push(m); return m; };
K3.heart = (s, color) => { const sh = new THREE.Shape(); sh.moveTo(0, -.6); sh.bezierCurveTo(-1.2, .2, -.6, 1, 0, .45); sh.bezierCurveTo(.6, 1, 1.2, .2, 0, -.6); const g = new THREE.ExtrudeGeometry(sh, { depth: .35, bevelEnabled: true, bevelSize: .1, bevelThickness: .1, bevelSegments: 4 }); g.center(); const m = mesh(g, color || '#ff3b5c', { shiny: true, rough: .2 }); m.scale.setScalar(s || .6); m.userData.spin = 2; spinners.push(m); return m; };
K3.tree = (s) => { s = s || 1; const g = new THREE.Group(); const t = K3.cyl(.18 * s, .28 * s, 2.2 * s, '#6b4a32'); t.position.y = 1.1 * s; g.add(t); ['#4f8f2f', '#64a83a', '#7cbf48'].forEach((c, i) => { const l = mesh(new THREE.IcosahedronGeometry((1.3 - i * .25) * s, 0), c, { flat: true, rough: .9 }); l.position.set((Math.random() - .5) * .5 * s, (2.4 + i * .8) * s, (Math.random() - .5) * .5 * s); g.add(l); }); return g; };
K3.pine = (s) => { s = s || 1; const g = new THREE.Group(); const t = K3.cyl(.15 * s, .22 * s, 1.2 * s, '#5b3b24'); t.position.y = .6 * s; g.add(t); [0, 1, 2].forEach(i => { const c = mesh(new THREE.ConeGeometry((1.3 - i * .3) * s, 1.6 * s, 8), '#2f6b3a', { flat: true }); c.position.y = (1.6 + i * .8) * s; g.add(c); }); return g; };
K3.rock = (s, color) => { const m = mesh(new THREE.DodecahedronGeometry(s || 1, 0), color || '#8a8f9c', { flat: true, rough: .9 }); m.scale.y = .7; m.rotation.set(Math.random(), Math.random(), Math.random()); return m; };
K3.cloud = (s) => { s = s || 3; const g = new THREE.Group(); [[0, 0, 1], [.9, .1, .75], [-.9, .1, .7], [.4, .5, .7], [-.4, .45, .65]].forEach(p => { const b = new THREE.Mesh(new THREE.SphereGeometry(p[2] * s, 16, 12), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 })); b.position.set(p[0] * s, p[1] * s, 0); g.add(b); }); return g; };
let facades = null;
K3.building = (w, h, d) => {
  if (!facades) facades = [['#e8c9a0', '#f4dcb8'], ['#c98b6b', '#e0a888'], ['#9aa7b5', '#c0cbd6'], ['#d9b48f', '#efd3b0'], ['#8f9aa8', '#b8c4d0']].map(p => tex(256, 256, (g, W, H) => { const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, p[0]); gr.addColorStop(1, p[1]); g.fillStyle = gr; g.fillRect(0, 0, W, H); for (let y = 14; y < H; y += 32) for (let x = 12; x < W - 16; x += 40) { g.fillStyle = Math.random() < .2 ? '#ffcf7a' : '#46566a'; g.fillRect(x, y, 26, 20); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x, y, 26, 4); } }));
  w = w || 12; h = h || 30; d = d || 12;
  const t = facades[Math.floor(Math.random() * facades.length)].clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(Math.max(1, Math.round(w / 12)), Math.max(1, Math.round(h / 12))); t.needsUpdate = true;
  const side = new THREE.MeshStandardMaterial({ map: t, roughness: .8 }), roof = new THREE.MeshStandardMaterial({ color: 0x6d6258, roughness: 1 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, roof, roof, side, side]); m.castShadow = m.receiveShadow = true; m.position.y = h / 2;
  const g = new THREE.Group(); g.add(m); return g;
};
K3.lamp = () => { const g = new THREE.Group(); const p = K3.cyl(.1, .15, 7, '#9aa0a8', { metal: .8, rough: .3 }); p.position.y = 3.5; g.add(p); const l = K3.box(.8, .2, .4, '#fff2c8', { glow: '#ffd48a' }); l.position.set(0, 7, .5); g.add(l); return g; };

K3.model = function (name, o) {
  o = o || {}; const def = MODELS[name]; if (!def) return Promise.reject(new Error('no model ' + name));
  const p = cache[name] || (cache[name] = loader.loadAsync(ROOT + def.file));
  return p.then(gltf => {
    const src = gltf.scene; const obj = SkeletonUtils.clone(src); obj.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(obj, true); const size = box.getSize(new THREE.Vector3()); const max = Math.max(size.x, size.y, size.z) || 1;
    const scale = (o.size || def.size) / max; obj.scale.setScalar(scale);
    obj.updateMatrixWorld(true); const box2 = new THREE.Box3().setFromObject(obj, true); obj.position.y -= box2.min.y; const c = box2.getCenter(new THREE.Vector3()); obj.position.x -= c.x; obj.position.z -= c.z;
    obj.rotation.y = def.turn;
    obj.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; if (o.color && m.material && (m.material.name === def.paint || (!def.paint && /main|body|Main/i.test(m.material.name)))) { m.material = m.material.clone(); m.material.color = new THREE.Color(o.color); if (def.paint) { m.material = new THREE.MeshPhysicalMaterial({ color: o.color, metalness: 1, roughness: .35, clearcoat: 1, clearcoatRoughness: .03 }); } } } });
    const g = new THREE.Group(); g.add(obj);
    const mixer = new THREE.AnimationMixer(obj); mixers.push(mixer);
    const acts = {}; (gltf.animations || []).forEach(a => { acts[a.name] = mixer.clipAction(a); });
    let cur = null;
    g.anims = Object.keys(acts);
    g.play = (n, fade) => { const a = acts[n] || acts[Object.keys(acts).find(k => k.toLowerCase().includes(String(n).toLowerCase()))]; if (!a || a === cur) return g; a.reset().fadeIn(fade == null ? .25 : fade).play(); if (/jump|death|wave|yes|no|punch|thumbs/i.test(a.getClip().name)) { a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true; } if (cur) cur.fadeOut(fade == null ? .25 : fade); cur = a; return g; };
    if (def.idle) g.play(def.idle, 0);
    g.wheels = ['wheel_fl', 'wheel_fr', 'wheel_rl', 'wheel_rr'].map(n => obj.getObjectByName(n)).filter(Boolean);
    return g;
  });
};

K3.add = (o, x, y, z) => { if (x != null) o.position.set(x, y || 0, z || 0); scene.add(o); return o; };
K3.remove = (o) => { scene.remove(o); const i = spinners.indexOf(o); if (i >= 0) spinners.splice(i, 1); };
K3.follow = (t, o) => { followT = t; followO = Object.assign({ dist: 9, height: 4.5, look: 6, side: 0, lag: .1 }, o || {}); };
K3.shake = (a) => { if (!K.reduceMotion) shakeA = Math.min(.25, (a || .4) * .35); };
K3.hit = (a, b, r) => (a.position || a).distanceTo(b.position || b) < (r || 1.5);
K3.toScreen = (o) => { const v = (o.position || o).clone().project(camera); return { x: (v.x + 1) / 2 * K.w, y: (1 - v.y) / 2 * K.h }; };
K3.endless = (list, dz, span, reset) => { list.forEach(o => { o.position.z += dz; if (o.position.z > (followT ? followT.position.z : 0) + 20) { o.position.z -= span; if (reset) reset(o); } }); };
const pGeo = [new THREE.BoxGeometry(.22, .22, .22), new THREE.TetrahedronGeometry(.2)];
K3.burst = (pos, color, n) => { n = n || 20; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(pGeo[i % 2], new THREE.MeshStandardMaterial({ color: color || '#ffd23f', emissive: color || '#ffb300', emissiveIntensity: .8 })); m.position.copy(pos.position || pos); m.position.y += .5; scene.add(m); parts.push({ m, v: new THREE.Vector3((Math.random() - .5) * 8, Math.random() * 7 + 2, (Math.random() - .5) * 8), life: .8 + Math.random() * .4, r: Math.random() * 10 }); } };
K3.debris = (pos, color, n) => { n = n || 24; for (let i = 0; i < n; i++) { const m = mesh(pGeo[i % 2], i % 3 ? color || '#c4161c' : '#222', { metal: .5, rough: .4 }); m.scale.setScalar(.8 + Math.random() * 1.5); m.position.copy(pos.position || pos); m.position.y += .6; scene.add(m); parts.push({ m, v: new THREE.Vector3((Math.random() - .5) * 12, Math.random() * 9 + 3, (Math.random() - .5) * 10), life: 2.5, r: Math.random() * 12, bounce: true }); } };

let lastT = performance.now(), upd = null;
K3.loop = (fn) => {
  upd = fn; if (K3._running) return; K3._running = true; lastT = performance.now();
  const frame = (now) => {
    requestAnimationFrame(frame);
    const rdt = Math.min(.05, (now - lastT) / 1000); lastT = now;
    if (K3._resize && renderer.domElement.width !== Math.round(K.stage.clientWidth * renderer.getPixelRatio())) K3._resize();
    K.speed = (window.ANYPLAY && window.ANYPLAY.speed) || 1; K.reduceMotion = !!(window.ANYPLAY && window.ANYPLAY.reduceMotion);
    K.time += rdt; const dt = rdt * K.speed;
    try { if (upd) upd(dt, rdt); } catch (e) { if (!K3._err) { K3._err = 1; setTimeout(() => { throw e; }); } }
    mixers.forEach(m => m.update(rdt));
    spinners.forEach(s => s.rotation.y += s.userData.spin * rdt);
    for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.life -= rdt; p.v.y -= 18 * rdt; p.m.position.addScaledVector(p.v, rdt); p.m.rotation.x += p.r * rdt; p.m.rotation.y += p.r * rdt; if (p.bounce && p.m.position.y < .1) { p.m.position.y = .1; p.v.y *= -.35; p.v.x *= .7; p.v.z *= .7; } if (!p.bounce) p.m.scale.setScalar(Math.max(.01, p.life)); if (p.life <= 0) { scene.remove(p.m); parts.splice(i, 1); } }
    if (followT) {
      const f = followT.position; camTarget.set(f.x + followO.side, f.y + followO.height, f.z + followO.dist);
      camPos.lerp(camTarget, camPos.lengthSq() ? followO.lag * 6 * rdt * 10 > 1 ? 1 : followO.lag * 6 * rdt * 10 : 1); camera.position.copy(camPos);
      camera.lookAt(f.x, f.y + 1, f.z - followO.look);
    }
    if (shakeA > 0) { camera.position.x += (Math.random() - .5) * shakeA; camera.position.y += (Math.random() - .5) * shakeA; shakeA = Math.max(0, shakeA - rdt * 2.5); }
    const c = followT ? followT.position : camera.position; sun.position.set(c.x - 30, c.y + 50, c.z - 40); sun.target.position.set(c.x, 0, c.z);
    renderer.render(scene, camera);
    if (K3.onRender) { const f = K3.onRender; K3.onRender = null; try { f(renderer.domElement); } catch (e) {} }
  };
  requestAnimationFrame(frame);
};

if (window.__k3ready) window.__k3ready(K3);