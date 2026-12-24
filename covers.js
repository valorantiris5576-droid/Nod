const K = '#1d1b18', W = '#ffffff', R = '#d5401b', Y = '#ffc933', B = '#2350a8', G = '#1f6f54';
const svg = (bg, body) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice"><rect width="400" height="400" fill="${bg}"/>${body}</svg>`);

const car = (body, dark, back) => `<path d="M96 262V214l34-12 26-54h88l26 54 34 12v48z" fill="${body}"/><path d="M146 200l20-40h68l20 40z" fill="${back}"/><path d="M96 238h208v26H96z" fill="${dark}"/><rect x="108" y="216" width="42" height="18" fill="${Y}"/><rect x="250" y="216" width="42" height="18" fill="${Y}"/><rect x="164" y="242" width="72" height="16" fill="${W}"/><rect x="104" y="262" width="42" height="28" fill="${K}"/><rect x="254" y="262" width="42" height="28" fill="${K}"/>`;

const ART = {
  'f-tteok': () => svg('#f6b8a6', `
    <path d="M0 0h400v96l-25 22-25-22-25 22-25-22-25 22-25-22-25 22-25-22-25 22-25-22-25 22-25-22-25 22-25-22-25 22-25-22z" fill="#ffe6b0"/>
    <path d="M0 0h50v96l-25 22L0 96zM100 0h50v96l-25 22-25-22zM200 0h50v96l-25 22-25-22zM300 0h50v96l-25 22-25-22z" fill="${G}"/>
    <path d="M62 218h276l-26 88H88z" fill="${K}"/><ellipse cx="200" cy="218" rx="138" ry="48" fill="${K}"/><ellipse cx="200" cy="214" rx="122" ry="38" fill="${R}"/>
    <path d="M24 212h50v18H24zM326 212h50v18h-50z" fill="${K}"/>
    <g fill="${W}"><rect x="112" y="196" width="66" height="21" rx="10" transform="rotate(-14 145 206)"/><rect x="174" y="180" width="66" height="21" rx="10" transform="rotate(9 207 190)"/><rect x="230" y="206" width="62" height="21" rx="10" transform="rotate(-20 260 216)"/><rect x="160" y="222" width="66" height="20" rx="10" transform="rotate(5 193 232)"/></g>
    <path d="M250 184l38 4-22 24z" fill="#e6a23c"/><path d="M120 224l32 2-16 18z" fill="#e6a23c"/>
    <path d="M262 206L346 66l18 10-84 140z" fill="#a86a33"/><circle cx="266" cy="208" r="18" fill="#a86a33"/>`),
  'f-stock': () => svg('#cfe0f5', `
    <circle cx="308" cy="92" r="34" fill="${Y}"/>
    <path d="M206 250V96h58v154zM276 250V132h54v118z" fill="${W}"/><path d="M340 250V72h60v178z" fill="${B}"/>
    <g fill="${B}"><path d="M218 112h12v14h-12zM240 112h12v14h-12zM218 142h12v14h-12zM240 142h12v14h-12zM218 172h12v14h-12zM240 172h12v14h-12zM288 150h12v14h-12zM308 150h12v14h-12zM288 180h12v14h-12zM308 180h12v14h-12z"/></g>
    <g fill="${Y}"><path d="M354 94h12v14h-12zM378 94h12v14h-12zM354 126h12v14h-12zM378 156h12v14h-12z"/></g>
    <rect y="250" width="400" height="150" fill="#8a4b35"/><rect y="244" width="400" height="12" fill="${K}"/>
    <rect x="42" y="270" width="118" height="62" fill="${Y}" stroke="${K}" stroke-width="8"/><path d="M101 270v62" stroke="${K}" stroke-width="8"/>
    <path d="M58 328c0-28 10-38 24-38s24 10 24 38z" fill="${R}"/><circle cx="82" cy="290" r="15" fill="#f0c09a"/><path d="M66 288c0-24 32-24 32 0z" fill="${K}"/>
    <path d="M36 232l58-34 38 20 68-86" fill="none" stroke="${R}" stroke-width="16"/><path d="M168 126l46-12-6 48z" fill="${R}"/>`),
  'f-idol': () => {
    const girl = (x, y, hair, top, arm) => `<g transform="translate(${x} ${y})"><path d="M-26 104l-6 90h22l10-60 10 60h22l-6-90z" fill="${K}"/><path d="M-30 40h60l-4 70h-52z" fill="${top}"/><path d="M${arm * 24} 50L${arm * 50} 6" stroke="${top}" stroke-width="15"/><circle cx="${arm * 53}" cy="0" r="10" fill="#f0c09a"/><circle cy="8" r="27" fill="#f0c09a"/>${hair}</g>`;
    return svg('#4b2a63', `<path d="M40 0h70l70 330H-60zM290 0h70l100 330H220z" fill="#6b3f8a"/><rect y="306" width="400" height="94" fill="${Y}"/>
    ${girl(92, 134, `<path d="M-32 34V4c0-46 64-46 64 0v30H20V6h-40v28z" fill="${K}"/>`, R, -1)}
    ${girl(166, 118, `<path d="M-29 8c0-42 58-42 58 0L6-4z" fill="#c9862b"/>`, W, 1)}
    ${girl(242, 118, `<path d="M-29 6c0-44 58-44 58 0h-58z" fill="${K}"/><circle cx="-24" cy="-22" r="13" fill="${K}"/><circle cx="24" cy="-22" r="13" fill="${K}"/>`, '#5fb39a', -1)}
    ${girl(314, 134, `<path d="M-32 8c0-46 64-46 64 0H8L-6-6l-10 14z" fill="#8a4b35"/>`, '#e88fa8', 1)}`);
  },
  'f-race': () => svg('#f58b4c', `<circle cx="200" cy="138" r="82" fill="${Y}"/><path d="M0 138h400v40H0z" fill="${B}"/><path d="M0 178h400v222H0z" fill="#8a4b35"/><path d="M174 178h52l210 222H-36z" fill="#3a3a3f"/><path d="M196 190h8l4 24h-16zM190 300h20l6 100h-32z" fill="${W}"/><g transform="translate(0 40)">${car(R, '#9e2b0f', '#cfe0f5')}</g><path d="M330 178l6-92 12-2 6 94z" fill="${K}"/><path d="M342 86c-40-24-62-4-66 18 24-14 42-16 66-18zm0 0c40-24 62-4 66 18-24-14-42-16-66-18zm0 0c-14-34-40-32-52-20 24 2 38 8 52 20zm0 0c14-34 40-32 52-20-24 2-38 8-52 20z" fill="${G}"/>`),
  'f-night': () => svg('#14204a', `<circle cx="320" cy="76" r="28" fill="${W}"/><circle cx="308" cy="70" r="26" fill="#14204a"/><path d="M0 200V96h52v48h34V62h62v138zM252 200v-86h48v32h40V84h60v116z" fill="#24377a"/><g fill="${Y}"><path d="M12 112h10v12H12zM30 112h10v12H30zM100 80h12v12h-12zM124 80h12v12h-12zM100 108h12v12h-12zM124 136h12v12h-12zM264 128h10v12h-10zM354 100h12v12h-12zM378 128h12v12h-12z"/></g><path d="M0 196h400v204H0z" fill="#0c1430"/><path d="M174 196h52l210 204H-36z" fill="#2c2f3d"/><path d="M196 206h8l4 22h-16z" fill="${W}"/><path d="M110 262L-20 400h150zM290 262l130 138H270z" fill="#f4e6a8"/><g transform="translate(0 20)">${car('#3f7be0', '#1c418a', '#14204a')}</g>`),
  'f-robot': () => svg('#f3a183', `<path d="M0 270V130h70v50h40v90zM290 270V150h44V96h66v174z" fill="#5f5a86"/><rect y="270" width="400" height="130" fill="#3a3a55"/><path d="M0 318h70v10H0zM130 318h90v10h-90zM290 318h110v10H290z" fill="${W}"/>
    <path d="M182 256l-26 44 22 14 32-50zM222 256l40 26-14 22-48-32z" fill="${K}"/><path d="M146 306h38v18h-46zM246 300l24-28 14 14-24 32z" fill="${W}"/>
    <rect x="148" y="176" width="104" height="92" rx="12" fill="${W}"/><rect x="140" y="92" width="120" height="82" rx="16" fill="${W}"/><rect x="154" y="108" width="96" height="48" rx="8" fill="${K}"/><circle cx="184" cy="132" r="9" fill="${Y}"/><circle cx="224" cy="132" r="9" fill="${Y}"/><path d="M198 92V66h6v26z" fill="${K}"/><circle cx="201" cy="62" r="10" fill="${R}"/>
    <path d="M244 192l40 18-6 14-42-16z" fill="${K}"/><rect x="262" y="176" width="74" height="64" fill="#c98b4e"/><path d="M290 176h18v64h-18z" fill="${W}"/><path d="M70 200h54v9H70zM52 226h72v9H52z" fill="${W}"/>`),
  'f-horse': () => svg('#ffc933', `<circle cx="312" cy="96" r="46" fill="${W}"/><path d="M0 220l90-76 72 60 66-44 172 110v130H0z" fill="#e08a3c"/><path d="M0 292c120-34 270-24 400 0v108H0z" fill="${G}"/>
    <path d="M118 194c30-18 84-14 112-8 14-34 28-62 48-76l6-20 14 16c18 6 34 24 48 44l-10 18-34-8c-10 18-16 44-26 62l42 34-30 42-14-8 18-28-42-26c-28 8-60 6-84 2l-26 34 8 46h-20l-10-50 24-52-40 26-30 32-14-12 34-40z" fill="#7b3f22"/><path d="M278 104c-34 10-52 40-60 78l16 4c4-14 10-22 18-28l-4-14 14 2-2-16 14 2z" fill="${K}"/><path d="M122 192c-34-22-70-10-92 16 26-10 42-8 58 2-10 4-18 12-22 22 22-18 40-16 58-14z" fill="${K}"/><circle cx="304" cy="130" r="5" fill="${K}"/>`),
  'f-snow': () => svg('#7fb2e5', `<path d="M-20 300L150 50l90 130 50-60 130 180z" fill="${W}"/><path d="M150 50l-46 68 30-10 16 20 20-22 24 6zM290 120l-28 34 26-6 14 14 14-16z" fill="#cfe0f5"/><path d="M-10 250l420 90v80H-10z" fill="${W}"/><path d="M-10 250l420 90v14L-10 270z" fill="#cfe0f5"/>
    <path d="M40 244l24-60 24 60zM46 214l18-50 18 50zM340 316l22-56 22 56z" fill="${G}"/>
    <path d="M196 250l-30 46 18 14 36-46zM224 248l44 22-8 44 20 4 14-56-52-34z" fill="${K}"/><path d="M182 176h60l6 78h-66z" fill="${R}"/><path d="M238 186l46-26 10 16-50 36zM188 186l-46 14 4 18 48-10z" fill="${R}"/><circle cx="290" cy="164" r="11" fill="${K}"/><circle cx="142" cy="210" r="11" fill="${K}"/><rect x="160" y="184" width="26" height="54" rx="6" fill="${Y}"/><circle cx="216" cy="150" r="27" fill="#f0c09a"/><path d="M188 148c0-42 58-42 58 0z" fill="${B}"/><circle cx="217" cy="114" r="10" fill="${W}"/><rect x="204" y="150" width="42" height="16" rx="6" fill="${K}"/>`)
};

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
  if (ART[g.id]) return ART[g.id]();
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
export const faceSVG = () => `<svg viewBox="0 -8 120 128" aria-hidden="true"><g transform="translate(60 62)">${head('#a9683f', curl, eyes(0), `<ellipse class="mouth" cy="24" rx="14" ry="15" fill="${K}"/>`)}</g></svg>`;
