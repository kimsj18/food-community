import { cn } from '@/design-system/cn'
import { Icon } from '@/design-system/Icon'
import { Button, ImageIndicator } from '@/design-system/components'
import { FOCUS_RING } from '@/design-system/components/focus'
import { ADDRESS_PENDING } from '@/lib/places/rules'

import { MapPlaceholder, MapView, PageHeader, PageShell, READING } from '../../_components'
import { formatPlaceDate } from '../../_components/format'
import type { PlaceDetailItem } from '../../api/places/[id]/route'

export type PlaceDetailProps = {
  place: PlaceDetailItem
  onEdit?: () => void
}

/**
 * design.pen: `16 Detail Page Map (Warm)` (앞선 시안 `08 Detail Page (Warm)` 의 갱신판)
 *
 * Nav Bar("맛집 상세", 우측 버튼 opacity 0) → Hero Image 240 + Image Indicator
 * → Mini Map Section(위치 헤더 + 지도 160 + 주소)
 * → Detail Content(gap 16 / padding 16 / fill background-surface)
 * → Address Section(gap 12) → Action Section(수정하기 / 삭제하기)
 *
 * 16 이 08 에 더한 것은 히어로 바로 아래의 Mini Map Section 이다. 시안에는 아래쪽
 * Address Section 의 주소·지도도 그대로 남아 있어서 한 화면에 지도가 두 번 나온다.
 * 임의로 지우지 않고 시안대로 옮겼다 — inventory.ts 의 DESIGN_FINDINGS 참고.
 *
 * 본문이 주인공인 화면이라 데스크톱에서도 1280 까지 늘리지 않고 720 에서 멈춘다.
 * 그 위 폭은 좌우 여백이 된다. layout.ts 의 READING 참고.
 *
 * 데이터는 `PlaceDetailSection` 이 BFF 에서 받아 넘긴다. 이 컴포넌트는 그리기만 한다.
 */
export function PlaceDetail({ place, onEdit }: PlaceDetailProps) {
  const [hero] = place.images

  /* 시안의 "지도에서 보기 ↗" 가 어디로 가는지는 정해져 있지 않다. 장소 검색을 네이버
     지역검색으로 붙였으니 같은 지도로 보낸다. 주소가 아직 없는 옛 글에서는 검색할 말이
     없어 링크를 걸지 않는다.

     장소명을 주소 앞에 붙여 보낸다. 주소만 보내면 그 건물이 잡히고, 상호명이 같이
     있으면 등록된 그 가게가 잡힌다. 장소명은 옛 글에만 없다. */
  const mapQuery = [place.name, place.address].filter(Boolean).join(' ')
  const mapUrl =
    place.address === ADDRESS_PENDING
      ? undefined
      : `https://map.naver.com/p/search/${encodeURIComponent(mapQuery)}`

  return (
    <PageShell activeIndex={0} tabBar={false} width={READING}>
      {/* 시안의 Nav Bar 는 우측 버튼만 opacity 0 으로 껐다. 화면 폭을 꽉 채우므로 컨테이너 padding 을 상쇄한다. */}
      <PageHeader title="맛집 상세" backHref="/" className="-mx-4 md:mx-0 md:pt-8 md:pb-4" />

      {/* 시안은 화면 폭을 꽉 채운다. 데스크톱에서는 컨테이너 안에 들어오며 모서리가 둥글어진다. */}
      <div className="bg-background-muted relative -mx-4 h-60 md:mx-0 md:h-90 md:overflow-hidden md:rounded-lg">
        {hero ? (
          /* eslint-disable-next-line @next/next/no-img-element --
             호스트가 환경변수(SUPABASE_STORAGE_URL)라 next/image 의 remotePatterns 에
             정적으로 적을 수 없다. ProfileHeader 와 같은 사정. */
          <img src={hero.url} alt={`${place.title} 사진`} className="size-full object-cover" />
        ) : null}
        {/* 시안 인디케이터는 사진이 여러 장인 글의 것이다. 넘겨보기는 아직 없어서 항상 첫 장이다. */}
        {place.images.length > 1 ? (
          <ImageIndicator
            count={place.images.length}
            activeIndex={0}
            className="absolute bottom-3 left-1/2 -translate-x-1/2"
          />
        ) : null}
      </div>

      {/* Mini Map Section pad [12,16] — 좌우 16 은 컨테이너가 이미 준다. gap 8. */}
      <section className="flex flex-col gap-2 py-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-heading-sm text-text-default">위치</h2>
          {mapUrl ? (
            <a
              href={mapUrl}
              target="_blank"
              rel="noreferrer"
              className={cn('text-label-md text-text-brand rounded-sm', FOCUS_RING)}
            >
              지도에서 보기 ↗
            </a>
          ) : null}
        </div>

        {/* 보여주기만 하는 지도다. 상세에서 자리를 고칠 일은 없다(interactive false).
            좌표를 모르는 글에는 기존 자리표시자가 남는다 — 아무 데나 잡아 그리면
            어느 맛집을 열어도 같은 동네가 나온다. */}
        {place.coordinate ? (
          <MapView
            label={`${place.title} 위치 미리보기 지도`}
            size="sm"
            center={place.coordinate}
            interactive={false}
          />
        ) : (
          <MapPlaceholder label={`${place.title} 위치 미리보기 지도`} size="sm" />
        )}

        {/* 시안은 이 자리만 map-pin 을 text-secondary 로 쓴다. 아래 Addr Row 는 text-brand 다. */}
        <p className="flex items-center gap-2">
          <span className="text-text-secondary flex">
            <Icon name="map-pin" size={16} />
          </span>
          <span className="text-body-md text-text-secondary">{place.address}</span>
        </p>
      </section>

      <article className="bg-background-surface -mx-4 flex flex-col gap-4 p-4 md:mx-0 md:mt-4 md:rounded-lg md:p-6">
        <h2 className="text-heading-lg text-text-default">{place.title}</h2>

        <div className="flex items-center gap-2.5">
          <span className="text-text-secondary flex">
            <Icon name="user" size={20} />
          </span>
          <span className="text-body-md text-text-secondary">
            {/* 닉네임은 DB 에서 nullable 이다. 첫 로그인 때 채워지지만 믿고 쓰지 않는다. */}
            {place.author.nickname ?? '이름 없음'}
          </span>
          <span className="text-label-md text-text-tertiary">
            {formatPlaceDate(place.createdAt)}
          </span>
        </div>

        <hr className="border-border-subtle border-t" />

        <div className="text-body-md text-text-default flex flex-col gap-4">
          {place.content.split('\n\n').map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
      </article>

      {/* Address Section pad [0,16] — 위아래 padding 이 없다. Detail Content 에 바로 붙는다. */}
      <section className="flex flex-col gap-3">
        <p className="flex items-center gap-2">
          <span className="text-text-brand flex">
            <Icon name="map-pin" size={16} />
          </span>
          <span className="text-body-md text-text-secondary">{place.address}</span>
        </p>
        {place.coordinate ? (
          <MapView label={`${place.title} 위치 지도`} center={place.coordinate} interactive={false} />
        ) : (
          <MapPlaceholder label={`${place.title} 위치 지도`} />
        )}
      </section>

      {/*
        내 글에만 보인다. 남의 글에서 눌러도 BFF 가 403 을 주지만, 애초에 띄우지 않는다.

        grid 로 나눈다. flex-1 은 Btn Secondary 의 1px 보더가 최소 크기에 섞여 들어가면서
        두 버튼이 159/157 로 어긋난다. 시안은 둘이 같은 폭이다.
      */}
      {place.isMine ? (
        <section className="grid grid-cols-2 gap-3 py-4 md:flex md:justify-end">
          <Button variant="secondary" className="md:w-32" onClick={onEdit}>
            수정하기
          </Button>
          {/* NOTE: 삭제는 아직 BFF 에 없다. 시안에 있는 버튼이라 자리는 두되 동작하지 않는다. */}
          <Button variant="destructive" className="md:w-32">
            삭제하기
          </Button>
        </section>
      ) : null}
    </PageShell>
  )
}
