import type { TextareaHTMLAttributes } from 'react'

import { cn } from '../cn'
import { FIELD_FOCUS } from './focus'
import { FIELD_CONTROL, fieldSurface } from './TextField'

export type TextAreaProps = {
  invalid?: boolean
  /** @internal 문서용 강제 포커스. TextField 의 previewFocus 와 같다. */
  previewFocus?: boolean
} & TextareaHTMLAttributes<HTMLTextAreaElement>

/**
 * design.pen: TA Default / Focused / Disabled / Error
 * height 96 / padding [12,16] / cornerRadius 10 / body-lg / clip
 */
export function TextArea({
  invalid = false,
  disabled = false,
  previewFocus = false,
  className,
  ...textareaProps
}: TextAreaProps) {
  return (
    <div
      data-focus={previewFocus || undefined}
      className={cn(
        'flex h-24 w-full flex-col overflow-hidden rounded-control px-4 py-3 outline-1 -outline-offset-1',
        fieldSurface(invalid, disabled),
        FIELD_FOCUS,
        className,
      )}
    >
      <textarea
        aria-invalid={invalid || undefined}
        disabled={disabled}
        className={cn(FIELD_CONTROL, 'h-full resize-none')}
        {...textareaProps}
      />
    </div>
  )
}
