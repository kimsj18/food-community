import Link from 'next/link'

import { cn } from '@/design-system/cn'
import { FOCUS_RING } from '@/design-system/components/focus'

import { PageHeader, PageShell, PromoBanner, RegisterFab, SearchBar } from './_components'
import { FEATURED_PROGRAM } from './_data/programs'
import { PlaceList } from './PlaceList'

/**
 * design.pen: `17 Main Page + Banner` (앞선 시안 `07 Main Page (Warm)` 의 갱신판)
 *
 * Header("동네맛집") → Greeting Section(pad [24,16,0,16] / gap 4)
 * → Banner Section(pad [0,16]) → Search Wrapper(pad [16,16,8,16])
 * → List Section(pad [8,16,16,16] / gap 12)
 * + 우하단 FAB + 하단 Bottom Nav. 최상위 프레임의 gap 은 0 이라 섹션 padding 이 간격의 전부다.
 *
 * 17 이 07 에 더한 것은 인사말과 검색창 사이의 Banner Section 하나다.
 *
 * 시안의 Top Navigation 인스턴스는 왼쪽 뒤로가기 버튼도 켜 두지만, 루트 화면이라
 * 돌아갈 곳이 없어 마이페이지 인스턴스처럼 자리만 비웠다. DESIGN_FINDINGS 참고.
 *
 * 카드는 모바일 1열 → sm 2열 → lg 3열 → xl 4열. 컨테이너는 1280 에서 멈춘다.
 */
export default function MainPage() {
  return (
    <PageShell activeIndex={0}>
      <PageHeader
        title="동네맛집"
        action={{ icon: 'more-vertical', label: '더보기' }}
        className="-mx-4 md:mx-0 md:pt-8"
      />

      {/* Greeting Section pad [24,16,0,16] / gap 8. 화면 제목은 위 Header 다.
          17 에서 두 줄 모두 raw DM Sans/DM Serif 에서 타입 스타일(body-md, heading-md)로
          정리됐다 — DESIGN_FINDINGS "화면이 DS 밖 폰트를 쓴다" 가 풀린 것이다. */}
      <section className="flex flex-col gap-2 pt-6">
        <p className="text-body-md text-text-secondary">안녕하세요</p>
        <p className="text-heading-md text-text-default">이번 주말, 어디로 갈까요?</p>
      </section>

      {/* Banner Section pad [0,16] — 좌우 16 은 컨테이너가 준다. 위아래 여백이 0 이라
          인사말에 바로 붙고, 아래 간격은 Search Wrapper 의 pad-top 16 이 만든다. */}
      <section>
        <PromoBanner program={FEATURED_PROGRAM} />
      </section>

      <div className="pt-4 pb-2 md:max-w-160">
        <SearchBar placeholder="맛집 이름으로 검색" aria-label="맛집 검색" />
      </div>

      {/* List Section pad [8,16,16,16] — 좌우 16 은 컨테이너가, 상하 8/16 은 여기서 */}
      <section className="flex flex-col gap-3 pt-2 pb-4">
        <div className="flex items-center justify-between">
          <h2 className="text-heading-sm text-text-default">내가 저장한 맛집</h2>
          {/* 저장 화면은 design.pen 에 없다. 없는 라우트를 미리 가져오지 않게 prefetch 를 끈다. */}
          <Link
            href="/saved"
            prefetch={false}
            className={cn('text-label-md text-text-tertiary rounded-sm', FOCUS_RING)}
          >
            전체보기
          </Link>
        </div>

        <PlaceList />
      </section>

      <RegisterFab />
    </PageShell>
  )
}
