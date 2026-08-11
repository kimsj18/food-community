import { fail, ok, unexpected } from '@/lib/api/response'
import type { LatLng } from '@/lib/maps/coordinate'
import { geocodeUrl, toCoordinate } from '@/lib/maps/geocode'
import { MAP_KEY_HEADER, MAP_KEY_ID_HEADER, naverMapCredentials } from '@/lib/maps/reverse-geocode'
import { ADDRESS_MAX, ADDRESS_PENDING } from '@/lib/places/rules'

/** 주소 하나를 좌표로. 화면은 제공자를 모르고 이 모양만 안다. */
export type Geocoded = { coordinate: LatLng }

/**
 * 지오코딩. 좌표 컬럼이 생기기 전에 등록된 맛집의 상세 화면이 지도를 그리려고 부른다.
 * 앞으로 등록되는 글은 좌표를 같이 저장하므로 이 길을 타지 않는다.
 *
 * 로그인을 요구하지 않는다. 맛집 상세는 누구나 볼 수 있는 화면이고(`place_select_public`),
 * 로그인해야 부를 수 있게 하면 로그인 안 한 방문자만 지도가 빈 화면을 보게 된다.
 * 답으로 나가는 것도 이미 공개된 글의 주소에서 나온 좌표뿐이다.
 *
 * 대신 우리 키의 호출량을 익명 요청에 열어 두는 것이므로, 옛 글이 다 정리되면
 * 이 라우트째로 지우는 게 맞다.
 */
export async function GET(request: Request) {
  const address = (new URL(request.url).searchParams.get('address') ?? '').trim()

  if (address === '' || address.length > ADDRESS_MAX) {
    return fail(400, 'invalid_address', '주소가 올바르지 않습니다.')
  }

  /* 주소를 아직 안 고른 글의 기본값이다. 제공자에게 물어봐야 나올 게 없는 말이라
     호출량만 쓴다. */
  if (address === ADDRESS_PENDING) {
    return fail(404, 'coordinate_not_found', '주소로 위치를 찾지 못했습니다.')
  }

  const credentials = naverMapCredentials()

  if (!credentials) {
    console.error('[api] GET /api/maps/geocode — NEXT_PUBLIC_NAVER_MAP_KEY_ID/NAVER_MAP_KEY 가 없다')

    return fail(503, 'geocode_unavailable', '위치를 찾을 수 없습니다.')
  }

  let response: Response

  try {
    response = await fetch(geocodeUrl(address), {
      headers: {
        [MAP_KEY_ID_HEADER]: credentials.keyId,
        [MAP_KEY_HEADER]: credentials.key,
      },
      /* 같은 주소는 늘 같은 좌표다. 상세 화면을 열 때마다 부르지 않도록 하루 캐시한다 —
         이 라우트만 익명에게 열려 있어서 호출량을 아낄 이유가 크다. */
      next: { revalidate: 86400 },
    })
  } catch (cause) {
    return unexpected('GET /api/maps/geocode (network)', cause)
  }

  if (!response.ok) {
    if (response.status === 429) {
      return fail(429, 'geocode_rate_limited', '요청이 많습니다. 잠시 후 다시 시도해주세요.')
    }

    /* 키가 거절당했다 — 콘솔에서 이 Application 에 Geocoding 이 안 켜져 있으면 403 이다
       (Reverse Geocoding 과 별개 토글이다). 사용자가 할 수 있는 게 없으므로 503 으로
       내보내고 화면은 지도 없이 굴러간다. */
    if (response.status === 401 || response.status === 403) {
      console.error(
        `[api] GET /api/maps/geocode — 제공자가 키를 거절했다 ${response.status}. ` +
          'NCP 콘솔에서 이 Application 에 Geocoding 이 켜져 있는지 확인할 것.',
      )

      return fail(503, 'geocode_unavailable', '위치를 찾을 수 없습니다.')
    }

    return unexpected('GET /api/maps/geocode', `${response.status} ${await response.text()}`)
  }

  let coordinate: LatLng | null

  try {
    coordinate = toCoordinate(await response.json())
  } catch (cause) {
    return unexpected('GET /api/maps/geocode (parse)', cause)
  }

  // 옛 글의 주소는 손으로 적힌 것도 있어 제공자가 못 찾는 말이 섞여 있다.
  if (!coordinate) return fail(404, 'coordinate_not_found', '주소로 위치를 찾지 못했습니다.')

  return ok({ coordinate } satisfies Geocoded)
}
