import type { InputHTMLAttributes, ReactNode } from 'react'

import { cn } from '../cn'

export type CheckboxProps = {
  /** design.pen 의 `CB Indeterminate *`. checked 보다 우선한다. */
  indeterminate?: boolean
  invalid?: boolean
  children: ReactNode
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'children'>

/**
 * design.pen: CB Unchecked/Checked/Indeterminate × Default/Disabled/Error (9종)
 *
 * Box 20×20 / cornerRadius 5 / strokeWidth 1.5 / gap 8 / 라벨 body-md
 * 체크 표시는 시안의 path 를 그대로 옮겼다: `M5 10.5l3.5 3.5 6.5-7.5`
 *
 * 네이티브 input 을 숨겨서 쓰기 때문에 키보드 조작·폼 전송·스크린리더가 그대로 동작하고,
 * 체크 상태는 peer-checked 로 CSS 가 처리해서 비제어로도 쓸 수 있다.
 *
 * NOTE: cornerRadius 5 는 radius 토큰(8/12/16/24)에 없는 raw 값이다.
 */
export function Checkbox({
  indeterminate = false,
  invalid = false,
  disabled = false,
  className,
  children,
  ...inputProps
}: CheckboxProps) {
  /* checked 든 indeterminate 든 면은 brand 로 차고, 그때 보더는 사라진다.
     단 error 는 어느 상태에서도 보더를 유지한다. */
  const border = invalid
    ? 'border-border-error'
    : disabled
      ? 'border-border-disabled peer-checked:border-transparent'
      : 'border-border-default peer-checked:border-transparent'

  const fill = disabled
    ? 'bg-background-disabled'
    : indeterminate
      ? 'bg-background-brand'
      : 'bg-transparent peer-checked:bg-background-brand'

  /* 체크 표시는 currentColor 로 그린다. peer 변형은 형제에만 걸리므로 svg 가 아니라
     박스의 글자색을 바꿔서 보이고/숨긴다. */
  const mark = indeterminate
    ? disabled
      ? 'text-text-disabled'
      : 'text-text-on-brand'
    : disabled
      ? 'text-transparent peer-checked:text-text-disabled'
      : 'text-transparent peer-checked:text-text-on-brand'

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
        disabled={disabled}
        aria-invalid={invalid || undefined}
        aria-checked={indeterminate ? 'mixed' : undefined}
        ref={(node) => {
          if (node) node.indeterminate = indeterminate
        }}
        className="peer sr-only"
        {...inputProps}
      />
      <span
        aria-hidden
        className={cn(
          'grid size-5 shrink-0 place-items-center rounded-[5px] border-[1.5px]',
          'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-border-brand',
          border,
          fill,
          mark,
        )}
      >
        {indeterminate ? (
          <span className="h-0.5 w-2.5 rounded-[1px] bg-current" />
        ) : (
          <svg viewBox="0 0 20 20" className="size-5" fill="none">
            <path
              d="M5 10.5l3.5 3.5 6.5-7.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </span>
      <span className={cn('text-body-md', disabled ? 'text-text-disabled' : 'text-text-default')}>
        {children}
      </span>
    </label>
  )
}
