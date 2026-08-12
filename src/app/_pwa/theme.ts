/**
 * manifest 와 <meta name="theme-color"> 가 함께 쓰는 색.
 *
 * PWA 창의 바깥(스플래시 바탕, 상태바)은 CSS 가 닿지 않는 영역이라 semantic 토큰
 * 유틸리티를 쓸 수 없고, 값을 문자열로 넘겨야 한다. globals.css 의 토큰에서 그대로
 * 옮긴 것이고 출처는 아래와 같다. 토큰을 고치면 여기와 scripts/pwa-assets.config.mjs
 * 를 같이 고치고 `npm run pwa:assets` 를 다시 돌린다.
 */

/** --color-background-default (= --color-neutral-100). body 배경과 같아야 스플래시에서 앱으로 넘어갈 때 깜빡이지 않는다. */
export const PWA_BACKGROUND = '#f5f0e8'

/** --color-background-brand (= --color-brand-500). Android 주소창·상태바 색. */
export const PWA_THEME = '#5e7a52'
