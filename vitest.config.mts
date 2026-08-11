import path from 'node:path';

import { defineConfig } from 'vitest/config';

import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';

import { playwright } from '@vitest/browser-playwright';

const dirname = import.meta.dirname;

// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
export default defineConfig({
  // 콜드 캐시에서 Vite 가 lucide-react 를 뒤늦게 프리번들하면서 테스트 도중
  // 리로드가 걸려 첫 실행이 실패한다. 미리 포함시켜 둔다.
  optimizeDeps: {
    include: ['lucide-react'],
  },
  test: {
    projects: [
      {
        extends: true,
        plugins: [
          // The plugin will run tests for the stories defined in your Storybook config
          // See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
          storybookTest({ configDir: path.join(dirname, '.storybook') }),
        ],
        test: {
          name: 'storybook',
          // 스토리 파일 하나당 Chromium 페이지 하나가 뜨고, addon-a11y 가 그 안에서
          // axe 를 돌린다. 기본값(코어 수 기준)으로 두면 8코어 16GB 맥에서 페이지가
          // 한꺼번에 8개까지 떠서 시스템 메모리가 고갈된다 (2026-08-06 jetsam 2건).
          // 여유가 있는 머신에서는 올려도 된다.
          maxWorkers: 2,
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({}),
            // design.pen 에는 360 모바일 프레임만 있다. MatchesDesign 계약 테스트가
            // 시안 수치를 그대로 확인하려면 브라우저도 모바일 폭이어야 한다.
            // (기본값 1200 에서는 화면 컴포넌트의 md: 분기가 켜져 시안과 달라진다.)
            // 뷰포트는 여기서 정하지 않는다. @storybook/addon-vitest 가 스토리마다
            // parameters.viewport 를 읽어 page.viewport() 를 부르기 때문에 이 값은 무시된다.
            // 화면 스토리는 src/app/_components/story-viewports.ts 의 프리셋을 쓴다.
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
});
