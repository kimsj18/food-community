/**
 * 리버스 지오코딩. 좌표 한 점을 지번주소 한 줄로 바꾼다.
 *
 * 이 파일은 BFF(`app/api/maps/reverse-geocode/route.ts`)에서만 부른다. 브라우저에서
 * 직접 부르면 Secret 이 번들에 실린다(CLAUDE.md "데이터 접근 = Next.js BFF").
 *
 * 지도를 그리는 JS SDK 와 같은 NCP Application 의 자격증명을 쓰지만, 나가는 곳이 다르다 —
 * SDK 는 Client ID 만 브라우저로 보내고 도메인으로 막는데, 이 API 는 Client Secret 까지
 * 필요해서 서버 밖으로 나갈 수 없다.
 */

import type { LatLng } from './coordinate'

export const REVERSE_GEOCODE_ENDPOINT = 'https://maps.apigw.ntruss.com/map-reversegeocode/v2/gc'

/** NCP API Gateway 가 요구하는 헤더 이름. 지역검색과 달리 소문자로 적혀 있다. */
export const MAP_KEY_ID_HEADER = 'x-ncp-apigw-api-key-id'
export const MAP_KEY_HEADER = 'x-ncp-apigw-api-key'

export type NaverMapCredentials = { keyId: string; key: string }

/**
 * Client ID 는 브라우저용 env 를 그대로 읽는다. 지도 SDK 가 쓰는 것과 같은 값이라
 * 서버용 이름을 하나 더 두면 두 곳이 어긋날 자리만 생긴다. Secret 은 서버 전용이다.
 */
export function naverMapCredentials(): NaverMapCredentials | null {
  const keyId = process.env.NEXT_PUBLIC_NAVER_MAP_KEY_ID
  const key = process.env.NAVER_MAP_KEY

  if (!keyId || !key) return null

  return { keyId, key }
}

/**
 * 조회 URL. `coords` 는 경도,위도 순이다 — 위도,경도로 넣으면 좌표가 뒤집힌 채로
 * 조회되어 엉뚱한 주소가 오거나 결과가 비어 온다.
 *
 * `orders=addr` 이 지번, `roadaddr` 이 도로명이다. 화면이 쓰는 것은 지번이지만
 * 지번이 없는 자리(간척지·신규 개발지)가 있어 도로명도 같이 받아 대비한다.
 */
export function reverseGeocodeUrl({ lat, lng }: LatLng): string {
  const params = new URLSearchParams({
    coords: `${lng},${lat}`,
    sourcecrs: 'EPSG:4326',
    orders: 'addr,roadaddr',
    output: 'json',
  })

  return `${REVERSE_GEOCODE_ENDPOINT}?${params}`
}

type Area = { name?: string }

type NaverGcResult = {
  name?: string
  region?: {
    area1?: Area
    area2?: Area
    area3?: Area
    area4?: Area
  }
  land?: {
    /** '1' 일반 지번, '2' 산. */
    type?: string
    /** 도로명 결과에서는 도로 이름. */
    name?: string
    /** 지번 본번(도로명 결과에서는 건물 번호). */
    number1?: string
    /** 지번 부번. */
    number2?: string
  }
}

/**
 * 응답을 주소 한 줄로 합친다.
 *
 * 이 API 는 주소를 통째로 주지 않고 시/도·시/군/구·읍/면/동·리와 번지를 따로 준다.
 * 그대로는 화면에 쓸 수 없어 여기서 붙인다. `orders` 로 요청한 순서와 무관하게
 * `results` 에 섞여 오므로 이름(`addr`)으로 골라야 한다.
 *
 * 지번을 먼저 찾고, 그 자리에 지번이 없을 때만 도로명으로 떨어진다.
 */
export function toJibunAddress(payload: unknown): string | null {
  const results = (payload as { results?: unknown } | null)?.results

  if (!Array.isArray(results)) return null

  const list = results as NaverGcResult[]

  return (
    formatted(list.find((result) => result.name === 'addr')) ??
    formatted(list.find((result) => result.name === 'roadaddr'))
  )
}

function formatted(result: NaverGcResult | undefined): string | null {
  if (!result) return null

  const { region, land } = result

  /* area0 은 국가 코드('kr')라 뺀다. 빈 칸이 섞여 오므로(리가 없는 동네 등) 걸러야
     "서울특별시 중구  태평로1가" 처럼 공백이 겹치지 않는다. */
  const parts = [region?.area1?.name, region?.area2?.name, region?.area3?.name, region?.area4?.name]
    .map((name) => name?.trim())
    .filter((name): name is string => Boolean(name))

  // 도로명 결과면 여기 도로 이름이 들어 있다. 지번 결과에서는 비어 있다.
  if (land?.name?.trim()) parts.push(land.name.trim())

  const number = lotNumber(land)

  if (number) parts.push(number)

  // 번지까지 없으면 동 이름만 남는다. 그건 주소라고 부를 수 없다.
  return number ? parts.join(' ') : null
}

/** `619-5`, 부번이 없으면 `619`, 산이면 `산 619-5`. */
function lotNumber(land: NaverGcResult['land']): string | null {
  const number1 = land?.number1?.trim()

  if (!number1) return null

  const number2 = land?.number2?.trim()
  const lot = number2 ? `${number1}-${number2}` : number1

  return land?.type === '2' ? `산 ${lot}` : lot
}
