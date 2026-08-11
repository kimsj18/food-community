import type { HTMLAttributes, ReactNode } from 'react'

import { cn } from '../cn'
import { Icon } from '../Icon'
import type { IconName } from '../icons'
import { FOCUS_RING } from './focus'

export type ToastTone = 'success' | 'error' | 'info' | 'warning'

export type ToastProps = {
  tone?: ToastTone
  /** 넘기면 닫기 버튼이 생긴다. 시안에는 항상 있지만 자동으로 사라지는 토스트라면 생략한다. */
  onClose?: () => void
  children: ReactNode
} & Omit<HTMLAttributes<HTMLDivElement>, 'children'>

const TONE: Record<ToastTone, { border: string; icon: string; glyph: IconName }> = {
  success: { border: 'border-l-border-success', icon: 'text-text-success', glyph: 'check' },
  error: { border: 'border-l-border-error', icon: 'text-text-error', glyph: 'error' },
  info: { border: 'border-l-border-info', icon: 'text-text-info', glyph: 'info' },
  warning: { border: 'border-l-border-warning', icon: 'text-text-warning', glyph: 'warning' },
}

/**
 * design.pen: Toast Success / Error / Info / Warning
 *
 * padding [12,16] / gap 12 / cornerRadius 10 / fill background-surface
 * strokeWidth { left: 3 } 만 톤 색으로 — 나머지 세 변에는 보더가 없다.
 * shadow: offset (0,4) blur 12, $color-shadow-default
 */
export function Toast({ tone = 'info', onClose, className, children, ...divProps }: ToastProps) {
  const { border, icon, glyph } = TONE[tone]

  return (
    <div
      role="status"
      className={cn(
        'rounded-control bg-background-surface flex w-full items-center gap-3 border-l-[3px] px-4 py-3',
        'shadow-[0_4px_12px_var(--color-shadow-default)]',
        border,
        className,
      )}
      {...divProps}
    >
      <span className={cn('shrink-0', icon)}>
        <Icon name={glyph} size={20} />
      </span>
      <p className="text-body-md text-text-default min-w-0 flex-1">{children}</p>
      {onClose ? (
        <button
          type="button"
          onClick={onClose}
          aria-label="닫기"
          className={cn(
            'text-text-secondary shrink-0 cursor-pointer rounded-sm',
            FOCUS_RING,
          )}
        >
          <Icon name="close" size={20} />
        </button>
      ) : null}
    </div>
  )
}
