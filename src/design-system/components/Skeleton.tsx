import type { CSSProperties, HTMLAttributes } from 'react'

import { cn } from '../cn'

export type SkeletonShape = 'text' | 'rect' | 'circle'

export type SkeletonProps = {
  shape?: SkeletonShape
  /** design.pen 의 기본 치수를 덮어쓴다. 실제 화면에서는 채울 영역에 맞춘다. */
  width?: number | string
  height?: number | string
} & Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'style'>

/** design.pen: Skeleton Text (200×14, r4) / Rect (160×100, r8) / Circle (48×48) */
const PRESET: Record<SkeletonShape, { className: string; style: CSSProperties }> = {
  /* NOTE: r4 는 radius 토큰(8/12/16/24)에 없는 raw 값이다. */
  text: { className: 'rounded-[4px]', style: { width: 200, height: 14 } },
  rect: { className: 'rounded-sm', style: { width: 160, height: 100 } },
  circle: { className: 'rounded-full', style: { width: 48, height: 48 } },
}

/**
 * 셋 다 면은 $color-background-muted.
 *
 * 애니메이션은 정적 시안에 표현할 수 없어 design.pen 에 없지만, 스켈레톤은
 * 움직이지 않으면 로딩으로 읽히지 않으므로 여기서 붙인다.
 */
export function Skeleton({
  shape = 'text',
  width,
  height,
  className,
  ...divProps
}: SkeletonProps) {
  const { className: shapeClass, style } = PRESET[shape]

  return (
    <div
      aria-hidden
      className={cn('bg-background-muted animate-pulse', shapeClass, className)}
      style={{
        ...style,
        ...(width === undefined ? null : { width }),
        ...(height === undefined ? null : { height }),
      }}
      {...divProps}
    />
  )
}
