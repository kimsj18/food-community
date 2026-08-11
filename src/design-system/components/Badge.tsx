import type { HTMLAttributes, ReactNode } from 'react'

import { cn } from '../cn'

export type BadgeTone = 'neutral' | 'success' | 'error' | 'info' | 'warning'

export type BadgeProps = {
  tone?: BadgeTone
  children: ReactNode
} & Omit<HTMLAttributes<HTMLSpanElement>, 'children'>

/**
 * NOTE: status 배지의 면이 background 토큰이 아니라 `color-border-*` 를 쓴다.
 * design.pen 이 그렇게 되어 있어 그대로 옮겼다. 의도한 것이 아니라면 디자인 파일에서
 * 배경용 토큰을 새로 만들거나 `color-background-*` 로 바꿔야 한다.
 *
 * 함께 확인할 것: text-on-brand(#FFFDF8) 를 warning(#D97706) 위에 얹으면 12px 텍스트
 * 기준 WCAG AA(4.5:1)에 못 미친다. a11y 애드온이 이 조합을 잡아낸다.
 */
const TONE: Record<BadgeTone, string> = {
  neutral: 'bg-background-muted text-text-default',
  success: 'bg-border-success text-text-on-brand',
  error: 'bg-border-error text-text-on-brand',
  info: 'bg-border-info text-text-on-brand',
  warning: 'bg-border-warning text-text-on-brand',
}

/**
 * design.pen: Badge Neutral / Success / Error / Info / Warning
 * height 20 / padding [0,8] / cornerRadius 10(=pill) / label-md
 */
export function Badge({ tone = 'neutral', className, children, ...spanProps }: BadgeProps) {
  return (
    <span
      className={cn(
        'text-label-md inline-flex h-5 items-center justify-center rounded-full px-2',
        TONE[tone],
        className,
      )}
      {...spanProps}
    >
      {children}
    </span>
  )
}
