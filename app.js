import { FaceControl } from './face.js';
import { T, LANGS, SPEECH, SEED_TEXT } from './i18n.js';
import { FIREBASE } from './auth-config.js';
import { runTest, runSolo, testerMain, soloMain } from './tester.js';
import { makeGame } from './maker.js';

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

const SEEDS = [];
const FEAT = [
  { id: 'f-stock', tpl: 'stock', genre: 'sim', pal: 1, tags: ['head', 'touch', 'voice'], engine: 'ui',
    t: { ko: ['반지하 탈출 투자', '100만 원으로 30일 안에 한강 뷰까지'], en: ['Basement to Penthouse', 'Turn 1 million won into a river-view home in 30 days'], es: ['Del sótano al ático', 'Convierte 1 millón de wones en una casa con vista al río'], ja: ['半地下から一発逆転', '100万ウォンで30日以内に漢江ビューへ'] },
    scene: 'A young Korean man in a hoodie sits in a tiny dim semi-basement room at night, laptop glowing with green rising stock charts reflected in his wide hopeful eyes, through the small high window you can see the glittering Han River skyline and luxury apartments far away, instant noodles and receipts on the desk, cinematic teal and gold lighting' },
  { id: 'f-idol', off: true, tpl: 'idol', genre: 'grow', pal: 4, tags: ['head', 'touch', 'voice'], engine: 'ui',
    t: { ko: ['D-100 데뷔 프로젝트', '연습생 4명을 100일 만에 데뷔 무대로'], en: ['D-100 Debut Project', 'Train 4 trainees to their debut stage in 100 days'], es: ['Proyecto Debut D-100', 'Entrena a 4 aprendices para su debut en 100 días'], ja: ['D-100 デビュープロジェクト', '練習生4人を100日でデビューへ'] },
    scene: 'Four stylish K-pop trainees in matching streetwear practice a powerful dance move in a mirrored practice room late at night, sweat glistening, one of them looking at the mirror with fierce determination, a big D-100 countdown poster blurred on the wall, pink and violet stage lights spilling in' },
  { id: 'f-tteok', tpl: 'tteok', genre: 'sim', pal: 2, tags: ['head', 'touch', 'voice'], engine: 'ui',
    t: { ko: ['분식왕 떡볶이', '맵기와 토핑을 맞춰 3일 안에 맛집 등극'], en: ['Tteokbokki King', 'Nail every spice level and topping to become the top street food spot'], es: ['Rey del Tteokbokki', 'Acierta el picante y los toppings para ser el mejor puesto'], ja: ['トッポッキ王', '辛さとトッピングを合わせて3日で人気店へ'] },
    scene: 'A cheerful young chef in a red apron lifts a huge steaming pan of glossy red tteokbokki at a busy Korean street food stall at night, a long line of excited customers and a famous food YouTuber filming, warm lantern light, rising steam and sauce bubbles' },
  { id: 'f-race', tpl: 'race3d', genre: 'race', pal: 3, tags: ['head', 'touch'], engine: '3d', cfg: { sky: 'sunset', carColor: '#c4161c', goal: 3000 },
    t: { ko: ['노을 고속도로', '노을 속 고속도로를 슈퍼카로 끝까지'], en: ['Sunset Highway', 'Drive a supercar to the end of the sunset highway'], es: ['Autopista al Atardecer', 'Conduce un superdeportivo hasta el final de la autopista'], ja: ['夕焼けハイウェイ', 'スーパーカーで夕焼けの高速道路を走り抜けろ'] },
    scene: 'A glossy red supercar racing at full speed on an empty coastal highway at golden hour, low dramatic camera angle near the wheel, motion blur on the road, orange and pink sunset sky, lens flare, palm trees and ocean' },
  { id: 'f-night', tpl: 'race3d', genre: 'race', pal: 5, tags: ['head', 'touch'], engine: '3d', cfg: { sky: 'night', carColor: '#1f6bff', goal: 4000, traffic: 1.3 },
    t: { ko: ['심야 질주', '네온 불빛 아래 한밤의 고속도로 레이스'], en: ['Midnight Rush', 'A neon-lit highway race in the dead of night'], es: ['Carrera de Medianoche', 'Una carrera nocturna bajo luces de neón'], ja: ['ミッドナイトラッシュ', 'ネオンの下、真夜中のハイウェイレース'] },
    scene: 'A sleek blue sports car weaving between trucks on a rain-wet city highway at midnight, neon signs and streetlights reflecting on the road, light trails, cinematic blue and magenta lighting, intense speed' },
  { id: 'f-robot', tpl: 'run3d', genre: 'race', pal: 0, tags: ['head', 'touch'], engine: '3d', cfg: { hero: 'robot', sky: 'night', ground: 'city', color: '#5b8cff', speed: 1 },
    t: { ko: ['새벽 배달 로봇', '잠든 도시를 달려 새벽 배송 완료'], en: ['Dawn Delivery Bot', 'Dash through the sleeping city to finish the dawn delivery'], es: ['Robot Repartidor', 'Corre por la ciudad dormida para entregar al amanecer'], ja: ['夜明けの配達ロボ', '眠る街を駆け抜けて早朝配達を完了せよ'] },
    scene: 'A cute determined delivery robot carrying a glowing parcel sprints down a quiet city street just before dawn, leaping over a traffic cone, wet asphalt reflecting street lamps, sky turning from deep blue to soft orange behind tall buildings' },
  { id: 'f-horse', tpl: 'run3d', genre: 'race', pal: 6, tags: ['head', 'touch'], engine: '3d', cfg: { hero: 'horse', sky: 'sunset', ground: 'grass', color: '#c8743a', speed: 1.05 },
    t: { ko: ['초원의 질주', '노을 지는 초원을 달리는 야생마'], en: ['Wild Run', 'A wild horse racing across the sunset plains'], es: ['Galope Salvaje', 'Un caballo salvaje cruza la pradera al atardecer'], ja: ['草原の疾走', '夕焼けの草原を駆ける野生の馬'] },
    scene: 'A powerful wild horse galloping across a golden grassland at sunset, mane flying, dust and golden light, low camera angle, distant mountains and dramatic clouds' },
  { id: 'f-snow', tpl: 'run3d', genre: 'race', pal: 5, tags: ['head', 'touch'], engine: '3d', cfg: { hero: 'soldier', sky: 'day', ground: 'snow', color: '#3aa0ff', wall: '#2b6cb0', speed: 1.1 },
    t: { ko: ['설산 탈출', '눈보라 치는 설산에서 끝까지 살아남기'], en: ['Snow Peak Escape', 'Survive the blizzard on the snowy mountain'], es: ['Escape de la Montaña', 'Sobrevive a la ventisca en la montaña nevada'], ja: ['雪山脱出', '吹雪の雪山を最後まで生き延びろ'] },
    scene: 'A mountain rescuer in a bright winter jacket running through deep snow down a steep slope as an avalanche roars behind, pine trees, flying snow, cold blue light with a warm sunbeam breaking through clouds' }
].filter(f => !f.off);
const GENRES = ['all', 'grow', 'puzzle', 'race', 'sim'];

const DEFAULT_PROFILE = { name: '', head: true, mouth: true, blink: false, mirror: false, flipV: false, sens: 1, speed: 1, reduceMotion: false };
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { toast(t('storageFull')); } };
let profile = { ...DEFAULT_PROFILE, ...load('ap-profile', {}) };
let games = load('ap-games', []);
let plays = load('ap-plays', {});
let covers = load('ap-covers', {});
let bests = load('ap-best', {});
let arts = load('ap-art4', {});
let genre = 'all';
let lang = load('ap-lang', null) || 'ko';
if (!load('ap-wipe1', false)) { games = []; covers = {}; arts = {}; plays = {}; save('ap-games', games); save('ap-covers', covers); save('ap-art4', arts); save('ap-plays', plays); save('ap-wipe1', true); }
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

let shared = [];
let featCovers = load('ap-fcov', {});
function featGames() {
  return FEAT.map(f => {
    const tx = f.t[lang] || f.t.ko;
    return { id: f.id, feat: true, title: tx[0], oneLine: tx[1], genre: f.genre, pal: f.pal, tags: f.tags, plays: Math.max(plays[f.id] || 0, sharedPlays[f.id] || 0), cover: featCovers[f.id] || coverSVG({ id: f.id, title: tx[0], genre: f.genre }), fallback: coverSVG({ id: f.id, title: tx[0], genre: f.genre }) };
  });
}
let sharedPlays = {};
let trMap = load('ap-tr', {});
function allGames() {
  const localIds = new Set(games.map(g => g.id));
  const list = [...games.filter(g => !g.id.startsWith('seed-')).map(g => ({ ...g, mine: true })), ...shared.filter(g => !localIds.has(g.id))].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  const user = list.map(g => {
    const tr = trMap[g.id]?.[lang] || g.tr?.[lang];
    const tx = (g.lang || 'ko') !== lang && tr ? [tr.title, tr.oneLine] : null;
    const fbk = coverSVG({ ...g, genre: gkey(g.genre) });
    return { ...g, ...(tx ? { title: tx[0], oneLine: tx[1] } : {}), genre: gkey(g.genre), tags: (g.tags || ['head', 'touch']).map(tkey), plays: Math.max(plays[g.id] || 0, sharedPlays[g.id] || 0), fallback: fbk, cover: arts[g.id] && covers[g.id] ? covers[g.id] : g.cover || fbk };
  });
  return [...featGames(), ...user];
}

function hashN(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return Math.abs(h); }
const COVER_KIND = { 'seed-idol': 'stage', 'seed-stock': 'chart', 'seed-tteok': 'bowl', 'seed-race': 'road' };
const COVER_PAL = [['#0b1026', '#3b1d7a', '#ff4fa3'], ['#04140f', '#0f5e4b', '#34d399'], ['#170a05', '#7c2d12', '#fb923c'], ['#0a0f2c', '#1e3a8a', '#fbbf24'], ['#12061f', '#581c87', '#f472b6'], ['#05121c', '#0e4a6b', '#38bdf8'], ['#140d02', '#713f12', '#facc15']];
function coverSVG(g) {
  const h = hashN(g.id + (g.title || ''));
  const kind = COVER_KIND[g.id] || ({ race: 'road', sim: 'chart', grow: 'stage', puzzle: 'grid', action: 'orbit' }[g.genre]) || ['orbit', 'grid', 'wave'][h % 3];
  const P = g.id === 'seed-idol' ? COVER_PAL[4] : g.id === 'seed-stock' ? COVER_PAL[1] : g.id === 'seed-tteok' ? COVER_PAL[2] : g.id === 'seed-race' ? COVER_PAL[3] : COVER_PAL[h % COVER_PAL.length];
  const [d, m, a] = P, W = 480, H = 320, u = 'c' + (h % 99999);
  let art = '';
  if (kind === 'stage') {
    art = [0, 1, 2, 3, 4].map(i => { const x = 60 + i * 90; return `<path d="M${x} -10 L${x - 70 + i * 10} ${H} L${x + 70 - i * 10} ${H} Z" fill="url(#${u}b)" opacity="${.18 + (i % 2) * .12}"/>`; }).join('')
      + `<ellipse cx="240" cy="300" rx="230" ry="40" fill="${a}" opacity=".25" filter="url(#${u}f)"/><rect x="0" y="282" width="480" height="40" fill="${d}" opacity=".7"/>`
      + Array.from({ length: 26 }, (_, i) => { const x = (hashN(u + i) % 480), y = (hashN(i + u) % 220); return `<circle cx="${x}" cy="${y}" r="${1 + i % 3 * .6}" fill="#fff" opacity="${.25 + (i % 4) * .15}"/>`; }).join('');
  } else if (kind === 'chart') {
    let pts = [], v = 230; for (let i = 0; i <= 16; i++) { v += ((hashN(u + 'p' + i) % 60) - 36); v = Math.max(70, Math.min(260, v)); pts.push([i * 30, i === 16 ? 80 : v]); }
    const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');
    art = Array.from({ length: 6 }, (_, i) => `<line x1="0" x2="480" y1="${40 + i * 50}" y2="${40 + i * 50}" stroke="#fff" opacity=".06"/>`).join('')
      + `<path d="${line} L480 320 L0 320 Z" fill="url(#${u}b)" opacity=".55"/><path d="${line}" fill="none" stroke="${a}" stroke-width="4" stroke-linejoin="round" filter="url(#${u}g)"/><circle cx="480" cy="80" r="9" fill="#fff"/><circle cx="480" cy="80" r="22" fill="${a}" opacity=".3"/>`;
  } else if (kind === 'bowl') {
    art = `<circle cx="240" cy="190" r="128" fill="${a}" opacity=".18" filter="url(#${u}f)"/>`
      + [120, 96, 70].map((r, i) => `<circle cx="240" cy="190" r="${r}" fill="none" stroke="${i ? a : '#fff'}" stroke-width="${i ? 2 : 6}" opacity="${i ? .35 : .9}"/>`).join('')
      + `<circle cx="240" cy="190" r="92" fill="url(#${u}b)" opacity=".85"/>`
      + [0, 1, 2].map(i => `<path d="M${200 + i * 40} 70 C ${180 + i * 40} 40, ${225 + i * 40} 30, ${205 + i * 40} 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".35" filter="url(#${u}f2)"/>`).join('');
  } else if (kind === 'road') {
    art = `<circle cx="240" cy="150" r="70" fill="${a}" filter="url(#${u}g)"/><circle cx="240" cy="150" r="130" fill="${a}" opacity=".18" filter="url(#${u}f)"/><rect x="0" y="160" width="480" height="160" fill="${d}"/>`
      + `<path d="M210 160 L60 320 L420 320 L270 160 Z" fill="#111827"/><path d="M238 160 L230 320 L250 320 L242 160 Z" fill="${a}" opacity=".9"/>`
      + Array.from({ length: 9 }, (_, i) => { const x = i * 60 - 10, hh = 40 + (hashN(u + 'b' + i) % 70); return x < 150 || x > 300 ? `<rect x="${x}" y="${160 - hh}" width="44" height="${hh}" fill="${d}" opacity=".9"/>` : ''; }).join('')
      + `<line x1="0" y1="160" x2="480" y2="160" stroke="${a}" stroke-width="2" opacity=".7"/>`;
  } else if (kind === 'grid') {
    art = Array.from({ length: 24 }, (_, i) => { const x = 40 + (i % 6) * 70, y = 30 + Math.floor(i / 6) * 70, on = hashN(u + i) % 3 === 0; return `<rect x="${x}" y="${y}" width="56" height="56" rx="14" fill="${on ? a : '#fff'}" opacity="${on ? .85 : .07}"/>`; }).join('');
  } else if (kind === 'wave') {
    art = [0, 1, 2, 3].map(i => `<path d="M0 ${150 + i * 35} C 120 ${110 + i * 35}, 300 ${200 + i * 35}, 480 ${140 + i * 35} L480 320 L0 320 Z" fill="${a}" opacity="${.12 + i * .1}"/>`).join('');
  } else {
    art = `<circle cx="300" cy="140" r="150" fill="none" stroke="#fff" opacity=".08"/><circle cx="300" cy="140" r="100" fill="none" stroke="#fff" opacity=".12"/><circle cx="300" cy="140" r="58" fill="url(#${u}b)"/><circle cx="${300 + 100 * Math.cos(h)}" cy="${140 + 100 * Math.sin(h)}" r="10" fill="${a}" filter="url(#${u}g)"/><circle cx="${300 + 150 * Math.cos(h * 3)}" cy="${140 + 150 * Math.sin(h * 3)}" r="6" fill="#fff"/>`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><defs>
<linearGradient id="${u}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${m}"/><stop offset="1" stop-color="${d}"/></linearGradient>
<linearGradient id="${u}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${a}" stop-opacity="0"/></linearGradient>
<radialGradient id="${u}r" cx=".75" cy=".15" r=".8"><stop offset="0" stop-color="${a}" stop-opacity=".45"/><stop offset="1" stop-color="${a}" stop-opacity="0"/></radialGradient>
<filter id="${u}f"><feGaussianBlur stdDeviation="30"/></filter><filter id="${u}f2"><feGaussianBlur stdDeviation="3"/></filter><filter id="${u}g"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<linearGradient id="${u}v" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient></defs>
<rect width="${W}" height="${H}" fill="url(#${u}a)"/><rect width="${W}" height="${H}" fill="url(#${u}r)"/>${art}<rect width="${W}" height="${H}" fill="url(#${u}v)"/></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

const LOGO_PAL = [['#fff7c2', '#ffc928', '#ff6a1a', '#6b1d00'], ['#ffffff', '#ff9ce6', '#b14dff', '#3b0764'], ['#eafff3', '#5cffb0', '#00a86b', '#063b25'], ['#fff3b0', '#ffb020', '#ff3d1f', '#6b0f00'], ['#e0f2ff', '#7cc4ff', '#2563eb', '#0b2a6b'], ['#fff1f5', '#ff8fb1', '#e11d48', '#5c0a24']];
const SEED_LOGO = { 'seed-idol': 1, 'seed-stock': 2, 'seed-tteok': 3, 'seed-race': 0 };
function logoHtml(g) {
  const t = String(g.title || '').trim(); if (!t) return '';
  const p = LOGO_PAL[SEED_LOGO[g.id] ?? (hashN(g.id) % LOGO_PAL.length)];
  const words = t.split(/\s+/); let l1 = t, l2 = '';
  if (t.length > 5 && words.length > 1) { let best = 1, diff = 1e9; for (let i = 1; i < words.length; i++) { const d = Math.abs(words.slice(0, i).join(' ').length - words.slice(i).join(' ').length); if (d < diff) { diff = d; best = i; } } l1 = words.slice(0, best).join(' '); l2 = words.slice(best).join(' '); }
  const longest = Math.max(l1.length, l2.length), fs = Math.max(17, Math.min(34, Math.round(150 / Math.max(3, longest))));
  const line = s => `<span class="lg-w"><span class="lg-o">${esc(s)}</span><span class="lg-f">${esc(s)}</span></span>`;
  return `<div class="cv-logo" style="--a:${p[0]};--b:${p[1]};--c:${p[2]};--sh:${p[3]};font-size:${fs}px">${line(l1)}${l2 ? '<br>' + line(l2) : ''}</div>`;
}

function fmt(n) { try { return new Intl.NumberFormat(lang, { notation: 'compact' }).format(n || 0); } catch { return String(n || 0); } }

function cardArt(g, mini) {
  const [bg, ink] = PALETTE[(g.pal ?? 0) % PALETTE.length];
  const count = `<span class="cnt">${icon('eye')}${fmt(g.plays)}</span>`;
  const src = g.cover || '';
  const fb = g.fallback && g.fallback !== src ? ` onerror="this.onerror=null;this.src='${g.fallback.replace(/'/g, '%27')}'"` : '';
  const pic = src ? `<img alt="" src="${src}"${fb}>` : icon(g.icon || 'game');
  return `<div class="art" style="background:${bg};color:${ink}">${pic}${mini ? '' : count}</div>`;
}

function renderHome() {
  $('#pills').innerHTML = GENRES.map(x => `<button class="pill ${x === genre ? 'on' : ''}" data-g="${x}">${t('g_' + x)}</button>`).join('');
  const list = allGames().filter(g => genre === 'all' || g.genre === genre);
  $('#homeGrid').innerHTML = list.length ? list.map(g => `
    <button class="card" data-play="${g.id}">${cardArt(g)}<div class="bd"><p class="t">${esc(g.title)}</p><p class="d">${esc(g.oneLine)}</p><div class="tags">${g.tags.map(x => `<span class="tag">${t('tag_' + x)}</span>`).join('')}</div></div></button>`).join('')
    : allGames().length ? `<p class="d">${t('emptyGenre')}</p>`
    : `<div class="empty-home"><svg viewBox="0 0 120 90" class="eh-art"><defs><linearGradient id="ehg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff7a45"/><stop offset="1" stop-color="#a855f7"/></linearGradient></defs><rect x="14" y="18" width="92" height="56" rx="16" fill="none" stroke="url(#ehg)" stroke-width="3"/><circle cx="40" cy="46" r="7" fill="url(#ehg)"/><rect x="62" y="40" width="10" height="10" rx="3" fill="#FFD25A"/><rect x="76" y="40" width="10" height="10" rx="3" fill="#ff7a45" opacity=".7"/><path d="M52 8l4 8M68 8l-4 8" stroke="#FFD25A" stroke-width="3" stroke-linecap="round"/></svg><p class="t">${t('homeEmptyT')}</p><p class="d">${t('homeEmptyD')}</p><button class="b bo" id="heroPick2">${t('homeEmptyB')}</button></div>`;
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
  const hs = $('#hfState'); if (hs) { hs.textContent = profile.handsFree ? 'ON' : 'OFF'; hs.classList.toggle('on', !!profile.handsFree); }
  const vs = $('#voState'); if (vs) { vs.textContent = profile.voice ? 'ON' : 'OFF'; vs.classList.toggle('on', !!profile.voice); }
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

const FLAGS = {
  ko: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="5" fill="#cd2e3a"/><path d="M10 10a5 5 0 0 0 10 0a2.5 2.5 0 0 0-5 0a2.5 2.5 0 0 1-5 0z" fill="#0047a0"/><g stroke="#000" stroke-width="1.1"><path d="M4 4.5l2.5-2M5 5.5l2.5-2M6 6.5l2.5-2M22 13.5l2.5 2M23 12.5l2.5 2M21.5 15l2.5 2M4 15.5l2.5 2M6 13.5l2.5 2M22.5 4l2.5 2M21.5 5l2.5 2"/></g></svg>',
  en: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#b22234"/><g fill="#fff"><rect y="1.54" width="30" height="1.54"/><rect y="4.62" width="30" height="1.54"/><rect y="7.7" width="30" height="1.54"/><rect y="10.78" width="30" height="1.54"/><rect y="13.86" width="30" height="1.54"/><rect y="16.94" width="30" height="1.54"/></g><rect width="13" height="10.8" fill="#3c3b6e"/></svg>',
  es: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#aa151b"/><rect y="5" width="30" height="10" fill="#f1bf00"/></svg>',
  ja: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="6" fill="#bc002d"/></svg>'
};
const LCODE = { ko: 'KR', en: 'EN', es: 'SP', ja: 'JP' };
function renderLang() {
  $('#langbar').innerHTML = ['ko', 'en', 'es', 'ja'].map(k => `<button class="lb ${k === lang ? 'on' : ''}" data-langpick="${k}" aria-label="${LCODE[k]}">${FLAGS[k]}<b>${LCODE[k]}</b></button>`).join('');
}
function renderAll() { applyLang(); renderLang(); renderHome(); renderFind(); renderMake(); renderMe(); }

function go(tab) {
  $$('.sc').forEach(s => s.classList.toggle('on', s.dataset.s === tab));
  $$('.nv').forEach(n => n.classList.toggle('on', n.dataset.t === tab));
  window.scrollTo(0, 0);
  coachEvent('tab');
}

async function api(task, body) {
  const r = await fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ task, lang, ...body }) });
  const d = await r.json().catch(() => ({ error: r.status === 504 ? 'Timeout (504)' : 'HTTP ' + r.status }));
  if (!r.ok || d.error) throw new Error(d.error || 'HTTP ' + r.status);
  return d;
}

function bridgeMain(S) {
  window.ANYPLAY = { speed: S.speed || 1, reduceMotion: !!S.reduceMotion, lang: S.lang || 'ko', best: S.best || {}, art: S.art || '', pal: S.pal || [] };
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
  if (S.autotest) window.__bridge = { send: send, wait: wait, down: down, up: up, tap: tap, three: !!S.three, role: S.role };
  window.addEventListener('load', function () { send({ type: 'ready' }); });
}
const BRIDGE = '(' + bridgeMain.toString() + ')(__S__);';

const KIT = await fetch('kit.js').then(r => r.ok ? r.text() : '').catch(() => '');
const KIT3D = await fetch('kit3d.js').then(r => r.ok ? r.text() : '').catch(() => '');
const KITSHOOT = await fetch('kit-shoot.js').then(r => r.ok ? r.text() : '').catch(() => '');
const KITSWARM = await fetch('kit-swarm.js').then(r => r.ok ? r.text() : '').catch(() => '');
const NODBASE = await fetch('nod-base.js').then(r => r.ok ? r.text() : '').catch(() => '');
const MAP3D = '<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"}}<\/script>';

const TPL = {};
async function tpl(name, cfg) {
  if (!TPL[name]) TPL[name] = await fetch('games/' + name + '.html').then(r => r.ok ? r.text() : '').catch(() => '');
  if (!TPL[name]) return '';
  return TPL[name].replace('<head>', '<head><script>window.GAME_CONFIG=' + JSON.stringify(cfg).replace(/</g, '\\u003c') + '<\/script>');
}
const race3d = cfg => tpl('race3d', cfg);

// 키트 없이 AI가 전부 짠 게임인지
const isSolo = code => /\bGAME\s*=/.test(code) && !/\bK3?\.(screen|loop|setup|shooter|swarm|goal)\b/.test(code);

function inject(code, opts) {
  code = String(code || '').replace(/<script[^>]*\ssrc=["']https?:\/\/[^"']*["'][^>]*>\s*<\/script>/gi, '');
  const head = '<script>' + BRIDGE.replace('__S__', JSON.stringify({ lang, ...opts })) + '<\/script>';
  if (isSolo(code)) {
    const own = head + (opts?.autotest ? '<script>(' + soloMain.toString() + ')();<\/script>' : '') + '<script>' + NODBASE + '<\/script>' + (/from\s*['"]three/.test(code) ? MAP3D : '');
    return /<head[^>]*>/i.test(code) ? code.replace(/<head[^>]*>/i, m => m + own) : /<html[^>]*>/i.test(code) ? code.replace(/<html[^>]*>/i, m => m + '<head>' + own + '</head>') : own + code;
  }
  if (!KIT) toast('kit.js missing');
  let b = head + '<script>' + KIT + '<\/script>';
  if (/\bK\.swarm\b/.test(code)) b += '<script>' + KITSWARM + '<\/script>';
  if (/\bK3\./.test(code) && !/importmap/.test(code)) b += '<script>window.K3={ready:new Promise(function(r){window.__k3ready=r})}<\/script>' + MAP3D + '<script type="module">' + KIT3D + (/\bK3\.shooter\b/.test(code) ? '\n' + KITSHOOT : '') + '<\/script>';
  if (opts?.autotest) b += '<script>(' + testerMain.toString() + ')();<\/script>';
  if (/<head[^>]*>/i.test(code)) return code.replace(/<head[^>]*>/i, m => m + b);
  if (/<html[^>]*>/i.test(code)) return code.replace(/<html[^>]*>/i, m => m + '<head>' + b + '</head>');
  return b + code;
}

const usesK3 = code => /\bK3\./.test(code);
// 게임 색 3개는 코드 끝 주석에 같이 적어 둔다. 그래야 공유하거나 리믹스해도 색이 따라간다.
const palOf = g => (String(g.code || '').match(/<!--pal:([#0-9a-fA-F,]+)-->/)?.[1] || '').split(',').filter(Boolean);
const withPal = (code, plan) => plan?.style?.colors?.length ? code + '\n<!--pal:' + plan.style.colors.join(',') + '-->' : code;
const testGame = (code, plan) => isSolo(code) ? runSolo(role => inject(code, { autotest: true, role, pal: plan?.style?.colors || [], speed: 1, reduceMotion: true }), /from\s*['"]three/.test(code)) : runTest(inject(code, { autotest: true, pal: plan?.style?.colors || [], speed: 1, reduceMotion: true, three: usesK3(code) }), usesK3(code));

function setStep(i, state, note) {
  const li = $$('#steps li')[i];
  if (li) li.className = state;
  if (note !== undefined) $('#ldNote').textContent = note;
}

async function buildGame(plan, idea, id, crew = {}) {
  $('#steps').innerHTML = t('steps').map((s, i) => `<li><span class="n">${i + 1}</span>${s}</li>`).join('');
  $('#ldTitle').textContent = plan.title || t('ldMaking');
  $('#ldNote').textContent = '';
  $('#loader').classList.remove('hidden');
  // 비교할 때 쓴다: 주소 끝에 ?kit=1을 붙이면 예전처럼 키트로 만든다
  plan.kit = new URLSearchParams(location.search).get('kit') === '1';
  let awake = null; navigator.wakeLock?.request('screen').then(w => { awake = w; }, () => {});
  const say = (what, n, memo) => {
    if (what === 'build') setStep(1, 'on', t('nWriting'));
    if (what === 'test') { setStep(1, 'done'); setStep(2, 'on', t('nTesting')); }
    if (what === 'judge') { setStep(2, 'done'); setStep(3, 'on', t('nJudging')); }
    if (what === 'improve') setStep(3, 'on', t('nImprove', n) + (memo ? '\n' + memo : ''));
    if (what === 'fix') setStep(3, 'on', n == null ? t('nFixing') : t('nBelow', n));
  };
  try {
    setStep(0, 'done');
    const { code, score, made } = await makeGame({ plan, idea, team: crew.team, spent: crew.spent || 0, api, test: code => testGame(code, plan), say });
    console.info('Nod', plan.title, made);
    [1, 2].forEach(i => setStep(i, 'done'));
    setStep(3, score === null ? 'fail' : 'done', score === null ? t('nSkip') : t('nScore', score));
    return finishGame(plan, idea, id, withPal(code, plan), score, null, null, made);
  } catch (e) {
    $('#ldNote').textContent = t('nFail') + e.message;
    await new Promise(r => setTimeout(r, 2500));
    throw e;
  } finally {
    awake?.release().catch(() => {});
    $('#loader').classList.add('hidden');
  }
}

function finishGame(plan, idea, id, code, score, template, cfg, made) {
    const g = {
      id: id || 'g-' + Date.now().toString(36),
      title: plan.title, oneLine: plan.oneLine, genre: gkey(plan.genre),
      icon: GENRE_ICON[gkey(plan.genre)], pal: id ? (SEEDS.find(s => s.id === id)?.pal ?? 0) : Math.floor(Math.random() * PALETTE.length),
      tags: ['head', 'touch'], plays: 0, plan, idea, code, score, template: template || null, cfg: cfg || null, made: made || null, lang, createdAt: Date.now()
    };
    if (id) Object.assign(g, SEEDS.find(s => s.id === id) || {}, { title: plan.title, oneLine: plan.oneLine, plan, code, score, template: template || null, cfg: cfg || null });
    if (covers._new) { covers[g.id] = covers._new; delete covers._new; }
    save('ap-covers', covers);
    games = [g, ...games.filter(x => x.id !== g.id)];
    save('ap-games', games);
    shareGame(g).then(() => requestArt(g));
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
  if (!g || (g.feat ? featCovers[g.id] : arts[g.id]) || artBusy[g.id]) return;
  artBusy[g.id] = true;
  try {
    const plan = g.plan || { title: g.title, oneLine: g.oneLine, engine: g.template ? '3d' : 'ui', goal: g.idea || '' };
    const { img } = await api('art', { plan });
    if (!img) return;
    if (g.feat) {
      featCovers[g.id] = await shrink(img, 420, 560, .82);
      save('ap-fcov', featCovers); renderAll();
      const f = await fsInit();
      if (f) { try { await f.F.setDoc(f.F.doc(f.db, 'feat', g.id), { img: await shrink(img, 360, 480, .8) }, { merge: true }); } catch {} }
      return;
    }
    arts[g.id] = await shrink(img, 540, 720, .82);
    covers[g.id] = await shrink(img, 420, 560, .84);
    try { save('ap-art4', arts); } catch {}
    save('ap-covers', covers); renderAll();
    const f = await fsInit();
    if (f) { try { await f.F.updateDoc(f.F.doc(f.db, 'games', g.id), { cover: await shrink(img, 300, 400, .76) }); } catch {} }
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
  <p class="lbl">${t('level')}</p>${t('levels').map((l, i) => `<button class="chip ${i === 1 ? 'on' : ''}" data-lv="${i}">${l}</button>`).join('')}
  <p class="lbl">${t('myWay')}</p>${chip('head', t('chipHead'))}${chip('mouth', t('chipMouth'))}${chip('blink', t('chipBlink'))}${chip('reduceMotion', t('chipMotion'))}
  <p class="d">${t('minutes', esc(plan.minutes || 3))}</p>
  <div class="two"><button class="b bg" id="rePlan">${icon('refresh')}${t('replan')}</button><button class="b bo" id="doBuild">${t('build')}</button></div>`;
}

const handsOn = () => !profile.handsFree && profile.mode !== 'head' && profile.mode !== 'voice';

// 만든 게임을 글과 말로 설명한다. 목소리로 쓰는 사람은 설명이 끝나면 게임이 저절로 켜진다
let telling = null;
function explainGame(g) {
  const p = g.plan, keyName = { ArrowLeft: t('keyL'), ArrowRight: t('keyR'), Space: t('keyM') };
  const how = (p.controls || []).map(c => [keyName[c.key], String(c.action || '').replace(/^[^:：]{1,14}[:：]\s*/, '')]).filter(x => x[0] && x[1]);
  openSheet(`<h3>${esc(g.title)}</h3><p class="d">${esc(t('madeFor', g.idea.slice(0, 60)))}</p>
  <p class="t" style="font-weight:500">${esc(p.oneLine)}</p>
  <p class="lbl">${t('win')}</p><p class="t" style="font-weight:500">${esc(p.goal)}</p>
  <p class="lbl">${t('controls')}</p>${how.map(([k, v]) => `<div class="ctl"><span class="key">${k}</span>${esc(v)}</div>`).join('')}
  <div class="two"><button class="b bo" id="exPlay">${t('exPlay')}</button><button class="b bg" id="exRedo">${t('exRedo')}</button></div>`);
  const me = telling = {};
  const hush = () => { telling = null; if (window.speechSynthesis) speechSynthesis.cancel(); };
  const play = () => { if (telling !== me) return; hush(); closeSheet(); openGame(g); };
  $('#exPlay').onclick = play;
  $('#exRedo').onclick = () => { hush(); startCreate(g.idea, null, true); };
  setTimeout(() => navSet($('#exPlay')), 80);
  if (profile.mode !== 'voice' && !profile.speak) return;
  const next = () => { if (profile.mode === 'voice' && telling === me && $('#exPlay') && shown('#sheetBg')) play(); };
  if (!window.speechSynthesis) return setTimeout(next, 15000);
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance([g.title, p.oneLine, p.goal, ...how.map(x => x.join('. '))].join('. '));
  u.lang = SPEECH[lang] || 'ko-KR';
  u.onend = () => setTimeout(next, 1200);
  setTimeout(() => { if (telling === me) speechSynthesis.speak(u); }, 200);
  setTimeout(next, 45000);
}

// 한 번에 게임 하나만 만든다. 같은 주문이 34초 차이로 두 번 만들어진 적이 있다. 무료 사용량이 두 배로 든다
let making = false;
async function startCreate(idea, id, auto) {
  if (making) return toast(t('planning'));
  making = true;
  try { await create(idea, id, auto); } finally { making = false; }
}
async function create(idea, id, auto) {
  idea = (idea || '').trim();
  if (!idea) { toast(t('needIdea')); $('#idea').focus(); return; }
  openSheet(`<h3>${t('planning')}</h3><p class="d">${t('planningD')}</p>`);
  let plan, crew;
  const began = Date.now();
  try { const r = await api('plan', { idea, profile: profileWords() }); plan = r.plan; crew = { team: r.team, spent: Date.now() - began }; }
  catch (e) { openSheet(`<h3>${t('planFail')}</h3><p class="d">${esc(e.message)}</p><div class="two"><button class="b bg" data-close>${t('close')}</button></div>`); return; }
  // 얼굴이나 목소리로 쓰는 사람에게는 고르는 창을 띄우지 않는다. 알아서 만들고, 다 되면 설명한다
  if (auto || !handsOn()) {
    closeSheet();
    try {
      const g = await buildGame(plan, idea, id, crew);
      $('#idea').value = '';
      if (handsOn()) openGame(g); else explainGame(g);
    } catch (e) { toast(t('buildFail') + e.message.slice(0, 60)); }
    return;
  }
  openSheet(planHtml(plan));
  $('#rePlan').onclick = () => startCreate(idea, id);
  $('#doBuild').onclick = async () => {
    if (making) return;
    making = true; closeSheet();
    try { const g = await buildGame(plan, idea, id, crew); $('#idea').value = ''; openGame(g); }
    catch (e) { toast(t('buildFail') + e.message.slice(0, 60)); } finally { making = false; }
  };
  $$('#sheet [data-lv]').forEach(c => c.onclick = () => {
    $$('#sheet [data-lv]').forEach(x => x.classList.toggle('on', x === c));
    plan.level = ['easy', 'normal', 'hard'][c.dataset.lv];
  });
  $$('#sheet [data-pk]').forEach(c => c.onclick = () => { profile[c.dataset.pk] = !profile[c.dataset.pk]; save('ap-profile', profile); c.classList.toggle('on', profile[c.dataset.pk]); });
}

let face = null;
let camFailed = false;
let appNav = false, navEl = null, navRep = null;
const shown = id => !$(id).classList.contains('hidden');
function sendKey(type, key) {
  if (type === 'gone') {
    if (current) { toast(t('hfGone')); return closeGame(); }
    if (shown('#sheetBg')) return closeSheet();
    return;
  }
  if (type === 'menu') return onMenu();
  if (current && !appNav && !shown('#sheetBg') && !shown('#auth')) return $('#frame').contentWindow?.postMessage({ ap: 1, type, key }, '*');
  nav(type, key);
}
function onMenu() {
  if (shown('#auth')) return closeAuth();
  if (shown('#sheetBg')) return closeSheet();
  if (!current) return;
  appNav = !appNav;
  $('#player').classList.toggle('menu-mode', appNav);
  if (appNav) {
    if (!profile.handsFree) { profile.handsFree = true; save('ap-profile', profile); }
    navSet($('#pBack'));
    toast(t('hfGameMenu'));
  } else { navClear(); $('#frame').focus(); toast(t('hfBackGame')); }
}
const NAV_SEL = 'button, [data-play], #quick, textarea, input, select';
const TABS = ['home', 'find', 'make', 'team', 'me'];
const coachOn = () => shown('#coach');
function navScope() {
  if (shown('#listen')) return null;
  if (coachOn() && !COACH[ci].wait) return $('#coCard');
  if (shown('#auth')) return $('#auth');
  if (shown('#sheetBg')) return $('#sheet');
  if (current) return $('#player .pbar');
  return 'main';
}
function vis(el) {
  if (el.disabled || el.offsetParent === null) return false;
  const r = el.getBoundingClientRect();
  return r.width > 4 && r.height > 4 && getComputedStyle(el).visibility !== 'hidden';
}
function navItems() {
  const sc = navScope();
  if (!sc) return [];
  const pool = sc === 'main' ? [...$('.sc.on').querySelectorAll(NAV_SEL), ...$('#langbar').querySelectorAll('button')] : [...sc.querySelectorAll(NAV_SEL)];
  const all = pool.filter(vis).filter(el => !el.matches('.pill') || el.classList.contains('on'));
  return all.filter(el => !all.some(o => o !== el && o.matches('[data-play]') && o.contains(el)));
}
let dwellT = null;
function navLabel(el) {
  return (el.getAttribute('aria-label') || el.dataset.hfidea || el.closest('label')?.textContent || el.textContent || el.placeholder || '').replace(/\s+/g, ' ').trim().slice(0, 80);
}
function navSpeak(el) {
  if (!profile.speak || !window.speechSynthesis) return;
  const txt = navLabel(el);
  if (!txt) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(txt);
  u.lang = SPEECH[lang] || 'ko-KR';
  speechSynthesis.speak(u);
}
function navClear() { clearTimeout(dwellT); if (navEl) navEl.classList.remove('hf-focus', 'hf-dwell'); navEl = null; }
function navSet(el) {
  if (!el) return;
  navClear();
  navEl = el;
  el.classList.add('hf-focus');
  if (!el.matches('button, textarea, input, select') && !el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
  try { el.focus({ preventScroll: true }); } catch {}
  el.scrollIntoView({ block: 'center', inline: 'center', behavior: profile.reduceMotion ? 'auto' : 'smooth' });
  navSpeak(el);
  if (profile.dwell && profile.handsFree && !el.matches('textarea, input:not([type=checkbox])')) {
    void el.offsetWidth;
    el.classList.add('hf-dwell');
    dwellT = setTimeout(() => { if (navEl === el) { el.classList.remove('hf-dwell'); navSelect(); } }, 2200);
  }
}
function navStep(key) {
  if (navEl && navEl.matches('input[type=range]') && (key === 'ArrowLeft' || key === 'ArrowRight')) {
    key === 'ArrowLeft' ? navEl.stepDown() : navEl.stepUp();
    navEl.dispatchEvent(new Event('input', { bubbles: true }));
    return;
  }
  const main = navScope() === 'main';
  if (main && (key === 'ArrowLeft' || key === 'ArrowRight') && navEl && document.contains(navEl)) {
    const a = navEl.getBoundingClientRect(), dir = key === 'ArrowRight' ? 1 : -1;
    let best = null, bd = Infinity;
    navItems().forEach(el => {
      if (el === navEl) return;
      const r = el.getBoundingClientRect();
      const overlap = Math.min(a.bottom, r.bottom) - Math.max(a.top, r.top);
      if (overlap < Math.min(a.height, r.height) * 0.5) return;
      const d = (r.left + r.width / 2 - (a.left + a.width / 2)) * dir;
      if (d > 4 && d < bd) { bd = d; best = el; }
    });
    if (best) { navSet(best); return coachEvent('move'); }
  }
  if (main && (key === 'ArrowLeft' || key === 'ArrowRight')) {
    const i = TABS.indexOf($('.sc.on').dataset.s);
    go(TABS[(i + (key === 'ArrowRight' ? 1 : -1) + TABS.length) % TABS.length]);
    navClear();
    setTimeout(() => navSet(navItems()[0]), 60);
    return;
  }
  const items = navItems();
  if (!items.length) return;
  if (!navEl || !items.includes(navEl)) { navSet(items[0]); return coachEvent('move'); }
  const n = items.indexOf(navEl) + (key === 'ArrowDown' || key === 'ArrowRight' ? 1 : -1);
  if (n < 0 || n >= items.length) {
    if (main) window.scrollTo({ top: n < 0 ? 0 : document.body.scrollHeight, behavior: 'smooth' });
    else navSet(items[(n + items.length) % items.length]);
    return;
  }
  navSet(items[n]);
  coachEvent('move');
}
function navSelect() {
  const items = navItems();
  if (!navEl || !items.includes(navEl)) return navSet(items[0]);
  const el = navEl;
  if (el.id === 'idea') return openIdeas();
  if (el.dataset.g) {
    genre = GENRES[(GENRES.indexOf(genre) + 1) % GENRES.length];
    renderHome();
    navEl = null;
    navSet($('.pill.on'));
    return;
  }
  if (el.matches('input[type=checkbox]')) { el.checked = !el.checked; el.dispatchEvent(new Event('change', { bubbles: true })); return; }
  if (el.matches('input[type=range]')) { if (Number(el.value) >= Number(el.max)) el.value = el.min; else el.stepUp(); el.dispatchEvent(new Event('input', { bubbles: true })); return; }
  if (el.matches('textarea, input')) { el.focus(); return toast(t('hfType')); }
  if (el.dataset.prov === 'google' && profile.handsFree) toast(t('hfLogin'));
  el.click();
  setTimeout(() => { if (!navItems().includes(navEl)) { navClear(); navSet(navItems()[0]); } }, 400);
}
function nav(type, key) {
  if (type === 'up') { if (navRep && navRep.key === key) { clearTimeout(navRep.t); clearInterval(navRep.id); navRep = null; } return; }
  if (key === ' ' || key === 'Space' || key === 'Enter') {
    if (coachOn() && performance.now() - cAt < 1500) return;
    if (coachOn() && COACH[ci].wait && !(navEl && navEl.closest('#coCard'))) return coachNext();
    return navSelect();
  }
  if (!/^Arrow/.test(key)) return;
  navStep(key);
  if (type === 'down' && (key === 'ArrowUp' || key === 'ArrowDown')) {
    if (navRep) { clearTimeout(navRep.t); clearInterval(navRep.id); }
    navRep = { key, n: 0 };
    navRep.t = setTimeout(() => { if (!navRep || navRep.key !== key) return; navRep.id = setInterval(() => { if (!navRep || ++navRep.n > 8) { if (navRep) clearInterval(navRep.id); return; } navStep(key); }, 550); }, 800);
  }
}
let hb = [];
function openIdeas(step) {
  if (!step) hb = [];
  const k = ['hbA', 'hbB', 'hbC', 'hbD'][hb.length];
  if (!k) {
    const s = t('hbSentence').replace('{a}', hb[0]).replace('{b}', hb[1]).replace('{c}', hb[2]).replace('{d}', hb[3]);
    openSheet(`<h3>${t('hbMade')}</h3><p class="hb-sent">${esc(s)}</p><div class="hf-ideas"><button class="b bo full" data-hbgo="${esc(s)}">${t('hbGo')}</button><button class="b bg full" data-hbredo>${t('hbRedo')}</button></div>`);
    return setTimeout(() => navSet(navItems()[0]), 50);
  }
  const head = `<p class="hb-step">${t('hbStep', hb.length + 1)}</p><h3>${t('hbT')[hb.length]}</h3>${hb.length ? `<p class="d">${esc(hb.join(' · '))}</p>` : ''}`;
  const grid = `<div class="hb-grid">${t(k).map(([label, val]) => `<button class="b bg" data-hbpick="${esc(val)}">${esc(label)}</button>`).join('')}</div>`;
  const foot = hb.length ? '' : `<button class="b bg full" data-hbpreset>${t('hbPreset')}</button>`;
  openSheet(head + grid + foot);
  setTimeout(() => navSet(navItems()[0]), 50);
}
function openPresets() {
  openSheet(`<h3>${t('hfIdeasT')}</h3><p class="d">${t('hfIdeasD')}</p><div class="hf-ideas">${t('hfIdeas').map(x => `<button class="b bg full" data-hfidea="${esc(x)}">${esc(x)}</button>`).join('')}</div><div class="two"><button class="b bg" data-close>${t('close')}</button></div>`);
  setTimeout(() => navSet(navItems()[0]), 50);
}
const CSTEP = {
  Hi: { k: 'Hi', choose: true },
  Tabs: { k: 'Tabs', target: '.nav', wait: 'tab', need: 2 },
  Move: { k: 'Move', target: () => $('.sc.on .hero') || $('.sc.on'), wait: 'move', need: 2 },
  Press: { k: 'Press' },
  VNav: { k: 'VNav', target: '.nav' },
  Hand: { k: 'Hand', target: '.nav' },
  Voice: { k: 'Voice', target: '#heroVoice' },
  Go: { k: 'Go', target: '[data-t=make]', last: true }
};
const FLOWS = { head: ['Hi', 'Tabs', 'Move', 'Press', 'Voice', 'Go'], voice: ['Hi', 'VNav', 'Voice', 'Go'], hand: ['Hi', 'Hand', 'Go'] };
let COACH = FLOWS.head.map(k => CSTEP[k]);
function setFlow(f) { COACH = FLOWS[f].map(k => CSTEP[k]); }
let ci = 0, cCount = 0, cAt = 0;
function coachShow(i) {
  ci = i; cCount = 0; cAt = performance.now();
  const st = COACH[i];
  $('#coach').classList.remove('hidden');
  if (st.k === 'Go' || st.k === 'Voice' || st.k === 'Move') go('home');
  if (st.k === 'Hi') setFlow('head');
  const dots = COACH.map((_, x) => `<i class="${x === i ? 'on' : x < i ? 'done' : ''}"></i>`).join('');
  const btns = st.choose
    ? ['head', 'voice', 'hand'].map((c, x) => `<button class="co-b co-ch ${x ? '' : 'main'}" data-coach="${c}"><svg class="i"><use href="#i-${['face', 'mic', 'hand'][x]}"/></svg><span><b>${t('coach' + c[0].toUpperCase() + c.slice(1))}</b></span></button>`).join('')
    : `<button class="co-b main" data-coach="next">${st.last ? t('coachDone') : t('coachNext')}</button>${st.last ? '' : `<button class="co-skip" data-coach="skip">${t('coachSkip')}</button>`}`;
  const cam = st.choose ? `<p class="co-cam ${face?.on ? 'ok' : ''}" id="coCam">${face?.on ? t('camOk') : camFailed ? t('camNo') : t('camWait')}</p>` : '';
  $('#coCard').innerHTML = `<div class="co-dots">${dots}</div><p class="co-t">${t('coach' + st.k + 'T')}</p><p class="co-d">${t('coach' + st.k + 'D')}</p>${cam}<div class="co-btns">${btns}</div>`;
  setTimeout(coachPlace, 80);
  if (!st.wait) setTimeout(() => navSet($('#coCard .co-b')), 120);
  else navClear();
  if ((profile.speak || i === 0) && window.speechSynthesis) { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t('coach' + st.k + 'T') + '. ' + t('coach' + st.k + 'D')); u.lang = SPEECH[lang] || 'ko-KR'; speechSynthesis.speak(u); }
}
function coachPlace() {
  if (!coachOn()) return;
  const st = COACH[ci];
  const tg = typeof st.target === 'function' ? st.target() : st.target ? $(st.target) : null;
  const ring = $('#coRing'), card = $('#coCard');
  if (!tg) { ring.style.cssText = 'left:50%;top:40%;width:0;height:0'; card.className = 'co-card mid'; return; }
  const r = tg.getBoundingClientRect();
  const pad = 8, top = Math.max(4, r.top - pad), h = Math.min(window.innerHeight - top - 4, r.height + pad * 2);
  ring.style.cssText = `left:${r.left - pad}px;top:${top}px;width:${r.width + pad * 2}px;height:${h}px`;
  card.className = 'co-card ' + (r.top + r.height / 2 > window.innerHeight / 2 ? 'top' : 'bottom');
}
function coachNext() {
  if (ci + 1 >= COACH.length) return coachEnd(true);
  coachShow(ci + 1);
}
function coachEnd(toMake) {
  $('#coach').classList.add('hidden');
  save('ap-coach', true);
  navClear();
  if (toMake) { go('make'); }
  if (profile.handsFree) setTimeout(() => navSet(navItems()[0]), 120);
}
function coachEvent(type) {
  if (!coachOn() || COACH[ci].wait !== type) return;
  if (performance.now() - cAt < 1200) return;
  if (++cCount >= (COACH[ci].need || 1)) { const at = ci; setTimeout(() => { if (ci === at && coachOn()) coachNext(); }, 900); }
}
$('#listen').addEventListener('click', () => endDict(true));
window.addEventListener('resize', coachPlace);
window.addEventListener('scroll', coachPlace, { passive: true });

function handsOff() {
  profile.handsFree = false;
  save('ap-profile', profile);
  toggleFace(false);
  navClear();
  renderMe();
}
async function setHandsFree(on, quiet) {
  profile.handsFree = on;
  if (on && !profile.head) profile.head = true;
  if (on && !profile.mouth && !profile.blink) profile.mouth = true;
  save('ap-profile', profile);
  renderMe();
  if (on) {
    await toggleFace(true);
    if (face?.on) { if (!quiet) toast(t('hfOn')); if (!coachOn()) navSet(navItems()[0]); }
  } else {
    if (!current) toggleFace(false);
    navClear();
    toast(t('hfOff'));
  }
}

async function toggleFace(force) {
  const on = force ?? !face?.on;
  if (on && face?.on) return;
  if (!on) {
    face?.stop();
    $('#cam').classList.add('hidden');
    $('#pFace').classList.remove('active');
    return;
  }
  if (!profile.head && !profile.mouth && !profile.blink) { toast(t('camNeed')); return; }
  $('#cam').classList.remove('hidden');
  $('#pFace').classList.add('active');
  face = face || new FaceControl(sendKey, s => {
    $('#camText').textContent = s.hold > 0.05 ? t('hfHold') : s.text;
    const dot = $('#camDot'); if (dot && s.px !== undefined) { dot.style.left = (50 + Math.max(-1.4, Math.min(1.4, s.px)) * 30) + '%'; dot.style.top = (50 + Math.max(-1.4, Math.min(1.4, s.py)) * 30) + '%'; dot.classList.toggle('go', Math.abs(s.px) >= 1 || Math.abs(s.py) >= 1); }
    const cc = $('#coCam'); if (cc && /준비|←|→|↑|↓|입|·/.test(s.text)) { cc.textContent = t('camOk'); cc.className = 'co-cam ok'; }
    $('#cam').style.setProperty('--hold', s.hold || 0);
    $('#cam').classList.toggle('holding', s.hold > 0.05);
  });
  face.adaptFn = () => !current || appNav;
  try { await face.start($('#camVideo'), profile); }
  catch (e) {
    camFailed = true;
    const cc = $('#coCam'); if (cc) { cc.textContent = t('camNo'); cc.className = 'co-cam no'; }
    else toast(t('camFail') + (e.name === 'NotAllowedError' ? t('camPerm') : e.message));
    toggleFace(false);
  }
}

let syncing = false;
async function syncTitles() {
  if (syncing) return;
  const pool = [...games, ...shared.filter(x => !games.some(g => g.id === x.id))];
  const need = pool.filter(g => !g.id.startsWith('seed-') && (g.lang || 'ko') !== lang && !trMap[g.id]?.[lang] && !g.tr?.[lang]).slice(0, 40);
  if (!need.length) return;
  syncing = true;
  try {
    const want = lang;
    const { items } = await api('titles', { items: need.map(g => ({ id: g.id, title: g.title, oneLine: g.oneLine })) });
    (items || []).forEach(it => { if (it.id && it.title) trMap[it.id] = { ...(trMap[it.id] || {}), [want]: { title: it.title, oneLine: it.oneLine || '' } }; });
    save('ap-tr', trMap);
    renderAll();
  } catch {} finally { syncing = false; }
}
const trCodes = {};
async function openGame(g) {
  if (!g?.code) return;
  const base = games.find(x => x.id === g.id) || g;
  const tk = base.id + ':' + lang;
  if (base.codes?.[lang]) trCodes[tk] = base.codes[lang];
  if ((base.lang || 'ko') !== lang && !trCodes[tk]) {
    openSheet(`<h3>${t('trT')}</h3><p class="d">${t('trD')}</p><div class="tr-bar"><i></i></div>`);
    try {
      const { code } = await api('translate', { code: base.code });
      if (code && /<\/html>|<\/script>/i.test(code)) { trCodes[tk] = code; if (games.includes(base)) { base.codes = { ...(base.codes || {}), [lang]: code }; save('ap-games', games); } }
    } catch {}
    closeSheet();
  }
  const code = (base.lang || 'ko') !== lang && trCodes[tk] ? trCodes[tk] : base.code;
  g = { ...base, code, title: g.title || base.title };
  sharedPlay(g);
  current = g;
  plays[g.id] = (plays[g.id] || 0) + 1;
  save('ap-plays', plays);
  $('#pTitle').textContent = g.title;
  $('#player').classList.remove('hidden');
  $('#frame').srcdoc = inject(g.code, { speed: profile.speed, reduceMotion: profile.reduceMotion, best: bests[g.id] || {}, art: arts[g.id] || '', pal: palOf(g) });
  if (!arts[g.id]) requestArt(g);
  if (profile.mode !== 'hand' && profile.mode !== 'voice' && (profile.head || profile.mouth || profile.blink)) toggleFace(true);
  setTimeout(() => $('#frame').focus(), 300);
}

function closeGame() {
  appNav = false;
  $('#player').classList.remove('menu-mode');
  navClear();
  if (!profile.handsFree) toggleFace(false);
  else setTimeout(() => navSet(navItems()[0]), 300);
  $('#player').classList.add('hidden');
  $('#frame').srcdoc = '';
  current = null;
  renderAll();
}

async function playById(id) {
  const f = FEAT.find(x => x.id === id);
  if (f) {
    const fg = featGames().find(x => x.id === id);
    const cfg = { title: fg.title, sub: fg.oneLine, ...(f.cfg || {}) };
    const code = await tpl(f.tpl, cfg);
    if (code) return openGame({ ...fg, code, lang, template: f.tpl, cfg });
    return toast(t('loadFail'));
  }
  const g = allGames().find(x => x.id === id);
  if (!g) return;
  const local = games.find(x => x.id === id);
  if (local?.code) return openGame(local);
  if (g.shared) {
    toast(t('loading'));
    const fs = await fsInit();
    try {
      const d = fs && await fs.F.getDoc(fs.F.doc(fs.db, 'codes', id));
      const code = d && d.exists() ? d.data().code : '';
      if (code) return openGame({ ...g, code });
    } catch {}
    return toast(t('loadFail'));
  }
  if (g.idea) startCreate(g.idea, g.id);
}

function settingsHtml() {
  const row = (k, label) => `<label class="set-row"><span>${label}</span><input type="checkbox" data-sk="${k}" ${profile[k] ? 'checked' : ''}></label>`;
  return `<h3>${t('setT')}</h3><p class="d">${t('setD')}</p>
  ${row('head', t('sHead'))}
  ${row('mouth', t('sMouth'))}
  ${row('blink', t('sBlink'))}
  ${row('speak', t('sSpeak'))}
  ${row('dwell', t('sDwell'))}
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
  [/위로|위|이전|up|back|arriba|anterior|上|前/i, 'ArrowUp'], [/아래로|아래|밑|다음|down|next|abajo|siguiente|下|次/i, 'ArrowDown'],
  [/선택|확인|눌러|점프|시작|사기|팔기|내기|좋아|스페이스|ok|okay|select|jump|go|start|yes|press|elegir|saltar|sí|empezar|決定|ジャンプ|スタート|押して/i, ' ']
];
const VTAB = [[/홈|home|inicio|ホーム/i, 'home'], [/발견|find|explorar|見つけ/i, 'find'], [/만들기|만들어|make|crear|作る/i, 'make'], [/같이|팀|together|team|juntos|一緒/i, 'team'], [/내 ?정보|프로필|profile|perfil|マイ/i, 'me']];
const WAKE = /음성 ?인식|보이스|voice|reconocimiento|音声認識|音声/i;
let vrec = null, vOn = false, dict = null;
function voiceCmd(text) {
  const words = String(text).toLowerCase().split(/[\s,.!?]+/).filter(Boolean);
  const keys = [];
  words.forEach(w => { const m = VOICE.find(([re]) => re.test(w)); if (m) keys.push(m[1]); });
  keys.slice(0, 6).forEach((k, i) => setTimeout(() => sendKey('tap', k), i * 260));
  if (keys.length) toast('♪ ' + text);
}
const MAKE = /만들어|make|create|crea(r|me)?|haz|作って|作る/i;
function handleVoice(text) {
  text = String(text).trim();
  if (!text) return;
  // 설명을 읽어 주는 스피커 소리를 명령으로 잘못 듣지 않는다
  if (telling && window.speechSynthesis?.speaking) return;
  const w = text.match(WAKE);
  if (w) return startDict(text.slice(w.index + w[0].length).trim());
  if (/나가|메뉴|그만|닫기|뒤로 ?가|exit|menu|close|salir|cerrar|メニュー|閉じ|戻る/i.test(text)) return onMenu();
  if (!current && !shown('#sheetBg') && !shown('#auth') && !shown('#loader') && MAKE.test(text)) {
    // "좀비 게임 만들어 줘"처럼 무엇을 만들지까지 말했으면 바로 만든다
    const what = text.replace(MAKE, ' ').replace(/게임|주세요|줘|please|a |game|juego|ゲーム|ください/gi, ' ').replace(/[\s.,!?]+/g, '');
    if (what.length >= 2) { if (shown('#coach')) coachEnd(false); go('make'); $('#idea').value = text; toast('♪ ' + text); return startCreate(text, null, true); }
  }
  if (!current || appNav) {
    if (shown('#coach') && /다음|next|siguiente|次/i.test(text)) return coachNext();
    const tb = VTAB.find(([re]) => re.test(text));
    if (tb && !shown('#sheetBg') && !shown('#auth')) { go(tb[1]); navClear(); setTimeout(() => navSet(navItems()[0]), 60); return toast('♪ ' + text); }
  }
  voiceCmd(text);
}
function startDict(rest) {
  dict = { fin: rest || '', tm: null };
  $('#listenText').textContent = dict.fin;
  $('#listen').classList.remove('hidden');
  if (window.speechSynthesis) speechSynthesis.cancel();
  dictTimer(dict.fin.length > 6 ? 2600 : 9000);
}
function dictTimer(ms) { clearTimeout(dict.tm); dict.tm = setTimeout(endDict, ms); }
function endDict(cancel) {
  if (!dict) return;
  clearTimeout(dict.tm);
  const text = dict.fin.trim();
  dict = null;
  $('#listen').classList.add('hidden');
  if (cancel) return;
  if (text.length < 3) return toast(t('vNothing'));
  if (current) closeGame();
  go('make');
  $('#idea').value = text;
  startCreate(text, null, true);
}
async function setVoice(on, quiet) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (on && !SR) { toast(t('micNo')); on = false; }
  if (on && !micOk) { try { const st = await navigator.mediaDevices.getUserMedia({ audio: true }); st.getTracks().forEach(x => x.stop()); micOk = true; } catch { toast(t('micPerm')); on = false; } }
  profile.voice = on; save('ap-profile', profile);
  vOn = on;
  $('#pVoice').classList.toggle('on', on);
  renderMe();
  if (!on) { try { vrec?.stop(); } catch {} vrec = null; endDict(true); if (!quiet) toast(t('vOff')); return; }
  if (!quiet) toast(t('vOn'));
  const start = () => {
    if (!vOn) return;
    vrec = new SR(); vrec.lang = SPEECH[lang] || 'ko-KR'; vrec.continuous = true; vrec.interimResults = true;
    vrec.onresult = e => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i], tx = r[0].transcript;
        if (dict) { if (r.isFinal) dict.fin = (dict.fin + ' ' + tx).trim(); else interim += tx; }
        else if (r.isFinal) handleVoice(tx);
      }
      if (dict) { $('#listenText').textContent = (dict.fin + ' ' + interim).trim(); dictTimer(dict.fin || interim ? 2200 : 9000); }
    };
    vrec.onend = () => { if (vOn) setTimeout(start, 250); };
    vrec.onerror = e => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { vOn = false; profile.voice = false; save('ap-profile', profile); $('#pVoice').classList.remove('on'); renderMe(); toast(t('micPerm')); } };
    try { vrec.start(); } catch {}
  };
  start();
}
function toggleVoice() { return setVoice(!vOn); }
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
    const nid = 'g-' + Date.now().toString(36);
    const ng = { ...g, id: nid, feat: false, shared: false, codes: null, lang, createdAt: Date.now(), code, cfg, template: g.template, title: (cfg && cfg.title) || g.title, oneLine: (cfg && cfg.sub) || g.oneLine, remixes: (g.remixes || 0) + 1 };
    if (arts[g.id]) { arts[nid] = arts[g.id]; covers[nid] = covers[g.id]; }
    else if (g.feat && featCovers[g.id]) { arts[nid] = featCovers[g.id]; covers[nid] = featCovers[g.id]; }
    try { save('ap-art4', arts); } catch {}
    save('ap-covers', covers);
    games = [ng, ...games];
    save('ap-games', games);
    shareGame(ng);
    closeSheet(); toast(t('remixDone'));
    current = null; openGame(ng);
  } catch (e) {
    openSheet(`<h3>${t('remixFail')}</h3><p class="d">${esc(e.message)}</p><div class="two"><button class="b bg" data-close>${t('close')}</button></div>`);
  } finally { remixing = false; }
}

let fbAppP = null, fsP = null;
function fbApp() {
  if (!fbAppP) fbAppP = import(FBV + 'firebase-app.js').then(m => m.getApps().length ? m.getApp() : m.initializeApp(FIREBASE));
  return fbAppP;
}
function fsInit() {
  if (!FIREBASE) return Promise.resolve(null);
  if (!fsP) fsP = Promise.all([fbApp(), import(FBV + 'firebase-firestore.js')]).then(([app, F]) => ({ F, db: F.getFirestore(app) })).catch(e => { console.warn('firestore', e); fsP = null; return null; });
  return fsP;
}
async function shareGame(g) {
  if (!g || g.shared || !g.code || g.feat) return;
  const f = await fsInit();
  if (!f) return;
  const { F, db } = f;
  try {
    await F.setDoc(F.doc(db, 'codes', g.id), { code: g.code });
    const cover = arts[g.id] && covers[g.id] ? await shrink(covers[g.id], 300, 400, .76) : '';
    await F.setDoc(F.doc(db, 'games', g.id), { title: String(g.title || '').slice(0, 60), oneLine: String(g.oneLine || '').slice(0, 160), genre: g.genre || 'etc', lang: g.lang || lang, idea: String(g.idea || '').slice(0, 400), template: g.template || null, cfg: g.cfg || null, cover, plays: plays[g.id] || 0, createdAt: g.createdAt || Date.now(), author: profile.user?.name || '' });
    g.shared = true;
    save('ap-games', games);
  } catch (e) { console.warn('share', e); }
}
function sharedPlay(g) {
  sharedPlays[g.id] = Math.max(sharedPlays[g.id] || 0, plays[g.id] || 0);
  fsInit().then(f => {
    if (!f) return;
    const { F, db } = f;
    if (FEAT.some(x => x.id === g.id)) return F.setDoc(F.doc(db, 'feat', g.id), { plays: F.increment(1) }, { merge: true }).catch(() => {});
    if (g.shared || shared.some(x => x.id === g.id)) return F.updateDoc(F.doc(db, 'games', g.id), { plays: F.increment(1) }).catch(() => {});
  });
}
async function loadShared() {
  const f = await fsInit();
  if (!f) return;
  const { F, db } = f;
  try {
    const snap = await F.getDocs(F.query(F.collection(db, 'games'), F.orderBy('createdAt', 'desc'), F.limit(120)));
    shared = snap.docs.map(d => ({ id: d.id, ...d.data(), shared: true }));
    shared.forEach(g => { sharedPlays[g.id] = g.plays || 0; });
    const fc = await F.getDocs(F.collection(db, 'feat'));
    fc.docs.forEach(d => { const x = d.data(); if (x.img) featCovers[d.id] = x.img; if (x.plays) sharedPlays[d.id] = x.plays; });
    save('ap-fcov', featCovers);
    renderAll();
  } catch (e) { console.warn('load', e); }
  syncTitles();
  for (const g of games.filter(x => !x.shared && x.code && !x.id.startsWith('seed-'))) await shareGame(g);
  for (const ft of FEAT) if (!featCovers[ft.id]) { const fg = featGames().find(x => x.id === ft.id); await requestArt({ id: ft.id, feat: true, plan: { title: fg.title, oneLine: fg.oneLine, scene: ft.scene, engine: ft.engine } }); }
}

function openAuth() { go('me'); $('#auth').classList.remove('hidden'); fbInit(); }
function closeAuth() { $('#auth').classList.add('hidden'); }

const FBV = 'https://www.gstatic.com/firebasejs/10.12.2/';
let fb = null;
async function fbInit() {
  if (fb || !FIREBASE) return fb;
  try {
    const app = await fbApp();
    const A = await import(FBV + 'firebase-auth.js');
    const auth = A.getAuth(app);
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
  if (b.id === 'focusIdea') return profile.handsFree ? openIdeas() : $('#idea').focus();
  if (b.id === 'sendBtn') return startCreate($('#idea').value);
  if (b.id === 'micBtn') return toggleMic();
  if (b.id === 'openSettings') return openSettings();
  if (b.id === 'hfBtn') { profile.mode = profile.handsFree ? 'hand' : 'head'; return setHandsFree(!profile.handsFree); }
  if (b.id === 'voBtn') return setVoice(!profile.voice);
  if (b.id === 'coachBtn') return coachShow(0);
  if (b.dataset.langpick) { lang = b.dataset.langpick; save('ap-lang', lang); renderAll(); syncTitles(); if (vOn) { try { vrec?.stop(); } catch {} } if (coachOn()) coachShow(ci); return; }
  if (b.id === 'heroVoice') { if (!vOn) await setVoice(true, true); if (vOn) startDict(''); return; }
  if (b.id === 'heroPick' || b.id === 'heroPick2') { go('make'); return openIdeas(); }
  if (b.id === 'heroType') { go('make'); return setTimeout(() => $('#idea').focus(), 80); }
  if (b.dataset.coach) {
    const c = b.dataset.coach;
    if (c === 'skip') return coachEnd(false);
    if (c === 'head') { setFlow('head'); profile.mode = 'head'; await setHandsFree(true, true); return coachShow(1); }
    if (c === 'voice') { setFlow('voice'); profile.mode = 'voice'; handsOff(); profile.speak = true; save('ap-profile', profile); await setVoice(true, true); return coachShow(1); }
    if (c === 'hand') { setFlow('hand'); profile.mode = 'hand'; handsOff(); return coachShow(1); }
    return coachNext();
  }
  if (b.dataset.hbpick) { hb.push(b.dataset.hbpick); return openIdeas(true); }
  if (b.hasAttribute('data-hbredo')) return openIdeas();
  if (b.hasAttribute('data-hbpreset')) return openPresets();
  if (b.dataset.hbgo) { closeSheet(); $('#idea').value = b.dataset.hbgo; return startCreate(b.dataset.hbgo, null, true); }
  if (b.dataset.hfidea) { closeSheet(); $('#idea').value = b.dataset.hfidea; return startCreate(b.dataset.hfidea); }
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

document.addEventListener('keydown', e => {
  if (current && !appNav) return;
  const tg = e.target;
  if (tg && tg.matches && tg.matches('textarea, input:not([type=checkbox]):not([type=range]), select')) return;
  if (/^Arrow/.test(e.key)) { e.preventDefault(); return navStep(e.key); }
  if ((e.key === 'Enter' || e.key === ' ') && navEl && tg === navEl && !navEl.matches('button, input')) { e.preventDefault(); navSelect(); }
});
document.addEventListener('mousedown', () => { if (!profile.handsFree) navClear(); });

if (FIREBASE) { fbInit(); loadShared(); }
if (profile.user && !profile.user.uid) { profile.user = null; save('ap-profile', profile); }
renderAll();
go('home');
if (profile.mode !== 'hand' && profile.mode !== 'voice') {
  if (!profile.head) profile.head = true;
  if (!profile.mouth && !profile.blink) profile.mouth = true;
  setHandsFree(true, true);
}
if (profile.voice) setVoice(true, true);
if (!load('ap-coach', false)) setTimeout(() => coachShow(0), 300);
syncTitles();
(async () => { for (const g of games.filter(x => !x.id.startsWith('seed-') && !arts[x.id]).slice(0, 4)) await requestArt(g); })();