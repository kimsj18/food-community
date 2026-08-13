import type { ReactNode } from 'react'

import { cn } from '@/design-system/cn'
import { Badge } from '@/design-system/components'

import { formatPrice } from '../_data/programs'

export type OrderCardProps = {
  title: string
  /** 날짜 줄. 취소 카드는 시안이 값 뒤에 "취소" 를 붙인다. */
  date: string
  price: number
  /** 배지 라벨. 시안: 결제 내역 "결제완료" / 취소 내역 "취소됨" */
  status: string
  /**
   * 시안의 두 상태.
   * - paid: 제목 text-default, 날짜 text-secondary, 금액 text-default, 성공 배지
   * - cancelled: 카드 전체 opacity 0.7, 한 단계씩 흐려지고 오류 배지
   */
  tone: 'paid' | 'cancelled'
  /** 카드 아래 버튼 줄. 취소 카드에는 없다. */
  action?: ReactNode
  className?: string
}

/**
 * design.pen: `20 My Page + Payment > Payment Section` 의 카드와
 * `21 My Page + Cancel History > Cancel Section` 의 카드.
 *
 * 카드 껍데기(surface / radius 12 / 보더 1 border-subtle / gap 12 / padding 16)와
 * 두 줄(제목+배지 / 날짜+금액)이 같고, 결제 카드에만 아래 버튼이 한 줄 더 붙는다.
 * 취소 카드는 여기에 opacity 0.7 과 한 단계 흐린 글자색이 더해진 것뿐이라
 * 두 시안을 한 컴포넌트의 tone 으로 합쳤다.
 *
 * DS 의 Card 를 쓰지 않는다. Card 는 이미지 영역이 있는 목록 카드고, 이건 이미지가
 * 없고 라벨↔값 두 줄로만 된 다른 물건이다.
 */
export function OrderCard({
  title,
  date,
  price,
  status,
  tone,
  action,
  className,
}: OrderCardProps) {
  const cancelled = tone === 'cancelled'

  return (
    <article
      className={cn(
        'bg-background-surface border-border-subtle flex flex-col gap-3 rounded-md border p-4',
        /* 시안은 취소 카드 프레임 전체에 opacity 0.7 을 준다. 지난 일이라는 표시다. */
        cancelled && 'opacity-70',
        className,
      )}
      data-order-card={tone}
    >
      <div className="flex items-center justify-between gap-2">
        {/* 제목 heading-sm. 취소 카드만 text-secondary 로 한 단계 물러난다. */}
        <h3
          className={cn(
            'text-heading-sm min-w-0 flex-1 truncate',
            cancelled ? 'text-text-secondary' : 'text-text-default',
          )}
        >
          {title}
        </h3>
        <Badge tone={cancelled ? 'error' : 'success'}>{status}</Badge>
      </div>

      <div className="flex items-center justify-between gap-2">
        {/* 날짜 label-md. 결제는 secondary, 취소는 한 단계 더 흐린 tertiary 다. */}
        <p className={cn('text-label-md', cancelled ? 'text-text-tertiary' : 'text-text-secondary')}>
          {date}
        </p>
        {/* 금액 label-lg. 취소는 secondary. */}
        <p className={cn('text-label-lg', cancelled ? 'text-text-secondary' : 'text-text-default')}>
          {formatPrice(price)}
        </p>
      </div>

      {action}
    </article>
  )
}
