import { fail, ok, unauthorized, unexpected } from '@/lib/api/response'
import {
  NAVER_SEARCH_ENDPOINT,
  NAVER_SEARCH_KEY_HEADER,
  NAVER_SEARCH_KEY_ID_HEADER,
  SEARCH_RESULT_LIMIT,
  naverSearchCredentials,
  toPlaceSearchItems,
} from '@/lib/places/search'
import { createSupabaseServerClient, getUserId } from '@/lib/supabase/server'

export type { PlaceSearchItem } from '@/lib/places/search'

/**
 * 장소 검색. 맛집 등록 폼의 "장소 입력하기" 가 여는 검색 화면이 쓴다.
 * design.pen: `14 Place Search Result (Warm)` / `15 Place Search Empty (Warm)`
 *
 * 화면은 제공자를 모른다. `fetch('/api/places/search?q=...')` 로 부르고
 * `{ id, name, address }[]` 만 받는다. 제공자를 바꿔도 화면은 그대로다.
 *
 * 로그인해야 검색할 수 있다. 검색은 우리 API 키의 일일 호출량을 쓰는데, 등록은 어차피
 * 로그인해야 하므로 로그인 전에 열어둘 이유가 없다.
 *
 * `/api/places/[id]` 와 경로가 겹치지 않는다 — Next 는 정적 세그먼트(`search`)를
 * 동적 세그먼트(`[id]`)보다 먼저 맞춘다.
 */
export async function GET(request: Request) {
  const supabase = await createSupabaseServerClient()
  const userId = await getUserId(supabase)

  if (!userId) return unauthorized()

  const query = (new URL(request.url).searchParams.get('q') ?? '').trim()

  // 빈 검색어는 제공자를 부르지 않는다. 400 으로 돌려줘도 화면이 할 일이 없다.
  if (query === '') return ok([])

  const credentials = naverSearchCredentials()

  if (!credentials) {
    console.error('[api] GET /api/places/search — NAVER_SEARCH_KEY_ID/KEY 가 없다')

    return fail(503, 'search_unavailable', '장소 검색을 쓸 수 없습니다. 이름을 직접 입력해주세요.')
  }

  const url = `${NAVER_SEARCH_ENDPOINT}?query=${encodeURIComponent(query)}&display=${SEARCH_RESULT_LIMIT}`

  let response: Response

  try {
    response = await fetch(url, {
      headers: {
        [NAVER_SEARCH_KEY_ID_HEADER]: credentials.keyId,
        [NAVER_SEARCH_KEY_HEADER]: credentials.key,
      },
      // 검색 결과는 캐시하지 않는다. 상호는 바뀌고, 캐시가 남으면 지워진 가게가 계속 뜬다.
      cache: 'no-store',
    })
  } catch (cause) {
    return unexpected('GET /api/places/search (network)', cause)
  }

  if (!response.ok) {
    // 쿼터를 넘겼다. 서버 잘못이 아니라서 500 이 아니고, 잠시 뒤에는 되는 상태다.
    if (response.status === 429) {
      return fail(429, 'search_rate_limited', '검색 요청이 많습니다. 잠시 후 다시 시도해주세요.')
    }

    /* 키가 거절당했다 — 값이 틀렸거나, NCP 콘솔에서 지역검색을 아직 신청하지 않았거나.
       키가 아예 없는 경우와 사용자 입장에서는 같은 상황이므로 같은 503 으로 내보내
       "이름 직접 입력" 으로 넘긴다. 500 으로 두면 화면이 고칠 수 없는 오류처럼 보인다.
       진짜 원인은 서버 로그에만 남긴다. */
    if (response.status === 401 || response.status === 403) {
      console.error(
        `[api] GET /api/places/search — 제공자가 키를 거절했다 ${response.status} ${await response.text()}`,
      )

      return fail(503, 'search_unavailable', '장소 검색을 쓸 수 없습니다. 이름을 직접 입력해주세요.')
    }

    // 제공자 응답 본문은 그대로 내보내지 않는다. 키·쿼터 같은 게 섞여 나온다.
    return unexpected('GET /api/places/search', `${response.status} ${await response.text()}`)
  }

  try {
    return ok(toPlaceSearchItems(await response.json()))
  } catch (cause) {
    return unexpected('GET /api/places/search (parse)', cause)
  }
}
