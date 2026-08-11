/**
 * 좌표 한 점. 지도 제공자와 무관한 모양이라 BFF 응답(`PlaceSearchItem`)과 화면이 같이 쓴다.
 *
 * 이 파일에는 DOM 을 만지는 코드가 없다. 지도 SDK 를 부르는 쪽은 `./naver` 뿐이고,
 * 서버(BFF)에서 좌표를 다룰 때는 여기까지만 import 한다.
 */

export type LatLng = {
  lat: number
  lng: number
}

/**
 * 좌표를 모를 때 지도가 처음 잡는 자리 — 서울시청.
 *
 * 좌표 없이 지도를 열면 SDK 는 제 기본값(대한민국 전체가 보이는 축척)으로 떨어진다.
 * 그 그림에서는 핀이 어디를 가리키는지 알 수 없어, 사용자가 손으로 옮길 시작점을 정해 둔다.
 */
export const SEOUL_CITY_HALL: LatLng = { lat: 37.5666805, lng: 126.9784147 }

/**
 * 위 좌표의 지번주소. 좌표의 기본값이 서울시청이면 주소의 기본값도 같은 자리여야 한다 —
 * 둘이 어긋나면 지도는 시청을 가리키는데 주소는 딴 곳을 적은 화면이 된다.
 *
 * 지번인 이유는 장소 검색이 돌려주는 것이 지번(`address`)이어서다. 도로명은
 * "서울특별시 중구 세종대로 110" 이다.
 */
export const SEOUL_CITY_HALL_ADDRESS = '서울특별시 중구 태평로1가 31'

/**
 * 대한민국을 넉넉히 감싸는 경위도 범위.
 *
 * 제공자가 준 좌표가 이 밖이면 WGS84 가 아니라 다른 좌표계(예전 네이버가 쓰던 KATEC 등)로
 * 온 것이다. 엉뚱한 동네를 그리느니 좌표가 없는 것으로 친다.
 */
const KOREA = { minLat: 33, maxLat: 39, minLng: 124, maxLng: 132 }

export function isInKorea({ lat, lng }: LatLng): boolean {
  return lat >= KOREA.minLat && lat <= KOREA.maxLat && lng >= KOREA.minLng && lng <= KOREA.maxLng
}

/**
 * DB 의 두 컬럼(`lat` / `lng`)을 BFF 응답 모양으로 옮긴다.
 *
 * 스프레드해서 쓰라고 객체를 돌려준다 — 좌표가 없는 맛집에서 `coordinate: null` 이
 * 실려 나가면 화면이 "값이 있는데 null" 과 "아예 없음" 을 구별하려 들게 된다.
 * 둘은 항상 같이 차거나 같이 비어 있지만(`place_coordinate_pair` CHECK), 타입은
 * 각각 nullable 이라 여기서 한 번 좁힌다.
 */
export function coordinateField(row: { lat: number | null; lng: number | null }): {
  coordinate?: LatLng
} {
  if (row.lat === null || row.lng === null) return {}

  return { coordinate: { lat: row.lat, lng: row.lng } }
}

/**
 * 같은 자리인지. 지도를 끌면 중심이 소수점 아래로 미세하게 흔들려서 완전 일치는 쓸 수 없다.
 * 1e-7도는 위도로 약 1cm 라 화면에서는 같은 점이다.
 */
export function isSamePoint(a: LatLng, b: LatLng): boolean {
  return Math.abs(a.lat - b.lat) < 1e-7 && Math.abs(a.lng - b.lng) < 1e-7
}
