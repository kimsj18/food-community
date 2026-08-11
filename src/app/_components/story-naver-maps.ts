/**
 * 스토리에서 네이버 지도 SDK 를 대신한다.
 *
 * 스토리북은 지도 키 없이 돌고(그 편이 낫다 — 계약 테스트가 매번 네이버 타일 서버를
 * 부르면 오프라인·CI 에서 흔들린다), 키가 없으면 `MapView` 는 자리표시자로 떨어진다.
 * 그래서 "지도가 떴을 때" 를 그리는 스토리는 가짜 SDK 를 `window.naver` 에 심어 둔다.
 * 로더는 전역이 이미 있으면 스크립트를 받지 않고 그것을 그대로 쓴다.
 *
 * 진짜 지도를 대신 그리지는 않는다. 이 가짜가 확인해 주는 건 `MapView` 가 SDK 를
 * 어떻게 부르는지 — 어느 좌표·축척으로 지도를 만들고, 중심이 바뀌면 무엇을 하고,
 * 언마운트할 때 치우는지 — 까지다.
 *
 * ```ts
 * beforeEach: () => installNaverMapsStub()
 * ```
 */

import type { LatLng } from '@/lib/maps/coordinate'
import type { NaverLatLng, NaverMapOptions, NaverMapsApi } from '@/lib/maps/naver'

/** 가짜 SDK 가 만든 지도 한 장. 스토리가 열어 본다. */
export type StubbedMap = {
  /** 지도가 붙은 요소. */
  element: HTMLElement
  center: LatLng
  zoom: number
  options: NaverMapOptions
  destroyed: boolean
  /** 사용자가 지도를 끌어 이 자리에서 멈춘 것처럼 만든다('idle'). */
  dragTo(center: LatLng): void
}

/** 이번 스토리에서 만들어진 지도들. `installNaverMapsStub()` 이 비운다. */
export const stubbedMaps: StubbedMap[] = []

/** 마지막으로 만들어진 지도. 보통 화면에 지도는 한 장이다. */
export function lastStubbedMap(): StubbedMap {
  const map = stubbedMaps.at(-1)

  if (!map) throw new Error('지도가 아직 만들어지지 않았다. findBy* 로 기다린 뒤에 읽을 것.')

  return map
}

type Handle = { map: StubMap; type: string; handler: () => void }

class StubLatLng implements NaverLatLng {
  constructor(
    private readonly y: number,
    private readonly x: number,
  ) {}

  lat() {
    return this.y
  }

  lng() {
    return this.x
  }
}

class StubMap {
  center: LatLng
  readonly zoom: number
  destroyed = false
  readonly listeners = new Set<Handle>()

  constructor(
    readonly element: HTMLElement,
    readonly options: NaverMapOptions,
  ) {
    this.center = { lat: options.center.lat(), lng: options.center.lng() }
    this.zoom = options.zoom

    /* 진짜 SDK 가 컨테이너에 하는 짓을 그대로 흉내낸다(maps.js 의 `x.MapView`):
       인라인 position 이 'absolute' 가 아니면 'relative' 를 인라인으로 박고 overflow 를
       숨긴다. 그냥 두면 absolute + inset-0 으로 크기를 준 컨테이너가 높이 0 으로
       주저앉는데, 에러가 하나도 안 나서 "지도가 안 보인다" 로만 드러난다.
       실제로 한 번 겪은 일이라 가짜도 같이 하도록 남겨 둔다. */
    if (element.style.position !== 'absolute') element.style.position = 'relative'

    element.style.overflow = 'hidden'
  }

  getCenter(): NaverLatLng {
    return new StubLatLng(this.center.lat, this.center.lng)
  }

  setCenter(center: NaverLatLng) {
    this.center = { lat: center.lat(), lng: center.lng() }
  }

  destroy() {
    this.destroyed = true
  }
}

export function installNaverMapsStub(): () => void {
  stubbedMaps.length = 0

  const api: NaverMapsApi = {
    LatLng: StubLatLng,
    Map: function StubMapFactory(element: HTMLElement, options: NaverMapOptions) {
      const map = new StubMap(element, options)

      stubbedMaps.push({
        element,
        options,
        zoom: map.zoom,
        get center() {
          return map.center
        },
        get destroyed() {
          return map.destroyed
        },
        dragTo(center: LatLng) {
          map.center = center

          for (const handle of map.listeners) {
            if (handle.type === 'idle') handle.handler()
          }
        },
      })

      return map
      // 생성자 시그니처(new)로 쓰이는 함수라 타입만 맞춰 준다.
    } as unknown as NaverMapsApi['Map'],
    Event: {
      addListener(target: object, type: string, handler: () => void) {
        const map = target as StubMap
        const handle: Handle = { map, type, handler }

        map.listeners.add(handle)

        return handle
      },
      removeListener(listener: object) {
        const handle = listener as Handle

        handle.map.listeners.delete(handle)
      },
    },
  }

  const global = globalThis as { naver?: unknown }
  const original = global.naver

  global.naver = { maps: api }

  return () => {
    global.naver = original
    stubbedMaps.length = 0
  }
}

/**
 * SDK 가 없는 상태로 되돌린다. meta 에서 심어 둔 가짜를 한 스토리에서만 걷을 때 쓴다
 * (`beforeEach` 는 meta 것과 스토리 것이 순서대로 다 도는 탓에, 스토리에서 덮어써도
 * meta 의 install 은 이미 돈 뒤다).
 *
 * 키는 `.storybook/main.ts` 가 빈 값으로 못 박아 두어서, 이 상태의 `MapView` 는
 * 네트워크를 타지 않고 곧장 자리표시자로 떨어진다.
 */
export function withoutNaverMaps(): () => void {
  const global = globalThis as { naver?: unknown }
  const original = global.naver

  delete global.naver
  stubbedMaps.length = 0

  return () => {
    global.naver = original
  }
}
