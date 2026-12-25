# Nod

말하면 게임이 되고, 고개와 입만으로 그 게임을 할 수 있는 웹 앱.
손을 쓰기 어려운 사람도 게임을 하는 쪽이 아니라 **만드는** 쪽이 될 수 있게 하려고 만들었다.

https://nod-iota-blond.vercel.app

*Nod turns a spoken idea into a playable game, and every game can be played with only your head and mouth. Several AIs build it, play it, score it and improve it, all within five minutes.*

## 조작

| 몸 | 게임 안에서 |
| --- | --- |
| 고개 왼쪽 / 오른쪽 | 왼쪽 / 오른쪽 |
| 입 벌리기 | 선택, 점프 |
| 카메라에서 3초 벗어나기 | 게임 끝내기 |

카메라 영상은 기기 안에서만 계산하고 서버로 보내지 않는다 (MediaPipe Face Landmarker).

## 게임 하나가 만들어지는 과정

1. **주문서** `api/_order.js`: 아이디어를 정해진 칸(목표 숫자, 실패 조건, 난이도, 색 3개)으로 바꾼다. 빈 칸이 있으면 한 번 다시 묻는다.
2. **만들기** `maker.js`: 개발 AI들이 같은 주문서로 동시에 따로 만든다.
3. **플레이** `tester.js`: 숨은 창에서 진짜로 켜서 고개와 입 신호를 넣는다. 주인공이 움직이는지, 목표를 채우면 결과 화면이 나오는지 보고 사진 3장을 찍는다.
4. **평가** `api/_judge.js`: 평가 AI들이 분명함, 재미, AI 티 없음, 고개와 입으로 가능한지를 10점씩 매긴다. 평균 35점 이상이고 버그가 없어야 통과.
5. **더 재밌게 고치기** `api/_lesson.js`, `api/_patch.js`: 만든 AI가 플레이 기록과 화면 사진을 보고 지루한 곳을 찾아 바뀌는 부분만 고친 뒤 3번으로 돌아간다. 통과했어도 한 번은 한다. 4분이 지나면 새로 고치지 않고, 5분 안에 가장 좋은 버전을 낸다.

게임 코드는 AI가 처음부터 전부 짠다. `api/_lesson.js`는 부품이 아니라 수업 자료다(재밌는 이유 여덟 가지와 기술 조각). 모든 게임이 함께 쓰는 것은 고개, 입, 목소리, 버튼 입력과 최고 기록을 이어 주는 `nod-base.js`뿐이다. 테스터는 같은 게임을 잘하는 사람과 가만히 있는 사람으로 동시에 해 보고, 결과가 비슷하면 떨어뜨린다. 첫 성공이 늦거나, 아무 일도 없는 시간이 길거나, 새로운 일이 안 생기면 몇 초에 지루했는지 적어 만든 AI에게 돌려준다. `api/_fun.js`에는 별점 높은 게임들이 왜 재밌는지 정리한 방식 18개가 있고, 기획 AI가 주문에 맞는 것을 골라 개발 AI에게 그것만 가르친다. 주소 끝에 `?kit=1`을 붙이면 예전처럼 미리 만든 부품으로 만든다(비교용).

## 켜기

```
npm i -g vercel
vercel dev
```

| 환경 변수 | 하는 일 |
| --- | --- |
| `GEMINI_API_KEY` | 필수. 주문서, 개발, 평가 |
| `OPENROUTER_API_KEY` | 두 번째 개발 AI이자 두 번째 평가 AI (무료 모델만). Gemini가 막히면 대신한다 |
| `XAI_API_KEY` | 있으면 OpenRouter 대신 Grok이 평가 |
| `GROQ_API_KEY` | 빠른 코드 검사 |
| `POLLINATIONS_KEY` | 표지 그림 |

Gemini 말고는 없어도 돌아간다. `/api/ai?check` 를 열면 어떤 AI가 연결됐는지 보인다.
