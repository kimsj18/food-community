import type { StorybookConfig } from '@storybook/nextjs-vite';

const config: StorybookConfig = {
  "stories": [
    "../src/**/*.mdx",
    "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"
  ],
  "addons": [
    "@chromatic-com/storybook",
    "@storybook/addon-vitest",
    "@storybook/addon-a11y",
    "@storybook/addon-docs",
    "@storybook/addon-mcp"
  ],
  "framework": "@storybook/nextjs-vite",
  "staticDirs": [
    "../public"
  ],

  // 스토리북은 지도 키 없이 돈다. 키가 있으면 계약 테스트가 매번 네이버에서 SDK 와 타일을
  // 받아 와 오프라인·CI 에서 흔들리고, 개발자마다 .env.local 유무에 따라 결과가 달라진다.
  // 지도가 뜬 상태는 src/app/_components/story-naver-maps.ts 의 가짜 SDK 로 그린다.
  async viteFinal(vite) {
    vite.define = { ...vite.define, "process.env.NEXT_PUBLIC_NAVER_MAP_KEY_ID": '""' };

    return vite;
  }
};
export default config;