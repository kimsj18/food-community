/**
 * 네이버 지도 JS SDK(v3) 로더.
 *
 * 지도는 브라우저가 타일을 받아 직접 그린다. Supabase 처럼 BFF 뒤로 숨길 수 있는 종류가
 * 아니라서 키가 브라우저까지 나온다. 그래서 이 키는 "공개해도 되는 키" 로 따로 발급받는다 —
 * 네이버 클라우드 플랫폼 콘솔의 Maps 서비스에서 만들고, "웹 서비스 URL" 에 우리 도메인을
 * 등록해 두면 다른 사이트에서는 먹히지 않는다.
 *
 * 값 자체는 장소 검색의 `NAVER_SEARCH_KEY_ID` 와 같다 — NCP 는 Application 하나의
 * Client ID 를 Maps 와 API Hub 양쪽에 쓴다. 그래도 env 이름을 따로 둔다. 나가는 곳이
 * 한쪽은 브라우저, 한쪽은 서버라서 한쪽을 바꿀 때 다른 쪽이 조용히 따라가면 안 된다.
 * 짝이 되는 Client Secret(`NAVER_SEARCH_KEY`)은 도메인 제한을 걸 수 없는 값이라
 * 브라우저로 내보내지 않는다.
 *
 * `next/script` 를 쓰지 않는다. 지도는 등록 폼 위에 덮이는 오버레이 안에서만 필요한데,
 * `<Script>` 는 그 화면을 렌더한 시점에 페이지 단위로 붙는다. 여기서는 지도 컴포넌트가
 * 실제로 마운트될 때 한 번만 받고, 두 번째부터는 아래 `pending` 프라미스를 돌려준다.
 */

import type { LatLng } from './coordinate'

/** 브라우저 번들에 박히는 값이다. 위 주석의 "공개해도 되는 키" 만 넣는다. */
export const NAVER_MAP_KEY_ID = process.env.NEXT_PUBLIC_NAVER_MAP_KEY_ID

const SCRIPT_ID = 'naver-maps-v3'

export function naverMapsScriptSrc(keyId: string): string {
  return `https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=${encodeURIComponent(keyId)}`
}

/* SDK 중 우리가 실제로 부르는 것만 적는다. 전체 타입은 @types/navermaps 에 있지만,
   쓰지도 않는 면을 끌어오는 대신 여기 적힌 만큼만 의존한다는 걸 드러낸다. */

export type NaverLatLng = {
  lat(): number
  lng(): number
}

export type NaverMapOptions = {
  center: NaverLatLng
  zoom: number
  /** 지도를 끌어 옮길 수 있는지. 핀고정 + 지도이동이므로 켜 둔다. */
  draggable?: boolean
  /* 확대·축소 손잡이. 보여주기만 하는 지도에서는 넷을 다 잠가야 한다 — 하나만 열어 둬도
     사용자가 바꾼 화면이 아무 데도 남지 않은 채로 남는다. */
  scrollWheel?: boolean
  pinchZoom?: boolean
  disableDoubleClickZoom?: boolean
  disableDoubleTapZoom?: boolean
  /** 우하단 축척 막대. 시안에 없어 끈다. */
  scaleControl?: boolean
  /** +/- 버튼. 시안에 없어 끈다. 손가락 확대·축소는 그대로 된다. */
  zoomControl?: boolean
}

export type NaverMap = {
  getCenter(): NaverLatLng
  setCenter(center: NaverLatLng): void
  destroy(): void
}

/** `Event.addListener` 가 돌려주는 핸들. 해제할 때 그대로 돌려준다. */
export type NaverMapListener = object

export type NaverMapsApi = {
  Map: new (element: HTMLElement, options: NaverMapOptions) => NaverMap
  LatLng: new (lat: number, lng: number) => NaverLatLng
  Event: {
    addListener(target: object, type: string, handler: () => void): NaverMapListener
    removeListener(listener: NaverMapListener): void
  }
}

/** 이미 붙어 있는 SDK. 다른 지도가 먼저 띄웠거나, 테스트가 가짜를 심어 뒀을 수 있다. */
function loadedApi(): NaverMapsApi | undefined {
  return (globalThis as { naver?: { maps?: NaverMapsApi } }).naver?.maps
}

/**
 * 인증 실패를 잡는다.
 *
 * 지도 SDK 는 스크립트를 내려준 뒤 지도를 그리는 시점에 도메인을 한 번 더 검사한다.
 * 거기서 걸리면 예외를 던지지도, 프라미스를 깨뜨리지도 않고 이 전역 함수를 부른 뒤
 * 조용히 빈 상자만 남긴다. 정의해 두지 않으면 "지도가 안 뜨는데 아무 말도 없는" 상태가
 * 되어 원인을 찾을 수가 없다.
 */
function installAuthFailureHandler() {
  const target = globalThis as { navermap_authFailure?: () => void }

  target.navermap_authFailure = () => {
    console.error(
      '[map] 네이버 지도 인증 실패. NCP 콘솔에서 확인할 것 — ' +
        '(1) 이 Application 에 Maps 가 붙어 있는가, ' +
        `(2) "Web 서비스 URL" 에 ${globalThis.location?.origin ?? '현재 도메인'} 이 등록돼 있는가, ` +
        '(3) NEXT_PUBLIC_NAVER_MAP_KEY_ID 가 그 Application 의 Client ID 인가.',
    )
  }
}

/** 받는 중인 스크립트. 지도가 여러 개 떠도 <script> 는 하나만 붙인다. */
let pending: Promise<NaverMapsApi> | undefined

export function loadNaverMaps(keyId = NAVER_MAP_KEY_ID): Promise<NaverMapsApi> {
  const already = loadedApi()

  if (already) return Promise.resolve(already)
  if (pending) return pending

  if (!keyId) {
    return Promise.reject(
      new Error('NEXT_PUBLIC_NAVER_MAP_KEY_ID 가 없다. .env.example 을 보고 .env.local 에 채운다.'),
    )
  }

  installAuthFailureHandler()

  pending = new Promise<NaverMapsApi>((resolve, reject) => {
    const existing = document.getElementById(SCRIPT_ID)
    const script = existing instanceof HTMLScriptElement ? existing : document.createElement('script')

    script.addEventListener('load', () => {
      const api = loadedApi()

      // 스크립트는 받았는데 전역이 없다 = 키가 거절당한 것이다(도메인 미등록 등).
      if (api) resolve(api)
      else reject(new Error('네이버 지도 SDK 를 받았지만 naver.maps 가 없다'))
    })

    script.addEventListener('error', () => {
      reject(new Error('네이버 지도 SDK 를 받지 못했다'))
    })

    if (!existing) {
      script.id = SCRIPT_ID
      script.async = true
      script.src = naverMapsScriptSrc(keyId)
      document.head.append(script)
    }
  })

  // 실패한 프라미스를 물고 있으면 다시 열어도 영영 안 된다. 다음 시도는 처음부터 받는다.
  pending.catch(() => {
    pending = undefined
  })

  return pending
}

export function toNaverLatLng(maps: NaverMapsApi, { lat, lng }: LatLng): NaverLatLng {
  return new maps.LatLng(lat, lng)
}

export function fromNaverLatLng(point: NaverLatLng): LatLng {
  return { lat: point.lat(), lng: point.lng() }
}
