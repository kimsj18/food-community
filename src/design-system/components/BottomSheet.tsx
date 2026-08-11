import type { HTMLAttributes, ReactNode } from 'react'

import { cn } from '../cn'

export type BottomSheetProps = {
  /** 스크린리더가 읽을 시트 이름. 시안에는 제목 텍스트가 없어서 prop 으로 받는다. */
  label: string
  children: ReactNode
} & Omit<HTMLAttributes<HTMLDivElement>, 'children'>

/**
 * design.pen: Bottom Sheet
 *
 * width fill_container / cornerRadius [16,16,0,0] / clip / fill background-surface
 * Handle Area padding [12,0] + Handle 40×4 r2 (fill border-default)
 * Content padding [4,20,20,20], MenuItem 들이 fill_container 로 들어간다.
 *
 * 화면 하단에 붙이는 것과 열고 닫는 애니메이션은 앱이 맡는다.
 */
export function BottomSheet({ label, className, children, ...divProps }: BottomSheetProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={label}
      className={cn(
        'bg-background-surface flex w-full flex-col overflow-hidden rounded-t-lg',
        className,
      )}
      {...divProps}
    >
      <div className="flex justify-center py-3">
        <span aria-hidden className="bg-border-default h-1 w-10 rounded-[2px]" />
      </div>
      <div className="flex flex-col px-5 pt-1 pb-5">{children}</div>
    </div>
  )
}
