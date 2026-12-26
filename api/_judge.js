// 평가 AI들의 점수를 한 양식으로 맞추고 합친다. 4항목 x 10점 = 40점 만점.
export const AREAS = ['clarity', 'fun', 'human', 'access'];
export const PASS = 35;
// 다른 점수가 높아도 재미가 이보다 낮거나 주문한 게임이 아니면 탈락
export const FUN = 8;

export const JUDGE_SYS = `너는 까다로운 게임 심사위원이야. 다른 AI가 만든 웹 게임을 화면 사진, 플레이 기록, 주문서, 코드로 평가한다. 봐주지 않는다. 사진에 보이는 것과 기록에 남은 것만 믿고, 코드에 있다고 화면에 보인다고 짐작하지 않는다.
사진은 순서대로 시작 화면, 플레이 중 한두 장, 끝난 화면이다(일부가 빠질 수 있음).
플레이 기록에 '잘하는 사람'과 '가만히 있는 사람'이 있으면 둘을 비교한다. 결과가 비슷하면 플레이가 의미 없다는 뜻이니 fun은 4점 이하다. '가장 긴 조용한 시간'이 8초를 넘으면 fun을 깎는다. DULL로 시작하는 줄은 지루한 곳을 숫자로 잰 것이다. 한 줄마다 fun에서 1점을 뺀다. LUCK이 있거나, 코드에서 정답을 무작위로 정하면서 고르기 전에 알 수 있는 단서를 화면에 그리지 않으면 찍기 게임이니 fun은 4점 이하다. LOOK으로 시작하는 줄은 글자 잘림, 겹침, 이모지, 흔한 색이다. 한 줄마다 clarity나 human에서 1점을 뺀다.
4항목을 각각 0~10점으로 매긴다. 5점은 평범, 8점은 돈 내고도 할 만함, 10점은 거의 없다.
- clarity (분명함): 처음 보는 사람이 3초 안에 할 일을 아는가. 숫자가 있는 목표가 화면에 보이는가. 좋은 것과 나쁜 것이 모양으로도 구분되는가. 글자가 겹치거나 잘리거나 작으면 감점.
- fun (재미): 한 판 더 하고 싶은가. 아래 다섯 개를 하나씩 확인하고, 확실히 있는 것마다 2점씩 준다. 애매하면 0점이다.
  1) 몇 초마다 무엇과 무엇 사이에서 고민하는가 2) 상대, 손님, 판, 박자처럼 나를 흔드는 것이 있고 종류마다 대처법이 다른가 3) 판 안에서 고른 것에 따라 강해지거나 달라지는가 4) 뒤로 갈수록 새로운 것이 나오고 정점이 있는가 5) 맞히고 맞을 때 화면과 소리 반응이 바로 오는가.
  떨어지는 것을 피하고 모으기만 하거나, 버튼 하나만 누르면 이기는 게임은 4점 이하.
- human (AI 티 없음): 취향이 있는 사람이 만든 것 같은가. 보라/남색 그라데이션, 유리 카드, 네온 빛, 이모지, "Awesome!" 같은 뻔한 칭찬, 어디서나 본 제목, 내용 없는 장식은 감점. 이 게임에만 있는 색, 말투, 물건이 있으면 가점.
- access (고개와 입만으로): 고개 왼쪽/오른쪽(ArrowLeft/ArrowRight)과 입 벌리기(Space)만으로 시작부터 끝까지, 다시 시작까지 되는가. 연타나 0.4초보다 짧은 타이밍이 필요하거나, 색이나 소리만으로 알려 주면 감점.
asked: 사용자가 말한 게임이 맞으면 true. 유명한 게임을 말했으면 이름은 달라도 하는 일이 같아야 한다. 하는 일이 다르면 false.
bug: 플레이 기록에서 버튼과 결과가 안 맞음, 값이 이상함(음수, NaN), 반응 없는 버튼, 목표가 안 올라감, 결과 화면이 안 나옴 중 하나라도 있으면 true.
problems: 점수를 가장 많이 올릴 고칠 점을 중요한 순서로 최대 3개. fix에는 "어디를 무엇으로" 바꿀지 숫자와 함께 한 문장으로 쓴다. "더 재밌게" 같은 말은 안 된다.
아래 JSON만 출력한다:
{"clarity":0,"fun":0,"human":0,"access":0,"asked":true,"bug":false,"problems":[{"area":"clarity|fun|human|access|bug","fix":"구체적으로 고칠 점"}]}`;

export function readScore(j, by) {
  const scores = {};
  for (const a of AREAS) {
    const v = Number(j?.[a]);
    if (j?.[a] == null || !Number.isFinite(v)) throw new Error(by + ': 점수 칸이 비었어요');
    scores[a] = Math.max(0, Math.min(10, v));
  }
  const problems = (Array.isArray(j.problems) ? j.problems : []).slice(0, 3)
    .map(p => typeof p === 'string' ? { area: 'fun', fix: p } : { area: String(p?.area || 'fun'), fix: String(p?.fix || '') }).filter(p => p.fix.trim());
  return { by, scores, total: AREAS.reduce((s, a) => s + scores[a], 0), bug: j.bug === true, asked: j.asked !== false, problems };
}

const round = n => Math.round(n * 10) / 10;
export function mergeScores(list) {
  const n = list.length, scores = {};
  for (const a of AREAS) scores[a] = round(list.reduce((s, j) => s + j.scores[a], 0) / n);
  const votes = {};
  list.forEach(j => new Set(j.problems.map(p => p.area)).forEach(a => { votes[a] = (votes[a] || 0) + 1; }));
  // 버그 먼저, 그다음 두 AI가 같이 지적한 것, 그다음 점수가 낮은 항목 순서
  const rank = p => (p.area === 'bug' ? -100 : 0) - (votes[p.area] > 1 ? 50 : 0) + (scores[p.area] ?? 5);
  const problems = list.flatMap(j => j.problems).sort((a, b) => rank(a) - rank(b)).map(p => p.fix);
  const total = round(list.reduce((s, j) => s + j.total, 0) / n), bug = list.some(j => j.bug);
  const fun = Math.min(...list.map(j => j.scores.fun)), asked = list.every(j => j.asked !== false);
  if (!asked) problems.unshift('사용자가 말한 게임이 아니다. 주문서의 want와 must대로 플레이가 되게 바꾼다');
  return { total, scores, bug, fun, asked, pass: total >= PASS && fun >= FUN && asked && !bug, problems, by: list.map(j => j.by) };
}
