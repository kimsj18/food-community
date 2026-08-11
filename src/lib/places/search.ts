/**
 * 장소 검색. 네이버 지역검색 API 응답을 화면이 쓰는 모양으로 바꾼다.
 *
 * 이 파일은 BFF(`app/api/places/search/route.ts`)에서만 부른다. 접속 정보는 서버 전용
 * env 로만 읽고 `NEXT_PUBLIC_` 을 붙이지 않는다 — 브라우저 번들에 들어가면 남의 사이트가
 * 우리 키로 검색을 돌릴 수 있다(CLAUDE.md "데이터 접근 = Next.js BFF").
 *
 * 지도를 그리는 키는 이것과 다른 키다. `src/lib/maps/naver.ts` 를 볼 것.
 */

import { isInKorea, type LatLng } from '@/lib/maps/coordinate'

/** BFF 가 돌려주는 장소 하나. 화면은 이 모양만 안다. */
export type PlaceSearchItem = {
  /** 목록 key 용. 좌표가 같은 지점이 겹칠 수 있어 순번을 섞는다. */
  id: string
  name: string
  /** 지번주소(제공자의 `address`). 지번이 비어 있을 때만 도로명으로 채운다. */
  address: string
  /**
   * 지도가 잡을 자리. 제공자가 좌표를 안 주거나 알아볼 수 없는 값이면 없다
   * (그때 지도는 서울시청에서 시작한다).
   */
  coordinate?: LatLng
}

/**
 * NCP API Hub 의 지역검색.
 *
 * 같은 API 가 developers.naver.com 쪽에도 있는데(`openapi.naver.com/v1/search/local.json`,
 * `X-Naver-Client-Id`/`-Secret` 헤더) 키가 서로 통하지 않는다. 이 프로젝트는 지도(Maps)도
 * NCP 를 쓰므로 검색도 NCP 로 맞춘다 — 콘솔 한 곳에서 Application 하나로 둘 다 관리된다.
 * 엔드포인트만 바꾸고 헤더를 그대로 두면 401 `NID AUTH Result Invalid` 가 온다.
 */
export const NAVER_SEARCH_ENDPOINT = 'https://naverapihub.apigw.ntruss.com/search/v1/local'

/**
 * 한 번에 받는 결과 수. 네이버 지역검색은 `display` 상한이 5다.
 * 시안 `14 Place Search Result` 의 결과 행도 정확히 5개다.
 */
export const SEARCH_RESULT_LIMIT = 5

/** NCP API Gateway 가 요구하는 헤더 이름. 이름을 틀리면 인증 자체가 시도되지 않는다. */
export const NAVER_SEARCH_KEY_ID_HEADER = 'X-NCP-APIGW-API-KEY-ID'
export const NAVER_SEARCH_KEY_HEADER = 'X-NCP-APIGW-API-KEY'

export type NaverSearchCredentials = { keyId: string; key: string }

/** 둘 다 있어야 검색을 건다. 하나라도 비면 BFF 가 503 으로 끊는다. */
export function naverSearchCredentials(): NaverSearchCredentials | null {
  const keyId = process.env.NAVER_SEARCH_KEY_ID
  const key = process.env.NAVER_SEARCH_KEY

  if (!keyId || !key) return null

  return { keyId, key }
}

type NaverLocalItem = {
  /** 검색어와 겹치는 부분에 `<b>` 가 박혀 온다. */
  title?: string
  /** 지번주소. 화면이 쓰는 것은 이쪽이다. */
  address?: string
  /** 도로명주소. 지번이 빈 행을 메우는 용도로만 쓴다. */
  roadAddress?: string
  /** WGS84 경도. `lng` 로 옮긴다. */
  mapx?: string
  /** WGS84 위도. `lat` 으로 옮긴다. */
  mapy?: string
}

export function toPlaceSearchItems(payload: unknown): PlaceSearchItem[] {
  const items = (payload as { items?: unknown } | null)?.items

  if (!Array.isArray(items)) return []

  return (items as NaverLocalItem[]).flatMap((item, index) => {
    const name = stripMarkup(item.title ?? '')

    // 이름 없는 행은 고를 수도 보여줄 수도 없다.
    if (name === '') return []

    const coordinate = toCoordinate(item.mapx, item.mapy)

    return [
      {
        id: [item.mapx ?? '', item.mapy ?? '', index].join('-'),
        name,
        address: (item.address || item.roadAddress || '').trim(),
        ...(coordinate ? { coordinate } : {}),
      },
    ]
  })
}

/**
 * 지역검색의 `mapx` / `mapy` 를 `{ lat, lng }` 로 바꾼다.
 *
 * mapx 가 경도(lng), mapy 가 위도(lat)다. 순서가 지도 SDK 의 `LatLng(위도, 경도)` 와
 * 반대라 그대로 넘기면 한반도가 아니라 남태평양이 그려진다. 화면으로 나가는 모양은
 * `{ lat, lng }` 하나로 통일하고, 뒤집는 일은 여기서 한 번만 한다.
 *
 * 두 값은 WGS84 경위도를 10^7 배 한 정수 문자열로 온다(`"1270276000"` → 127.0276).
 * 네이버 문서가 "정확도를 보장하지 않는다" 고 적어 둔 값이라, 한반도 밖으로 나오면
 * 좌표계가 다른 것으로 보고 버린다 — 예전 API 는 같은 필드에 KATEC 좌표를 실었다.
 */
function toCoordinate(mapx?: string, mapy?: string): LatLng | null {
  if (!mapx || !mapy) return null

  const point = { lat: Number(mapy) / 1e7, lng: Number(mapx) / 1e7 }

  if (!Number.isFinite(point.lat) || !Number.isFinite(point.lng)) return null

  return isInKorea(point) ? point : null
}

const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  '#39': "'",
}

/**
 * 태그를 걷어내고 엔티티를 되돌린다.
 *
 * 응답을 그대로 화면에 넣으면 `<b>` 가 글자로 보인다. dangerouslySetInnerHTML 로
 * 살려서 그리는 선택지는 없다 — 남이 등록한 상호명을 마크업으로 실행시키는 길이다.
 */
function stripMarkup(value: string): string {
  return value
    .replace(/<[^>]*>/g, '')
    .replace(/&(amp|lt|gt|quot|apos|#39);/g, (matched, name: string) => ENTITIES[name] ?? matched)
    .trim()
}
