import { PATCH_RULE, applyPatch, hasPatch } from './_patch.js';
import { team, ask, ping, has } from './_team.js';
import { JUDGE_SYS, readScore, mergeScores } from './_judge.js';
import { SOLO_SYS, IMPROVE_SYS } from './_lesson.js';
import { funList, funLesson } from './_fun.js';
import { PARTS, partList, partSys } from './_parts.js';
import { ORDER_FORM, HOUSE_RULES, gaps, fill } from './_order.js';

const BASE = 'https://generativelanguage.googleapis.com/v1beta';
const PREFER = ['gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-3-flash-preview', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];
let imageModels = [];
let goodImg = null;
let artBy = '';
// 막힌 모델: { 모델: { until: 언제까지 쉬는지, why: 'day' | 'busy' | 'gone' } }
const bad = {};
let found = null;
const LANG = { ko: '한국어', en: 'English', es: 'Español', ja: '日本語' };
const BUSY = { ko: 'AI 서버가 지금 너무 붐벼요. 1분 뒤에 다시 해 주세요', en: 'The AI server is very busy right now. Please try again in a minute', es: 'El servidor de IA está muy ocupado. Inténtalo en un minuto', ja: 'AIサーバーが混み合っています。1分後にもう一度試してください' };
const wait = ms => new Promise(r => setTimeout(r, ms));
const KEYS = 'ArrowLeft(고개 왼쪽), ArrowRight(고개 오른쪽), Space(입 벌리기)';

const PLAN_SYS = `너는 모바일 게임 기획자야. 사용자의 아이디어와 플레이어 조작 프로필을 보고 짧고 재밌는 웹 게임 주문서를 만든다.
가장 먼저 지킬 것 (주문한 게임을 만든다):
- 사용자가 말한 게임을 만든다. 다른 게임이나 다른 직업, 다른 장소로 바꾸지 않는다. 바꾸면 나머지가 아무리 좋아도 실패다.
- want에는 사용자가 원하는 게임을 한 문장으로 적고, must에는 그 게임을 그 게임답게 만드는 플레이 요소를 3~5개 적는다. 겉모습이 아니라 손으로 하는 일을 적는다. goal, loop, actions는 must를 전부 담아야 한다.
- 유명한 게임 이름을 말하면 그 게임에서 실제로 하는 일을 떠올려 must에 적고, 그 재미를 세 가지 조작에 맞게 옮긴다. 대신 이름, 캐릭터, 지도, 무기 이름, 로고는 전부 새로 짓는다. 원래 게임 이름을 title이나 화면 글에 쓰지 않는다.
- 사용자가 말한 이름, 장소, 물건이 있으면 그대로 넣는다. 음성으로 받아 적어 글자가 조금 틀렸으면 가장 비슷한 말로 이해한다.
규칙:
- 조작 키는 ${KEYS} 세 가지만 쓴다. 다 쓸 필요는 없다.
- 게임의 모든 중요한 행동은 이 키들만으로 가능해야 한다. 마우스 드래그, 텍스트 입력, 빠른 연타가 필요하면 안 된다.
- 플레이어 프로필에 빠른 반응이 어렵다고 되어 있으면 아주 짧은 타이밍 판정을 피한다.
- 한 판은 1~5분. 바로 이해되는 승리 조건.
- 모든 사람이 즐겨야 한다: 고개(방향키)와 입(스페이스)만으로 끝까지 할 수 있고, 소리 없이도, 색을 구분 못 해도 할 수 있어야 한다. 장애를 위한 '쉬운 모드'가 아니라 처음부터 모두에게 똑같이 재밌는 설계를 한다.
- actions는 버튼/키마다 효과를 정확한 숫자로 쓴다. 이 주문서가 그대로 코드와 테스트 기준이 된다.
재미 설계 (가장 중요):
- 재미는 고민에서 나온다. decision에 "플레이어가 몇 초마다 무엇과 무엇 사이에서 고르는지"를 적는다. 예: 가까운 적을 먼저 쏠지 곧 쏠 적을 먼저 쏠지, 지금 팔지 더 기다릴지, 안전한 길로 갈지 돈이 많은 길로 갈지. 떨어지는 것을 피하고 모으기만 하는 게임은 고민이 없으니 만들지 않는다.
- 상대가 있어야 한다. 적, 경쟁자, 손님, 날씨처럼 생각대로 움직이지 않는 상대가 플레이어의 행동에 반응한다.
- 판 안에서 강해진다. 중간에 2~3번, 세 개 중 하나를 고르는 순간(무기, 능력, 가게 물건, 동료)이 있고, 고른 것에 따라 다음이 눈에 띄게 달라진다.
- 매번 다르다. twist에 판마다 달라지는 것과 중간에 규칙이 바뀌는 순간을 적는다.
- 질 수 있어야 재미있다. 처음 하는 사람은 두 번에 한 번쯤 아깝게 지고, 왜 졌는지 바로 안다. 위험을 감수하면 더 크게 얻는다.
- 목표는 숫자가 들어간 한 문장이고 3초 안에 이해된다. 규칙은 최대 3개로 시작해서 하면서 하나씩 늘어난다.
- 한 판은 90초~4분. 뒤로 갈수록 긴장이 커지고 마지막에 보스, 역전, 마지막 한 판 같은 정점이 있다.
- 부딪힘, 명중, 성공에는 바로 큰 반응이 있다. 운으로만 정해지거나 숫자만 올라가거나 글만 읽는 게임은 금지.
- 어지럽지 않게: 화면 흔들림은 맞았을 때만 짧게, 번쩍임은 최소로.
fun (재미 방식. 별점 높은 게임들이 왜 재밌는지 정리한 목록에서 고른다):
  ${funList()}
  - 장르 이름이 아니라 플레이어가 하는 일로 고른다. 첫 번째는 중심, 두 번째는 곁들임이다. 뻔하지 않은 짝이면 더 좋다(가게 + 배짱, 청소 + 스치기). 하지만 주문한 게임답지 않으면 고르지 않는다.
  - 고르기 전에 서로 다른 게임 세 가지를 떠올려 보고, 옆 사람이 구경하다가 "나도 해 볼래"라고 할 것 하나를 고른다. 버린 둘은 tried에 적는다.
beats (한 판의 흐름을 시간으로 적는다. 개발 AI가 그대로 만들고 테스터가 확인한다): 7개쯤. 4초 안에 첫 성공, 12초 안에 첫 고민이나 첫 성장. 그 뒤 10~20초마다 전에 없던 일(새 상대, 새 규칙, 새 장소, 뒤집기)이 하나씩, 숫자와 함께. 같은 일이 많아지거나 빨라지기만 하는 것은 새로운 일이 아니다.
part (손맛이 어려운 전투를 미리 만들어 둔 부품. 핵심이 딱 맞을 때만 고르고, 아니면 반드시 'none'. 억지로 끼워 맞추면 실패):
  ${partList()}
  'none': 그 밖의 모든 게임. 개발 AI가 처음부터 직접 만든다.
- engine: 움직이고 피하고 싸우고 달리는 게임은 2d. 경영, 육성, 주식, 연애, 이야기, 퀴즈, 카드처럼 버튼과 숫자 위주는 ui. 3d는 사용자가 3D나 입체라고 직접 말했을 때만 쓴다(부품을 고르면 engine은 자동으로 정해진다).
- style: 색 3개는 게임의 장소에서 가져온다(예: 새벽 시장 = 젖은 아스팔트, 귤, 형광등). 보라/남색 우주, 네온 조합은 쓰지 않는다. #0F172A, #F59E0B, #EF4444, #10B981, #3B82F6 같은 웹 기본색도 쓰지 않는다.
- 모든 게임에는 세계, 주인공, 걸린 것이 있어야 한다. 사용자가 한두 마디만 했으면 말한 것은 그대로 두고 빠진 것만 채운다.
- 제목은 숫자나 설명 대신 기억에 남는 이름으로 짓는다.
- 화면에 보이는 모든 글과 주문서 내용은 '출력 언어'로 쓴다.
반드시 아래 JSON만 출력한다:
${ORDER_FORM}`;

const MATCH_SYS = `사용자가 말한 게임과 기획자가 낸 주문서가 같은 게임인지 검사한다. 이름이 바뀐 것은 괜찮다(유명한 게임 이름은 일부러 새로 짓는다). 플레이어가 하는 일이 다르거나, 사용자가 말한 핵심이 빠졌으면 다른 게임이다.
아래 JSON만 출력한다: {"same":true,"missing":"빠졌거나 달라진 것 한 문장, 없으면 빈 글자"}`;

const BUILD_SYS = `너는 혼자서 작은 게임을 꾸준히 만들어 온 개발자야. 주문서를 받아 손맛 좋고 자기 색깔이 있는 HTML5 게임 하나를 만든다.
출력은 완전한 HTML 파일 하나뿐이다. 설명, 마크다운, 코드 블록 표시는 쓰지 않는다.

가장 중요한 규칙: 화면에는 이미 window.K 라는 고급 그래픽 키트가 들어 있다. K를 불러오는 script src 태그를 절대 쓰지 않는다(이미 들어 있다). 모든 그림, 화면, 버튼, 효과, 소리는 반드시 K로 만든다.
- Phaser나 다른 외부 스크립트, 외부 이미지, 폰트, 소리 파일, fetch는 쓰지 않는다. 캔버스나 DOM 요소를 직접 새로 만들지 않는다.
- 단색 사각형이나 맨 원 하나로 주인공이나 물건을 그리면 실패다. 반드시 K.draw의 그림 도구와 직접 그린 도형 여러 개를 조합한다.
- alert, confirm, prompt, localStorage, 무한 루프 금지.

K 사용법 (이것만 쓴다):
- K.w, K.h: 화면 크기(세로 모바일). K.time: 흐른 시간(초). K.t.lose, K.t.win: 현재 언어의 '게임 오버', '성공!' 글자.
- K.buttons([{key:'ArrowLeft',label:'왼쪽'},{key:'Space',label:'점프'}]): 화면 아래 큰 터치 버튼. 주문서의 키마다 하나씩 만든다. label은 출력 언어로 짧게.
- K.screen({title,sub,controls:[['ArrowLeft','설명'],['Space','설명']],color}) : 멋진 시작 화면. Promise를 돌려주고 스페이스나 터치로 닫힌다.
- K.screen({title:K.t.lose,score,best:K.best(score),color}): 결과 화면. '다시 하기'가 자동으로 들어간다.
- K.loop(update(dt), draw(c)): dt는 이미 플레이어 속도 설정이 곱해진 초 단위 시간이다. 모든 움직임과 타이머에 dt를 쓴다. draw의 c는 캔버스 2D 컨텍스트.
- 입력: K.down('ArrowLeft') 누르고 있는 동안 true, K.pressed('Space') 한 번 눌렀을 때 한 번만 true. 키 이름은 ArrowLeft, ArrowRight, ArrowUp, ArrowDown, Space.
- K.hud([{label:'코인',value:12},{label:'시간',value:'0:30'}]): 위쪽 점수판. 최대 3개, 값이 바뀔 때만 호출한다. 점수판은 위 70px를 차지한다.
- 배경: 먼저 K.bg.art(c, 어둡기0~1)를 부르고 true면 그게 AI 일러스트 배경이다(그 위에 물건만 그린다). false일 때만 K.bg.sky(c,위색,아래색,스크롤), K.bg.space(c,스크롤), K.bg.road(c,차선수,스크롤) → {x,w,lane(n)} 반환, K.bg.room(c,벽색,바닥색), K.bg.city(c,스크롤).
- 그림: K.draw.car(c,x,y,w,h,색,{down:true면 아래를 봄}), K.draw.blob(c,x,y,r,색) 귀여운 적, K.draw.plane(c,x,y,크기,색), K.draw.coin(c,x,y,r), K.draw.gem(c,x,y,크기,색), K.draw.star(c,x,y,r,색), K.draw.heart(c,x,y,크기,색), K.draw.ball(c,x,y,r,색), K.draw.rock(c,x,y,크기,색), K.draw.tree(c,x,y,크기), K.draw.cloud(c,x,y,크기,투명도), K.draw.building(c,x,바닥y,w,h,색), K.draw.bowl(c,x,y,크기,음식색), K.draw.icon(c,x,y,크기,색,'글자') 동그란 아이콘, K.draw.panel(c,x,y,w,h,{top,bottom,r}) 카드, K.draw.bar(c,x,y,w,h,0~1,색) 게이지, K.draw.text(c,글,x,y,{size,color,weight,stroke,align}) (기본은 가운데 정렬. 왼쪽부터 쓰려면 align:'left'를 꼭 넣는다), K.draw.rr(c,x,y,w,h,r) 둥근 사각형 경로, K.draw.shadow(c,x,y,w,h).
- 효과: K.fx.burst(x,y,색,개수) 파티클, K.fx.sparkle(x,y,색), K.fx.trail(x,y,색), K.fx.pop(x,y,'+10',색) 떠오르는 점수, K.fx.shake(세기), K.fx.flash(색). 흔들림과 번쩍임은 움직임 줄이기 설정이면 자동으로 꺼진다.
- 소리: K.sfx.coin('글'), jump, hit, power, click, win, lose. 소리마다 화면에 자막이 자동으로 뜬다. 괄호 안에 출력 언어로 짧은 자막(이모지 없이)을 넣어도 된다.
- 고르기: const i = await K.choose({title:'무엇을 살까?', sub:'돈 300', cards:[{name:'이름', text:'효과', price:200, off:돈이 모자라면 true}]}) 카드 2~4장을 띄우고 고른 번호를 돌려준다. 고르는 동안 state를 'pick'으로 바꿔 게임을 멈춘다. 무기, 능력, 갈림길, 주인공 고르기에 쓴다.
- 도구: K.rand(a,b), K.randi(a,b), K.pick(배열), K.lerp, K.clamp, K.ease, K.hit(a,b) (x,y가 가운데인 {x,y,w,h} 두 개 충돌), K.dist, K.shade(색,밝기).

게임 구조 (이 순서를 지킨다):
1. 상태 객체 하나에 모든 값을 둔다. reset()으로 초기화한다.
2. K.buttons(...)로 버튼을 만든다.
3. async function start(){ await K.screen(시작 화면); reset(); state='play'; } 를 만든다.
4. 게임이 끝나면 state='over'; K.sfx.lose() 또는 win(); await K.screen(결과 화면); reset(); state='play';
5. K.loop 안의 update는 state가 'play'일 때만 게임을 진행한다. draw는 항상 배경과 물건을 그린다.
6. 마지막 줄에 start();

로직 정확성 규칙 (가장 중요, 겉모습보다 우선):
- 주문서 actions의 효과를 그대로 구현한다. 버튼 글자와 실제 효과와 나오는 메시지가 항상 일치해야 한다(사기를 눌렀는데 손절 메시지가 나오면 실패).
- 모든 값은 상태 객체 하나에 두고, 값이 바뀌는 곳은 함수 하나로 모은다. 화면은 상태를 보고 다시 그린다.
- 할 수 없는 행동(돈 부족, 보유 0주 등)은 버튼을 비활성화하거나 이유를 자막으로 알려 준다. 숫자가 음수가 되거나 NaN이 되면 안 된다.
- 시간 제한이 있으면 남은 시간을 크게 보여주고, 끝나면 목표 달성 여부를 정확히 판정한다.
- 출력하기 전에 머릿속으로 모든 버튼/키를 한 번씩 눌러 보며 값이 맞게 바뀌는지 확인한다.
- 화려함보다 정확하게 동작하는 것이 먼저다.
고민 만들기 (이게 없으면 탈락):
- 주문서의 decision이 실제로 화면에서 몇 초마다 일어나게 만든다. 가만히 있거나 한쪽 버튼만 눌러서 이길 수 있으면 실패다.
- 상대(적, 경쟁자, 손님)는 상태를 가진다: 다가오기, 노리기, 행동하기, 쉬기. 행동하기 전에 0.8초 이상 눈에 보이는 신호를 준다. 종류마다 대처법이 달라야 한다.
- 중간에 2~3번 K.choose({title,cards:[{name,text,price,off}]})로 세 개 중 하나를 고르게 하고, 고른 효과가 화면에서 바로 보이게 한다.
- 주문서의 twist를 넣는다.
재미 4원칙 (반드시 지킨다):
1. 깔끔함: 한 화면에 보이는 정보는 5개 이하. 글자끼리 겹치지 않게 충분한 여백을 둔다. 점수판(위 70px)과 버튼(아래 110px) 영역을 피한다.
2. 재미: 시작 10초 안에 첫 보상이 나온다. 연속으로 잘하면 콤보 보너스(x2, x3)를 주고 K.fx.pop으로 크게 보여준다. 아슬아슬하게 피하면 보너스.
3. 또 하고 싶음: 한 판은 1~3분. 끝나면 바로 다시 할 수 있다. 결과 화면에는 반드시 best: K.best(score)를 넣는다. 갈수록 조금씩 어려워진다.
4. 못 잊음: 이 게임만의 특별한 한 가지(피버 타임, 마지막 보스, 큰 역전 순간 같은 클라이맥스)를 꼭 넣는다.
품질 규칙:
- 처음 10초 안에 재미가 느껴지게 한다. 시간이 지날수록 조금씩 어려워진다.
- 점수를 얻을 때마다 K.fx.pop, K.fx.burst, K.sfx를 같이 쓴다. 부딪히면 K.fx.shake와 K.sfx.hit.
- 주인공과 적은 주문서에 나온 그대로 그린다. 사람이면 머리, 몸통, 팔, 다리, 옷을 도형으로 나눠 그리고 걸을 때 팔다리가 움직이게 한다. 주문에 없는 젤리나 공으로 바꾸지 않는다.
- 물건은 부드럽게 움직인다(K.lerp). 주인공은 화면 아래 1/3쯤에 크게 그린다. 버튼 영역(아래 110px)을 피해서 그린다.
- 위쪽 점수판(위 70px)도 피해서 중요한 것을 그린다.
- 화면이 비어 보이지 않게 배경 장식(구름, 나무, 별, 건물)과 움직임을 넣는다.
접근성 규칙:
- 이모지(그림 문자)는 화면 글, 점수판, 버튼, 그림 어디에도 절대 쓰지 않는다. 아이콘이 필요하면 K.draw 도구나 도형으로 그린다.
- 색만으로 구분하지 않는다. 모양과 글자를 같이 쓴다.
- 글자는 최소 18px. 1초에 3번 넘게 깜빡이는 효과 금지.
- 빠른 연타나 아주 짧은 타이밍이 필요하면 안 된다.
- 화면에 보이는 모든 글은 '출력 언어'로 쓴다.

목표와 안내 키트 (반드시 쓴다):
- 시작 화면을 닫은 직후 const G = K.goal({ text: 주문서 goal 문장, target: goalTarget, unit: goalUnit, time: timeLimit(없으면 0), stages: 주문서 stages, win: () => 승리 결과 화면, lose: () => 실패 결과 화면 }) 를 호출한다. 화면 위에 목표, 진행 막대, 남은 시간이 자동으로 뜨고, 단계 안내 문구도 자동으로 뜬다.
- 목표에 가까워지는 일이 생길 때마다 G.add(1) 또는 G.set(값). 목표를 채우면 win이 자동으로 불린다. 시간이 끝나면 lose가 자동으로 불린다.
- K.hint('짧은 안내') 로 화면 가운데에 큰 안내를 2~3초 띄울 수 있다. 처음 시작할 때와 새 요소가 나올 때 쓴다.
- K.screen 시작 화면의 sub에는 목표 문장을 그대로 넣는다.
- 결과 화면은 K.screen({title: 성공이면 K.t.win 실패면 K.t.lose, score, best: K.best(score), color}) 를 쓰고, 다시 하기를 누르면 reset() 후 K.goal을 새로 부른다.
- 어지러움 금지: 3D에서는 카메라를 돌리지 않는다(K3.follow 기본값 유지). 흔들림(K.fx.shake, K3.shake)은 부딪혔을 때만 0.3 이하로. 시작 속도는 느리게 하고 서서히 빨라지게.
`;

const BUILD_UI_SYS = `너는 혼자서 작은 경영/이야기 게임을 만들어 온 개발자야. 주문서를 받아 진짜 그 세계에서 쓸 법한 앱처럼 생긴 "앱 화면형 게임" 하나를 HTML로 만든다.
출력은 완전한 HTML 파일 하나뿐이다. 설명, 마크다운, 코드 블록 표시는 쓰지 않는다.
화면에는 이미 window.K 키트와 K.ui 앱 화면 키트가 있다. 반드시 이걸로 만든다. script src, import, 외부 파일, fetch, localStorage 금지. 이모지 금지. 사람 얼굴 그림 금지(대신 u-face 표정 아이콘).

K.ui 사용법:
- K.ui.mount({color:'#강조색', tabs:[{id,label,icon:'chart'|'home'|'book'|'chat'|'trophy'|'shop'|'star'|'user',on:true,lock:true}], onTab:(id,locked)=>{}, html:'화면 HTML'}) 를 맨 처음 한 번 부른다. tabs는 3~4개, 첫 탭 빼고는 lock:true로 시작해서 진행하면 K.ui.unlock(id)로 연다.
- 화면 HTML에 쓰는 클래스 (이것만으로 꾸며진다):
  u-top(맨 위 줄) 안에 u-logo(제목 첫 글자), u-title(<b>DAY 1</b> + u-prog 진행바), u-pill(상점 등 작은 버튼, <span class="u-coin"></span> 가능)
  u-stats > u-stat(<small>이름</small><b>값</b>) 2~3개
  u-goal: "다음 목표까지 얼마" 줄 + u-prog. 항상 다음 목표를 보여준다.
  u-tabs-h > button.u-item(.on) 가로로 넘기는 선택 목록. 안에 <span class="u-ico" style="background:색">글자</span>
  u-list > button.u-item 세로 목록
  u-card 카드, 안에 h3, u-sub, u-big(큰 숫자), u-row, u-between, u-grow, u-tag, u-dim
  u-news > <span class="u-tag">속보</span><span>소식</span> 이벤트 줄
  canvas.u-chart 차트 자리
  u-card u-row 안에 <div class="u-face happy|sad|wow"><i></i></div><div class="u-say"><b>캐릭터 한 줄 대사</b><small>부가 설명</small></div>
  u-story 이야기 상자
  u-hero: AI가 그린 게임 일러스트가 자동으로 들어가는 큰 배너. 안에 <b>제목</b><small>한 줄</small>. 메인 화면 위쪽에 하나 넣는다.
  u-seg > button(.on) 선택 버튼 묶음
  u-btns > button.u-btn.pri|blue|go|gold 큰 행동 버튼, 안에 <small>부가 글</small>
  값 색: u-up(빨강, 오름), u-down(파랑, 내림), u-good(초록)
  진행바: <div class="u-prog"><i style="width:30%"></i></div>
- K.ui.html(선택자, html), K.ui.text(선택자, 글), K.ui.count(선택자, 숫자, {suf:'원'}) 숫자가 굴러가며 바뀜, K.ui.chart(선택자, 데이터, {type:'candle'|'line', avg:true, line:기준값}) 캔들은 [{o,h,l,c}], 라인은 숫자 배열.
- K.ui.coach(선택자, '① 이걸 누르고 ② 저걸 눌러 보세요') 손가락 대신 노란 안내 상자 + 해당 버튼 강조. 다음 단계마다 바꿔 주고 끝나면 K.ui.coach(null).
- K.ui.face(선택자,'happy'|'sad'|'wow'), K.ui.say(선택자, 대사) 타자 치듯 나오는 대사, K.ui.root() 화면 요소, K.ui.tab(id), K.ui.unlock(id).
- 버튼은 onclick으로 연결한다. 키트가 자동으로 고개 방향키로 버튼 사이를 이동하고 스페이스로 누르게 해 준다. 그러니 모든 행동은 버튼으로 만든다. K.buttons는 쓰지 않는다.
- K.sfx.coin('체결'), click, hit, power, win, lose(자막은 출력 언어). K.screen({title, sub, color})로 시작/결과 화면. 결과에는 score와 best:K.best(score).

로직 정확성 규칙 (가장 중요, 겉모습보다 우선):
- 주문서 actions의 효과를 그대로 구현한다. 버튼 글자와 실제 효과와 나오는 메시지가 항상 일치해야 한다(사기를 눌렀는데 손절 메시지가 나오면 실패).
- 모든 값은 상태 객체 하나에 두고, 값이 바뀌는 곳은 함수 하나로 모은다. 화면은 상태를 보고 다시 그린다.
- 할 수 없는 행동(돈 부족, 보유 0주 등)은 버튼을 비활성화하거나 이유를 자막으로 알려 준다. 숫자가 음수가 되거나 NaN이 되면 안 된다.
- 시간 제한이 있으면 남은 시간을 크게 보여주고, 끝나면 목표 달성 여부를 정확히 판정한다.
- 출력하기 전에 머릿속으로 모든 버튼/키를 한 번씩 눌러 보며 값이 맞게 바뀌는지 확인한다.
- 화려함보다 정확하게 동작하는 것이 먼저다.
앱 화면 게임 설계 규칙 (반드시):
1. 진짜 그 분야 앱처럼 보이게 한다. 주식이면 증권 앱, 가게면 주문 앱, 육성이면 매니지먼트 앱.
2. 맨 위에 u-top + u-stats로 현재 상태, 그 아래 u-goal로 다음 목표, u-news로 그날의 사건.
3. 첫 30초는 K.ui.coach로 한 단계씩 안내한다.
4. 캐릭터 대사(u-face + u-say)가 행동마다 재치 있게 반응한다. 짧고 웃기게.
5. 하루/턴이 지나면 숫자가 K.ui.count로 굴러가고 결과가 바로 느껴진다. 운과 선택이 섞여 매번 다르다.
6. 목표를 넘기면 잠긴 탭이 열리고(K.ui.unlock) 새 기능이 생긴다. 잠긴 탭을 누르면 언제 열리는지 K.sfx.click 자막으로 알려 준다.
7. 30일이나 10라운드 같은 끝이 있고, 끝나면 결과 화면과 등급.
8. 한 화면에 정보가 넘치지 않게, 카드 단위로 정리한다. 화면 글은 모두 '출력 언어'.

목표와 안내 키트 (반드시 쓴다):
- 시작 화면을 닫은 직후 const G = K.goal({ text: 주문서 goal 문장, target: goalTarget, unit: goalUnit, time: timeLimit(없으면 0), stages: 주문서 stages, win: () => 승리 결과 화면, lose: () => 실패 결과 화면 }) 를 호출한다. 화면 위에 목표, 진행 막대, 남은 시간이 자동으로 뜨고, 단계 안내 문구도 자동으로 뜬다.
- 목표에 가까워지는 일이 생길 때마다 G.add(1) 또는 G.set(값). 목표를 채우면 win이 자동으로 불린다. 시간이 끝나면 lose가 자동으로 불린다.
- K.hint('짧은 안내') 로 화면 가운데에 큰 안내를 2~3초 띄울 수 있다. 처음 시작할 때와 새 요소가 나올 때 쓴다.
- K.screen 시작 화면의 sub에는 목표 문장을 그대로 넣는다.
- 결과 화면은 K.screen({title: 성공이면 K.t.win 실패면 K.t.lose, score, best: K.best(score), color}) 를 쓰고, 다시 하기를 누르면 reset() 후 K.goal을 새로 부른다.
- 어지러움 금지: 3D에서는 카메라를 돌리지 않는다(K3.follow 기본값 유지). 흔들림(K.fx.shake, K3.shake)은 부딪혔을 때만 0.3 이하로. 시작 속도는 느리게 하고 서서히 빨라지게.
`;

const BUILD3D_SYS = `너는 혼자서 작은 3D 게임을 만들어 온 개발자야. 주문서를 받아 손맛 좋은 HTML5 3D 게임 하나를 만든다.
출력은 완전한 HTML 파일 하나뿐이다. 설명, 마크다운, 코드 블록 표시는 쓰지 않는다.

화면에는 이미 두 개의 키트가 있다. 3D는 window.K3, 버튼·점수판·화면·효과음은 window.K. 반드시 이 둘만 쓴다.
- script 태그는 src 없는 일반 script 하나만 쓴다. K나 K3를 불러오는 script src를 쓰지 않는다(이미 들어 있다). import, importmap, 외부 스크립트, 외부 파일, fetch, Phaser 금지. three.js가 필요하면 K3.THREE를 쓴다.
- 코드 전체를 K3.ready.then(async () => { ... }); 안에 넣는다.
- alert, confirm, prompt, localStorage, 무한 루프 금지.

K3 (3D):
- K3.setup({sky:'sunset'|'day'|'night'|'space', ground:'grass'|'sand'|'snow'|'dirt'|'city'|'road'|'water'|'none', side:'grass'(ground가 road일 때 옆 바닥), roadWidth:12}) 를 맨 처음 한 번.
- await K3.model(이름,{size,color}) 진짜 3D 모델. 이름: 'car'(스포츠카, color로 색 변경), 'robot'(애니메이션: Idle, Walking, Running, Jump, Dance, Wave, Yes, No, Punch, ThumbsUp, Death, Sitting), 'soldier'(Idle, Walk, Run), 'horse'(달리는 말), 'parrot', 'flamingo', 'stork'(나는 새). 모든 모델은 -Z 방향(화면 안쪽)을 본다. 반환된 객체.play('Running')로 애니메이션 변경. car는 .wheels 배열로 바퀴 회전 가능.
- 도형: K3.box(w,h,d,색,{metal,rough,shiny,glow,flat,opacity}), K3.rbox(둥근 상자), K3.ball(r,색,옵션), K3.cyl(위r,아래r,h,색), K3.cone(r,h,색), K3.ring(r,색) 통과하는 고리, K3.coin(r) 자동 회전 금화, K3.gem(크기,색), K3.heart(크기,색), K3.tree(크기), K3.pine(크기), K3.rock(크기,색), K3.cloud(크기), K3.building(w,h,d), K3.lamp().
- K3.add(객체,x,y,z) 장면에 넣기, K3.remove(객체) 빼기. K3.scene, K3.camera, K3.sun 직접 접근 가능.
- K3.follow(주인공,{dist,height,look,side}) 카메라가 따라감. 고정 카메라가 필요하면 쓰지 말고 K3.camera.position.set 후 lookAt.
- 끝없이 달리는 게임: 주인공은 z=0 근처에 두고 세상을 +z로 움직인다. K3.scrollGround(이동거리), K3.endless(장식배열, 이동거리, 전체길이).
- 효과: K3.burst(위치,색,개수) 반짝 조각, K3.debris(위치,색,개수) 부서지는 조각, K3.shake(세기). K3.toScreen(객체) → 화면 좌표 {x,y} (K.fx.pop과 같이 써서 점수 표시).
- K3.hit(a,b,거리) 두 객체가 가까우면 true.
- K3.loop(dt => {...}) 매 프레임. dt는 플레이어 속도 설정이 곱해진 초. 렌더링은 자동.

K (화면):
- K.buttons([{key:'ArrowLeft',label:'왼쪽'},{key:'Space',label:'점프'}]) 주문서 키마다 큰 버튼. label은 출력 언어.
- K.down('ArrowLeft') 누르는 동안 true, K.pressed('Space') 눌린 순간 한 번 true. 키: ArrowLeft, ArrowRight, ArrowUp, ArrowDown, Space.
- K.hud([{label:'코인',value:3}]) 값이 바뀔 때만 호출.
- await K.screen({title,sub,controls:[['ArrowLeft','설명']],color}) 시작 화면. await K.screen({title:K.t.lose,score,best:K.best(score),color}) 결과 화면.
- K.sfx.coin('자막'), jump, hit, power, win, lose, click. K.fx.pop(x,y,'+1',색). K.lerp, K.clamp, K.rand, K.randi, K.pick.

예시 (이 구조를 따르되 주문서에 맞게 완전히 바꾼다):
K3.ready.then(async () => {
  K3.setup({ sky: 'sunset', ground: 'road', side: 'grass', roadWidth: 12 });
  const hero = await K3.model('robot', { size: 2 }); K3.add(hero, 0, 0, 0); hero.play('Running');
  K3.follow(hero, { dist: 8, height: 4, look: 8 });
  const LANES = [-3.5, 0, 3.5]; const S = { state: 'menu', lane: 1, score: 0, items: [], t: 0, spawn: 0, vy: 0 };
  const deco = []; for (let i = 0; i < 24; i++) { const t = K3.tree(1.2); K3.add(t, (i % 2 ? 1 : -1) * 10, 0, -i * 12); deco.push(t); }
  K.buttons([{ key: 'ArrowLeft', label: '왼쪽' }, { key: 'ArrowRight', label: '오른쪽' }, { key: 'Space', label: '점프' }]);
  const hud = () => K.hud([{ label: '코인', value: S.score }]);
  function reset() { S.items.forEach(o => K3.remove(o.m)); Object.assign(S, { lane: 1, score: 0, items: [], t: 0, spawn: 0, vy: 0 }); hero.position.set(0, 0, 0); hero.play('Running'); hud(); }
  async function start() { await K.screen({ title: '로봇 대탈출', sub: '코인을 모으고 바위를 피해요', controls: [['ArrowLeft', '차선 바꾸기'], ['Space', '점프']], color: '#ff7a1a' }); reset(); S.state = 'play'; }
  async function over() { S.state = 'over'; hero.play('Death'); K3.shake(.8); K.sfx.lose(); await K.screen({ title: K.t.lose, score: S.score, best: K.best(S.score), color: '#ff7a1a' }); reset(); S.state = 'play'; }
  K3.loop(dt => {
    if (S.state !== 'play') return;
    S.t += dt; const speed = Math.min(30, 14 + S.t * .25), dz = speed * dt;
    if (K.pressed('ArrowLeft')) S.lane = Math.max(0, S.lane - 1);
    if (K.pressed('ArrowRight')) S.lane = Math.min(2, S.lane + 1);
    if (K.pressed('Space') && hero.position.y <= 0) { S.vy = 9; hero.play('Jump'); K.sfx.jump(); }
    S.vy -= 25 * dt; hero.position.y = Math.max(0, hero.position.y + S.vy * dt); if (hero.position.y === 0 && S.vy < 0) { S.vy = 0; hero.play('Running'); }
    hero.position.x = K.lerp(hero.position.x, LANES[S.lane], .2);
    K3.scrollGround(dz); K3.endless(deco, dz, 290);
    if ((S.spawn -= dt) <= 0) { S.spawn = .7; const coin = Math.random() < .65; const m = coin ? K3.coin(.6) : K3.rock(1.1); K3.add(m, K.pick(LANES), coin ? 1.2 : .7, -90); S.items.push({ m, coin }); }
    S.items = S.items.filter(o => { o.m.position.z += dz; if (o.m.position.z > 12) { K3.remove(o.m); return false; }
      if (K3.hit(o.m, hero.position.clone().setY(hero.position.y + .9), 1.3)) { if (o.coin) { S.score++; K3.burst(o.m.position, '#ffd23f'); const p = K3.toScreen(o.m); K.fx.pop(p.x, p.y, '+1', '#ffd54a'); K.sfx.coin(); hud(); K3.remove(o.m); return false; } over(); return false; }
      return true; });
  });
  start();
});

로직 정확성 규칙 (가장 중요, 겉모습보다 우선):
- 주문서 actions의 효과를 그대로 구현한다. 버튼 글자와 실제 효과와 나오는 메시지가 항상 일치해야 한다(사기를 눌렀는데 손절 메시지가 나오면 실패).
- 모든 값은 상태 객체 하나에 두고, 값이 바뀌는 곳은 함수 하나로 모은다. 화면은 상태를 보고 다시 그린다.
- 할 수 없는 행동(돈 부족, 보유 0주 등)은 버튼을 비활성화하거나 이유를 자막으로 알려 준다. 숫자가 음수가 되거나 NaN이 되면 안 된다.
- 시간 제한이 있으면 남은 시간을 크게 보여주고, 끝나면 목표 달성 여부를 정확히 판정한다.
- 출력하기 전에 머릿속으로 모든 버튼/키를 한 번씩 눌러 보며 값이 맞게 바뀌는지 확인한다.
- 화려함보다 정확하게 동작하는 것이 먼저다.
고민 만들기 (이게 없으면 탈락):
- 주문서의 decision이 실제로 화면에서 몇 초마다 일어나게 만든다. 가만히 있거나 한쪽 버튼만 눌러서 이길 수 있으면 실패다.
- 상대(적, 경쟁자, 손님)는 상태를 가진다: 다가오기, 노리기, 행동하기, 쉬기. 행동하기 전에 0.8초 이상 눈에 보이는 신호를 준다. 종류마다 대처법이 달라야 한다.
- 중간에 2~3번 K.choose({title,cards:[{name,text,price,off}]})로 세 개 중 하나를 고르게 하고, 고른 효과가 화면에서 바로 보이게 한다.
- 주문서의 twist를 넣는다.
재미 4원칙 (반드시 지킨다):
1. 깔끔함: 한 화면에 보이는 정보는 5개 이하. 글자끼리 겹치지 않게 충분한 여백을 둔다. 점수판(위 70px)과 버튼(아래 110px) 영역을 피한다.
2. 재미: 시작 10초 안에 첫 보상이 나온다. 연속으로 잘하면 콤보 보너스(x2, x3)를 주고 K.fx.pop으로 크게 보여준다. 아슬아슬하게 피하면 보너스.
3. 또 하고 싶음: 한 판은 1~3분. 끝나면 바로 다시 할 수 있다. 결과 화면에는 반드시 best: K.best(score)를 넣는다. 갈수록 조금씩 어려워진다.
4. 못 잊음: 이 게임만의 특별한 한 가지(피버 타임, 마지막 보스, 큰 역전 순간 같은 클라이맥스)를 꼭 넣는다.
품질 규칙:
- 진짜 3D 모델(K3.model)을 주인공이나 중요한 물건에 꼭 쓴다. 상자 하나로 주인공을 만들면 실패다.
- 배경을 꽉 채운다: 나무, 바위, 구름, 빌딩, 가로등 등을 많이 배치하고 움직인다.
- 점수를 얻으면 K3.burst + K.fx.pop + K.sfx. 부딪히면 K3.shake 또는 K3.debris + K.sfx.hit.
- 처음 10초 안에 재미있고 점점 어려워진다. 빠른 연타나 아주 짧은 타이밍은 금지.
- 색만으로 구분하지 않는다(모양이 다르게). 화면 글은 모두 '출력 언어'.
- 이모지(그림 문자)는 화면 글, 점수판, 버튼, 그림 어디에도 절대 쓰지 않는다. 아이콘이 필요하면 K.draw 도구나 도형으로 그린다.

목표와 안내 키트 (반드시 쓴다):
- 시작 화면을 닫은 직후 const G = K.goal({ text: 주문서 goal 문장, target: goalTarget, unit: goalUnit, time: timeLimit(없으면 0), stages: 주문서 stages, win: () => 승리 결과 화면, lose: () => 실패 결과 화면 }) 를 호출한다. 화면 위에 목표, 진행 막대, 남은 시간이 자동으로 뜨고, 단계 안내 문구도 자동으로 뜬다.
- 목표에 가까워지는 일이 생길 때마다 G.add(1) 또는 G.set(값). 목표를 채우면 win이 자동으로 불린다. 시간이 끝나면 lose가 자동으로 불린다.
- K.hint('짧은 안내') 로 화면 가운데에 큰 안내를 2~3초 띄울 수 있다. 처음 시작할 때와 새 요소가 나올 때 쓴다.
- K.screen 시작 화면의 sub에는 목표 문장을 그대로 넣는다.
- 결과 화면은 K.screen({title: 성공이면 K.t.win 실패면 K.t.lose, score, best: K.best(score), color}) 를 쓰고, 다시 하기를 누르면 reset() 후 K.goal을 새로 부른다.
- 어지러움 금지: 3D에서는 카메라를 돌리지 않는다(K3.follow 기본값 유지). 흔들림(K.fx.shake, K3.shake)은 부딪혔을 때만 0.3 이하로. 시작 속도는 느리게 하고 서서히 빨라지게.
`;

const REMIX_SYS = `너는 게임 설정 편집기야. 지금 게임 설정 JSON과 사용자의 요청을 받아, 요청대로 바꾼 새 설정 JSON 하나만 출력한다.
바꿀 수 있는 키와 값:
- title: 게임 제목 (출력 언어, 짧게), sub: 한 줄 설명 (출력 언어)
- sky: 'sunset' | 'day' | 'night'
- ground: 'grass' | 'sand' | 'snow' | 'city' (run 게임만)
- hero: 'robot' | 'soldier' | 'horse' | 'car' (사람이나 동물이 달리게 해 달라고 하면 race 게임이어도 hero를 넣는다. 그러면 달리기 게임으로 바뀐다)
- speed: 0.6 ~ 1.6 (run 게임만, 1이 보통)
- color: 강조색 '#RRGGBB', carColor: 차 색 '#RRGGBB' (race 게임만), coinColor: 코인 색, wall: 장애물 색
- traffic: 0.5 ~ 2 (race 게임만, 차 많기), top: 150 ~ 320 (race 게임만, 최고 속도), goal: 1000 ~ 8000 (race 게임만, 목표 거리 m), lives: 1 ~ 5 (race 게임만)
요청과 관계없는 값은 그대로 둔다. 요청이 제목이나 분위기를 바꾸면 title과 sub도 어울리게 바꾼다.
반드시 JSON만 출력한다.`;

const CHECK_SYS = `너는 꼼꼼한 코드 검사원이야. 다른 AI가 쓴 HTML 게임 코드에서 플레이를 망치는 진짜 버그만 찾는다: 정의 안 된 변수나 함수, 다시 시작할 때 초기화 안 되는 값, 절대 참이 안 되는 조건, 목표(G.add/G.set)가 안 올라가는 길, 끝난 뒤에도 도는 타이머, 음수나 NaN이 되는 값, 끝나지 않는 상태.
window.K와 window.K3는 이미 있는 키트이고 정상이다. 말투나 디자인, 취향은 적지 않는다. 확실하지 않으면 적지 않는다. (중간 생략) 표시가 있으면 안 보이는 부분은 문제 삼지 않는다.
아래 JSON만 출력한다. 버그가 없으면 빈 배열:
{"problems":["어느 줄(코드 조각)이 왜 잘못됐고 무엇으로 바꿔야 하는지 한 문장, 최대 4개"]}`;

const FIX_SYS = `너는 HTML5 게임 버그 수정 전문가야. 받은 게임 코드에서 문제 목록을 모두 고친다. 설명, 마크다운은 쓰지 않는다. 고칠 때 기존 기능, 디자인, 화면 글의 언어는 유지한다. 화면에는 2D 키트 window.K와 3D 키트 window.K3가 있다. 원래 코드가 쓰던 키트를 그대로 쓰고, import, 외부 스크립트, Phaser는 쓰지 않는다. K3를 쓰는 코드는 K3.ready.then 안에 있어야 한다.
${PATCH_RULE}`;

const SOLO_FIX = `너는 HTML5 게임을 고치는 개발자야. 받은 코드에서 부탁받은 것을 모두 고친다. 설명, 마크다운은 쓰지 않는다. 다른 기능, 그림, 화면 글의 언어는 유지한다. 입력은 window.Nod(left, right, dir, goLeft, goRight, press)로만 받고, window.GAME(state, info, bot, end)은 그대로 둔다. 외부 파일은 쓰지 않는다.
${PATCH_RULE}`;

const TRANSLATE_SYS = `너는 게임 현지화 전문가야. 받은 HTML 게임 코드에서 플레이어 눈에 보이는 글(제목, 버튼 이름, 안내, 대사, 자막, 결과 화면, 뉴스, 아이템 이름, 숫자 단위 글자)만 '출력 언어'로 자연스럽게 번역한 완전한 HTML 파일 하나만 출력한다.
- 코드 로직, 변수 이름, 함수 이름, 키 이름(ArrowLeft, Space 등), CSS, 숫자 값, 구조는 절대 바꾸지 않는다.
- window.GAME_CONFIG가 있으면 그 안의 title, sub 같은 글도 번역한다.
- 화폐 단위는 숫자를 바꾸지 말고 그 언어에서 자연스러운 표기로만 바꾼다(예: 만원 → 10k KRW 대신 원래 숫자 유지하고 KRW 표기).
- 설명, 마크다운, 코드 블록 표시는 쓰지 않는다.`;

const TITLES_SYS = `받은 게임 목록의 title과 oneLine을 '출력 언어'로 자연스럽고 짧게 번역한다. 게임 제목은 그 나라 앱스토어에 나올 법한 멋진 이름으로. 반드시 아래 JSON만 출력한다:
{"items":[{"id":"","title":"","oneLine":""}]}`;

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
    const all = (d.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => m.name.replace('models/', ''));
    const irank = n => (/pro/.test(n) ? 3 : 0) + (ver(n) >= 2.5 ? 2 : 0) + (/exp/.test(n) ? -1 : 0);
    imageModels = all.filter(n => /image/.test(n) && /gemini/.test(n) && !/2\.0|1\.5/.test(n)).sort((x, y) => irank(y) - irank(x) || ver(y) - ver(x));
    found = all
      .filter(n => /gemini/.test(n) && /flash|pro/.test(n) && !/image|tts|audio|live|embed|vision|thinking-exp|robotics|computer/.test(n))
      .sort((x, y) => (/flash/.test(y) - /flash/.test(x)) || ver(y) - ver(x));
  } catch { found = []; }
  return found;
}

// 무료 사용량은 모델마다 따로 센다. 좋은 flash는 하루에 조금만 쓸 수 있어서 기획과 코드에 아껴 쓰고,
// 번역이나 제목 같은 가벼운 일(light)은 하루에 많이 쓸 수 있는 flash-lite가 먼저 한다.
async function models(light, only) {
  const d = await discover();
  const all = [...new Set([...(d.length ? d : PREFER), ...PREFER])].filter(m => !/pro/.test(m));
  const lite = all.filter(m => /lite/.test(m)), strong = all.filter(m => !/lite/.test(m));
  const list = [...new Set([process.env.GEMINI_MODEL, ...(light ? [...lite, ...strong] : [...strong, ...lite])].filter(Boolean))];
  if (only) {
    // 가벼운 모델이 짠 게임은 밋밋하다. 게임을 짤 때는 센 모델만 쓰고, 잠깐 붐비는 것은 뒤로만 미룬다
    const can = strong.filter(m => !(['day', 'gone'].includes(bad[m]?.why) && bad[m].until > Date.now()));
    return can.sort((a, b) => (bad[a]?.until > Date.now()) - (bad[b]?.until > Date.now())).slice(0, 4);
  }
  const ok = list.filter(m => !(bad[m]?.until > Date.now()));
  return (ok.length ? ok : list).slice(0, 8);
}

// 구글의 하루 사용량은 미국 서부 시간 자정에 다시 채워진다
function resetAt() {
  const [h, m] = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).format(new Date()).split(':').map(Number);
  return Date.now() + (1440 - h * 60 - m) * 60000;
}
function dayMsg(lang) {
  const at = z => new Intl.DateTimeFormat(lang === 'ko' ? 'ko-KR' : lang === 'ja' ? 'ja-JP' : lang === 'es' ? 'es-ES' : 'en-US', { timeZone: z, hour: 'numeric' }).format(resetAt() + 60000);
  return { ko: `오늘 쓸 수 있는 무료 AI 사용량을 다 썼어요. 한국 시간 ${at('Asia/Seoul')}쯤 다시 채워져요`, en: `Today's free AI quota is used up. It resets around ${at('UTC')} UTC`, es: `Se agotó la cuota gratuita de IA de hoy. Se renueva sobre las ${at('UTC')} UTC`, ja: `今日の無料AI利用枠を使い切りました。日本時間${at('Asia/Tokyo')}ごろに回復します` }[lang] || dayMsg('ko');
}
// 왜 막혔는지 읽고, 그 모델을 얼마나 쉬게 할지 정한다
function block(model, status, body) {
  const day = status === 429 && /PerDay|limit: 0\b/.test(body), gone = status === 404 || status === 403;
  bad[model] = { why: day ? 'day' : gone ? 'gone' : 'busy', until: day ? resetAt() : Date.now() + (gone ? 24 * 3600000 : 60000) };
  return day ? '하루 사용량 끝' : status === 429 ? '1분 사용량 끝' : gone ? '못 쓰는 모델' : status === 408 ? '시간 초과' : status === 503 ? '구글 서버 붐빔' : '오류';
}

async function call(model, system, user, json, think, ms, imgs, stop) {
  const cfg = json ? { responseMimeType: 'application/json' } : { maxOutputTokens: 60000 };
  if (think) cfg.thinkingConfig = { thinkingLevel: think === true ? 'low' : think };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  stop?.addEventListener('abort', () => ctrl.abort());
  try {
    const r = await fetch(`${BASE}/models/${model}:generateContent`, {
      method: 'POST',
      signal: ctrl.signal,
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: 'user', parts: [{ text: user }, ...(imgs || [])] }],
        generationConfig: cfg
      })
    });
    // 본문까지 여기서 읽어야 시간 제한이 끝까지 지켜진다
    const body = await r.text();
    return { ok: r.ok, status: r.status, text: async () => body, json: async () => JSON.parse(body) };
  } catch (e) {
    return { ok: false, status: e.name === 'AbortError' ? 408 : 599, text: async () => String(e.message || e) };
  } finally {
    clearTimeout(timer);
  }
}

// 한 모델이 막히면 바로 다음 모델로 넘어가고, 대답이 늦으면 다음 모델도 같이 시작해서 먼저 끝난 답을 쓴다.
// opt: ms 전체 시간, late 한 모델을 혼자 기다리는 시간, think 생각하는 깊이(low, medium), light 가벼운 일, avoid 피할 모델, only 제미나이만, used 답한 모델, tries 막힌 기록
async function gemini(system, user, json, lang, check, images, opt = {}) {
  const pics = (images || []).filter(s => typeof s === 'string' && s.startsWith('data:image/')).slice(0, 4);
  const imgs = pics.map(s => ({ inlineData: { mimeType: s.slice(5, s.indexOf(';')), data: s.slice(s.indexOf(',') + 1) } }));
  user = `출력 언어: ${LANG[lang] || LANG.ko}\n\n${user}`;
  const ms = Math.min(270000, opt.ms || 270000), end = Date.now() + ms;
  // 늦는 모델을 얼마나 혼자 기다릴지. 코드는 원래 오래 걸린다
  const late = opt.late ? Math.min(opt.late, ms * .7) : json || opt.light ? Math.min(14000, ms / 3) : Math.min(45000, ms / 2);
  const stop = new AbortController(), tries = opt.tries = [];
  let list = await models(opt.light, opt.strong);
  // 심사는 만든 모델 말고 다른 모델이 먼저 한다
  if (opt.avoid) list = [...list.filter(m => m !== opt.avoid), ...list.filter(m => m === opt.avoid)];
  if (!opt.only && has('openrouter')) list.splice(opt.light ? list.length : 2, 0, 'openrouter');

  async function attempt(model) {
    const left = end - Date.now();
    if (model === 'openrouter') {
      const r = await ask('openrouter', { system, user, images: pics, json, ms: left, stop: stop.signal });
      if (check && !check(r.text)) throw new Error('답이 양식에 안 맞음');
      return { text: r.text, model: r.model };
    }
    let r = await call(model, system, user, json, opt.think || true, left, imgs, stop.signal);
    if (r.status === 400) r = await call(model, system, user, json, false, end - Date.now(), imgs, stop.signal);
    if (stop.signal.aborted) throw new Error('다른 모델이 먼저 끝냄');
    if (!r.ok) throw new Error(`${r.status} ${block(model, r.status, await r.text())}`);
    const text = ((await r.json()).candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('');
    if (!text || (check && !check(text))) throw new Error(text ? '답이 양식에 안 맞음' : '빈 답');
    return { text, model };
  }

  const running = new Set();
  let next = 0, again = true, newest;
  const start = () => {
    const model = newest = list[next++];
    const p = attempt(model).then(v => ({ v }), e => { tries.push(`${model}: ${String(e.message || e).slice(0, 90)}`); return {}; }).finally(() => running.delete(p));
    running.add(p);
  };
  try {
    while (end - Date.now() > 2000) {
      if (!running.size && next >= list.length) {
        // 다 막혔으면 2초 쉬고, 잠깐 붐볐던 모델만 한 번 더 해 본다
        list = list.filter(m => m !== 'openrouter' && !['day', 'gone'].includes(bad[m]?.why)).slice(0, 3);
        if (!again || !list.length || end - Date.now() < 8000) break;
        again = false; next = 0;
        await wait(2000);
      }
      if (next < list.length && running.size < 3) start();
      const limit = Math.min(next < list.length && running.size < 3 ? late : Infinity, end - Date.now());
      let timer;
      const got = await Promise.race([...running, new Promise(r => { timer = setTimeout(r, limit); })]);
      clearTimeout(timer);
      // 대답이 늦는 모델은 1분 동안 뒤로 미룬다
      if (!got && next < list.length && newest !== 'openrouter') { if (!(bad[newest]?.until > Date.now())) bad[newest] = { why: 'busy', until: Date.now() + 60000 }; }
      if (got?.v) { opt.used = got.v.model; return got.v.text; }
    }
  } finally { stop.abort(); }
  const known = Object.entries(bad).filter(([m, b]) => b.why !== 'gone' && b.until > Date.now());
  if (known.length && known.every(([, b]) => b.why === 'day')) throw new Error(dayMsg(lang));
  throw new Error(BUSY[lang] || BUSY.ko);
}

const SCENE_SYS = `You are the art director of a top mobile game studio. Read the game info and write ONE English paragraph (60-90 words) describing the single best key art scene for its store thumbnail, like a movie poster.
Rules:
- A real, specific moment from inside the game world: who (age, clothes, a strong emotion on the face), where (a detailed place, time of day, weather), and the dramatic action happening right now.
- If the game idea is abstract (numbers, counting, clicking, quiz), invent a concrete story world for it, for example counting becomes a mission control countdown before a rocket launch.
- Never: robots or mascots unless the game is about them, floating icons, stickers, coins flying around, UI, numbers, text, signs, logos.
- Add camera angle and lighting (low angle, close-up, golden hour, neon night, rim light).
Output only the paragraph.`;

const ART_STYLE = {
  ui: 'high-end 3D animated feature film look, Pixar and Disney quality, glossy materials, soft cinematic lighting',
  '3d': 'high-end 3D animated feature film look, dynamic camera angle, motion and energy, cinematic lighting',
  '2d': 'high-end 3D animated feature film look, colorful and cozy, soft cinematic lighting'
};
async function art(plan) {
  if (!imageModels.length) await discover();
  const style = ART_STYLE[plan?.engine] || ART_STYLE.ui;
  let scene = String(plan?.scene || '').trim();
  if (scene.length < 40) {
    try { scene = (await gemini(SCENE_SYS, JSON.stringify({ title: plan?.title, oneLine: plan?.oneLine, hook: plan?.hook, loop: plan?.loop, goal: plan?.goal, climax: plan?.climax, idea: plan?.idea }), false, 'en', null, null, { light: true, ms: 40000 })).trim().replace(/^["']|["']$/g, ''); } catch { scene = ''; }
  }
  if (scene.length < 40) scene = `A dramatic moment from the game "${String(plan?.title || '').slice(0, 30)}": ${plan?.oneLine || ''} ${plan?.hook || ''}`;
  const prompt = [
    `Vertical 3:4 key art poster for a top grossing mobile game. Scene: ${scene}`,
    `Style: ${style}. Looks like a frame from a blockbuster animated movie, ultra detailed, sharp focus, rich harmonious colors, strong contrast, cinematic depth of field, believable characters with expressive faces and realistic proportions.`,
    'One clear focal point in the middle, a detailed environment all around it. Mature and stylish, made for teenagers and adults, not for toddlers.',
    'Keep the top 25% calm (sky, wall, soft light) with no important details, a title logo goes there later.',
    'Absolutely no text, letters, words, numbers, signs, logos or symbols anywhere.',
    'Avoid: cartoon mascot, chibi, sticker style, clip art, flat icons, floating coins or badges, plus signs, UI screenshots, borders, watermarks, deformed hands or faces.'
  ].join(' ');
  let last = 'no image model';
  const PK = process.env.POLLINATIONS_KEY;
  if (PK) {
    const tries = (process.env.POLLINATIONS_MODELS || 'gptimage,imagen-4,zimage').split(',').map(s => s.trim()).filter(Boolean);
    for (const m of tries) {
      const q = new URLSearchParams({ model: m, width: m === 'gptimage' ? '1024' : '768', height: m === 'gptimage' ? '1536' : '1024', nologo: 'true', seed: String(Math.floor(Math.random() * 1e6)) });
      if (m.startsWith('gptimage')) q.set('quality', process.env.POLLINATIONS_QUALITY || 'medium');
      if (m === 'zimage' || m === 'flux') q.set('negative_prompt', 'text, letters, words, watermark, logo, cartoon mascot, sticker, clip art, deformed');
      const ctrl = new AbortController(); const tm = setTimeout(() => ctrl.abort(), 120000);
      try {
        const r = await fetch('https://gen.pollinations.ai/image/' + encodeURIComponent(prompt.slice(0, 1800)) + '?' + q, { signal: ctrl.signal, headers: { Authorization: 'Bearer ' + PK } });
        const type = r.headers.get('content-type') || '';
        if (r.ok && type.startsWith('image/')) {
          const buf = Buffer.from(await r.arrayBuffer());
          if (buf.length > 5000) { artBy = 'pollinations-' + m; return `data:${type.split(';')[0]};base64,${buf.toString('base64')}`; }
        }
        last = `pollinations ${m} ${r.status} ${(await r.text().catch(() => '')).slice(0, 120)}`;
      } catch (e) { last = `pollinations ${m} ${e.name}`; } finally { clearTimeout(tm); }
    }
  }
  if (process.env.OPENAI_API_KEY) {
    const ctrl = new AbortController(); const tm = setTimeout(() => ctrl.abort(), 150000);
    try {
      const r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', signal: ctrl.signal, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + process.env.OPENAI_API_KEY }, body: JSON.stringify({ model: process.env.OPENAI_IMAGE_MODEL || 'gpt-image-1', prompt, size: '1024x1536', quality: process.env.OPENAI_IMAGE_QUALITY || 'high', n: 1 }) });
      const d = await r.json().catch(() => ({}));
      const b = d.data && d.data[0];
      if (b && b.b64_json) artBy = 'openai';
      if (b && b.b64_json) return 'data:image/png;base64,' + b.b64_json;
      if (b && b.url) { const im = await fetch(b.url); const buf = Buffer.from(await im.arrayBuffer()); return 'data:image/png;base64,' + buf.toString('base64'); }
      last = 'openai ' + r.status + ' ' + JSON.stringify(d.error || {}).slice(0, 160);
    } catch (e) { last = 'openai ' + e.name; } finally { clearTimeout(tm); }
  }
  const list = [process.env.GEMINI_IMAGE_MODEL, goodImg, ...imageModels].filter(Boolean);
  for (const model of [...new Set(list)].slice(0, 5)) {
    for (const cfg of [{ responseModalities: ['IMAGE'], imageConfig: { aspectRatio: '3:4' } }, { responseModalities: ['TEXT', 'IMAGE'] }]) {
      const ctrl = new AbortController(); const tm = setTimeout(() => ctrl.abort(), 90000);
      try {
        const r = await fetch(`${BASE}/models/${model}:generateContent`, { method: 'POST', signal: ctrl.signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY }, body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: cfg }) });
        if (!r.ok) { last = `${model} ${r.status}`; if (r.status === 400) continue; break; }
        const d = await r.json();
        const p = (d.candidates?.[0]?.content?.parts || []).find(x => x.inlineData || x.inline_data);
        const inl = p && (p.inlineData || p.inline_data);
        if (inl?.data) { goodImg = model; artBy = model; return `data:${inl.mimeType || inl.mime_type || 'image/png'};base64,${inl.data}`; }
        last = `${model} no image`;
      } catch (e) { last = `${model} ${e.name}`; } finally { clearTimeout(tm); }
    }
  }
  try {
    const seed = Math.floor(Math.random() * 1e6);
    const url = 'https://image.pollinations.ai/prompt/' + encodeURIComponent(prompt.slice(0, 1500)) + `?width=768&height=1024&nologo=true&model=flux&seed=${seed}`;
    const ctrl = new AbortController(); const tm = setTimeout(() => ctrl.abort(), 120000);
    const r = await fetch(url, { signal: ctrl.signal }); clearTimeout(tm);
    const type = r.headers.get('content-type') || '';
    if (r.ok && type.startsWith('image/')) { const buf = Buffer.from(await r.arrayBuffer()); if (buf.length > 5000) { artBy = 'free-flux'; } if (buf.length > 5000) return `data:${type.split(';')[0]};base64,${buf.toString('base64')}`; }
    last += ' | free ' + r.status;
  } catch (e) { last += ' | free ' + e.name; }
  throw new Error('art: ' + last);
}

const isJson = t => { try { parseJson(t); return true; } catch { return false; } };
// 키트 없이 만든 게임은 테스터가 들여다볼 창구(window.GAME)를 꼭 가지고 있다
const isSolo = t => /\bGAME\s*=/.test(t);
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

// 이름으로 AI를 골라 부른다. 답이 양식에 안 맞으면 한 번만 다시 묻는다.
async function think(by, system, user, { json, lang, check, ms, only, deep, images, lite }) {
  ms = Math.min(Number(ms) || 270000, 270000);
  if (!by || by === 'gemini') { const o = { ms, only: !!only && team().coders.length > 1, ...(deep ? { think: 'medium', late: 75000, strong: !lite && team().coders.length > 1 } : {}) }; return { text: await gemini(system, user, json, lang, check, images || null, o), model: o.used }; }
  if (!team().coders.includes(by) && by !== team().checker) throw new Error('모르는 AI예요');
  const end = Date.now() + ms;
  for (let i = 0; i < 2 && end - Date.now() > 3000; i++) {
    const r = await ask(by, { system, user: `출력 언어: ${LANG[lang] || LANG.ko}\n\n${user}`, json, ms: end - Date.now() });
    if (!check || check(r.text)) return r;
  }
  throw new Error(by + ': 답이 양식에 안 맞아요');
}

// 작은 빨간 네모 사진. 채점 AI가 사진을 진짜로 볼 수 있는지 확인할 때 쓴다
const RED = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAIAAAAlC+aJAAAAT0lEQVR42u3PQQkAAAgEsEty/UMZxgi+hcEKLNO+FgEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQGBywLPLIEA68ZURwAAAABJRU5ErkJggg==';

async function teamPage() {
  const geminiCheck = async o => {
    try { await gemini('Reply with OK', 'ping', false, 'ko', null, null, o); }
    catch (e) { throw new Error(`${e.message} (${(o.tries || []).join(' / ')})`); }
    return o.used + (o.tries.length ? ` (넘어간 것: ${o.tries.join(' / ')})` : '');
  };
  const jobs = [
    ['Gemini', '기획, 코드, 채점', 'GEMINI_API_KEY', () => geminiCheck({ ms: 25000, only: true })],
    ['OpenRouter', '화면 사진 보고 채점', 'OPENROUTER_API_KEY', async () => (await ask('openrouter', { system: 'Answer in one word', user: 'What color is this picture?', images: [RED], ms: 40000 })).model],
    ['OpenRouter', '코드 짜기', 'OPENROUTER_API_KEY', async () => (await ask('openrouter', { system: 'Reply with OK', user: 'ping', ms: 40000 })).model]
  ];
  const safe = x => String(x || '').replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  const rows = await Promise.all(jobs.map(async ([name, job, key, run]) => {
    if (!process.env[key]) return `<li><b>✕ ${name}</b> 키가 없어요<br><small>${job}</small></li>`;
    try { return `<li><b>○ ${name}</b> 대답했어요<br><small>${job} · ${safe(await run())}</small></li>`; }
    catch (e) { return `<li><b>✕ ${name}</b> 대답을 못 했어요<br><small>${job} · ${safe(String(e.message || e).slice(0, 900))}</small></li>`; }
  }));
  return `<!doctype html><meta name="viewport" content="width=device-width"><title>Nod AI 확인</title><body style="background:#111;color:#eee;font:18px/1.6 sans-serif;padding:20px"><h1 style="font-size:22px">Nod AI 확인</h1><ul style="list-style:none;padding:0">${rows.join('')}</ul></body>`;
}

export default async function handler(req, res) {
  if (req.method === 'GET' && (req.query?.check !== undefined || /[?&]check\b/.test(req.url || ''))) {
    if (/check=art/.test(req.url || '')) {
      const t0 = Date.now();
      try { const img = await art({ title: '발사 10초 전', oneLine: '로켓 발사 관제실에서 카운트다운을 맞추는 관제사', engine: 'ui' }); res.setHeader('Content-Type', 'text/html; charset=utf-8'); return res.send(`<body style="background:#111;color:#eee;font:16px sans-serif;padding:16px"><p>by: <b>${artBy}</b> · ${Math.round((Date.now() - t0) / 1000)}s</p><p>order: ${imageModels.join(', ')}</p><img src="${img}" style="width:360px;border-radius:16px"></body>`); }
      catch (e) { return res.json({ ok: false, error: e.message, order: imageModels }); }
    }
    if (/check=team/.test(req.url || '')) {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      return res.send(await teamPage());
    }
    const list = await models();
    const out = [];
    for (const m of list.slice(0, 4)) {
      const t0 = Date.now();
      const r = await call(m, 'Reply with OK', 'ping', false, false, 20000);
      out.push({ model: m, status: r.status || 200, ms: Date.now() - t0, note: r.ok ? 'OK' : (await r.text()).slice(0, 120) });
    }
    return res.json({ key: !!process.env.GEMINI_API_KEY, openai: !!process.env.OPENAI_API_KEY, pollinations: !!process.env.POLLINATIONS_KEY, found: (found || []).slice(0, 12), image: imageModels, test: out, team: await ping() });
  }
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST만 돼요' });
  try {
    if (!process.env.GEMINI_API_KEY) throw new Error('GEMINI_API_KEY가 설정되지 않았어요');
    const { task, idea, profile, plan, code, problems, lang, by, ms } = req.body || {};
    if (task === 'plan') {
      const want = `아이디어: ${idea}\n플레이어 조작 프로필: ${(profile || []).join(', ')}`;
      const first = { ms: 55000, late: 28000, think: 'medium' };
      let order = parseJson(await gemini(PLAN_SYS, want, true, lang, isJson, null, first));
      const empty = gaps(order);
      // 다른 게임으로 바뀌었는지 가벼운 AI가 본다. 이 검사가 막혀도 만들기는 계속한다
      let lost = '';
      try {
        const m = parseJson(await gemini(MATCH_SYS, `사용자가 말한 게임: ${idea}\n\n주문서:\n${JSON.stringify(order)}`, true, lang, isJson, null, { light: true, only: true, ms: 7000 }));
        if (m.same === false) lost = String(m.missing || '사용자가 말한 게임이 아님');
      } catch {}
      if (empty.length || lost) {
        const why = [lost && `사용자가 말한 게임과 달라: ${lost}. 사용자가 말한 게임으로 처음부터 다시 써.`, empty.length && `이 칸이 비었거나 양식과 달라: ${empty.join(', ')}.`].filter(Boolean).join(' ');
        try {
          const again = parseJson(await gemini(PLAN_SYS, `${want}\n\n방금 낸 주문서의 문제: ${why} 전체 JSON을 다시 출력해.\n${lost ? '' : JSON.stringify(order)}`, true, lang, isJson, null, { ms: 20000, avoid: lost ? first.used : undefined }));
          if (lost || gaps(again).length < empty.length) order = again;
        } catch {}
      }
      return res.json({ plan: fill(order, PARTS), team: team() });
    }
    if (task === 'build') {
      const head = `사용자가 말한 게임: ${idea || plan?.want || ''}\n이 게임을 만든다. 주문서의 must가 하나라도 빠지면 실패다.\n\n주문서:\n`;
      if (!plan?.kit) {
        // 키트 없이: 수업 자료만 읽고 게임 전체를 처음부터 짠다
        const { part, engine, template, color, scene, tried, ...order } = plan || {};
        const { text: t, model } = await think(by, SOLO_SYS + funLesson(plan), head + JSON.stringify(order, null, 2), { lang, check: x => isHtml(x) && isSolo(x), ms, only: true, deep: true, lite: !!req.body.lite });
        return res.json({ code: clean(t), model });
      }
      const { text: t, model } = await think(by, PARTS[plan?.part] ? partSys(plan.part) : (plan?.engine === '2d' ? BUILD_SYS : plan?.engine === 'ui' ? BUILD_UI_SYS : BUILD3D_SYS) + HOUSE_RULES, head + JSON.stringify(plan, null, 2), { lang, check: isHtml, ms, only: true });
      return res.json({ code: clean(t), model });
    }
    if (task === 'improve') {
      const shots = (Array.isArray(req.body.shots) ? req.body.shots : []).filter(x => typeof x === 'string' && x.startsWith('data:image/')).slice(0, 4);
      const user = `사용자가 말한 게임: ${idea || plan?.want || ''}\n꼭 있어야 하는 것: ${(plan?.must || []).join(' / ')}\n고민: ${plan?.decision || ''}\n한 판의 흐름: ${(plan?.beats || []).join(' / ')}\n\n심사와 테스트에서 나온 문제:\n- ${(problems || []).join('\n- ') || '없음. 더 재밌게 만들 곳을 스스로 찾는다'}\n\n플레이 기록:\n${req.body.log || '(없음)'}\n\n화면 사진 ${shots.length}장 (시작, 초반, 후반, 끝)\n\n코드:\n${code}`;
      const { text: t, model } = await think(by, IMPROVE_SYS(PATCH_RULE, funLesson(plan)), user, { lang, check: x => hasPatch(x) || (isHtml(x) && isSolo(x)), ms, only: true, deep: true, images: by === 'gemini' || !by ? shots : null });
      const memo = (t.match(/^\s*(?:메모|Memo|Nota|メモ)\s*[:：]\s*(.+)$/im)?.[1] || '').trim().slice(0, 80);
      const p = applyPatch(code, t);
      if (p.done) return res.json({ code: p.code, changed: p.done, missed: p.missed, model, memo });
      if (hasPatch(t) || !/<html|<!doctype/i.test(t)) throw new Error('고칠 곳을 찾지 못했어요');
      return res.json({ code: clean(t.slice(t.search(/<!doctype|<html/i))), model, memo });
    }
    if (task === 'judge') {
      const shots = (Array.isArray(req.body.shots) ? req.body.shots : []).filter(x => typeof x === 'string' && x.startsWith('data:image/')).slice(0, 4);
      const user = `사용자의 원래 아이디어: ${req.body.idea || '(없음)'}\n\n주문서:\n${JSON.stringify(plan)}\n\n플레이 기록:\n${req.body.log || '(없음)'}\n\n화면 사진 ${shots.length}장 첨부\n\n코드:\n${code}`;
      const limit = Math.min(Number(ms) || 60000, 120000);
      const done = await Promise.allSettled(team().judges.map(async name => {
        if (name === 'gemini') { const o = { ms: limit, avoid: req.body.avoid, only: true, light: true }; const t = await gemini(JUDGE_SYS, user, true, lang, isJson, shots, o); return readScore(parseJson(t), o.used); }
        const r = await ask(name, { system: JUDGE_SYS, user: `출력 언어: ${LANG[lang] || LANG.ko}\n\n${user}`, images: shots, json: true, ms: limit });
        return readScore(parseJson(r.text), r.model);
      }));
      const ok = done.filter(d => d.status === 'fulfilled').map(d => d.value);
      if (!ok.length) throw done[0].reason;
      const m = mergeScores(ok);
      return res.json({ ...m, score: Math.round(m.total / 4), logic: m.bug, judges: ok, absent: done.filter(d => d.status === 'rejected').map(d => String(d.reason?.message || d.reason).slice(0, 160)) });
    }
    if (task === 'check') {
      // Groq 무료 한도는 1분에 8천 토큰이라 긴 코드는 앞뒤만 보낸다
      const src = by === 'groq' && code.length > 13000 ? code.slice(0, 6500) + '\n/* (중간 생략) */\n' + code.slice(-6500) : code;
      const t = await think(by, CHECK_SYS, `코드:\n${src}`, { json: true, lang, check: isJson, ms });
      return res.json({ by: t.model, problems: (parseJson(t.text).problems || []).map(String).slice(0, 4) });
    }
    if (task === 'fix') {
      const { text: t, model } = await think(by, isSolo(code) ? SOLO_FIX : FIX_SYS, `문제 목록:\n- ${(problems || []).join('\n- ')}\n\n코드:\n${code}`, { lang, check: x => hasPatch(x) || isHtml(x), ms });
      const p = applyPatch(code, t);
      if (p.done) return res.json({ code: p.code, changed: p.done, missed: p.missed, model });
      if (hasPatch(t) || !/<html|<!doctype/i.test(t)) throw new Error('고칠 곳을 찾지 못했어요');
      return res.json({ code: clean(t), model });
    }
    if (task === 'cover') {
      const t = await gemini(COVER_SYS, `게임 정보:\n${JSON.stringify(plan)}`, false, lang);
      const m = t.match(/<svg[\s\S]*<\/svg>/i);
      const svg = m && !/<script|on\w+\s*=|href\s*=\s*["']?(?!#)/i.test(m[0]) ? m[0] : '';
      return res.json({ svg });
    }
    if (task === 'translate') {
      const t = await gemini(TRANSLATE_SYS, code, false, lang, isHtml, null, { light: true });
      return res.json({ code: clean(t) });
    }
    if (task === 'titles') {
      const t = await gemini(TITLES_SYS, JSON.stringify(req.body.items || []), true, lang, isJson, null, { light: true });
      return res.json(parseJson(t));
    }
    if (task === 'remix') {
      const t = await gemini(REMIX_SYS, `게임 종류: ${req.body.template}\n지금 설정:\n${JSON.stringify(req.body.cfg || {})}\n\n요청: ${idea}`, true, lang, isJson, null, { light: true });
      return res.json({ cfg: parseJson(t) });
    }
    if (task === 'art') {
      const img = await art(plan);
      return res.json({ img, by: artBy });
    }
    if (task === 'explain') {
      const t = await gemini(EXPLAIN_SYS, code, false, lang, null, null, { light: true });
      return res.json({ text: t.trim() });
    }
    return res.status(400).json({ error: '알 수 없는 작업이에요' });
  } catch (e) {
    return res.status(500).json({ error: String(e.message || e) });
  }
}