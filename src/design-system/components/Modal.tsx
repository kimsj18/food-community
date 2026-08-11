'use client'

import { useId, type HTMLAttributes, type ReactNode } from 'react'

import { cn } from '../cn'
import { Icon } from '../Icon'
import { FOCUS_RING } from './focus'

export type ModalProps = {
  title: ReactNode
  /** 넘기면 헤더에 닫기 버튼이 생긴다. */
  onClose?: () => void
  /** 하단 버튼 줄. 시안은 Secondary "취소" + Primary "확인", 오른쪽 정렬 gap 12. */
  footer?: ReactNode
  children: ReactNode
} & Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'children'>

/**
 * design.pen: Modal
 *
 * width 300 / cornerRadius 16 / clip / fill background-surface
 * Header padding [16,20] gap 12 / Body padding [0,20,20,20] / Footer padding [0,20,20,20] gap 12
 *
 * 시안에는 그림자도 오버레이도 없다. 오버레이는 아래 ModalOverlay 로 따로 뒀다.
 * 마운트·닫기·포커스 트랩은 앱이 맡는다. 이 컴포넌트는 패널만 그린다.
 */
export function Modal({ title, onClose, footer, className, children, ...divProps }: ModalProps) {
  const titleId = useId()

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className={cn(
        'bg-background-surface flex w-75 flex-col overflow-hidden rounded-lg',
        className,
      )}
      {...divProps}
    >
      <div className="flex items-center gap-3 px-5 py-4">
        <h2 id={titleId} className="text-heading-sm text-text-default min-w-0 flex-1">
          {title}
        </h2>
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className={cn('text-text-secondary shrink-0 cursor-pointer rounded-sm', FOCUS_RING)}
          >
            <Icon name="close" size={16} />
          </button>
        ) : null}
      </div>
      <div className="text-body-md text-text-default flex flex-col px-5 pb-5">{children}</div>
      {footer ? <div className="flex justify-end gap-3 px-5 pb-5">{footer}</div> : null}
    </div>
  )
}

/**
 * design.pen 에 컴포넌트로 존재하지는 않지만 `color-background-overlay` 토큰이
 * 이 용도로 정의되어 있어서 같이 옮겼다. Modal / BottomSheet 를 감싸 쓴다.
 *
 * `z-50` 은 화면 전체를 덮으라고 붙였다. fixed 만으로는 부족하다 — z-index 가 auto 면
 * 같은 처지의 다른 positioned 요소와 DOM 순서로만 겨루기 때문에, 오버레이보다 뒤에 있는
 * 카드 이미지(`relative`)나 z-10 인 하단 네비·FAB 가 모달 위로 올라온다.
 */
export function ModalOverlay({ className, children, ...divProps }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'bg-background-overlay fixed inset-0 z-50 grid place-items-center p-4',
        className,
      )}
      {...divProps}
    >
      {children}
    </div>
  )
}
