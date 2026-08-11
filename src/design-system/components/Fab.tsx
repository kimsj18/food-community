import type { ButtonHTMLAttributes } from 'react'

import { cn } from '../cn'
import { Icon } from '../Icon'
import type { IconName } from '../icons'
import { FOCUS_RING } from './focus'

export type FabProps = {
  /** 시안은 plus. */
  icon?: IconName
  /** 아이콘만 있는 버튼이라 스크린리더 이름이 반드시 필요하다. */
  label: string
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>

/**
 * design.pen: `07 Main Page (Warm) > FAB`
 *
 * 재사용 컴포넌트로 등록돼 있지는 않고 메인 화면 안에만 있지만, 토큰은 전부 DS 것을
 * 쓰고 있어서 같이 옮겼다. 시안에서는 화면 우하단에 absolute 로 놓여 있다.
 *
 * 52×52 / cornerRadius 26(=원) / fill background-brand / plus 아이콘 24 text-on-brand
 * shadow: offset (0,4) blur 12, $color-shadow-brand
 *
 * IconButton 과는 다른 컴포넌트다. IconButton 은 48이고 그림자가 없다. 그리고 그림자
 * 색이 다른 컴포넌트들이 쓰는 shadow-default 가 아니라 shadow-brand 다.
 */
export function Fab({ icon = 'plus', label, className, ...buttonProps }: FabProps) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(
        'bg-background-brand text-text-on-brand inline-flex size-13 cursor-pointer items-center justify-center rounded-full',
        'shadow-[0_4px_12px_var(--color-shadow-brand)]',
        FOCUS_RING,
        className,
      )}
      {...buttonProps}
    >
      <Icon name={icon} size={24} />
    </button>
  )
}
