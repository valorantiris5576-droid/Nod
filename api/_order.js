// 주문서: AI끼리 주고받는 게임 설명서. 항상 같은 칸을 채우고, 빈 칸이 있으면 코드가 돌려보낸다.
import { funOf } from './_fun.js';
const KEYS = ['ArrowLeft', 'ArrowRight', 'Space'];
const HEX = /^#[0-9a-f]{6}$/i;

export const ORDER_FORM = `{"want":"사용자가 원하는 게임 한 문장","must":["그 게임답게 만드는 플레이 요소 3~5개"],"title":"짧은 제목","oneLine":"시작 화면에 뜨는 한 줄 설명","goal":"무엇을 하면 이기는지, 숫자가 들어간 한 문장","goalTarget":10,"goalUnit":"건","timeLimit":60,"fail":"언제 지는지 숫자로, 예: 운석에 3번 맞으면","ramp":"처음 10초는 쉽게, 그 뒤 몇 초마다 무엇이 얼마나 어려워지는지 숫자로","controls":[{"key":"ArrowLeft","action":"고개 왼쪽: 무엇을 하는지"},{"key":"ArrowRight","action":"고개 오른쪽: 무엇을 하는지"},{"key":"Space","action":"입 벌리기: 무엇을 하는지"}],"style":{"colors":["#배경색","#주인공과 버튼색","#강조색"],"mood":"분위기 한 단어","words":"이 게임만의 말투 한 문장 예시"},"ban":["이 게임에서 특히 피할 뻔한 것 2~3개"],"decision":"몇 초마다 무엇과 무엇 사이에서 고민하는지","twist":"판마다 달라지는 것과 중간에 규칙이 바뀌는 순간","part":"none 또는 부품 이름","tried":["먼저 떠올랐지만 뻔해서 버린 생각과 이유 2개"],"fun":["중심이 되는 재미 방식","곁들일 방식 하나. 맞는 것이 없으면 빈 배열"],"beats":["0초: 첫 화면에서 벌어지는 일","4초: 첫 성공과 반응","12초: ","25초: ","45초: ","65초: ","85초: 정점"],"hook":"처음 10초에 빠져드는 순간","loop":"30초마다 반복되는 핵심 재미 한 문장","state":["게임이 기억하는 값과 처음 값"],"actions":[{"input":"버튼 이름이나 키","effect":"무엇이 몇만큼 바뀌는지와 화면 반응"}],"stages":["중간 단계 안내 문구","마지막 단계 안내 문구"],"climax":"마지막 순간","rules":["규칙1","규칙2","규칙3"],"scene":"표지 그림용 영어 한 문단: 누가, 어디서, 무엇을 하는 순간인지, 카메라 각도와 빛","access":"손을 못 쓰거나 잘 못 보거나 못 듣는 사람도 똑같이 즐기는 방법","genre":"grow|puzzle|race|sim|action|etc","minutes":2,"engine":"2d|ui|3d"}`;

export function gaps(p) {
  const out = [];
  for (const k of ['title', 'oneLine', 'goal', 'fail', 'ramp', 'loop', 'decision']) if (!String(p?.[k] || '').trim()) out.push(k);
  if (!String(p?.want || '').trim()) out.push('want');
  if (!Array.isArray(p?.must) || p.must.length < 3) out.push('must (3개 이상)');
  if (!(Number(p?.goalTarget) > 0)) out.push('goalTarget (0보다 큰 숫자)');
  if (!/\d/.test(p?.goal || '')) out.push('goal (숫자가 들어가야 함)');
  if (!Array.isArray(p?.controls) || !p.controls.length) out.push('controls');
  else if (p.controls.some(c => !KEYS.includes(c?.key))) out.push('controls (key는 ' + KEYS.join(', ') + '만)');
  if (!Array.isArray(p?.style?.colors) || p.style.colors.filter(c => HEX.test(c)).length < 3) out.push('style.colors (#RRGGBB 3개)');
  if (!['2d', 'ui', '3d'].includes(p?.engine)) out.push('engine');
  return out;
}

// 두 번 물어도 빈 칸이면, 게임이 안 깨지게 코드가 채운다
export function fill(p, parts = {}) {
  const part = parts[p.part] ? p.part : 'none';
  const colors = (p.style?.colors || []).filter(c => HEX.test(c));
  const spare = ['#23313b', '#e4572e', '#f3d34a'];
  const controls = (p.controls || []).filter(c => KEYS.includes(c?.key));
  return {
    ...p,
    title: p.title || 'Nod', oneLine: p.oneLine || p.goal || '', goal: p.goal || p.oneLine || '',
    goalTarget: Number(p.goalTarget) > 0 ? Number(p.goalTarget) : 10, timeLimit: Math.max(0, Number(p.timeLimit) || 0),
    controls: controls.length ? controls : KEYS.map(key => ({ key, action: '' })),
    style: { ...(p.style || {}), colors: [0, 1, 2].map(i => colors[i] || spare[i]) },
    color: colors[1] || spare[1],
    fun: funOf(p), beats: (Array.isArray(p.beats) ? p.beats : []).map(String).slice(0, 9),
    part, engine: parts[part]?.engine || (['2d', 'ui', '3d'].includes(p.engine) ? p.engine : '2d'),
    template: 'none'
  };
}

// 개발 AI에게 항상 같이 보내는 규칙. 앞의 설명과 다르면 이쪽을 따른다.
export const HOUSE_RULES = `

꼭 지킬 규칙 (위 내용과 다르면 이 규칙이 우선):
- 파일은 하나, 키트만 사용, 외부 주소 금지. 전체 600줄 이하. 길어지면 기능을 줄이고 핵심 재미 하나를 제대로 만든다.
- 조작은 고개 왼쪽(ArrowLeft), 고개 오른쪽(ArrowRight), 입 벌리기(Space)뿐이다. ArrowUp/ArrowDown이 꼭 있어야 하는 게임은 만들지 않는다. 고개는 천천히 움직이니까 반응할 시간을 0.8초 이상 준다.
- 제출하면 테스터 AI가 바로 플레이한다: Space로 시작 화면이 닫히는지, 고개 신호에 주인공이 움직이는지, 목표를 채우면 결과 화면이 나오는지, Space로 다시 시작되는지. 하나라도 안 되면 탈락이다.
- 키트에 없는 함수를 지어내지 않는다. 위에 적힌 이름만 쓴다.
- 다시 시작할 때 점수, 물건, 속도, 타이머를 전부 처음 값으로 돌린다. 끝난 뒤에는 G.stop()을 부르고 물건을 멈춘다.
- 주문서의 fail과 ramp를 숫자 그대로 구현한다. 처음 10초는 거의 안 지게 하되, 30초가 지나면 아무렇게나 해서는 못 이기게 한다.

1년쯤 게임을 만들어 온 사람이 좋아서 만든 게임처럼 보이게 한다:
- 색은 주문서 style.colors 3개(코드에서는 K.pal[0] 배경, K.pal[1] 주인공, K.pal[2] 강조)와 그 밝고 어두운 정도만 쓴다. 단색으로 칠하고 모양으로 승부한다. 그라데이션, 네온 빛, 유리 효과, 보라색 우주 배경은 쓰지 않는다.
- 배경은 주제에 맞는 장소 하나를 직접 그린다(예: 새벽 항구면 방파제, 등대, 물결). 추상 무늬나 떠다니는 동그라미로 채우지 않는다.
- 주인공에게는 버릇 하나를 준다(예: 멈추면 살짝 까딱거림, 부딪히면 납작해짐).
- 글은 style.words의 말투로 짧고 구체적으로 쓴다. "Awesome!", "대단해요!", "놀라운 모험", "전설의" 같은 어디서나 본 말과 이모지는 쓰지 않는다. 물건과 장소에는 진짜 있을 법한 이름을 붙인다.
- 장식보다 손맛: 움직임에는 시작과 끝이 부드럽게, 부딪힘에는 0.1초 멈칫, 점수에는 짧은 소리 하나.`;
