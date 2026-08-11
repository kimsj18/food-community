import type { InputHTMLAttributes } from 'react'

import { cn } from '@/design-system/cn'
import { Icon } from '@/design-system/Icon'
import { FIELD_FOCUS } from '@/design-system/components/focus'

export type SearchBarProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>

/**
 * design.pen: `07 Main Page (Warm) > Search Wrapper > Search Bar`
 *
 * height 44 / padding [0,14] / gap 10 / fill background-surface / stroke border-default 1
 * cornerRadius 22 (= 높이의 절반이라 rounded-full 로 옮겼다)
 * search 아이콘 20 + placeholder body-md, 둘 다 text-tertiary
 *
 * DS 의 TextField 와 모양이 다르다(높이 40, radius 10, padding 16). 시안이 이 화면에서만
 * 쓰는 별도 모양이라 TextField 를 억지로 맞추지 않고 따로 옮겼다.
 * 포커스 표시는 필드와 같은 처리를 공유한다.
 */
export function SearchBar({ className, ...inputProps }: SearchBarProps) {
  return (
    <div
      className={cn(
        'bg-background-surface flex h-11 w-full items-center gap-2.5 rounded-full px-3.5',
        'outline-1 -outline-offset-1 outline-border-default',
        FIELD_FOCUS,
        className,
      )}
    >
      <span className="text-text-tertiary flex shrink-0">
        <Icon name="search" size={20} />
      </span>
      <input
        type="search"
        className="text-body-md text-text-default placeholder:text-text-tertiary w-full min-w-0 bg-transparent outline-none"
        {...inputProps}
      />
    </div>
  )
}
