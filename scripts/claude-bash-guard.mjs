#!/usr/bin/env node
// Claude Code PreToolUse(Bash) 훅.
// 에이전트가 가드를 우회해 raw `next dev` / `storybook dev` 를 띄우는 것을 막는다.
// 이 저장소가 겪은 사고: 세션마다 다른 포트로 dev 서버를 띄우고 회수하지 않아 메모리가 고갈됐다.

let raw = ''
for await (const chunk of process.stdin) raw += chunk

let cmd = ''
try {
  cmd = JSON.parse(raw)?.tool_input?.command ?? ''
} catch {
  process.exit(0) // 입력을 못 읽으면 간섭하지 않는다
}

// 파이프·체이닝으로 이어붙인 명령을 하나씩 본다.
// `pkill -f 'next dev'` 처럼 인자 안에 들어간 문자열은 명령 자리가 아니므로 걸리지 않는다.
const segments = cmd.split(/\n|;|&&|\|\||\||&/)

const LAUNCH = [
  // [정규식, 대신 쓸 명령]
  [/^(?:\w+=\S+\s+)*(?:\S*\/)?(?:npx\s+(?:--yes\s+|-y\s+)?)?next\s+dev\b/, 'npm run dev'],
  [/^(?:\w+=\S+\s+)*(?:\S*\/)?(?:npx\s+(?:--yes\s+|-y\s+)?)?storybook\s+dev\b/, 'npm run storybook'],
]

for (const segment of segments) {
  const s = segment.trim()
  for (const [re, replacement] of LAUNCH) {
    if (!re.test(s)) continue
    const reason =
      `이 저장소에서는 dev 서버를 직접 띄우지 않습니다. \`${replacement}\` 를 쓰세요.\n` +
      `\`${replacement}\` 는 predev 가드(scripts/dev-guard.mjs)를 거칩니다: 유령 lock 정리, ` +
      `중복 dev 서버·포트 점유·스토리북 동시 실행·여유 메모리 검사.\n` +
      `포트는 3000 하나로 고정입니다. 점유돼 있으면 다른 포트로 도망가지 말고 \`npm run dev:stop\` 으로 회수하세요.\n` +
      `띄웠으면 그 턴 안에 반드시 \`npm run dev:stop\` 으로 회수하세요 (CLAUDE.md "로컬 실행 = 띄웠으면 회수").`

    process.stdout.write(
      JSON.stringify({
        hookSpecificOutput: {
          hookEventName: 'PreToolUse',
          permissionDecision: 'deny',
          permissionDecisionReason: reason,
        },
      }),
    )
    process.exit(0)
  }
}
