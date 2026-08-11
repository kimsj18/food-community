/**
 * 맛집 하나가 지도 위 한 점으로 서기 위해 필요한 값 한 벌.
 *
 * 네 칸(`name` / `address` / `lat` / `lng`)은 같이 움직인다. 하나라도 비면 지도에
 * 그릴 수 없고, 그런 맛집은 등록도 수정도 되지 않는다 — 화면이 저장 버튼을 잠그고,
 * BFF(`form.ts`)가 400 으로 막고, DB 의 `place_location_required` 가 마지막으로 막는다.
 *
 * 이 파일은 화면과 BFF 가 같이 쓴다. DOM 도 Supabase 도 건드리지 않는다.
 */

import type { LatLng } from '@/lib/maps/coordinate'

import { ADDRESS_PENDING } from './rules'

/** 저장할 수 있는 지도 정보. 네 칸이 다 찬 상태다. */
export type PlaceLocation = {
  /** 장소명. 검색해서 고른 상호명이거나 직접 입력한 이름이다. 글 제목과 다르다. */
  name: string
  /** 지번주소. 검색 결과의 것이거나, 지도를 끌어 멈춘 자리를 리버스 지오코딩한 것이다. */
  address: string
  coordinate: LatLng
}

/**
 * 고르는 중인 지도 정보. 장소 고르기 화면과 등록 폼이 들고 다니는 모양이다.
 *
 * 좌표만 optional 인 이유는 이름·주소는 "빈 문자열" 로 비어 있음을 나타낼 수 있지만
 * 좌표에는 그런 값이 없어서다.
 */
export type PartialPlaceLocation = {
  name: string
  address: string
  coordinate?: LatLng
}

/**
 * 저장해도 되는 지도 정보인가. 화면의 저장 버튼과 BFF 의 검사가 같은 기준을 본다.
 *
 * `ADDRESS_PENDING` 을 빈 값과 같이 치는 이유는 그게 주소가 아니라 "아직 없다" 는
 * 표시이기 때문이다. 옛 글을 수정할 때 그 문자열이 그대로 실려 오면 안 된다.
 */
export function isCompleteLocation(value: PartialPlaceLocation): value is PlaceLocation {
  return (
    value.name.trim() !== '' &&
    value.address.trim() !== '' &&
    value.address !== ADDRESS_PENDING &&
    value.coordinate !== undefined
  )
}
