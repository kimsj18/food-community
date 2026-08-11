'use client'

import { useEffect, useRef, useState } from 'react'

import { cn } from '@/design-system/cn'
import { Icon } from '@/design-system/Icon'
import { SEOUL_CITY_HALL, isSamePoint, type LatLng } from '@/lib/maps/coordinate'
import {
  NAVER_MAP_KEY_ID,
  fromNaverLatLng,
  loadNaverMaps,
  toNaverLatLng,
  type NaverMap,
  type NaverMapListener,
  type NaverMapsApi,
} from '@/lib/maps/naver'

import { MAP_BOX, MAP_BOX_HEIGHT, type MapBoxSize } from './map-box'

/** 건물 하나가 구별되는 축척. 더 넓게 잡으면 핀이 어느 가게를 가리키는지 알 수 없다. */
export const DEFAULT_ZOOM = 17

export type MapViewProps = {
  /** 스크린리더용 이름. 무엇의 지도인지 적는다. */
  label: string
  size?: MapBoxSize
  /** 지도가 처음 잡는 자리. 없으면 서울시청. */
  center?: LatLng
  zoom?: number
  /**
   * 끌어서 자리를 맞출 수 있는 지도인지. 기본값이다.
   *
   * `false` 면 좌표를 보여주기만 한다. 고른 자리를 되비추는 미리보기(폼의 "위치" 칸)가
   * 그렇다 — 거기서 옮길 수 있게 두면 사용자가 맞춘 자리가 어디에도 남지 않는다.
   */
  interactive?: boolean
  /**
   * 지도를 끌어 멈춘 자리. 핀은 화면 중앙에 고정이라 이 값이 곧 핀이 가리키는 좌표다.
   * 넘기지 않으면 지도는 보여주기만 한다.
   */
  onCenterChange?: (center: LatLng) => void
  className?: string
}

type Ready = { maps: NaverMapsApi; map: NaverMap }

/**
 * 좌표 한 점을 보여주는 지도. 핀은 상자 한가운데 붙박이고, 사용자는 지도를 끌어
 * 핀 아래 좌표를 맞춘다(핀고정 + 지도이동).
 *
 * 핀을 지도 위 마커로 얹지 않은 이유: 마커를 끌게 하면 손가락이 핀을 가려 어디에
 * 놓이는지 안 보이고, 화면 밖으로 나간 마커를 다시 찾아와야 한다. 중앙 고정 핀은
 * 늘 같은 자리에 있어 한 손으로도 맞출 수 있다.
 *
 * 지도를 못 받으면(키 없음 · 도메인 미등록 · 네트워크) `MapPlaceholder` 와 같은
 * 빈 지도 면이 그대로 남는다. 지도가 없다고 등록이 막히지는 않는다.
 */
export function MapView({
  label,
  size = 'md',
  center = SEOUL_CITY_HALL,
  zoom = DEFAULT_ZOOM,
  interactive = true,
  onCenterChange,
  className,
}: MapViewProps) {
  const holder = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState<Ready>()

  /* 지도가 지금 보고 있는 자리. center prop 이 실제로 다른 곳을 가리키는지 판단하는 기준이다.
     state 가 아니라 ref 인 이유는, 끌 때마다 리렌더하면 지도 위에서 60fps 로 화면 전체를
     다시 그리게 되어서다. */
  const shown = useRef(center)

  /* 지도는 마운트당 한 번만 만든다. 만들 때 쓰는 값이 나중에 바뀌어도 다시 만들지 않는다. */
  const first = useRef({ center, zoom, interactive })
  const notify = useRef(onCenterChange)

  useEffect(() => {
    notify.current = onCenterChange
  }, [onCenterChange])

  useEffect(() => {
    const element = holder.current

    if (!element) return

    let disposed = false
    let created: Ready | undefined
    let listener: NaverMapListener | undefined

    loadNaverMaps()
      .then((maps) => {
        // 스크립트를 받는 동안 화면이 닫혔다. 여기서 지도를 만들면 정리할 사람이 없다.
        if (disposed) return

        const { interactive: movable } = first.current

        const map = new maps.Map(element, {
          center: toNaverLatLng(maps, first.current.center),
          zoom: first.current.zoom,
          draggable: movable,
          scrollWheel: movable,
          pinchZoom: movable,
          disableDoubleClickZoom: !movable,
          disableDoubleTapZoom: !movable,
          /* 시안의 지도 면에는 컨트롤이 없다. 손가락 확대·축소는 컨트롤과 무관하게 그대로 된다.
             좌상단 로고와 우하단 저작권 표기는 이용약관상 가릴 수 없어 기본값으로 둔다. */
          scaleControl: false,
          zoomControl: false,
        })

        /* 'idle' 은 끌기·확대가 멈춘 뒤 한 번 온다. 'center_changed' 는 끄는 내내 오므로
           그대로 밖으로 흘리면 부모가 프레임마다 리렌더된다. */
        listener = maps.Event.addListener(map, 'idle', () => {
          const point = fromNaverLatLng(map.getCenter())

          /* 처음 그려질 때도, 우리가 setCenter 로 옮겼을 때도 'idle' 은 온다. 자리가 그대로면
             사용자가 움직인 게 아니라 알릴 것이 없다 — 안 걸러내면 부모가 제가 내려준 값을
             제 손으로 다시 받는다. */
          if (isSamePoint(shown.current, point)) return

          shown.current = point
          notify.current?.(point)
        })

        created = { maps, map }
        setReady(created)
      })
      .catch((error: unknown) => {
        /* 키를 아직 안 넣은 건 설정이 덜 된 상태지 오류가 아니다. 스토리북과 키 없는
           로컬에서 매번 빨간 줄이 뜨면 진짜 실패가 그 사이에 묻힌다. */
        if (NAVER_MAP_KEY_ID) console.error('[map] 네이버 지도를 띄우지 못했다', error)
        else console.warn('[map] 지도 키가 없어 자리표시자로 둔다', error)
      })

    return () => {
      disposed = true

      if (created && listener) created.maps.Event.removeListener(listener)

      created?.map.destroy()
    }
  }, [])

  /* 다른 장소를 고르면 지도를 그리로 옮긴다. 사용자가 끌어 둔 자리와 같으면 건드리지 않는다 —
     onCenterChange 를 받아 다시 center 로 내려주는 부모에서 무한 루프가 되기 때문이다. */
  const { lat, lng } = center

  useEffect(() => {
    if (!ready || isSamePoint(shown.current, { lat, lng })) return

    shown.current = { lat, lng }
    ready.map.setCenter(toNaverLatLng(ready.maps, { lat, lng }))
  }, [ready, lat, lng])

  return (
    <div
      /* 끌 수 있으면 다룰 것이 있는 영역이고, 아니면 좌표 한 점을 보여주는 그림이다.
         자리표시자(MapPlaceholder)도 그림이라 미리보기는 지도가 떠도 역할이 그대로다. */
      role={interactive ? 'group' : 'img'}
      aria-label={label}
      className={cn(MAP_BOX, MAP_BOX_HEIGHT[size], 'relative', className)}
    >
      {/*
        크기를 absolute + inset-0 으로 주면 안 된다. SDK 가 지도를 만들면서
        `style.position = 'relative'` 를 인라인으로 박는데(인라인 값이 'absolute' 일
        때만 건너뛴다 — Tailwind 는 클래스라 인라인이 비어 있어서 걸린다), 그 순간
        inset-0 이 무력화되어 높이가 0 이 된다. 폭은 부모를 채우므로 에러 하나 없이
        "지도가 안 보이는" 상태가 된다. 높이를 직접 주면 position 이 무엇이든 버틴다.
      */}
      <div ref={holder} className="h-full w-full" />

      {ready ? (
        /* 핀은 지도가 아니라 상자에 붙는다. -translate-y-full 로 핀의 뾰족한 끝을
           상자 정중앙 — 곧 지도의 중심 좌표 — 에 맞춘다. */
        <span
          aria-hidden
          /* flex 가 없으면 인라인 svg 밑에 baseline 여백이 붙어 상자가 32 보다 커지고,
             그만큼 -translate-y-full 이 핀을 중심 위로 더 밀어 올린다. */
          className="text-text-brand pointer-events-none absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-full"
        >
          <Icon name="map-pin" size={32} />
        </span>
      ) : (
        /* 받는 중이거나 못 받았다. 시안의 빈 지도 면이 그대로 남는다. */
        <span className="absolute inset-0 flex items-center justify-center">
          <Icon name="map" size={32} />
        </span>
      )}
    </div>
  )
}
