'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { Icon } from '@/design-system/Icon'
import { Badge, Button } from '@/design-system/components'

import { PageHeader, PageShell, READING } from '../../_components'
import type { Program } from '../../_data/programs'
import { PaymentSheet } from './PaymentSheet'

export type ProgramDetailProps = {
  program: Program
}

/**
 * design.pen: `18 Banner Detail Page` + `18-1 Banner Detail + Sheet`
 *
 * Nav Bar("상품 상세", 우측 버튼 opacity 0) → Hero Image 240
 * → Product Content(gap 20 / pad [24,16,16,16]: 배지 · 제목 · 설명 · 구분선 · 정보 3줄)
 * → Section Divider 8 (background 이 아니라 border-subtle 을 면으로 쓰는 두꺼운 띠)
 * → Price Section(gap 12 / pad [24,16]) → Bottom Action(상단 보더 + Pay Button 48)
 *
 * 상세는 본문이 주인공이라 데스크톱에서도 720 에서 멈춘다(READING). 맛집 상세와 같다.
 *
 * Bottom Action 은 시안에서 화면 맨 아래 한 번 나오지만, 모바일에서 스크롤을 끝까지
 * 내려야 결제 버튼이 보이면 상품 화면으로 쓸 수 없다. 모바일에서는 하단에 고정하고
 * md 부터는 흐름 안에 둔다 — 시안에 없는 규칙이라 여기 적어 둔다.
 *
 * 결제는 아직 붙일 PG 도 BFF 도 없다. 시트에서 확인을 누르면 완료 화면으로 넘긴다.
 */
export function ProgramDetail({ program }: ProgramDetailProps) {
  const router = useRouter()
  const [sheetOpen, setSheetOpen] = useState(false)
  const [paying, setPaying] = useState(false)

  function confirmPayment() {
    setPaying(true)
    /* NOTE: 결제 연동이 없다. 주문을 만드는 BFF 가 생기면 여기서 POST 하고
       응답의 주문번호로 완료 화면을 연다. 지금은 화면 전환만 한다. */
    router.push(`/programs/${program.id}/complete`)
  }

  /* Info Section — 아이콘만 24(참여)와 16(일시·장소)으로 갈린다. 시안 그대로다. */
  const info: Array<{ icon: 'calendar' | 'home' | 'user'; size: 16 | 24; label: string; value: string }> = [
    { icon: 'calendar', size: 16, label: '일시', value: program.schedule },
    { icon: 'home', size: 16, label: '장소', value: program.location },
    {
      icon: 'user',
      size: 24,
      label: '참여',
      value: `${program.participants} / ${program.capacity}명`,
    },
  ]

  return (
    <PageShell activeIndex={0} tabBar={false} width={READING} className="pb-24 md:pb-0">
      {/* 시안 Nav Bar 는 우측 버튼만 opacity 0 으로 껐다. */}
      <PageHeader title="상품 상세" backHref="/" className="-mx-4 md:mx-0 md:pt-8 md:pb-4" />

      {/* Hero Image 240. 시안은 화면 폭을 꽉 채운다. 데스크톱에서는 컨테이너 안에서 둥글어진다. */}
      <div className="bg-background-muted -mx-4 h-60 md:mx-0 md:h-90 md:overflow-hidden md:rounded-lg">
        {/* eslint-disable-next-line @next/next/no-img-element --
            public/ 안의 정적 파일이라 next/image 로 바꿔도 되지만, 사진 출처가
            BFF 로 옮겨가면 PlaceDetail 과 같은 사정이 된다. 같은 방식으로 맞춘다. */}
        <img
          src={program.heroImageUrl}
          alt={`${program.title} 사진`}
          className="size-full object-cover"
        />
      </div>

      {/* Product Content pad [24,16,16,16] / gap 20 — 좌우 16 은 컨테이너가 준다. */}
      <section className="flex flex-col gap-5 pt-6 pb-4">
        <div className="flex">
          <Badge tone="success">{program.status}</Badge>
        </div>

        <h1 className="text-heading-lg text-text-default">{program.title}</h1>

        {/* lineHeight 1.6 은 타입 스타일 밖의 값이다. 08 상세 본문의 1.7 을 body-md 의
            1.4 로 옮겼던 것과 같은 사정이라 여기서도 body-md 로 옮긴다 — DESIGN_FINDINGS 참고. */}
        <p className="text-body-md text-text-secondary">{program.description}</p>

        <hr className="border-border-subtle border-t" />

        {/* Info Section gap 16, 각 줄 gap 12 */}
        <dl className="flex flex-col gap-4">
          {info.map((row) => (
            <div key={row.label} className="flex items-center gap-3">
              <span aria-hidden className="text-text-brand flex shrink-0">
                <Icon name={row.icon} size={row.size} />
              </span>
              {/* 라벨 폭 32 고정. 값의 왼쪽 끝이 세 줄 모두 같은 자리에 온다. */}
              <dt className="text-body-md text-text-secondary w-8 shrink-0">{row.label}</dt>
              <dd className="text-body-md text-text-default min-w-0">{row.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Section Divider — 높이 8 의 띠다. 색은 border-subtle 이지만 선이 아니라 면이다. */}
      <div
        aria-hidden
        className="bg-border-subtle -mx-4 h-2 md:mx-0 md:rounded-full"
        data-testid="section-divider"
      />

      {/* Price Section pad [24,16] / gap 12 */}
      <section className="flex flex-col gap-3 py-6">
        <h2 className="text-heading-sm text-text-default">참가비</h2>
        {/* 값과 단위의 baseline 이 아니라 아래가 맞는다(시안 alignItems end). */}
        <p className="flex items-end gap-2">
          <span className="text-heading-lg text-text-default">
            {program.price.toLocaleString('ko-KR')}
          </span>
          <span className="text-body-md text-text-secondary">원</span>
        </p>
      </section>

      {/* Bottom Action — fill surface / 상단 보더 1 / pad [12,16,24,16].
          모바일에서는 하단 고정, md 부터는 흐름 안으로 돌아와 컨테이너 폭에 맞춘다. */}
      <div className="bg-background-surface border-border-subtle fixed inset-x-0 bottom-0 z-10 border-t px-4 pt-3 pb-6 md:static md:mt-4 md:px-0 md:pb-3">
        <div className="mx-auto w-full max-w-180">
          <Button
            className="h-12 w-full"
            onClick={() => setSheetOpen(true)}
            data-testid="open-payment-sheet"
          >
            결제하기
          </Button>
        </div>
      </div>

      {sheetOpen ? (
        <PaymentSheet
          program={program}
          pending={paying}
          onConfirm={confirmPayment}
          onClose={() => setSheetOpen(false)}
        />
      ) : null}
    </PageShell>
  )
}
