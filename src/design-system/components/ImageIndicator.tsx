import type { HTMLAttributes } from 'react'

import { cn } from '../cn'

export type ImageIndicatorProps = {
  count: number
  activeIndex: number
  /** 생략하면 "이미지 n / 전체" 로 읽힌다. */
  label?: string
} & Omit<HTMLAttributes<HTMLDivElement>, 'children'>

/**
 * design.pen: `08 Detail Page (Warm) > Image Indicator`
 *
 * 재사용 컴포넌트는 아니지만 `color-indicator-inactive` 세만틱 토큰의 유일한 소비자다.
 * 이 컴포넌트를 옮기지 않으면 그 토큰이 쓰이는 데 없이 붕 뜬다.
 *
 * cornerRadius 12 / fill background-overlay / gap 6 / padding [6,12]
 * Dot 6×6 — 현재 장 $color-text-brand, 나머지 $color-indicator-inactive
 *
 * 시안에서는 히어로 이미지 위에 absolute 로 얹혀 있다. 위치는 쓰는 쪽에서 정한다.
 */
export function ImageIndicator({
  count,
  activeIndex,
  label,
  className,
  ...divProps
}: ImageIndicatorProps) {
  return (
    <div
      role="img"
      aria-label={label ?? `이미지 ${activeIndex + 1} / ${count}`}
      className={cn(
        'bg-background-overlay inline-flex items-center gap-1.5 rounded-md px-3 py-1.5',
        className,
      )}
      {...divProps}
    >
      {Array.from({ length: count }, (_, index) => (
        <span
          key={index}
          className={cn(
            'size-1.5 rounded-full',
            index === activeIndex ? 'bg-text-brand' : 'bg-indicator-inactive',
          )}
        />
      ))}
    </div>
  )
}
