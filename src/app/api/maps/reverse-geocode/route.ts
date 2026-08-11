import { isInKorea } from '@/lib/maps/coordinate'
import {
  MAP_KEY_HEADER,
  MAP_KEY_ID_HEADER,
  naverMapCredentials,
  reverseGeocodeUrl,
  toJibunAddress,
} from '@/lib/maps/reverse-geocode'
import { fail, ok, unauthorized, unexpected } from '@/lib/api/response'
import { createSupabaseServerClient, getUserId } from '@/lib/supabase/server'

/** 좌표 하나를 주소 한 줄로. 화면은 제공자를 모르고 이 모양만 안다. */
export type ReverseGeocoded = { address: string }

/**
 * 리버스 지오코딩. 장소 등록 화면(`13 Place Register`)에서 지도를 끌어 멈출 때마다
 * 핀 아래 좌표의 지번주소를 받아 주소 칸에 채운다.
 *
 * 로그인해야 부를 수 있다. 우리 키의 호출량을 쓰는 요청이고, 이걸 부르는 화면은
 * 맛집 등록 흐름 안에만 있어서 어차피 로그인 상태다. `/api/places/search` 와 같은 규칙이다.
 */
export async function GET(request: Request) {
  const supabase = await createSupabaseServerClient()
  const userId = await getUserId(supabase)

  if (!userId) return unauthorized()

  const params = new URL(request.url).searchParams
  const lat = Number(params.get('lat'))
  const lng = Number(params.get('lng'))

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return fail(400, 'invalid_coordinate', '좌표가 올바르지 않습니다.')
  }

  /* 지도가 한반도 밖으로 나가 있으면 부르지 않는다. 이 서비스가 다루는 범위가 아니라
     빈 결과가 올 뿐인데, 그 요청도 호출량을 쓴다. */
  if (!isInKorea({ lat, lng })) {
    return fail(404, 'address_not_found', '이 위치의 주소를 찾지 못했습니다.')
  }

  const credentials = naverMapCredentials()

  if (!credentials) {
    console.error('[api] GET /api/maps/reverse-geocode — NEXT_PUBLIC_NAVER_MAP_KEY_ID/NAVER_MAP_KEY 가 없다')

    return fail(503, 'reverse_geocode_unavailable', '주소를 찾을 수 없습니다.')
  }

  let response: Response

  try {
    response = await fetch(reverseGeocodeUrl({ lat, lng }), {
      headers: {
        [MAP_KEY_ID_HEADER]: credentials.keyId,
        [MAP_KEY_HEADER]: credentials.key,
      },
      // 같은 좌표를 다시 부를 일이 거의 없다. 캐시해 봐야 메모리만 쓴다.
      cache: 'no-store',
    })
  } catch (cause) {
    return unexpected('GET /api/maps/reverse-geocode (network)', cause)
  }

  if (!response.ok) {
    if (response.status === 429) {
      return fail(429, 'reverse_geocode_rate_limited', '요청이 많습니다. 잠시 후 다시 시도해주세요.')
    }

    /* 키가 거절당했다 — Application 에 Reverse Geocoding 이 안 붙었거나 Secret 이 틀렸다.
       사용자가 할 수 있는 게 없으므로 키 없음과 같은 503 으로 내보내고, 원인은 로그에 남긴다. */
    if (response.status === 401 || response.status === 403) {
      console.error(
        `[api] GET /api/maps/reverse-geocode — 제공자가 키를 거절했다 ${response.status} ${await response.text()}`,
      )

      return fail(503, 'reverse_geocode_unavailable', '주소를 찾을 수 없습니다.')
    }

    // 제공자 응답 본문은 그대로 내보내지 않는다. 키·쿼터 같은 게 섞여 나온다.
    return unexpected('GET /api/maps/reverse-geocode', `${response.status} ${await response.text()}`)
  }

  let address: string | null

  try {
    address = toJibunAddress(await response.json())
  } catch (cause) {
    return unexpected('GET /api/maps/reverse-geocode (parse)', cause)
  }

  /* 바다 한가운데나 갓 매립한 땅에는 지번이 없다. 서버 잘못이 아니라 그 자리에
     주소가 없는 것이므로 404 로 알린다. 화면은 "주소를 찾지 못했습니다" 를 세운다. */
  if (!address) return fail(404, 'address_not_found', '이 위치의 주소를 찾지 못했습니다.')

  return ok({ address } satisfies ReverseGeocoded)
}
