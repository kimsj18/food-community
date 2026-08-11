import type { InputHTMLAttributes, ReactNode } from 'react'

import { cn } from '../cn'

export type SwitchProps = {
  children: ReactNode
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'children'>

/**
 * design.pen: Switch Off/On × Default/Disabled
 *
 * Track 40×20 / cornerRadius 10(=pill) / padding 2 / Thumb 16×16
 * 켜지면 시안이 justifyContent 를 end 로 바꾼다. 여기서도 같은 방식으로 옮겼다.
 *
 * NOTE: 트랙과 썸 색에 semantic 이 아니라 primitive 가 새어 있다.
 * off track = $color-neutral-300, on+disabled track = $color-neutral-400,
 * off+disabled thumb = $color-neutral-300. 대응하는 background 토큰이 없어서 그런 것으로
 * 보이며, 시안 그대로 옮겼다.
 */
export function Switch({ disabled = false, className, children, ...inputProps }: SwitchProps) {
  return (
    <label
      className={cn(
        'inline-flex items-center gap-2',
        disabled ? 'cursor-not-allowed' : 'cursor-pointer',
        className,
      )}
    >
      <input
        type="checkbox"
        role="switch"
        disabled={disabled}
        className="peer sr-only"
        {...inputProps}
      />
      <span
        aria-hidden
        className={cn(
          'flex h-5 w-10 shrink-0 items-center justify-start rounded-full p-0.5 peer-checked:justify-end',
          'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-border-brand',
          /* 썸도 currentColor 로 그린다. peer 변형이 형제에만 걸리기 때문. */
          disabled
            ? 'bg-background-disabled text-neutral-300 peer-checked:bg-neutral-400 peer-checked:text-background-surface'
            : 'bg-neutral-300 text-background-surface peer-checked:bg-background-brand',
        )}
      >
        <span className="size-4 rounded-full bg-current" />
      </span>
      <span className={cn('text-body-md', disabled ? 'text-text-disabled' : 'text-text-default')}>
        {children}
      </span>
    </label>
  )
}
