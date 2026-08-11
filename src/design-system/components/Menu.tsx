import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from 'react'

import { cn } from '../cn'
import { Icon } from '../Icon'
import type { IconName } from '../icons'
import { FOCUS_RING_INSET } from './focus'

export type MenuItemProps = {
  icon?: IconName
  /** design.pen 의 `MenuItem Destructive *`. 아이콘과 라벨이 error 색이 된다. */
  destructive?: boolean
  children: ReactNode
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>

/**
 * design.pen: MenuItem Default/Destructive × Default/Disabled
 * height 40 / padding [0,16] / gap 8 / body-lg
 *
 * 시안의 width 200 은 Menu 의 폭이다. 인스턴스는 전부 fill_container 로 덮어쓰므로
 * 여기서도 폭은 부모가 정한다.
 */
export function MenuItem({
  icon,
  destructive = false,
  disabled = false,
  className,
  children,
  ...buttonProps
}: MenuItemProps) {
  return (
    <button
      type="button"
      role="menuitem"
      disabled={disabled}
      className={cn(
        'text-body-lg flex h-10 w-full cursor-pointer items-center gap-2 px-4 text-left disabled:cursor-not-allowed',
        disabled ? 'text-text-disabled' : destructive ? 'text-text-error' : 'text-text-default',
        FOCUS_RING_INSET,
        className,
      )}
      {...buttonProps}
    >
      {icon ? <Icon name={icon} size={20} /> : null}
      {children}
    </button>
  )
}

export type MenuProps = {
  /** 스크린리더가 읽을 메뉴 이름. 보통 이 메뉴를 연 버튼의 이름과 같다. */
  label: string
  children: ReactNode
} & Omit<HTMLAttributes<HTMLDivElement>, 'children'>

/**
 * design.pen: Menu
 *
 * width 200 / cornerRadius 12 / padding [8,0] / fill background-surface
 * stroke border-default 1 / shadow offset (0,4) blur 12
 *
 * 열고 닫기와 포커스 이동은 앱에서 붙인다. 이 컴포넌트는 떠 있는 패널 자체만 담당한다.
 */
export function Menu({ label, className, children, ...divProps }: MenuProps) {
  return (
    <div
      role="menu"
      aria-label={label}
      className={cn(
        'border-border-default bg-background-surface flex w-50 flex-col rounded-md border py-2',
        'shadow-[0_4px_12px_var(--color-shadow-default)]',
        className,
      )}
      {...divProps}
    >
      {children}
    </div>
  )
}
