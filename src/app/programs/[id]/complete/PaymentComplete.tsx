import Link from 'next/link'

import { cn } from '@/design-system/cn'
import { Icon } from '@/design-system/Icon'
import { FOCUS_RING } from '@/design-system/components/focus'

import { PageHeader, PageShell, READING } from '../../../_components'
import { formatPrice, type Receipt } from '../../../_data/programs'

export type PaymentCompleteProps = {
  receipt: Receipt
}

/**
 * design.pen: `19 Payment Complete`
 *
 * Nav Bar("결제 완료", 좌우 버튼 모두 opacity 0) → Center Content 500
 * (체크 원 80 + 완료 제목 heading-lg + 설명 body-md)
 * → Receipt Wrapper(pad [0,16,16,16]) → Receipt Card(라벨/값 5줄, 전부 label-md)
 * → Bottom Actions(상단 보더 + 홈으로 48)
 *
 * 좌우 내비 버튼이 둘 다 꺼져 있다. 결제가 끝난 화면이라 되돌아갈 곳이 없다는 뜻으로
 * 읽고, 뒤로가기 없이 제목만 둔다. 나가는 길은 아래 "홈으로" 하나다.
 *
 * Center Content 의 height 500 은 360×882 프레임에서 남는 자리를 채운 값이다.
 * 고정 높이로 옮기면 작은 화면에서 영수증이 밀려 나가므로, 남는 세로를 차지하는
 * flex-1 로 옮겼다. 시안의 justify/align center 는 그대로다.
 *
 * 결제 수단과 주문번호는 상품이 아니라 주문에 붙는 값이라 Receipt 로 따로 받는다.
 */
export function PaymentComplete({ receipt }: PaymentCompleteProps) {
  const rows: Array<[string, string]> = [
    ['상품명', receipt.programTitle],
    ['일시', receipt.schedule],
    ['결제 금액', formatPrice(receipt.price)],
    ['결제 수단', receipt.method],
    ['주문번호', receipt.orderId],
  ]

  return (
    <PageShell activeIndex={0} tabBar={false} width={READING} className="flex flex-col pb-24 md:pb-0">
      {/* 시안 Nav Bar 는 좌우 버튼을 둘 다 opacity 0 으로 껐다. 제목만 남는다. */}
      <PageHeader title="결제 완료" className="-mx-4 md:mx-0 md:pt-8 md:pb-4" />

      {/* Center Content gap 16 / pad [32,16] / 가운데 정렬. 시안 height 500 대신 남는 세로를 채운다. */}
      <section className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-8 text-center">
        {/* Check Circle 80 원 / fill background-brand-subtle / 체크 아이콘 24 text-brand */}
        <div className="bg-background-brand-subtle text-text-brand flex size-20 items-center justify-center rounded-full">
          <Icon name="check" size={24} />
        </div>

        <h1 className="text-heading-lg text-text-default">결제가 완료되었습니다</h1>
        <p className="text-body-md text-text-secondary">소모임 참여가 확정되었습니다</p>
      </section>

      {/* Receipt Wrapper pad [0,16,16,16] — 좌우 16 은 컨테이너가 준다. */}
      <div className="pb-4">
        {/* Receipt Card — surface / radius 12 / 보더 1 border-subtle / 그림자 0 2 8 shadow-default */}
        <dl className="bg-background-surface border-border-subtle flex flex-col gap-4 rounded-md border p-4 shadow-[0_2px_8px_var(--color-shadow-default)]">
          {rows.map(([label, value]) => (
            <div key={label} className="flex items-center justify-between gap-4">
              {/* 영수증은 라벨도 값도 전부 label-md(12/400)다. 값만 색이 진하다. */}
              <dt className="text-label-md text-text-secondary shrink-0">{label}</dt>
              <dd className="text-label-md text-text-default min-w-0 truncate text-right">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Bottom Actions — fill surface / 상단 보더 1 / pad [12,16,24,16] / gap 12.
          상세와 같은 규칙으로 모바일에서는 하단 고정, md 부터는 흐름 안에 둔다. */}
      <div className="bg-background-surface border-border-subtle fixed inset-x-0 bottom-0 z-10 border-t px-4 pt-3 pb-6 md:static md:mt-4 md:px-0 md:pb-3">
        <div className="mx-auto w-full max-w-180">
          {/*
            Btn Primary 48 이지만 <button> 이 아니라 링크다. 누르면 홈으로 이동하는 것이
            전부라, 버튼으로 만들면 router.push 를 부르려고 이 화면 전체가 클라이언트
            컴포넌트가 된다. 모양은 Button 의 primary/md 와 같은 토큰으로 맞춘다.
          */}
          <Link
            href="/"
            className={cn(
              'text-label-lg bg-background-brand text-text-on-brand rounded-control flex h-12 w-full items-center justify-center gap-2 px-4',
              FOCUS_RING,
            )}
          >
            홈으로
          </Link>
        </div>
      </div>
    </PageShell>
  )
}
