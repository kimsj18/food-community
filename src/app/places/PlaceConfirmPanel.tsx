'use client'

import { useEffect, useRef, useState, type KeyboardEvent } from 'react'

import { cn } from '@/design-system/cn'
import { Icon } from '@/design-system/Icon'
import { Button, TextField, TopNavigation } from '@/design-system/components'
import type { LatLng } from '@/lib/maps/coordinate'
import { isCompleteLocation } from '@/lib/places/location'

import { FORM, Field, MapView } from '../_components'
import { readApiFailure } from '../_components/api-error'
import type { ReverseGeocoded } from '../api/maps/reverse-geocode/route'
import type { PickedPlace } from './PlacePicker'

export type PlaceConfirmPanelProps = {
  /** 지금까지 고른 것. 아직 안 골랐으면 `DEFAULT_PICKED_PLACE` 가 들어온다. */
  place: PickedPlace
  onBack: () => void
  /** 검색창을 눌렀다. 검색 화면으로 넘어간다. */
  onSearch: () => void
  /**
   * 지도를 끌어 옮겼다. 좌표가 먼저 오고, 주소를 받아오면 한 번 더 온다.
   * 부모는 받은 칸만 갈아 끼운다 — 그래야 두 번째 호출이 첫 번째의 좌표를 되돌리지 않는다.
   */
  onMove: (moved: Partial<PickedPlace>) => void
  onConfirm: (place: PickedPlace) => void
}

/**
 * design.pen: `13 Place Register (Warm)`
 *
 * Place Nav Bar("장소 등록", 우측 버튼 없음)
 * → Content Wrapper(gap 24 / padding 16)
 *     장소 검색(label-lg + TF Text Default) / 지도 280 / 검색된 주소(label-lg + Address Box)
 * → Button Wrapper(Btn Primary "이 위치로 등록하기")
 *
 * Address Box: fill background-surface / border-default 1 / radius 12 / padding 16 / gap 12
 * home 아이콘 24 text-brand + 주소 body-lg text-default
 *
 * 장소 고르기의 첫 화면이다. 열자마자 기본 자리(서울시청)를 잡고 있고, 검색창을 누르면
 * 검색 화면(14/15)으로 넘어간다. 거기서 고른 것이 이 화면의 세 칸 — 검색창의 이름,
 * 지도의 중심, 주소 — 에 한꺼번에 들어온다.
 *
 * 주소를 정하는 길이 둘이다. 검색으로 고르면 그 장소의 지번주소가 그대로 오고,
 * 지도를 끌면 멈춘 자리의 좌표를 리버스 지오코딩(`/api/maps/reverse-geocode`)에 물어
 * 받아온 지번주소로 바꾼다. 어느 쪽이든 화면에 적힌 주소는 지도 한가운데 핀이 가리키는
 * 자리를 말한다.
 */
export function PlaceConfirmPanel({
  place,
  onBack,
  onSearch,
  onMove,
  onConfirm,
}: PlaceConfirmPanelProps) {
  /* 지도를 끌어 주소를 다시 받는 중인지. 받아 둔 주소는 부모가 들고 있고
     (`place.address`), 여기서는 "지금 조회 중인가" 만 본다. */
  const [lookup, setLookup] = useState<Lookup>({ status: 'idle' })

  /* 끌기를 멈출 때마다 새 요청이 나간다. 앞 요청이 늦게 오면 뒤에 멈춘 자리의 주소를
     덮어쓰므로, 새로 나갈 때 앞의 것을 끊는다. */
  const inFlight = useRef<AbortController>(undefined)

  /* 폼으로 들고 갈 수 있는 값인가. 주소를 받아오는 중에도 잠근다 — 그 사이의 주소는
     방금 떠나온 자리의 것이라, 확정하면 지도와 다른 곳이 저장된다. */
  const ready = lookup.status === 'idle' && isCompleteLocation(place)

  useEffect(() => () => inFlight.current?.abort(), [])

  function moveTo(center: LatLng) {
    // 좌표는 기다리지 않고 먼저 올린다. 조회가 실패해도 지도와 값이 어긋나지 않게.
    onMove({ coordinate: center })

    inFlight.current?.abort()

    const controller = new AbortController()
    inFlight.current = controller

    setLookup({ status: 'loading' })

    resolveAddress(center, controller.signal)
      .then((address) => {
        if (controller.signal.aborted) return

        setLookup({ status: 'idle' })
        onMove({ address })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return

        console.error('[places] 주소를 찾지 못했다', error)
        setLookup({ status: 'failed', message: messageOf(error) })
        /* 옮긴 자리의 주소를 모른다. 앞 장소의 주소를 그대로 두면 지도와 다른 곳을
           가리킨 채로 등록된다. 비워서 폼이 주소를 보내지 않게 한다. */
        onMove({ address: '' })
      })
  }

  /* 시안의 TF Text 를 그대로 쓰되 값은 검색에서만 들어온다. 여기서 직접 고쳐 쓰게 두면
     화면에 적힌 이름과 지도·주소가 서로 다른 장소를 가리키게 된다. 눌러서 검색으로
     넘어가는 자리라 키보드로도 같은 일이 되게 Enter/Space 를 받는다. */
  function openSearchOnKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'Enter' && event.key !== ' ') return

    event.preventDefault()
    onSearch()
  }

  return (
    <div className="bg-background-default flex min-h-dvh flex-col">
      <TopNavigation title="장소 등록" onBack={onBack} />

      <div className={cn(FORM, 'flex flex-1 flex-col gap-6 py-4')}>
        <Field label="장소 검색">
          {({ id }) => (
            <TextField
              id={id}
              readOnly
              className="cursor-pointer"
              placeholder="장소를 검색해주세요"
              value={place.name}
              onClick={onSearch}
              onKeyDown={openSearchOnKey}
            />
          )}
        </Field>

        <MapView
          label={`${place.name || '선택한 장소'} 위치 지도`}
          size="lg"
          center={place.coordinate}
          onCenterChange={moveTo}
        />

        <div className="flex w-full flex-col gap-2">
          <p className="text-label-lg text-text-default">검색된 주소</p>
          <div className="border-border-default bg-background-surface flex w-full items-center gap-3 rounded-md border p-4">
            <span className="text-text-brand flex shrink-0">
              <Icon name="home" size={24} />
            </span>
            {/* 조회 중·실패는 시안에 없는 상태다. 주소가 앉을 자리에 그대로 적어
                상자 높이가 흔들리지 않게 한다. */}
            <span
              aria-live="polite"
              className={cn(
                'text-body-lg min-w-0',
                lookup.status === 'idle' ? 'text-text-default' : 'text-text-secondary',
              )}
            >
              {lookup.status === 'loading'
                ? '주소를 찾는 중…'
                : lookup.status === 'failed'
                  ? lookup.message
                  : place.address}
            </span>
          </div>
        </div>
      </div>

      <div className={cn(FORM, 'pt-3 pb-6')}>
        {/*
          시안은 Btn Primary Default 지만, 지도 정보가 한 칸이라도 비면 잠가 둔다.
          검색 화면의 "이 이름으로 등록하기" 를 잠근 것과 같은 이유다 — 이름 없이,
          또는 주소 없이 확정하면 폼이 저장할 수 없는 값을 들고 돌아가게 된다.

          비는 경우는 둘이다. 아직 아무것도 안 골라 이름이 없거나(열자마자의 상태),
          바다처럼 지번이 없는 자리로 지도를 끌어 주소가 비었거나.
        */}
        <Button className="w-full" disabled={!ready} onClick={() => onConfirm(place)}>
          이 위치로 등록하기
        </Button>
      </div>
    </div>
  )
}

/** 주소 조회 상태. 받아 둔 주소 자체는 부모(`place.address`)가 들고 있다. */
type Lookup = { status: 'idle' } | { status: 'loading' } | { status: 'failed'; message: string }

async function resolveAddress(center: LatLng, signal: AbortSignal): Promise<string> {
  const response = await fetch(
    `/api/maps/reverse-geocode?lat=${center.lat}&lng=${center.lng}`,
    { signal },
  )

  if (!response.ok) {
    const { message } = await readApiFailure(response, '주소를 찾지 못했습니다.')

    throw new AddressLookupError(message)
  }

  return ((await response.json()) as ReverseGeocoded).address
}

/** BFF 가 준 문구를 그대로 화면에 세우기 위한 것. 그 밖의 실패는 일반 문구로 덮는다. */
class AddressLookupError extends Error {}

function messageOf(error: unknown): string {
  return error instanceof AddressLookupError ? error.message : '주소를 찾지 못했습니다.'
}
