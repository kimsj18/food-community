import type { HTMLAttributes, ReactNode } from 'react'

import { cn } from '../cn'
import { Icon } from '../Icon'
import type { IconName } from '../icons'

export type EmptyStateProps = {
  /** 시안은 search. 상황에 맞는 아이콘으로 바꾼다. */
  icon?: IconName
  title: ReactNode
  description?: ReactNode
  /** Button 들을 넣는다. 시안은 Secondary + Primary 두 개, gap 12. */
  children?: ReactNode
} & Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'children'>

/**
 * design.pen: Empty State
 *
 * padding 40 / gap 16 / 세로 / 가운데 정렬 / width fill_container
 * Visual 64×64 원(fill background-muted) + Title heading-sm + Description body-md
 */
export function EmptyState({
  icon = 'search',
  title,
  description,
  className,
  children,
  ...divProps
}: EmptyStateProps) {
  return (
    <div
      className={cn('flex w-full flex-col items-center gap-4 p-10', className)}
      {...divProps}
    >
      <div className="bg-background-muted text-text-tertiary flex size-16 items-center justify-center rounded-full">
        <Icon name={icon} size={24} />
      </div>
      <h3 className="text-heading-sm text-text-default text-center">{title}</h3>
      {description ? (
        <p className="text-body-md text-text-secondary text-center">{description}</p>
      ) : null}
      {children ? <div className="flex gap-3">{children}</div> : null}
    </div>
  )
}
