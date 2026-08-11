import type { ButtonHTMLAttributes, ReactNode } from 'react'

import { cn } from '../cn'
import { Icon } from '../Icon'
import type { IconName } from '../icons'
import { FOCUS_RING } from './focus'

export type ButtonVariant = 'primary' | 'secondary' | 'destructive'
export type ButtonSize = 'md' | 'sm'

export type ButtonProps = {
  variant?: ButtonVariant
  /**
   * md 는 `Btn *` 컴포넌트, sm 은 `Dropzone Default > Select Button` 인스턴스가
   * 덮어쓴 값(height 32, padding 12, radius 8, gap 6)에서 가져왔다.
   */
  size?: ButtonSize
  /** design.pen 의 `Btn * Loading`. 라벨 앞에 refresh 아이콘이 회전한다. */
  loading?: boolean
  /** 라벨 앞 아이콘. loading 중에는 스피너에 자리를 내준다. */
  startIcon?: IconName
  children: ReactNode
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>

/** height 40 / padding [0,16] / gap 8 / cornerRadius 10 */
const SIZE: Record<ButtonSize, string> = {
  md: 'h-10 gap-2 rounded-control px-4',
  sm: 'h-8 gap-1.5 rounded-sm px-3',
}

const VARIANT: Record<ButtonVariant, string> = {
  primary: 'bg-background-brand text-text-on-brand',
  /* NOTE: destructive 만 semantic 이 아니라 primitive($color-error-500)를 직접 쓴다.
     color-background-error 가 다크 테마 토큰을 가리키고 있어 쓸 수 없기 때문으로 보인다. */
  destructive: 'bg-error-500 text-text-on-brand',
  secondary: 'border border-border-default bg-background-surface text-text-default',
}

/** 세 variant 모두 같은 면으로 떨어진다. secondary 의 보더도 사라진다. */
const DISABLED = 'border-transparent bg-background-disabled text-text-disabled'

/**
 * design.pen: Btn Primary/Secondary/Destructive × Default/Disabled/Loading (9종)
 *
 * hover / pressed 상태는 design.pen 에 없다. 임의로 만들지 않고 비워뒀으므로
 * 디자인에서 확정되면 VARIANT 에 추가할 것.
 */
export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  startIcon,
  disabled = false,
  className,
  children,
  ...buttonProps
}: ButtonProps) {
  const iconSize = size === 'md' ? 20 : 16

  return (
    <button
      type="button"
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        'text-label-lg inline-flex cursor-pointer items-center justify-center disabled:cursor-not-allowed',
        SIZE[size],
        disabled ? DISABLED : VARIANT[variant],
        FOCUS_RING,
        className,
      )}
      {...buttonProps}
    >
      {loading ? (
        <Icon name="refresh" size={iconSize} className="animate-spin" />
      ) : startIcon ? (
        <Icon name={startIcon} size={iconSize} />
      ) : null}
      {children}
    </button>
  )
}
