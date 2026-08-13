import Link from 'next/link'

import { cn } from '@/design-system/cn'
import { FOCUS_RING } from '@/design-system/components/focus'

import type { Program } from '../_data/programs'

export type PromoBannerProps = {
  program: Program
  className?: string
}

/**
 * design.pen: `17 Main Page + Banner > Banner Section > Banner Card`
 *
 * Card 160 고정 / fill background-brand / radius 12 / clip
 * ├ Banner Image 140 고정폭 × fill 높이 (image fill, mode fill)
 * └ Text Area fill / vertical / gap 8 / padding 16 / justify center
 *    ├ Badge   label-lg, text-on-brand, opacity 0.7
 *    ├ Title   16/600, lineHeight 1.3, fill_container(두 줄)
 *    └ Desc    label-md, text-on-brand, opacity 0.8
 *
 * 시안에 링크는 없다. 배너는 상품 상세로 가는 입구라서(01-delta.txt "상단 배너 ->
 * 강연/모임 결제 상품으로 활용") 카드 전체를 상세 링크로 감쌌다.
 *
 * 이미지 폭 140 만 고정이고 나머지는 늘어난다. 데스크톱에서 배너가 컨테이너 폭을
 * 꽉 채우면 140 짜리 사진이 너무 왼쪽에 몰려서, md 부터는 사진도 같이 넓어진다.
 * 시안에 데스크톱이 없어 근거가 없는 구간이라 규칙만 단순하게 뒀다.
 */
export function PromoBanner({ program, className }: PromoBannerProps) {
  return (
    <Link
      href={`/programs/${program.id}`}
      className={cn('block rounded-md', FOCUS_RING, className)}
      data-promo-banner={program.id}
    >
      <article className="bg-background-brand flex h-40 overflow-hidden rounded-md">
        {/* eslint-disable-next-line @next/next/no-img-element --
            시안의 Banner Image 는 프레임의 image fill 이다. 고정 140 폭 안에서
            잘라 채우는 장식 이미지라 alt 를 비운다 — 제목이 바로 옆에 있다. */}
        <img
          src={program.bannerImageUrl}
          alt=""
          className="h-full w-35 shrink-0 object-cover md:w-60"
        />

        <div className="flex min-w-0 flex-1 flex-col justify-center gap-2 p-4">
          {/* 시안은 Badge 컴포넌트가 아니라 opacity 0.7 의 raw 텍스트다. 브랜드 면 위라
              배지의 색 조합(면=border 토큰)을 쓸 수 없어 그대로 옮겼다. */}
          <p className="text-label-lg text-text-on-brand opacity-70">{program.status}</p>

          {/* whitespace-pre-line: 시안 제목이 "구로 맛집 탐방\n소모임" 으로 줄바꿈을 품는다.
              leading-[1.3] 은 타입 스타일 밖의 값이다 — DESIGN_FINDINGS 참고. */}
          <h2 className="text-heading-sm text-text-on-brand leading-[1.3] whitespace-pre-line">
            {program.bannerTitle}
          </h2>

          <p className="text-label-md text-text-on-brand opacity-80">{program.bannerCaption}</p>
        </div>
      </article>
    </Link>
  )
}
