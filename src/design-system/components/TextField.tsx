import type { InputHTMLAttributes, ReactNode } from 'react'

import { cn } from '../cn'
import { FIELD_FOCUS } from './focus'

export type TextFieldProps = {
  /** design.pen 의 `TF * Error`. 보더만 error 로 바뀌고 면과 글자색은 그대로다. */
  invalid?: boolean
  /** 오른쪽 끝에 붙는 요소. 비밀번호 보기 토글 같은 것. */
  trailing?: ReactNode
  /**
   * @internal 문서용 강제 포커스. 실제로 포커스하지 않고 Focused 시안을 보여줄 때만 쓴다.
   * 프로덕션 코드에서는 쓰지 말 것 — 포커스는 :focus-within 이 알아서 처리한다.
   */
  previewFocus?: boolean
} & InputHTMLAttributes<HTMLInputElement>

/** height 40 / padding [0,16] / gap 8 / cornerRadius 10 / body-lg */
export const FIELD_SHELL =
  'flex h-10 w-full items-center gap-2 rounded-control px-4 outline-1 -outline-offset-1'

export function fieldSurface(invalid: boolean, disabled: boolean) {
  if (disabled) return 'bg-background-disabled outline-border-disabled'
  if (invalid) return 'bg-background-surface outline-border-error'
  return 'bg-background-surface outline-border-default'
}

/** placeholder 는 text-tertiary, 입력된 값은 text-default. */
export const FIELD_CONTROL =
  'text-body-lg text-text-default placeholder:text-text-tertiary w-full min-w-0 bg-transparent outline-none disabled:text-text-disabled disabled:placeholder:text-text-disabled disabled:cursor-not-allowed'

/**
 * design.pen: TF Text / TF Password × Default / Focused / Disabled / Error (8종)
 *
 * Focused 는 prop 이 아니다. 디자인 파일에서만 별도 컴포넌트일 뿐 실제로는 상태이므로
 * :focus-within 으로 구현했다.
 */
export function TextField({
  invalid = false,
  disabled = false,
  trailing,
  previewFocus = false,
  className,
  ...inputProps
}: TextFieldProps) {
  return (
    <div
      data-focus={previewFocus || undefined}
      className={cn(FIELD_SHELL, fieldSurface(invalid, disabled), FIELD_FOCUS, className)}
    >
      <input
        aria-invalid={invalid || undefined}
        disabled={disabled}
        className={FIELD_CONTROL}
        {...inputProps}
      />
      {trailing}
    </div>
  )
}
