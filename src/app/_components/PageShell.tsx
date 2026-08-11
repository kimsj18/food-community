import type { ReactNode } from 'react'

import { cn } from '@/design-system/cn'

import { AppNavigation } from './AppNavigation'
import { BOTTOM_NAV_SPACE, CONTAINER } from './layout'

export type PageShellProps = {
  /** NAV_ITEMS 안의 현재 탭. 내비게이션이 없는 화면(로그인)은 이 컴포넌트를 쓰지 않는다. */
  activeIndex: number
  /**
   * 모바일 하단 탭바. 시안에 Bottom Nav 가 있는 화면(07 Main·11 My Page)만 true 다.
   * 08 Detail·09 Register 프레임에는 Bottom Nav 가 없다.
   */
  tabBar?: boolean
  /** 본문 폭 규칙. 기본은 카드 그리드용 1280 컨테이너. layout.ts 참고. */
  width?: string
  /** 컨테이너 폭 제약 밖에 두고 화면 폭을 꽉 채울 것(상세 히어로 이미지 등). */
  bleed?: ReactNode
  children: ReactNode
  className?: string
}

/**
 * 5개 화면이 공유하는 껍데기. 내비게이션 + 본문 폭 + 하단 탭바 자리 확보를 한곳에 모은다.
 *
 * design.pen 의 화면 프레임은 전부 360 고정이라 이 규칙은 시안에 없다.
 * 태블릿·데스크톱 확장을 위해 추가한 것이고, 규칙은 하나 — 콘텐츠는 정해진 최대 폭까지
 * 커지고 남는 폭은 좌우 여백이 된다.
 */
export function PageShell({
  activeIndex,
  tabBar = true,
  width = CONTAINER,
  bleed,
  children,
  className,
}: PageShellProps) {
  return (
    <div
      className={cn('bg-background-default flex min-h-dvh flex-col', tabBar && BOTTOM_NAV_SPACE)}
    >
      <AppNavigation activeIndex={activeIndex} tabBar={tabBar} />
      {bleed}
      <main className={cn(width, 'flex-1', className)}>{children}</main>
    </div>
  )
}
