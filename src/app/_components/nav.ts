import type { NavItem } from '@/design-system/components'

/**
 * design.pen: Bottom Navigation 의 탭 4개(홈·검색·저장·마이).
 * 시안에는 라우트가 없으므로 경로는 이 핸드오프에서 정했다.
 */
export type AppNavItem = NavItem & {
  href: string
  /**
   * 시안에 해당 화면이 있는지. 검색·저장은 Bottom Navigation 에 탭만 있고
   * design.pen 에 화면 프레임이 없어서 아직 만들 수 없다. false 인 항목은
   * prefetch 를 끈다 — 없는 라우트를 미리 가져오다 콘솔에 404 가 쌓인다.
   */
  designed: boolean
}

export const NAV_ITEMS: AppNavItem[] = [
  { icon: 'home', label: '홈', href: '/', designed: true },
  { icon: 'search', label: '검색', href: '/search', designed: false },
  { icon: 'bookmark', label: '저장', href: '/saved', designed: false },
  { icon: 'user', label: '마이', href: '/mypage', designed: true },
]

/** 현재 경로가 어느 탭에 속하는지. 하위 경로(/places/*)는 홈 탭으로 본다. */
export function activeNavIndex(pathname: string): number {
  const exact = NAV_ITEMS.findIndex((item) => item.href !== '/' && pathname.startsWith(item.href))
  return exact === -1 ? 0 : exact
}
