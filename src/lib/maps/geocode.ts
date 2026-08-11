/**
 * 지오코딩. 주소 한 줄을 좌표로 바꾼다. 리버스 지오코딩의 반대 방향이다.
 *
 * 쓰는 곳은 하나다 — 좌표 컬럼이 생기기 전에 등록된 맛집의 상세 화면. 그 글들은 주소만
 * 들고 있어서 지도에 찍을 자리를 모른다. 앞으로 등록되는 글은 좌표를 같이 저장하므로
 * 이 길을 타지 않는다.
 *
 * 같은 NCP Application 의 자격증명을 쓰지만 콘솔에서 Geocoding 과 Reverse Geocoding 은
 * 별개 토글이다. 한쪽만 켜져 있으면 다른 쪽은 403 이다.
 */

import { isInKorea, type LatLng } from './coordinate'

export const GEOCODE_ENDPOINT = 'https://maps.apigw.ntruss.com/map-geocode/v2/geocode'

export function geocodeUrl(address: string): string {
  return `${GEOCODE_ENDPOINT}?${new URLSearchParams({ query: address })}`
}

type NaverGeocodeAddress = {
  /** 경도. 문자열로 온다. */
  x?: string
  /** 위도. 문자열로 온다. */
  y?: string
}

/**
 * 첫 결과의 좌표. 여러 곳이 걸리면 제공자가 매긴 순서를 그대로 믿는다 — 우리가 고를
 * 근거가 없고, 저장된 주소는 원래 한 곳을 가리키던 값이다.
 */
export function toCoordinate(payload: unknown): LatLng | null {
  const addresses = (payload as { addresses?: unknown } | null)?.addresses

  if (!Array.isArray(addresses) || addresses.length === 0) return null

  const [first] = addresses as NaverGeocodeAddress[]

  if (!first.x || !first.y) return null

  const point = { lat: Number(first.y), lng: Number(first.x) }

  if (!Number.isFinite(point.lat) || !Number.isFinite(point.lng)) return null

  // 뒤집힌 값이나 범위 밖 좌표로 엉뚱한 동네를 그리느니 지도를 안 그린다.
  return isInKorea(point) ? point : null
}
