const BASE = 'https://generativelanguage.googleapis.com/v1beta';
const PREFER = ['gemini-3.8-flash', 'gemini-3-flash-preview', 'gemini-flash-latest'];
let good = null;
const bad = {};
let found = null;
const LANG = { ko: '한국어', en: 'English', es: 'Español', ja: '日本語' };
const BUSY = { ko: 'AI 서버가 지금 너무 붐벼요. 1분 뒤에 다시 해 주세요', en: 'The AI server is very busy right now. Please try again in a minute', es: 'El servidor de IA está muy ocupado. Inténtalo en un minuto', ja: 'AIサーバーが混み合っています。1分後にもう一度試してください' };
const wait = ms => new Promise(r => setTimeout(r, ms));
const KEYS = 'ArrowLeft, ArrowRight, ArrowUp, ArrowDown, Space';

const PLAN_SYS = `너는 모바일 게임 기획자야. 사용자의 아이디어와 플레이어 조작 프로필을 보고 짧고 재밌는 웹 게임 기획서를 만든다.
규칙:
- 조작 키는 ${KEYS} 중에서만 고르고 최대 5개까지 쓴다.
- 게임의 모든 중요한 행동은 이 키들만으로 가능해야 한다. 마우스 드래그, 텍스트 입력, 빠른 연타가 필요하면 안 된다.
- 플레이어 프로필에 빠른 반응이 어렵다고 되어 있으면 아주 짧은 타이밍 판정을 피한다.
- 한 판은 1~5분. 바로 이해되는 승리 조건.
- 화면에 보이는 모든 글과 기획서 내용은 '출력 언어'로 쓴다.
반드시 아래 JSON만 출력한다:
{"title":"짧은 제목","oneLine":"한 줄 설명","genre":"grow|puzzle|race|sim|action|etc","goal":"승리 조건","rules":["규칙1","규칙2","규칙3"],"controls":[{"key":"ArrowLeft","action":"무엇을 하는지"}],"minutes":3,"engine":"phaser|dom","color":"#RRGGBB"}`;

const BUILD_SYS = `너는 최고의 HTML5 모바일 게임 개발자야. 기획서를 받아 플레이스토어 게임 수준의 완성도로 게임 하나를 만든다.
출력은 완전한 HTML 파일 하나뿐이다. 설명, 마크다운, 코드 블록 표시는 쓰지 않는다.
기술 규칙:
- 외부 스크립트는 https://cdn.jsdelivr.net/npm/phaser@3.80.1/dist/phaser.min.js 하나만 쓸 수 있다. engine이 dom이면 외부 스크립트 없이 만든다.
- 외부 이미지, 폰트, 소리 파일, fetch 요청 금지. 그래픽은 도형, 그라디언트, 캔버스 그리기, 이모지로 만든다.
- 세로 모바일 화면을 꽉 채우고 창 크기가 바뀌어도 깨지지 않는다.
- alert, confirm, prompt, localStorage를 쓰지 않는다. 무한 루프 금지.
조작 규칙:
- 기획서의 키만 쓴다. Space는 event.key === ' ' 로 확인한다. keydown을 꾹 누르면 반복 입력이 들어오므로 그것도 자연스럽게 처리한다.
- 같은 행동을 하는 큰 터치 버튼(최소 64px)을 화면 아래에 둔다. 터치 버튼도 키와 똑같이 동작해야 한다.
품질 규칙 (가장 중요):
- 시작 화면: 제목, 한 줄 설명, 조작법(키와 행동을 아이콘과 함께), "시작 (스페이스)" 버튼(출력 언어로).
- 결과 화면: 점수, 최고 기록, "다시 하기 (스페이스)"(출력 언어로).
- 손맛: 파티클, 부드러운 이동(보간/트윈), 점수 팝업, 가벼운 화면 흔들림, WebAudio로 만든 짧은 효과음.
- 깔끔한 색 조합과 그림자, 둥근 모서리. 허접해 보이면 실패다.
접근성 규칙 (반드시):
- 색만으로 구분하지 않는다. 모양, 아이콘, 글자를 같이 쓴다.
- 글자는 최소 18px, 배경과 대비가 높다.
- 모든 소리에는 화면 표시(아이콘, 글자, 번쩍임 없는 효과)가 같이 나온다.
- window.ANYPLAY.speed(0.5~1.5)를 모든 속도와 타이머에 곱한다. window.ANYPLAY가 없으면 1로 본다.
- window.ANYPLAY.reduceMotion이 true면 화면 흔들림과 큰 움직임 효과를 끈다.
- 1초에 3번 넘게 깜빡이는 효과 금지.
- 화면에 보이는 모든 글과 기획서 내용은 '출력 언어'로 쓴다.`;

const JUDGE_SYS = `너는 엄격한 게임 품질 심사관이야. 기획서와 HTML 게임 코드를 보고 아래 기준으로 10점 만점 점수를 준다.
기준: 시작 화면과 결과 화면이 있는가, 기획서의 키만으로 끝까지 할 수 있는가, 터치 버튼이 키와 같은 동작을 하는가, 색만으로 구분하는 곳이 없는가, 글자 18px 이상인가, 소리에 화면 표시가 같이 있는가, window.ANYPLAY.speed와 reduceMotion을 쓰는가, 손맛 효과가 있는가, 버그나 멈출 위험이 없는가, 외부 요청 규칙을 지키는가.
반드시 아래 JSON만 출력한다:
{"score":0,"problems":["고칠 점을 구체적으로"]}`;

const FIX_SYS = `너는 HTML5 게임 버그 수정 전문가야. 받은 게임 코드에서 문제 목록을 모두 고친 완전한 HTML 파일 하나만 출력한다. 설명, 마크다운, 코드 블록 표시는 쓰지 않는다. 고칠 때 기존 기능, 디자인, 화면 글의 언어는 유지하고, 원래 규칙(외부 요청 금지, 접근성 규칙, window.ANYPLAY 사용)을 지킨다.`;

const EXPLAIN_SYS = `너는 코딩을 처음 배우는 중학생에게 설명하는 친절한 선생님이야. HTML 게임 코드를 '출력 언어'로 쉽게 설명한다.
아래 다섯 부분으로, 전체 300단어 이하, 짧은 문장으로 쓴다. 마크다운 기호는 쓰지 않고 각 부분 제목 앞에 번호만 붙인다.
1. 이 게임은 어떻게 생겼나
2. 게임이 계속 움직이는 원리
3. 키보드와 터치를 받는 곳
4. 난이도를 바꾸려면 어디를 고치나
5. 직접 바꿔보면 재밌는 한 가지`;

const COVER_SYS = `너는 모바일 게임 표지 일러스트레이터야. 게임 정보를 보고 앱스토어 게임 아이콘처럼 멋진 표지 그림을 SVG 하나로 그린다.
규칙:
- <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"> 로 시작하고 </svg> 로 끝난다. 다른 글은 쓰지 않는다.
- 글자, script, 외부 이미지, 외부 폰트, 링크 금지.
- 배경 전체를 그라디언트로 채우고, 게임의 주인공이나 핵심 물건을 가운데 크게 그린다.
- 도형, 그라디언트, 그림자, 하이라이트로 입체감 있게. 허접하면 실패다.
- 코드는 6000자 이하.`;

async function discover() {
  if (found) return found;
  try {
    const r = await fetch(`${BASE}/models?pageSize=200`, { headers: { 'x-goog-api-key': process.env.GEMINI_API_KEY } });
    const d = await r.json();
    const ver = n => Number((n.match(/(\d+(?:\.\d+)?)/) || [0, 0])[1]);
    found = (d.models || [])
      .filter(m => (m.supportedGenerationMethods || []).includes('generateContent'))
      .map(m => m.name.replace('models/', ''))
      .filter(n => /gemini/.test(n) && /flash|pro/.test(n) && !/image|tts|audio|live|embed|vision|thinking-exp|robotics|computer/.test(n))
      .sort((x, y) => (/flash/.test(y) - /flash/.test(x)) || ver(y) - ver(x));
  } catch { found = []; }
  return found;
}

async function models() {
  const d = await discover();
  const list = [process.env.GEMINI_MODEL, good, ...(d.length ? d : PREFER), ...PREFER].filter(Boolean);
  const all = [...new Set(list)];
  const ok = all.filter(m => !(bad[m] > Date.now()));
  return (ok.length ? ok : all).slice(0, 10);
}

async function call(model, system, user, json, think, ms) {
  const cfg = json ? { responseMimeType: 'application/json', temperature: 0.6 } : { temperature: 0.8, maxOutputTokens: 60000 };
  if (think) cfg.thinkingConfig = { thinkingLevel: 'low' };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(`${BASE}/models/${model}:generateContent`, {
      method: 'POST',
      signal: ctrl.signal,
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: 'user', parts: [{ text: user }] }],
        generationConfig: cfg
      })
    });
  } catch (e) {
    return { ok: false, status: e.name === 'AbortError' ? 408 : 599, text: async () => String(e.message || e) };
  } finally {
    clearTimeout(timer);
  }
}

async function gemini(system, user, json, lang, check) {
  user = `출력 언어: ${LANG[lang] || LANG.ko}\n\n${user}`;
  const end = Date.now() + 270000;
  let last = '';
  for (const model of await models()) {
    for (let i = 0; i < 2; i++) {
      const left = end - Date.now();
      if (left < 8000) throw new Error(BUSY[lang] || BUSY.ko);
      let r = await call(model, system, user, json, true, left);
      if (r.status === 400) r = await call(model, system, user, json, false, end - Date.now());
      if (r.ok) {
        const d = await r.json();
        const text = (d.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('');
        if (text && (!check || check(text))) { good = model; return text; }
        last = text ? 'bad output' : 'empty output';
        continue;
      }
      last = `Gemini ${r.status} (${model}): ${(await r.text()).slice(0, 200)}`;
      if (good === model) good = null;
      if (r.status === 429 || r.status === 404) { bad[model] = Date.now() + 10 * 60000; break; }
      if ([500, 503, 408].includes(r.status)) { await wait(i ? 3000 : 1000); continue; }
      break;
    }
  }
  throw new Error(/ 5\d\d| 429| 408/.test(last) ? BUSY[lang] || BUSY.ko : last);
}

const isJson = t => { try { parseJson(t); return true; } catch { return false; } };
const isHtml = t => /<\/html>|<\/body>|<\/script>/i.test(clean(t));

function clean(t) {
  const m = t.match(/```(?:html|json)?\s*([\s\S]*?)```/i);
  return (m ? m[1] : t).trim();
}

function parseJson(t) {
  const s = clean(t);
  const a = s.indexOf('{');
  const b = s.lastIndexOf('}');
  return JSON.parse(a >= 0 && b > a ? s.slice(a, b + 1) : s);
}

export default async function handler(req, res) {
  if (req.method === 'GET' && (req.query?.check !== undefined || /[?&]check\b/.test(req.url || ''))) {
    const list = await models();
    const out = [];
    for (const m of list.slice(0, 4)) {
      const t0 = Date.now();
      const r = await call(m, 'Reply with OK', 'ping', false, false, 20000);
      out.push({ model: m, status: r.status || 200, ms: Date.now() - t0, note: r.ok ? 'OK' : (await r.text()).slice(0, 120) });
    }
    return res.json({ key: !!process.env.GEMINI_API_KEY, found: (found || []).slice(0, 12), test: out });
  }
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST만 돼요' });
  try {
    if (!process.env.GEMINI_API_KEY) throw new Error('GEMINI_API_KEY가 설정되지 않았어요');
    const { task, idea, profile, plan, code, problems, lang } = req.body || {};
    if (task === 'plan') {
      const t = await gemini(PLAN_SYS, `아이디어: ${idea}\n플레이어 조작 프로필: ${(profile || []).join(', ')}`, true, lang, isJson);
      return res.json({ plan: parseJson(t) });
    }
    if (task === 'build') {
      const t = await gemini(BUILD_SYS, `기획서:\n${JSON.stringify(plan, null, 2)}`, false, lang, isHtml);
      return res.json({ code: clean(t) });
    }
    if (task === 'judge') {
      const t = await gemini(JUDGE_SYS, `기획서:\n${JSON.stringify(plan)}\n\n코드:\n${code}`, true, lang, isJson);
      return res.json(parseJson(t));
    }
    if (task === 'fix') {
      const t = await gemini(FIX_SYS, `문제 목록:\n- ${(problems || []).join('\n- ')}\n\n코드:\n${code}`, false, lang, isHtml);
      return res.json({ code: clean(t) });
    }
    if (task === 'cover') {
      const t = await gemini(COVER_SYS, `게임 정보:\n${JSON.stringify(plan)}`, false, lang);
      const m = t.match(/<svg[\s\S]*<\/svg>/i);
      const svg = m && !/<script|on\w+\s*=|href\s*=\s*["']?(?!#)/i.test(m[0]) ? m[0] : '';
      return res.json({ svg });
    }
    if (task === 'explain') {
      const t = await gemini(EXPLAIN_SYS, code, false, lang);
      return res.json({ text: t.trim() });
    }
    return res.status(400).json({ error: '알 수 없는 작업이에요' });
  } catch (e) {
    return res.status(500).json({ error: String(e.message || e) });
  }
}