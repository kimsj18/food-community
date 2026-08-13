'use client'

import { useState } from 'react'

import { Button, EmptyState, TabNavigation } from '@/design-system/components'

import { CANCELLATIONS, PAYMENTS } from '../_data/programs'
import { MyPlaceList } from './MyPlaceList'
import { OrderCard } from './OrderCard'

const TABS = ['내 글', '결제 내역', '취소 내역']

/**
 * design.pen: `20 My Page + Payment` / `21 My Page + Cancel History` 의 Tab Nav 와 그 아래 목록.
 *
 * 11 My Page 에는 탭이 없고 내 글만 있었다. 20·21 이 같은 자리에 Tab Navigation 을
 * 넣어 세 갈래로 나눈 것이라, 기존 MyPlaceList 를 첫 탭에 그대로 넣는다.
 *
 * 탭 상태를 주소에 담지 않는다. 시안에 탭별 주소가 없고, 세 탭 모두 같은
 * "마이페이지" 제목 아래의 같은 화면이라 뒤로가기가 탭을 되짚을 이유가 없다.
 *
 * 결제·취소 내역은 아직 BFF 가 없다. 값은 `_data/programs.ts` 에서 온다.
 */
export function MyPageTabs() {
  const [tab, setTab] = useState(0)

  return (
    <>
      {/* Tab Nav 는 화면 폭을 꽉 채운다. 컨테이너 padding 은 감싸는 div 로 상쇄한다 —
          TabNavigation 자신이 w-full 이라 여기에 폭 클래스를 얹으면 cn() 이
          tailwind-merge 를 쓰지 않아 둘 중 무엇이 이길지 CSS 순서에 달린다. */}
      <div className="-mx-4 md:-mx-6">
        <TabNavigation
          items={TABS}
          activeIndex={tab}
          onSelect={setTab}
          aria-label="마이페이지 탭"
        />
      </div>

      {/* 시안은 탭마다 다른 프레임이라 목록이 하나씩만 있다. 안 보이는 탭은 그리지 않는다 —
          MyPlaceList 가 마운트될 때 BFF 를 부르므로, 숨겨 두면 안 여는 탭까지 요청이 나간다. */}
      {tab === 0 ? <MyPlaceList /> : null}
      {tab === 1 ? <PaymentHistory /> : null}
      {tab === 2 ? <CancelHistory /> : null}
    </>
  )
}

/**
 * design.pen: `20 My Page + Payment > Payment Section` — gap 12 / padding 16.
 *
 * 시안의 취소 버튼 라벨이 "버튼" 이다. Btn Secondary 컴포넌트의 기본 라벨이 그대로
 * 남은 자리라 보고 "결제 취소" 로 옮겼다 — DESIGN_FINDINGS 참고.
 */
function PaymentHistory() {
  if (PAYMENTS.length === 0) {
    return (
      <EmptyState
        icon="calendar"
        title="결제한 내역이 없어요"
        description="관심 있는 소모임에 참여해보세요."
      />
    )
  }

  return (
    <ul className="flex flex-col gap-3 py-4" data-testid="payment-list">
      {PAYMENTS.map((payment) => (
        <li key={payment.id} className="flex">
          <OrderCard
            className="w-full"
            title={payment.title}
            date={payment.paidAt}
            price={payment.price}
            status="결제완료"
            tone="paid"
            action={
              /* 시안 인스턴스가 height 를 36 으로 덮어쓴다(Btn 기본은 40).
                 NOTE: 취소를 처리할 BFF 가 없다. 시안에 있는 버튼이라 자리는 두되
                 아직 동작하지 않는다 — PlaceDetail 의 "삭제하기" 와 같은 상태다. */
              <Button variant="secondary" className="h-9 w-full">
                결제 취소
              </Button>
            }
          />
        </li>
      ))}
    </ul>
  )
}

/** design.pen: `21 My Page + Cancel History > Cancel Section` — 같은 규격에 버튼만 없다. */
function CancelHistory() {
  if (CANCELLATIONS.length === 0) {
    return (
      <EmptyState
        icon="close"
        title="취소한 내역이 없어요"
        description="결제를 취소하면 여기에 모입니다."
      />
    )
  }

  return (
    <ul className="flex flex-col gap-3 py-4" data-testid="cancel-list">
      {CANCELLATIONS.map((cancellation) => (
        <li key={cancellation.id} className="flex">
          <OrderCard
            className="w-full"
            title={cancellation.title}
            /* 시안은 날짜 뒤에 "취소" 를 붙인다. 결제일과 헷갈리지 않게 하는 말이다. */
            date={`${cancellation.cancelledAt} 취소`}
            price={cancellation.price}
            status="취소됨"
            tone="cancelled"
          />
        </li>
      ))}
    </ul>
  )
}
