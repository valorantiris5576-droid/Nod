// Gemini 말고 같이 일하는 AI들. 키(환경 변수)가 있는 AI만 팀에 들어온다.
// 넷 다 주소와 모델 이름만 다르고 대화 형식이 같아서 함수 하나로 부른다.
const TEAM = {
  mistral: { url: 'https://api.mistral.ai/v1', key: 'MISTRAL_API_KEY', model: 'MISTRAL_MODEL', want: [/^codestral-latest$/, /^devstral-(medium-)?latest$/, /^codestral/, /^devstral/, /^mistral-medium-latest$/, /^mistral-small-latest$/] },
  groq: { url: 'https://api.groq.com/openai/v1', key: 'GROQ_API_KEY', model: 'GROQ_MODEL', want: [/^openai\/gpt-oss-120b$/, /^openai\/gpt-oss-20b$/, /^qwen\//], extra: { reasoning_effort: 'low', max_completion_tokens: 1800 } },
  grok: { url: 'https://api.x.ai/v1', key: 'XAI_API_KEY', model: 'XAI_MODEL', want: [/^grok-4\.3$/, /^grok-4\.20.*non-reasoning$/, /^grok-4/] },
  openrouter: { url: 'https://openrouter.ai/api/v1', key: 'OPENROUTER_API_KEY', model: 'OPENROUTER_MODEL', want: [/coder.*:free$/, /glm.*:free$/, /nemotron.*super.*:free$/, /:free$/], eyes: [/nemotron.*vl.*:free$/, /:free$/] }
};
const lists = {};

export const has = name => !!process.env[TEAM[name]?.key];
export const team = () => ({
  coders: ['gemini', has('mistral') ? 'mistral' : has('openrouter') ? 'openrouter' : ''].filter(Boolean),
  judges: ['gemini', has('grok') ? 'grok' : has('openrouter') ? 'openrouter' : ''].filter(Boolean),
  checker: has('groq') ? 'groq' : ''
});

async function candidates(name, eyes, signal) {
  const p = TEAM[name];
  if (process.env[p.model] && !eyes) return [process.env[p.model]];
  if (!lists[name]) {
    const r = await fetch(p.url + '/models', { signal, headers: { Authorization: 'Bearer ' + process.env[p.key] } });
    if (!r.ok) throw new Error(`${name} models ${r.status}`);
    lists[name] = (await r.json()).data || [];
  }
  const now = Date.now();
  const ok = lists[name].filter(m => !(m.deprecation && Date.parse(m.deprecation) < now)
    && (!m.architecture || (m.architecture.output_modalities || ['text']).join() === 'text')
    && (!eyes || !m.architecture || (m.architecture.input_modalities || []).includes('image'))).map(m => m.id);
  const ids = [...new Set(((eyes && p.eyes) || p.want).flatMap(w => ok.filter(x => w.test(x)).slice(0, 2)))];
  if (!ids.length) throw new Error(name + ': 쓸 수 있는 모델이 없어요');
  return ids.slice(0, 3);
}

export async function ask(name, { system, user, images, json, ms = 60000 }) {
  if (!has(name)) throw new Error(name + ' 키가 없어요');
  const p = TEAM[name], ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), ms);
  try {
    const eyes = !!images?.length;
    const content = eyes ? [{ type: 'text', text: user }, ...images.map(url => ({ type: 'image_url', image_url: { url } }))] : user;
    let last;
    for (const model of await candidates(name, eyes, ctrl.signal)) {
      const send = strict => fetch(p.url + '/chat/completions', {
        method: 'POST', signal: ctrl.signal,
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + process.env[p.key] },
        body: JSON.stringify({ model, messages: [{ role: 'system', content: system }, { role: 'user', content }], ...(p.extra || {}), ...(strict ? { response_format: { type: 'json_object' } } : {}) })
      });
      let r = await send(json);
      if (r.status === 400 && json) r = await send(false);
      if (!r.ok) { last = new Error(`${name} ${r.status}: ${(await r.text()).slice(0, 160)}`); if (r.status === 401) break; continue; }
      const c = (await r.json()).choices?.[0]?.message?.content;
      const text = Array.isArray(c) ? c.map(x => x.text || '').join('') : c || '';
      if (text.trim()) return { text, model };
      last = new Error(name + ': 빈 답');
    }
    throw last;
  } catch (e) {
    throw e.name === 'AbortError' ? new Error(name + ': 시간 초과') : e;
  } finally { clearTimeout(timer); }
}

export async function ping() {
  return Promise.all(Object.keys(TEAM).map(async name => {
    if (!has(name)) return { ai: name, key: false };
    const t0 = Date.now();
    try { const { model } = await ask(name, { system: 'Reply with OK', user: 'ping', ms: 20000 }); return { ai: name, key: true, ok: true, model, ms: Date.now() - t0 }; }
    catch (e) { return { ai: name, key: true, ok: false, note: String(e.message).slice(0, 160) }; }
  }));
}
