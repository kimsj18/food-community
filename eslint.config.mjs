// For more info, see https://github.com/storybookjs/eslint-plugin-storybook#configuration-flat-config-format
import storybook from "eslint-plugin-storybook";

import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// CLAUDE.md "데이터 접근 = Next.js BFF" 를 린트로 강제한다. 규칙을 글로만 두면
// 급할 때 화면에서 Supabase 를 바로 부르게 되고, 그 순간 키가 번들에 실린다.
const NO_SUPABASE_SDK = {
  group: ["@supabase/*"],
  message:
    "Supabase SDK 는 src/lib/supabase/** 안에서만 import 한다. BFF 라우트는 @/lib/supabase/server 의 createSupabaseServerClient() 를 쓴다.",
};

const NO_SUPABASE_MODULE = {
  group: ["@/lib/supabase", "@/lib/supabase/*"],
  message:
    "화면은 Supabase 를 직접 부르지 않는다. src/app/api/**/route.ts 에 BFF 라우트를 만들고 fetch('/api/...') 로 부른다.",
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // build-storybook 결과물. 남아 있으면 번들 파일까지 린트해서 수천 개 에러가 난다.
    "storybook-static/**",
  ]),
  ...storybook.configs["flat/recommended"],
  // Supabase SDK 는 클라이언트 생성 코드가 있는 곳에서만 쓴다.
  {
    files: ["**/*.{ts,tsx,mts}"],
    ignores: ["src/lib/supabase/**"],
    rules: {
      "no-restricted-imports": ["error", { patterns: [NO_SUPABASE_SDK] }],
    },
  },
  // 화면 코드는 Supabase 모듈 자체를 모른다. BFF 라우트(src/app/api/**)만 예외다.
  {
    files: ["src/app/**/*.{ts,tsx}", "src/design-system/**/*.{ts,tsx}"],
    ignores: ["src/app/api/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: [NO_SUPABASE_SDK, NO_SUPABASE_MODULE] },
      ],
    },
  },
]);

export default eslintConfig;
