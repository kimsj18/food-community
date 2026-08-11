import Link from 'next/link'

import { cn } from '@/design-system/cn'
import { Card } from '@/design-system/components'
import { FOCUS_RING } from '@/design-system/components/focus'

import type { PlaceListItem } from '../api/places/route'
import { summarize } from './format'

export type PlaceCardProps = {
  place: PlaceListItem
  className?: string
}

/**
 * design.pen 의 Card 컴포넌트에 맛집 데이터를 채운 것. 시안의 카드 인스턴스가
 * Image Area 를 이미지 fill 로 덮고 Placeholder Icon 을 끈 모양 그대로다.
 *
 * `w-full!` 은 Card 가 컴포넌트 정의에서 width 280(`w-70`)을 갖고 있기 때문이다.
 * 시안에서도 화면에 놓인 인스턴스는 전부 `width: fill_container` 로 덮어쓰고 있어서
 * 여기서도 같은 뜻으로 덮어쓴다. cn() 은 tailwind-merge 를 쓰지 않으므로
 * 클래스 순서가 아니라 `!` 로 확실히 이긴다.
 *
 * 설명은 본문 첫 줄이다. 시안 카드의 Description 은 "…" 로 끝나는 한 줄인데,
 * 그 자르기는 문자열이 아니라 `line-clamp-1` 이 한다.
 */
export function PlaceCard({ place, className }: PlaceCardProps) {
  const [thumbnail] = place.imageUrls

  return (
    <Link
      href={`/places/${place.id}`}
      className={cn('block h-full rounded-md', FOCUS_RING, className)}
      data-place-card={place.id}
    >
      {/* h-full: 그리드 한 줄 안에서 설명이 한 줄인 카드와 두 줄인 카드의 아래가 맞아야 한다. */}
      <Card
        className="h-full w-full!"
        title={place.title}
        description={<span className="line-clamp-1">{summarize(place.content)}</span>}
        /* 사진은 BFF 가 최소 한 장을 강제한다. 없으면 Card 의 플레이스홀더로 떨어진다. */
        media={
          thumbnail ? (
            /* eslint-disable-next-line @next/next/no-img-element --
               호스트가 환경변수(SUPABASE_STORAGE_URL)라 next/image 의 remotePatterns 에
               정적으로 적을 수 없다. ProfileHeader 와 같은 사정. */
            <img src={thumbnail} alt="" className="size-full object-cover" />
          ) : undefined
        }
      />
    </Link>
  )
}
