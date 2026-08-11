'use client'

import { useEffect, useState } from 'react'

import { SEOUL_CITY_HALL, SEOUL_CITY_HALL_ADDRESS } from '@/lib/maps/coordinate'
import type { PlaceLocation } from '@/lib/places/location'

import { PlaceConfirmPanel } from './PlaceConfirmPanel'
import { PlaceSearchPanel } from './PlaceSearchPanel'

/**
 * 폼으로 돌려주는 값 = DB 에 저장되는 지도 정보 한 벌(`place.name/address/lat/lng`).
 *
 * 고르는 동안에는 이름이나 주소가 빈 문자열일 수 있다. 그 상태로는 등록 버튼이 잠긴다
 * (`isCompleteLocation`) — 폼까지 반쪽짜리 값을 들려 보내지 않는다.
 */
export type PickedPlace = PlaceLocation

/**
 * 아직 아무것도 고르지 않은 상태.
 *
 * 주소와 좌표에 빈 값을 두지 않고 서울시청을 세운다. 지도는 어디든 한 자리를 잡고 열려야
 * 하고, 그 자리를 가리키는 주소가 화면에 같이 있어야 앞뒤가 맞기 때문이다. 검색으로
 * 고르면 둘 다 그 장소의 값으로 바뀌고, 이름만 직접 입력하면 이 값이 그대로 남는다.
 *
 * 남는 쪽은 임시값이다. 사용자가 지도를 끌어 자리를 맞추면 그 자리의 주소로 바뀐다.
 */
export const DEFAULT_PICKED_PLACE: PickedPlace = {
  name: '',
  address: SEOUL_CITY_HALL_ADDRESS,
  coordinate: SEOUL_CITY_HALL,
}

export type PlacePickerProps = {
  /**
   * 이미 골라 둔 값. 수정 화면처럼 지도 정보가 이미 있는 폼에서 다시 열 때 넘긴다.
   * 그래야 열자마자 지금 자리를 잡는다 — 안 넘기면 서울시청으로 되돌아간다.
   */
  initial?: PickedPlace
  onClose: () => void
  onSelect: (place: PickedPlace) => void
}

/**
 * design.pen: `13 Place Register` + `14 Place Search Result` + `15 Place Search Empty`
 *
 * 세 시안은 맛집 등록 폼의 "장소 입력하기" 에서 이어지는 한 흐름이다.
 * 지도로 자리를 보는 화면(13)이 먼저 열리고, 그 화면의 검색창을 누르면 검색(14/15)으로
 * 넘어간다. 결과를 고르거나 이름을 직접 입력하면 13 으로 되돌아온다.
 *
 * 라우트를 나누지 않고 폼 위에 덮는 전체 화면으로 띄운다. 페이지를 옮기면 폼이 언마운트되어
 * 쓰던 제목·내용이 날아가고, 고른 사진은 File 객체라 URL 이나 sessionStorage 로 실어
 * 나를 수도 없다. 시안의 화면 3장은 각자 Top Navigation 을 가진 전체 화면이라
 * 오버레이로 덮어도 그림은 그대로다.
 */
export function PlacePicker({ initial, onClose, onSelect }: PlacePickerProps) {
  /* 고르는 동안의 값. 검색으로 고르면 세 칸이 한꺼번에, 직접 입력하면 이름만 바뀐다. */
  const [picked, setPicked] = useState<PickedPlace>(initial ?? DEFAULT_PICKED_PLACE)
  const [searching, setSearching] = useState(false)

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return

      // 검색 중이면 검색만 닫는다. 한 번에 폼까지 튕겨 나가면 고르던 것이 사라진다.
      if (searching) setSearching(false)
      else onClose()
    }

    document.addEventListener('keydown', onKeyDown)

    return () => document.removeEventListener('keydown', onKeyDown)
  }, [searching, onClose])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="장소 선택"
      /* z-50 은 ModalOverlay 와 같은 이유다 — 하단 네비·FAB 가 z-10 이라 그 위로 올라와야 한다.
         overscroll-contain 은 끝까지 스크롤했을 때 뒤 페이지가 따라 밀리는 것을 막는다. */
      className="bg-background-default fixed inset-0 z-50 overflow-y-auto overscroll-contain"
    >
      {searching ? (
        <PlaceSearchPanel
          /* 치던 말이 아니라 고른 이름을 이어 쓴다. 13 의 검색창에 보이는 값과 같아야
             거기서 눌러 들어온 화면으로 읽힌다. */
          initialQuery={picked.name}
          onBack={() => setSearching(false)}
          onSelect={(place) => {
            setPicked({
              name: place.name,
              /* 제공자가 주소나 좌표를 비워 준 행이 있다. 그 칸만 기본값을 지킨다 —
                 반쪽짜리 값으로 덮으면 지도와 주소가 서로 다른 곳을 가리키게 된다. */
              address: place.address || DEFAULT_PICKED_PLACE.address,
              coordinate: place.coordinate ?? DEFAULT_PICKED_PLACE.coordinate,
            })
            setSearching(false)
          }}
          onSubmitName={(name) => {
            // 검색으로 못 찾은 장소다. 주소·좌표는 알 길이 없어 기본값 그대로 둔다.
            setPicked({ ...picked, name })
            setSearching(false)
          }}
        />
      ) : (
        <PlaceConfirmPanel
          place={picked}
          onBack={onClose}
          onSearch={() => setSearching(true)}
          /* 지도를 끌면 좌표가 먼저, 주소가 뒤에 따로 온다. 함수형 갱신이라야 뒤에 오는
             주소가 자기가 출발할 때의 낡은 좌표를 되살리지 않는다. */
          onMove={(moved) => setPicked((current) => ({ ...current, ...moved }))}
          onConfirm={onSelect}
        />
      )}
    </div>
  )
}
