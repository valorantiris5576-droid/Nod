const K = '#1d1b18', W = '#ffffff', R = '#d5401b', Y = '#ffc933', B = '#2350a8', G = '#1f6f54';
const svg = (bg, body) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice"><rect width="400" height="400" fill="${bg}"/>${body}</svg>`);

const PAIRS = [[R, Y, W], [B, W, Y], [G, Y, W], [Y, R, W], ['#7fb2e5', W, R], ['#e88fa8', K, W], ['#4b2a63', '#f58b4c', W]];
const KIND = {
  race: (a, b) => `<path d="M112 80h16v260h-16z" fill="${b}"/><path d="M128 90h200l-34 70 34 70H128z" fill="${a}"/><path d="M128 90h45v35h-45zM218 90h45v35h-45zM173 125h45v35h-45zM263 125h47l-16 35h-31zM128 160h45v35h-45zM218 160h45v35h-45zM173 195h45v35h-45zM263 195h48l17 35h-65z" fill="${b}"/>`,
  puzzle: (a, b) => `<path d="M90 90h100v36a24 24 0 1 0 0 48v36h-36a24 24 0 1 1-48 0H90z" fill="${a}"/><path d="M210 90h100v100h-36a24 24 0 1 0-48 0h-16v-16a24 24 0 1 0 0-48z" fill="${b}"/><path d="M90 230h100v80H90zM210 210h100v100H210z" fill="${a}"/>`,
  sim: (a, b) => `<path d="M84 170h232v140H84z" fill="${a}"/><path d="M82 110h236l18 60a34 34 0 0 1-68 0 34 34 0 0 1-68 0 34 34 0 0 1-68 0 34 34 0 0 1-68 0z" fill="${b}"/><path d="M110 214h70v96h-70zM206 214h84v54h-84z" fill="${b}"/>`,
  grow: (a, b) => `<path d="M190 300V150h20v150z" fill="${a}"/><path d="M190 200c-70 10-100-30-100-80 60-4 100 20 100 80zM210 170c0-60 40-90 104-84 0 60-40 90-104 84z" fill="${a}"/><path d="M130 270h140l-18 70H148z" fill="${b}"/>`,
  action: (a, b) => `<path d="M200 60l34 78 84-24-38 78 74 44-86 16 8 88-76-46-72 50 4-90-86-14 74-46-42-76 86 20z" fill="${a}"/><circle cx="200" cy="200" r="52" fill="${b}"/>`,
  etc: (a, b) => `<rect x="80" y="130" width="240" height="150" rx="40" fill="${a}"/><path d="M130 190h24v-24h24v24h24v24h-24v24h-24v-24h-24z" fill="${b}"/><circle cx="252" cy="220" r="15" fill="${b}"/><circle cx="284" cy="190" r="15" fill="${b}"/>`
};
function hash(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return Math.abs(h); }

export function coverSVG(g) {
  const [bg, a, b] = PAIRS[hash(g.id + (g.title || '')) % PAIRS.length];
  return svg(bg, (KIND[g.genre] || KIND.etc)(a, b));
}

const head = (skin, hair, eyes, mouth) => `<path d="M-13 38h26v44h-26z" fill="${skin}"/><ellipse rx="42" ry="48" fill="${skin}"/>${hair}${eyes}${mouth}`;
const eyes = (x, y = -2) => `<ellipse cx="${x - 15}" cy="${y}" rx="5" ry="7" fill="${K}"/><ellipse cx="${x + 15}" cy="${y}" rx="5" ry="7" fill="${K}"/>`;
const bob = `<path d="M-50 34c-10-60-6-94 50-94s60 34 50 94H34V-8c-24-2-44-10-52-22-2 14-8 22-16 26v38z" fill="${K}"/>`;
const cap = `<path d="M-45-14c0-56 90-56 90 0z" fill="${B}"/><path d="M-62-18H14v12h-76z" fill="${K}"/>`;
const curl = `<path d="M-46-6c-14-30 2-48 14-50 8-14 28-14 34-6 16-6 34 2 36 14 14 8 16 26 8 42-6-16-16-22-26-22-20 6-44 4-54 2-6 4-10 10-12 20z" fill="#8a4b35"/>`;
const shirt = c => `<path d="M-72 160c0-62 26-84 72-84s72 22 72 84z" fill="${c}"/>`;
export const facesSVG = (cls = '') => `<svg class="${cls}" viewBox="0 0 440 190" aria-hidden="true">
  <g transform="translate(84 76)">${shirt(Y)}<g transform="rotate(-17 0 60)">${head('#f0c09a', bob, eyes(-6), `<path d="M-18 20q10 9 20 2" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`)}</g></g>
  <g transform="translate(220 84)">${shirt(W)}${head('#a9683f', curl, eyes(0), `<ellipse class="mouth" cy="24" rx="14" ry="15" fill="${K}"/><path d="M-9 31a14 15 0 0 0 18 0c-4-7-14-7-18 0z" fill="#e88fa8"/>`)}</g>
  <g transform="translate(356 76)">${shirt(G)}<g transform="rotate(17 0 60)">${head('#e3a97c', cap, eyes(6, 4), `<path d="M-3 24q11 10 21 1" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`)}</g></g>
</svg>`;
export const faceSVG = () => `<svg viewBox="0 0 120 120" aria-hidden="true"><g transform="translate(60 62)">${head('#a9683f', curl, eyes(0), `<ellipse class="mouth" cy="24" rx="14" ry="15" fill="${K}"/>`)}</g></svg>`;
