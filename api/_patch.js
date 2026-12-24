// 고치기 AI는 코드 전체가 아니라 "어디를 무엇으로" 바꿀지만 돌려준다. 그 조각을 원래 코드에 끼워 넣는다.
export const PATCH_RULE = `출력 형식 (아주 중요): 코드 전체를 다시 쓰지 않는다. 바뀌는 부분만 아래 블록으로 필요한 만큼 이어서 출력한다. 블록 밖에는 아무 글도 쓰지 않는다.
<<<<<<< FIND
원래 코드에서 그대로 복사한 줄들
=======
그 자리에 들어갈 새 코드
>>>>>>> END
- FIND는 띄어쓰기까지 원래 코드와 똑같아야 하고, 코드 안에서 딱 한 번만 나오는 만큼 충분히 길게(보통 1~6줄) 복사한다.
- 새 코드를 추가할 때는 바로 앞줄을 FIND에 넣고, 새 코드 칸에 그 줄과 추가할 줄을 같이 쓴다.
- 문제와 관계없는 곳은 건드리지 않는다.`;

const BLOCK = /<{5,} ?FIND[^\n]*\n([\s\S]*?)\n?={5,}[^\n]*\n([\s\S]*?)\n?>{5,} ?END/g;
const flat = s => s.replace(/\s+/g, ' ').trim();

function locate(code, find) {
  const at = code.indexOf(find);
  if (at >= 0) return code.indexOf(find, at + 1) < 0 ? [at, at + find.length] : null;
  // 들여쓰기만 다르게 적어 온 경우: 줄 단위로 공백을 무시하고 찾는다
  const lines = code.split('\n'), want = find.split('\n').map(flat).filter(Boolean);
  if (!want.length) return null;
  let hit = null;
  for (let i = 0; i < lines.length; i++) {
    let j = i, n = 0;
    while (j < lines.length && n < want.length) {
      const l = flat(lines[j]);
      if (l === want[n]) n++; else if (l || !n) break;
      j++;
    }
    if (n < want.length) continue;
    if (hit) return null;
    hit = [i, j];
  }
  if (!hit) return null;
  const start = lines.slice(0, hit[0]).join('\n').length + (hit[0] ? 1 : 0);
  return [start, start + lines.slice(hit[0], hit[1]).join('\n').length];
}

export function applyPatch(code, text) {
  code = code.replace(/\r\n/g, '\n');
  let done = 0, missed = 0;
  for (const [, find, put] of text.replace(/\r\n/g, '\n').matchAll(BLOCK)) {
    const at = find.trim() ? locate(code, find) : null;
    if (!at) { missed++; continue; }
    code = code.slice(0, at[0]) + put + code.slice(at[1]);
    done++;
  }
  return { code, done, missed };
}

export const hasPatch = text => new RegExp(BLOCK.source).test(text.replace(/\r\n/g, '\n'));
