/**
 * 화면 스토리가 쓰는 뷰포트 프리셋.
 *
 * @storybook/addon-vitest 는 스토리마다 `parameters.viewport` 를 읽어 실제 브라우저
 * 뷰포트를 바꾼다(기본 1200×900). 덕분에 같은 화면을 폭별로 나눠 검증할 수 있다.
 *
 * - mobile: design.pen 의 화면 프레임 폭 그대로. MatchesDesign 계약 테스트는 전부 여기서 돈다.
 * - tablet / desktop: 시안에 없는 확장 구간. 그리드 열 수와 내비게이션 전환만 확인한다.
 */
export const STORY_VIEWPORTS = {
  mobile: {
    name: '모바일 360 (design.pen 프레임)',
    styles: { width: '360px', height: '800px' },
    type: 'mobile',
  },
  tablet: {
    name: '태블릿 834',
    styles: { width: '834px', height: '1112px' },
    type: 'tablet',
  },
  desktop: {
    name: '데스크톱 1280 (컨테이너 최대 폭)',
    styles: { width: '1280px', height: '1024px' },
    type: 'desktop',
  },
  wide: {
    name: '와이드 1600 (좌우 여백 확인)',
    styles: { width: '1600px', height: '1024px' },
    type: 'desktop',
  },
} as const

export type StoryViewport = keyof typeof STORY_VIEWPORTS

/** 스토리 parameters 에 그대로 펼쳐 넣는다. */
export function atViewport(viewport: StoryViewport) {
  return { viewport: { options: STORY_VIEWPORTS, defaultViewport: viewport } }
}

/** Tailwind 기본 브레이크포인트. 계약 테스트가 가정을 명시할 때 쓴다. */
export const BREAKPOINTS = { sm: 640, md: 768, lg: 1024, xl: 1280 } as const
