'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'

import { cn } from '@/design-system/cn'
import { Icon } from '@/design-system/Icon'
import { BottomNavigation } from '@/design-system/components'
import { FOCUS_RING } from '@/design-system/components/focus'

import { CONTAINER } from './layout'
import { NAV_ITEMS } from './nav'

export type AppNavigationProps = {
  /** NAV_ITEMS 안의 현재 탭. */
  activeIndex: number
  /**
   * 모바일 하단 탭바를 보일지. 시안 기준으로 07 Main·11 My Page 에만 Bottom Nav 가 있고
   * 08 Detail·09 Register 프레임에는 없다 — 탭에서 밀려 올라온 화면이라 뒤로가기로 돌아간다.
   *
   * 데스크톱 헤더는 이 값과 무관하게 항상 남는다. 시안에 데스크톱이 없어 근거가 없고,
   * 웹에서는 상세 화면에서도 사이트 내비게이션이 사라지지 않는 쪽이 맞다.
   */
  tabBar?: boolean
}

/**
 * 앱 전역 내비게이션.
 *
 * - 모바일(<md): design.pen 의 Bottom Navigation 을 화면 하단에 고정한다. 시안 그대로다.
 * - md 이상: 같은 항목을 상단 헤더로 옮긴다. 1280px 화면 아래쪽에 붙은 탭바는
 *   데스크톱 웹에서 쓰지 않는 패턴이라, 시안에 없는 헤더를 새로 만들었다.
 *   inventory.ts 의 ADDITIONS 참고.
 */
export function AppNavigation({ activeIndex, tabBar = true }: AppNavigationProps) {
  const router = useRouter()

  return (
    <>
      <header
        data-nav="header"
        className="bg-background-surface border-border-subtle sticky top-0 z-10 hidden border-b md:block"
      >
        <div className={cn(CONTAINER, 'flex h-14 items-center justify-between gap-6')}>
          <Link
            href="/"
            className={cn('text-heading-sm text-text-default rounded-sm', FOCUS_RING)}
          >
            구로 한 바퀴
          </Link>
          <nav aria-label="주요 메뉴">
            <ul className="flex items-center gap-1">
              {NAV_ITEMS.map((item, index) => {
                const active = index === activeIndex
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      prefetch={item.designed ? undefined : false}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'text-label-lg flex items-center gap-2 rounded-sm px-3 py-2',
                        active ? 'text-text-brand' : 'text-text-secondary',
                        FOCUS_RING,
                      )}
                    >
                      <Icon name={item.icon} size={20} />
                      {item.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>
        </div>
      </header>

      {tabBar ? (
        <BottomNavigation
          items={NAV_ITEMS}
          activeIndex={activeIndex}
          onSelect={(index) => router.push(NAV_ITEMS[index].href)}
          aria-label="주요 메뉴"
          data-nav="bottom"
          className="fixed inset-x-0 bottom-0 z-10 md:hidden"
        />
      ) : null}
    </>
  )
}
