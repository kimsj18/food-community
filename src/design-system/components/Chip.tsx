import type { ButtonHTMLAttributes, ReactNode } from 'react'

import { cn } from '../cn'
import { FOCUS_RING } from './focus'

export type ChipProps = {
  selected?: boolean
  children: ReactNode
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>

/**
 * design.pen: Chip Unselected/Selected × Default/Disabled
 * height 32 / padding [0,16] / gap 8 / cornerRadius 16(=pill) / label-lg
 *
 * 필터 칩이라 누를 때마다 켜고 끄는 토글이다. aria-pressed 로 상태를 노출한다.
 */
export function Chip({
  selected = false,
  disabled = false,
  className,
  children,
  ...buttonProps
}: ChipProps) {
  const surface = disabled
    ? selected
      ? 'bg-background-disabled text-text-disabled'
      : 'border border-border-disabled text-text-disabled'
    : selected
      ? 'bg-background-brand text-text-on-brand'
      : 'border border-border-default text-text-default'

  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      className={cn(
        'text-label-lg inline-flex h-8 cursor-pointer items-center justify-center gap-2 rounded-full px-4 disabled:cursor-not-allowed',
        surface,
        FOCUS_RING,
        className,
      )}
      {...buttonProps}
    >
      {children}
    </button>
  )
}
