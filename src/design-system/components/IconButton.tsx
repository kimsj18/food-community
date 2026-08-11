import type { ButtonHTMLAttributes } from 'react'

import { cn } from '../cn'
import { Icon } from '../Icon'
import type { IconName } from '../icons'
import { FOCUS_RING } from './focus'

export type IconButtonVariant = 'ghost' | 'brand' | 'neutral'
/** design.pen 에 존재하는 두 크기. 48 은 `Icon Button *`, 32 는 FileItem 의 Delete 인스턴스. */
export type IconButtonSize = 48 | 32

export type IconButtonProps = {
  icon: IconName
  /** 아이콘만 있는 버튼이라 스크린리더 이름이 반드시 필요하다. */
  label: string
  variant?: IconButtonVariant
  size?: IconButtonSize
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>

const VARIANT: Record<IconButtonVariant, string> = {
  /** 면이 없다. 아이콘 색은 부모의 텍스트 색을 그대로 상속한다. */
  ghost: '',
  brand: 'bg-background-brand text-text-on-brand',
  neutral: 'bg-background-muted text-text-default',
}

/** cornerRadius 가 높이의 절반이라 완전한 원이다. */
const SIZE: Record<IconButtonSize, string> = {
  48: 'size-12',
  32: 'size-8',
}

/** design.pen: Icon Button Ghost / Brand / Neutral */
export function IconButton({
  icon,
  label,
  variant = 'ghost',
  size = 48,
  className,
  ...buttonProps
}: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(
        'inline-flex cursor-pointer items-center justify-center rounded-full disabled:cursor-not-allowed disabled:text-text-disabled',
        SIZE[size],
        VARIANT[variant],
        FOCUS_RING,
        className,
      )}
      {...buttonProps}
    >
      <Icon name={icon} size={size === 48 ? 24 : 20} />
    </button>
  )
}
