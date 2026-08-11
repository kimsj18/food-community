import type { InputHTMLAttributes, ReactNode } from 'react'

import { cn } from '../cn'

export type RadioProps = {
  children: ReactNode
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'children'>

/**
 * design.pen: Radio Unselected/Selected × Default/Disabled
 *
 * Circle 20×20 / cornerRadius 10(=원) / strokeWidth 1.5 / Dot 10×10 / gap 8 / 라벨 body-md
 *
 * NOTE: 선택된 원의 보더가 `color-border-brand` 가 아니라 `color-background-brand` 다.
 * 값은 같지만(#5E7A52) 시안 그대로 옮겼다.
 *
 * 같은 name 을 주면 브라우저가 그룹으로 묶어 화살표 키 이동까지 처리한다.
 */
export function Radio({ disabled = false, className, children, ...inputProps }: RadioProps) {
  return (
    <label
      className={cn(
        'inline-flex items-center gap-2',
        disabled ? 'cursor-not-allowed' : 'cursor-pointer',
        className,
      )}
    >
      <input type="radio" disabled={disabled} className="peer sr-only" {...inputProps} />
      <span
        aria-hidden
        className={cn(
          'grid size-5 shrink-0 place-items-center rounded-full border-[1.5px]',
          'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-border-brand',
          /* 점은 currentColor 로 그린다. peer 변형이 형제에만 걸려서 원의 글자색을 바꾼다. */
          disabled
            ? 'border-border-disabled text-transparent peer-checked:text-text-disabled'
            : 'border-border-default text-transparent peer-checked:border-background-brand peer-checked:text-background-brand',
        )}
      >
        <span className="size-2.5 rounded-full bg-current" />
      </span>
      <span className={cn('text-body-md', disabled ? 'text-text-disabled' : 'text-text-default')}>
        {children}
      </span>
    </label>
  )
}
