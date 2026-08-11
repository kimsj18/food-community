import type { HTMLAttributes, ReactNode } from 'react'

import { cn } from '../cn'
import { Icon } from '../Icon'
import type { IconName } from '../icons'
import { FOCUS_RING_INSET } from './focus'
import { IconButton } from './IconButton'

export type TopNavigationProps = {
  title: ReactNode
  /** 시안: chevron-left. 생략하면 자리만 비워 제목이 가운데를 유지한다. */
  onBack?: () => void
  backLabel?: string
  /** 시안: more-vertical. */
  onAction?: () => void
  actionIcon?: IconName
  actionLabel?: string
} & Omit<HTMLAttributes<HTMLElement>, 'title'>

/**
 * design.pen: Top Navigation
 * height 56 / padding [0,4] / fill background-surface / 좌우 Icon Button Ghost 48
 * 제목은 heading-sm, fill_container + textAlign center
 *
 * 버튼이 없어도 48px 자리를 비워둬야 제목이 화면 정중앙에 온다.
 */
export function TopNavigation({
  title,
  onBack,
  backLabel = '뒤로',
  onAction,
  actionIcon = 'more-vertical',
  actionLabel = '더보기',
  className,
  ...navProps
}: TopNavigationProps) {
  return (
    <header
      className={cn('bg-background-surface flex h-14 w-full items-center px-1', className)}
      {...navProps}
    >
      {onBack ? (
        <IconButton
          icon="chevron-left"
          label={backLabel}
          onClick={onBack}
          className="text-text-default"
        />
      ) : (
        <span className="size-12 shrink-0" />
      )}
      <h1 className="text-heading-sm text-text-default min-w-0 flex-1 truncate text-center">
        {title}
      </h1>
      {onAction ? (
        <IconButton
          icon={actionIcon}
          label={actionLabel}
          onClick={onAction}
          className="text-text-default"
        />
      ) : (
        <span className="size-12 shrink-0" />
      )}
    </header>
  )
}

export type NavItem = { icon: IconName; label: string }

export type BottomNavigationProps = {
  items: NavItem[]
  activeIndex: number
  onSelect?: (index: number) => void
} & Omit<HTMLAttributes<HTMLElement>, 'onSelect'>

/**
 * design.pen: Bottom Navigation
 * height 56 / fill background-surface / stroke { top: 1 } border-default
 * 탭 4개가 fill_container 로 균등 분할, 세로 gap 4, 아이콘 24 + label-md
 * 활성 text-brand / 비활성 text-tertiary
 */
export function BottomNavigation({
  items,
  activeIndex,
  onSelect,
  className,
  ...navProps
}: BottomNavigationProps) {
  return (
    <nav
      className={cn(
        'bg-background-surface border-border-default flex h-14 w-full border-t',
        className,
      )}
      {...navProps}
    >
      {items.map((item, index) => {
        const active = index === activeIndex
        return (
          <button
            key={item.label}
            type="button"
            aria-current={active ? 'page' : undefined}
            onClick={() => onSelect?.(index)}
            className={cn(
              'flex flex-1 cursor-pointer flex-col items-center justify-center gap-1',
              active ? 'text-text-brand' : 'text-text-tertiary',
              FOCUS_RING_INSET,
            )}
          >
            <Icon name={item.icon} size={24} />
            <span className="text-label-md">{item.label}</span>
          </button>
        )
      })}
    </nav>
  )
}

export type TabNavigationProps = {
  items: string[]
  activeIndex: number
  onSelect?: (index: number) => void
} & Omit<HTMLAttributes<HTMLDivElement>, 'onSelect'>

/**
 * design.pen: Tab Navigation
 * height 48 / fill background-surface / stroke { bottom: 1 } border-subtle
 * 탭마다 Label Area(label-lg, 가운데) + Indicator 2px
 * 활성 text-brand + background-brand 인디케이터 / 비활성 text-tertiary + 투명 인디케이터
 *
 * 인디케이터는 비활성일 때도 투명으로 자리를 차지한다. 그래야 탭을 바꿔도 라벨이 안 움직인다.
 */
export function TabNavigation({
  items,
  activeIndex,
  onSelect,
  className,
  ...divProps
}: TabNavigationProps) {
  return (
    <div
      role="tablist"
      className={cn(
        'bg-background-surface border-border-subtle flex h-12 w-full border-b',
        className,
      )}
      {...divProps}
    >
      {items.map((item, index) => {
        const active = index === activeIndex
        return (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelect?.(index)}
            className={cn(
              'text-label-lg flex flex-1 cursor-pointer flex-col',
              active ? 'text-text-brand' : 'text-text-tertiary',
              FOCUS_RING_INSET,
            )}
          >
            <span className="flex flex-1 items-center justify-center">{item}</span>
            <span
              aria-hidden
              className={cn('h-0.5 w-full', active ? 'bg-background-brand' : 'bg-transparent')}
            />
          </button>
        )
      })}
    </div>
  )
}
