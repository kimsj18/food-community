import type { ReactNode } from 'react'
import { useId } from 'react'

import { cn } from '@/design-system/cn'

export type FieldProps = {
  label: string
  /** 라벨과 에러를 연결받을 컨트롤. id 를 받아 렌더한다. */
  children: (ids: { id: string; describedBy?: string }) => ReactNode
  error?: string
  className?: string
}

/**
 * design.pen: `09 Register Error (Warm) > Form Wrapper` 의 반복 구조.
 *
 * vertical / gap 8 / 라벨 label-lg text-default / 에러 label-md text-error
 *
 * 시안에는 라벨과 입력이 그냥 위아래로 놓여 있을 뿐이지만, 코드에서는 htmlFor 와
 * aria-describedby 로 묶어야 스크린리더가 어떤 필드의 오류인지 읽을 수 있다.
 * 그래서 children 을 함수로 받아 id 를 내려준다.
 */
export function Field({ label, children, error, className }: FieldProps) {
  const id = useId()
  const errorId = `${id}-error`

  return (
    <div className={cn('flex w-full flex-col gap-2', className)}>
      <label htmlFor={id} className="text-label-lg text-text-default">
        {label}
      </label>
      {children({ id, describedBy: error ? errorId : undefined })}
      {error ? (
        <p id={errorId} role="alert" className="text-label-md text-text-error">
          {error}
        </p>
      ) : null}
    </div>
  )
}
