@AGENTS.md

# 디자인 SSOT = Storybook

모든 UI 작업에 적용한다.

- 화면은 `src/design-system/components` 의 컴포넌트를 조합해 만든다. 같은 것을 새로 만들지 않는다.
- 아이콘은 `src/design-system/Icon` 의 `<Icon />` 만 쓴다.
- 색·타이포·라운드는 semantic 토큰 유틸리티만 쓴다 (`bg-background-*`, `text-text-*`, `border-border-*`, `text-<타입스타일>`, `rounded-*`). hex·rgb·임의 px·Tailwind 기본 색상 금지.
- 쓸 컴포넌트가 없으면 만들기 전에 먼저 알린다.
- 새 컴포넌트에는 `*.stories.tsx` 와 `MatchesDesign` 계약 테스트를 같이 만든다.
- 기존 컴포넌트를 고치면 스토리와 계약 테스트도 같이 고친다.
- 수치·색의 출처는 `design.pen` 이다. 코드에서 임의로 바꾸지 않는다. 시안이 틀렸으면 그대로 옮기고 `components/inventory.ts` 의 `DESIGN_FINDINGS` 에 남긴다.
- 작업 후 `npx vitest --project storybook run` 통과 확인.

# PWA 에셋 = 생성물

아이콘·파비콘·스플래시에 적용한다.

- 원본은 루트의 `logo.png` 하나다. 아이콘·파비콘·스플래시는 전부 `npm run pwa:assets` 가 거기서 만든다.
  `public/icons/**`, `public/splash/**`, `src/app/favicon.ico`, `src/app/apple-icon.png`,
  `src/app/_pwa/apple-splash.generated.ts` 는 생성물이다. 손으로 고치지 말고 로고를 갈아끼운 뒤 다시 돌린다.
- 스크립트가 배경을 알파로 빼고 락업에서 마크만 잘라낸다. 좌표를 손으로 박지 않는다 — 로고가 바뀌어도 다시 돌리면 되게 해 뒀다.
- 파비콘과 manifest 의 `any` 아이콘에는 배경을 깔지 않는다. 반대로 `apple-icon.png` 와 maskable 아이콘에는 반드시 깐다.
  iOS 는 apple-touch-icon 의 투명을 검정으로 채우고, Android 런처는 투명 아이콘 뒤에 흰 판을 깐다.
- 스플래시·테마 색의 출처는 `src/app/_pwa/theme.ts` 다. `scripts/pwa-assets.config.mjs` 가 이 파일을 읽으므로 값을 복사해 두지 않는다.
  globals.css 의 토큰을 고치면 여기도 고치고 `npm run pwa:assets` 를 다시 돌린다.
- iOS 스플래시는 기기 해상도가 정확히 맞는 이미지가 있을 때만 뜬다. 기기를 추가하려면
  `scripts/pwa-assets.config.mjs` 의 `IOS_DEVICES` 에 넣고 다시 돌린다.
- `public/sw.js` 는 설치 조건을 채우는 용도뿐이다. 캐시를 붙이지 않는다 — 오프라인을 하게 되면 Serwist 로 간다.

# 데이터 접근 = Next.js BFF

모든 Supabase 접근에 적용한다.

- Supabase 는 브라우저에서 직접 호출하지 않는다. 반드시 Next.js BFF(Route Handler, `src/app/api/**/route.ts`)를 거친다.
- Supabase SDK(`@supabase/ssr`, `@supabase/supabase-js`)를 import 할 수 있는 곳은 `src/lib/supabase/**` 뿐이다. BFF 라우트는 `@/lib/supabase/server` 의 `createSupabaseServerClient()` 를 쓴다.
- 화면 코드(`page.tsx`, `_components/**`, `src/design-system/**`, 서버 컴포넌트 포함)는 `@/lib/supabase` 를 import 하지 않는다. `fetch('/api/...')` 만 쓴다. 이 두 경계는 `eslint.config.mjs` 의 `no-restricted-imports` 로 막아 뒀다.
- 클라이언트는 요청마다 새로 만든다. 모듈 최상위에 두고 재사용하면 워커가 살아 있는 런타임에서 다른 사용자 세션이 새어 나간다.
- 접속 정보는 서버 전용 env(`SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`)로만 읽는다. `NEXT_PUBLIC_` 접두사를 붙이지 않는다. secret/service_role 키는 RLS 를 우회하므로 쓰지 않는다.
- BFF 라우트가 응답 형태를 정한다. Supabase 의 `{ data, error }` 를 그대로 흘려보내지 않는다. `@/lib/api/response` 의 `ok` / `fail` / `unexpected` 를 쓴다. DB 에러 메시지는 응답에 싣지 않는다.
- 인증·권한 검사는 BFF 라우트에서 한다. 클라이언트가 보낸 user id 는 믿지 않고 `getUserId(supabase)` 로 쿠키의 JWT 를 검증한다.
- 세션 갱신은 `src/proxy.ts` 가 한다 (Next 16 부터 middleware 의 이름이 proxy 다). `updateSession` 안의 `createServerClient` 와 `getClaims()` 사이에 코드를 넣지 않는다.
- DB 타입은 Supabase MCP 의 `generate_typescript_types` 로 생성해 `src/lib/supabase/types.ts` 를 통째로 덮어쓴다. 손으로 적지 않는다.
- 스키마 변경은 MCP 의 `apply_migration` 으로 한다. `execute_sql` 로 DDL 을 실행하지 않는다. 변경 후 `get_advisors` 를 돌려 RLS 누락을 확인한다.
- `public` 의 모든 테이블에 RLS 를 켠다. `UPDATE` 정책에는 `USING` 과 `WITH CHECK` 를 모두 넣는다. 안 그러면 남의 행으로 `user_id` 를 바꿀 수 있다.

# 로컬 실행 = 띄웠으면 회수

이 저장소는 16GB 맥에서 돌린다. 무거운 프로세스를 겹쳐 쌓으면 시스템 메모리가 고갈된다
(2026-08-06 에 jetsam 2건, Claude Code 세션 강제 종료 1건.
2026-08-07 10:40 에는 dev 서버가 `Compiling /` 에서 멈춰 뜨지 않았다.
2026-08-07 11:40 에는 `Compiling /` 에서 멈춘 뒤 5분간 얼어 강제 리셋했다 — 당시 가드의
메모리 검사가 통과시켰고, 그래서 위 검사 방식을 바꿨다).

- dev 서버는 `npm run dev` 로만 띄운다. 포트는 3000 하나로 고정이다.
  `npx next dev -p <포트>` 같은 직접 실행은 PreToolUse 훅(`scripts/claude-bash-guard.mjs`)이 막는다.
  ```bash
  npm run dev > "$SP/dev.log" 2>&1 & DEV_PID=$!
  # ... 확인할 것만 하고 ...
  npm run dev:stop
  ```
- 띄웠으면 그 턴 안에서 반드시 `npm run dev:stop` 으로 회수한다. 켜 놓고 다음 작업으로 넘어가지 않는다.
  `dev:stop` 은 SIGTERM → 5초 대기 → SIGKILL 순으로 죽이고 `.next/dev/lock` 까지 지운다.
- 포트가 잡혀 있다고 다른 포트로 새로 띄우지 않는다. 앞 세션이 안 죽은 것이므로 `npm run dev:stop` 으로 그것부터 회수한다.
  포트를 갈아 봐야 `.next` 를 공유하므로 dev lock 이 경합할 뿐이다.
- `predev` 가드(`scripts/dev-guard.mjs`)가 매번 검사한다: 유령 lock 정리, 중복 dev 서버, 포트 점유,
  스토리북·vitest 동시 실행, 여유 메모리, 커널 압박 레벨, 스왑, CPU 부하.
  막히면 이유가 그대로 찍힌다. 우회는 `DEV_GUARD=off npm run dev`.
  여유 메모리는 `memory_pressure -Q` 로 재지 않는다. 그 값은 회수 가능한 file-backed 페이지까지
  free 로 세서, 물리 메모리가 꽉 차 있어도 높게 나온다. `vm_stat` 의 anonymous + wired + compressor
  (= 회수 불가 메모리)를 빼서 실제 여유를 구한다. 이유는 `dev-guard.mjs` 의 `memory()` 주석에 있다.
- 스토리북 테스트는 `npm run test:sb` 로 돌린다. 같은 가드를 거친다. 실제 Chromium 을 띄우므로
  `vitest.config.mts` 의 `maxWorkers` 를 올리지 않는다.
- dev 서버와 storybook 테스트를 동시에 돌리지 않는다. 하나 끝내고 죽인 뒤 다음 것을 돌린다. 가드가 막지만 규칙이 먼저다.
- 파일 하나만 고쳤으면 전체 대신 그 파일만 돌린다: `npm run test:sb -- <파일>`.
