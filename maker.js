// 게임 만들기 전체 순서: 만들기(동시에) -> 플레이 테스트 -> 평가(동시에) -> 바뀐 부분만 고치기.
// 규칙 두 개: 1분 40초가 지나면 새로 고치지 않는다. 2분이 되면 그때까지 가장 좋은 버전을 낸다.
export const LIMIT = 120000;
export const STOP = 100000;

const sleep = ms => new Promise(r => setTimeout(r, Math.max(0, ms)));

// 큰 값이 좋은 버전. 오류 없는 게임이 항상 먼저고, 그다음이 평가 점수다.
export function rank(v) {
  return (v.errors.length ? 0 : 100) - v.errors.length + (v.judge ? v.judge.total - (v.judge.bug ? 5 : 0) - (v.judge.asked === false ? 20 : 0) : 0);
}
const passed = v => !v.errors.length && !!v.judge?.pass;

export async function makeGame({ plan, idea, team, api, test, say = () => {}, spent = 0 }) {
  const t0 = Date.now() - spent, used = () => Date.now() - t0, left = () => LIMIT - used();
  const coders = team?.coders?.length ? team.coders : ['gemini'];

  // 서버가 늦으면 기다리지 않고 포기한다
  function call(task, body, ms) {
    ms = Math.round(ms);
    if (ms < 3000) return Promise.reject(new Error('시간이 부족해요'));
    return Promise.race([api(task, { ...body, ms }), sleep(ms + 1500).then(() => { throw new Error(task + ': 시간 초과'); })]);
  }
  async function version(by, code, model) {
    const errors = left() > 6000 ? await Promise.race([test(code), sleep(left() - 1000).then(() => Object.assign([], { log: [], shots: [] }))]) : Object.assign([], { log: [], shots: [] });
    return { by, model, code, errors, judge: null, reviews: [] };
  }

  // 1. 개발 AI들이 같은 주문서로 동시에 만든다
  async function build() {
    const made = [], failed = [];
    let waiting = coders.length, cleanAt = 0, wake;
    let bell = new Promise(r => { wake = r; });
    const ring = () => { waiting--; const w = wake; bell = new Promise(r => { wake = r; }); w(); };
    say('build', coders.length);
    coders.forEach(by => call('build', { plan, idea, by }, left() - 9000)
      .then(r => { say('test'); return version(by, r.code, r.model); })
      .then(v => { made.push(v); if (!v.errors.length && !cleanAt) cleanAt = used(); }, e => failed.push(e)).then(ring));
    while (waiting > 0) {
      // 하나가 잘 나왔으면 다른 하나는 12초만 더 기다린다
      const until = cleanAt ? Math.min(cleanAt + 12000, 70000) : made.length ? 70000 : LIMIT - 500;
      if (used() >= until) break;
      await Promise.race([bell, sleep(until - used())]);
    }
    if (!made.length) throw failed.find(e => !/^(openrouter|groq|grok)\b/.test(e.message)) || failed[0] || new Error('시간 안에 만들지 못했어요');
    return made.slice();
  }

  // 2. 평가 AI들이 채점하는 동안, 다른 개발 AI와 검사 AI가 버그를 찾는다
  async function evaluate(v, helpers) {
    const ms = Math.min(30000, left() - 2500);
    if (ms < 5000) return v;
    const judging = call('judge', { plan, idea, code: v.code, log: v.errors.log.join('\n'), shots: v.errors.shots, avoid: v.by === 'gemini' ? v.model : undefined }, ms).then(j => { v.judge = j; }, () => {});
    const reviewing = Promise.all(helpers.map(by => call('check', { by, code: v.code }, Math.min(20000, ms)).then(r => { v.reviews.push(...r.problems); }, () => {})));
    await judging;
    await Promise.race([reviewing, sleep(Math.min(3000, left() - 2000))]);
    return v;
  }

  const versions = await build();
  versions.sort((a, b) => rank(b) - rank(a));
  say('judge', versions.length);
  await Promise.all(versions.map((v, i) => evaluate(v, [...coders.filter(c => c !== v.by), ...(i === 0 && team?.checker ? [team.checker] : [])])));
  versions.sort((a, b) => rank(b) - rank(a));

  // 3. 통과할 때까지, 시간이 있는 동안 고친다
  let best = versions[0], rounds = 0, misses = 0;
  const first = best.judge?.total ?? null;
  while (!passed(best) && misses < 2 && used() < STOP && left() > 20000) {
    const problems = [...best.errors, ...best.reviews, ...(best.judge?.problems || [])].slice(0, 8);
    if (!problems.length) break;
    say('fix', best.errors.length ? null : best.judge?.total);
    rounds++;
    try {
      const by = misses && coders.length > 1 ? coders.find(c => c !== best.by) : best.by;
      const r = await call('fix', { code: best.code, problems, by }, Math.min(40000, left() - 11000));
      const next = await version(by, r.code, r.model);
      if (next.errors.length <= best.errors.length) await evaluate(next, []);
      // 채점할 시간이 없었으면 오류가 줄었을 때만 새 버전을 쓴다
      const better = next.judge || !best.judge ? rank(next) > rank(best) : next.errors.length < best.errors.length;
      if (better) { best = next; misses = 0; } else misses++;
    } catch { misses++; }
  }

  return {
    code: best.code,
    score: best.judge?.total ?? null,
    made: { secs: Math.round(used() / 1000), rounds, versions: versions.length, coder: best.model || best.by, judges: best.judge?.by || [], first, score: best.judge?.total ?? null, scores: best.judge?.scores || null, pass: passed(best), errors: best.errors.length }
  };
}
