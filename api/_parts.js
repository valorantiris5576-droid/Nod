// 손맛이 어려운 장르만 미리 만들어 둔 부품. 모든 게임이 쓰는 틀이 아니라, 주문과 맞을 때만 기획 AI가 고른다.
// 부품은 조준, 이동, 적 움직임, 타격감을 맡고 세계, 적, 무기, 스킬, 대사, 특별 규칙은 개발 AI가 만든다.
export const PARTS = {
  shooter: {
    engine: '3d',
    when: '1인칭으로 겨누고 쏘는 총싸움, 저격, 라운드제 팀 슈팅, 특수부대, 우주선 포탑, 좀비를 총으로 막기처럼 "조준해서 쏘기"가 핵심일 때',
    doc: `K3.shooter({...}) 는 1인칭 총싸움 부품이다. 고개로 조준하고, 적을 겨누면 저절로 쏘고, 오래 겨누면 헤드샷, 입을 벌리면 스킬이다. 적의 엄폐와 조준 표시, 라운드, 돈, 상점, 시작 화면, K.goal, 결과 화면, 다시 하기, 버튼은 부품이 전부 한다. 직접 다시 만들지 않는다.
넣는 값 (전부 이 게임에 맞게 새로 짓는다):
- title, sub, goal(문장), winsNeeded(먼저 몇 라운드 이기면 되는지 2~4, 주문서 goalTarget), level:'easy'|'normal'|'hard'(주문서 level, 없으면 'normal'), money(처음 돈), pickTitle(주인공 고르기 제목)
- place: { sky:'day'|'sunset'|'night'|'space', wall:'#벽색', floor:'#바닥색', sign:'#간판색', accent:'#강조색', fog:'#먼 곳 색', covers:[엄폐물 2~4개: 'crate','container','barrel','sandbag','rock','pillar','car','shelf'], coverColors:['#..','#..','#..'], rooms:['방 이름 5개'] }
- agents: 2~4명. { name, color:'#옷색', skill:{ name, text:'무슨 일이 생기는지 짧게', kind:'blast'|'slow'|'wall'|'scan'|'storm'|'heal', power:1, use:(g)=>{} } }. use를 쓰면 kind 대신 직접 만든 스킬이 나간다. 적어도 한 명은 use로 이 게임에만 있는 스킬을 만든다.
- enemies: 3~5종. { name, style:'peek'(엄폐하고 쏨)|'rush'(달려듦)|'sniper'(느리고 아픔, 빨간 선)|'shield'(조준할 때만 약점)|'boss', color, hat:'helmet'|'hood'|'cap'|'mask'|'robot'|'cone', hp(보통 70~150, boss 500~900), damage(15~50), aim(쏘기까지 초, 1.2~2.6), speed(0.8~1.5), size(0.7~1.3), pay(잡으면 받는 돈) }
- weapons: 3~4개. 첫 번째는 공짜 권총. { name, text, price(300~900), damage, rate(1초에 몇 발), mag, reload(초), focus(헤드샷까지 겨누는 초), color }. 하나는 빠르고 약하게, 하나는 느리고 세게 만들어 사는 고민이 생기게 한다.
- items: 상점에서 파는 특별한 물건 0~2개 { name, text, price, use:(g)=>{} }
- rounds: 5개 이상. { name, say:'라운드 시작 대사', squad:[적 번호들. 4~9명], together(한꺼번에 나오는 수 1~5), dark:true(정전), time:초, survive:true(시간까지 버티면 승리) }. 라운드마다 새 적이나 새 상황이 하나씩 나오게 하고 마지막은 boss.
- 특별 규칙(선택): onStart(g), onRound(n,g), onKill(e,g), onHurt(d,g), onShoot(e,g), onSkill(s,g), update(dt,g), think(e,dt,g)(true를 돌려주면 그 적의 기본 행동 대신 직접 움직임), decor({add,box})(장소 물건 추가. box(w,h,d,색,x,y,z), z는 0에서 -170까지)
- g에서 쓸 수 있는 것: g.enemies(살아 있는 적), g.hurt(적,피해), g.slow(초), g.wall(초), g.scan(초), g.storm(초), g.dark(true/false), g.heal(수), g.armor(수), g.charge(0~1), g.money(수), g.say('큰 글자','작은 글자'), g.spawn(적 번호), g.burst(적,색), g.state(hp, armor, money, kills, heads, us, them, round, streak). 적 하나: e.d(종류), e.hp, e.max, e.state, e.m.g.position.
코드 모양:
<!doctype html><html><head><meta charset="utf-8"></head><body><script>
K3.ready.then(() => { K3.shooter({ /* 위의 값들 */ }); });
</script></body></html>
반드시 특별 규칙을 두 개 이상 직접 만들어 다른 총싸움과 다른 게임으로 만든다. 예를 들어 연속으로 잡으면 무슨 일이 생기는지, 라운드마다 장소가 어떻게 변하는지, 적끼리 무슨 관계인지 정한다.`
  },
  swarm: {
    engine: '2d',
    when: '위에서 내려다보며 사방에서 몰려오는 적 사이를 누비고, 점점 강해지고, 끝에 대장을 잡는 생존 전투가 핵심일 때(좀비 떼 버티기, 던전 누비기, 떼로 몰려오는 괴물 막기)',
    doc: `K.swarm({...}) 는 위에서 내려다보는 생존 전투 부품이다. 주인공은 계속 앞으로 걷고 고개로 방향을 돌린다. 무기는 저절로 나가고 입을 벌리면 필살기다. 적 움직임과 공격 예고, 경험치, 레벨업 카드 고르기, 대장, 시작 화면, K.goal, 결과 화면, 다시 하기, 버튼은 부품이 전부 한다. 직접 다시 만들지 않는다.
넣는 값 (전부 이 게임에 맞게 새로 짓는다):
- title, sub, goal(대장을 어떻게 하면 이기는지), bossAt(대장이 나오는 초, 60~110), level:'easy'|'normal'|'hard'(주문서 level, 없으면 'normal')
- place: { floor:'#바닥색', accent:'#강조색', pattern:'grass'|'stones'|'cracks'|'tiles'|'waves', prop:(c,r)=>{ 장소 물건을 (0,0) 가운데에 60px쯤으로 그린다. r은 0~1로 물건마다 다르다 } }
- hero: { look:'person'|'beast'|'bug'|'robot'|'ghost'|'car', color, skin, hat:'cap'|'horn', speed(110~150), hp(80~130), draw:(c,e,g)=>{ 직접 그릴 때. (0,0)이 몸 가운데, 오른쪽을 보고 40px쯤. e.step으로 다리를 움직인다 } }
- enemies: 4~6종. { name, look(hero와 같은 값), color, style:'chase'(쫓아옴)|'charge'(빨간 길을 보여 주고 돌진)|'shoot'(멀리서 쏨)|'split'(죽으면 둘로 갈라짐)|'boss'(딱 하나), hp(10~60, boss 700~1200), speed(50~125), damage(8~20), size(0.6~1.4), from(몇 초부터 나오는지), xp(1~4), say(대장 대사), draw }
- weapons: 4~6개. 첫 번째로 시작한다. { name, text, next(다시 골랐을 때 설명), kind:'bolt'(가까운 적에게 쏨)|'wave'(앞쪽을 크게 벰)|'orbit'(몸 둘레를 돎)|'mine'(지나간 자리에 놓음)|'chain'(여럿에게 튐), damage, every(몇 초마다), pierce, range, color, draw(c)(orbit 모양), use:(g,레벨)=>{} }. use를 쓰면 kind 대신 직접 만든 무기가 나간다. 적어도 하나는 use로 이 게임에만 있는 무기를 만든다.
- perks: 2~4개. { name, text, give:{ power:.2, haste:.15, speed:.15, magnet:.4, hp:30, heal:40, regen:1 }, use:(g)=>{} }
- skill: { name, kind:'blast'|'dash'|'slow'|'heal', kills(몇 마리 잡으면 차는지 20~35), use:(g)=>{} }
- events: 3~5개, 시간 순서. { at:초, say:'큰 안내', sub:'작은 안내', spawn:[적 번호들], ring:적 번호(둥글게 에워쌈), use:(g)=>{} }
- 특별 규칙(선택): onStart(g), onKill(e,g), onHurt(d,g), onSkill(g), update(dt,g), think(e,dt,g)(true를 돌려주면 기본 움직임 대신 직접 움직임), drawGround(c,g)(바닥 위에 그리기, 세계 좌표), drawOver(c,g)(화면 위에 그리기)
- g에서 쓸 수 있는 것: g.enemies, g.near(거리), g.hurt(적,피해), g.blast(x,y,반지름,피해), g.shot(방향 라디안,{damage,speed,pierce,life,color}), g.spawn(적 번호,x,y), g.heal(수), g.xp(수), g.charge(0~1), g.slow(초), g.say('큰 글자','작은 글자'), g.burst(x,y,색), g.state(x, y, dir, hp, max, t, lv, kills, combo). 적 하나: e.x, e.y, e.d(종류), e.hp, e.max, e.state.
코드 모양:
<!doctype html><html><head><meta charset="utf-8"></head><body><script>
K.swarm({ /* 위의 값들 */ });
</script></body></html>
주인공, 대장, 장소 물건은 되도록 draw와 prop으로 직접 그려 이 게임만의 모습을 만든다(굵은 #1d1b18 테두리와 단색). 특별 규칙을 두 개 이상 직접 만든다.`
  }
};

export const partList = () => Object.entries(PARTS).map(([k, v]) => `'${k}': ${v.when}`).join('\n  ');

export const partSys = name => `너는 혼자서 작은 게임을 꾸준히 만들어 온 개발자야. 주문서를 받아 자기 색깔이 뚜렷한 HTML5 게임 하나를 만든다.
출력은 완전한 HTML 파일 하나뿐이다. 설명, 마크다운, 코드 블록 표시는 쓰지 않는다. script src, import, 외부 파일, fetch, localStorage는 쓰지 않는다.
이 게임은 이미 화면에 들어 있는 전투 부품을 쓴다. 부품이 손맛을 맡으니 너는 세계, 적, 무기, 스킬, 대사, 특별 규칙에 힘을 다 쏟는다.

${PARTS[name].doc}

만드는 법:
- 주문서의 goalTarget은 부품이 알아서 센다. 상점과 레벨업의 값은 고민이 되게 조절한다.
- 주문서의 want와 must를 하나씩 확인하며 전부 게임에 넣는다. 부품에 없는 요소는 특별 규칙으로 직접 만든다.
- 이름은 전부 새로 짓고 진짜 있을 법하게 쓴다. 실제 게임의 이름, 캐릭터, 무기 이름은 쓰지 않는다. "전설의", "어둠의", "궁극" 같은 흔한 말과 이모지는 쓰지 않는다.
- 색은 주문서 style.colors와 그 밝고 어두운 색으로 맞춘다. 적과 배경은 밝기가 확실히 달라야 한다.
- 화면 글은 출력 언어로, 이름은 10자, 설명은 18자 안으로 짧게 쓴다.
- 위에 적힌 이름만 쓴다. 없는 기능을 지어내지 않는다. 특별 규칙 안에서는 값이 있는지 확인하고 쓴다.`;
