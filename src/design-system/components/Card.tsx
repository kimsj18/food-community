import type { HTMLAttributes, ReactNode } from 'react'

import { cn } from '../cn'
import { Icon } from '../Icon'

export type CardProps = {
  title: ReactNode
  description?: ReactNode
  /**
   * 이미지 영역. 생략하면 시안의 플레이스홀더(background-muted + image 아이콘)가 나온다.
   * 실제 화면에서는 <img className="size-full object-cover" /> 를 넣는다.
   */
  media?: ReactNode
  /** 설명 아래에 붙는 것들. 배지, 메타 정보 등. */
  children?: ReactNode
} & Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'children'>

/**
 * design.pen: Card
 *
 * width 280 / cornerRadius 12 / clip / fill background-surface / stroke border-default 1
 * shadow: offset (0,2) blur 8, $color-shadow-default
 * Image Area height 160 (fill background-muted) + Content padding 16 gap 8
 */
export function Card({ title, description, media, className, children, ...divProps }: CardProps) {
  return (
    <div
      className={cn(
        'border-border-default bg-background-surface flex w-70 flex-col overflow-hidden rounded-md border',
        'shadow-[0_2px_8px_var(--color-shadow-default)]',
        className,
      )}
      {...divProps}
    >
      <div className="bg-background-muted text-text-tertiary flex h-40 items-center justify-center">
        {media ?? <Icon name="image" size={24} />}
      </div>
      <div className="flex flex-col gap-2 p-4">
        <h3 className="text-heading-sm text-text-default">{title}</h3>
        {description ? <p className="text-body-md text-text-secondary">{description}</p> : null}
        {children}
      </div>
    </div>
  )
}
