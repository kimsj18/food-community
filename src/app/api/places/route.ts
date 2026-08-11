import { created, fail, ok, unauthorized, unexpected } from '@/lib/api/response'
import { coordinateField, type LatLng } from '@/lib/maps/coordinate'
import {
  checkImageCount,
  readNewImages,
  requireContent,
  requireLocation,
  requireTitle,
} from '@/lib/places/form'
import { placeImageUrl, removePlaceImages, uploadPlaceImages } from '@/lib/places/images'
import { createSupabaseServerClient, getUserId } from '@/lib/supabase/server'
import type { SupabaseServerClient } from '@/lib/supabase/server'

/**
 * 맛집 목록과 등록. BFF 패턴의 기준 구현이다. 새 라우트는 이 모양을 따라간다.
 *
 * - Supabase 호출은 이 파일 안에서만 한다. 화면은 `fetch('/api/places')` 만 안다.
 * - 응답은 도메인 모양으로 바꾼다. `{ data, error }` 를 그대로 내보내지 않는다.
 * - 인증은 쿠키 세션으로만 판단한다. 목록은 공개라 로그인 없이도 읽히고
 *   (`place_select_public`), 등록은 로그인해야 한다(`place_insert_own`).
 */
export type PlaceListItem = {
  id: string
  title: string
  content: string
  /** 장소명. 사용자가 붙인 글 제목(`title`)과 다르다. 지도 정보가 없는 옛 글에만 null 이다. */
  name: string | null
  address: string
  /**
   * 지도에 찍을 자리. 지금은 필수라 항상 있다 — 없는 것은 지도 정보가 생기기 전에
   * 등록된 옛 글뿐이다.
   */
  coordinate?: LatLng
  /** ISO 8601. "2025.07.15" 같은 표기는 화면이 정한다. */
  createdAt: string
  /** sort_order 순. 첫 장이 카드 썸네일 겸 상세 히어로다. */
  imageUrls: string[]
  author: {
    userId: string
    nickname: string | null
  }
}

/** 등록 결과. 화면은 이 id 로 상세 화면으로 넘어간다. */
export type PlaceCreated = { id: string }

/**
 * 목록. 기본은 전체 공개 목록이고(`place_select_public`), `?mine=true` 면 로그인한
 * 사용자가 쓴 글만 준다. 마이페이지의 "내가 쓴 글" 이 그 모드를 쓴다.
 *
 * 누구 글인지를 쿼리로 받지 않는 이유는 등록과 같다. 클라이언트가 보낸 user id 는
 * 믿지 않고 `getUserId()` 가 검증한 쿠키 JWT 로만 정한다. 필터를 쿼리로 받으면
 * 아무나 남의 id 를 넣어 그 사람의 글 목록을 뽑아 갈 수 있다.
 */
export async function GET(request: Request) {
  const supabase = await createSupabaseServerClient()
  const onlyMine = new URL(request.url).searchParams.get('mine') === 'true'

  let authorId: string | null = null

  if (onlyMine) {
    authorId = await getUserId(supabase)

    if (!authorId) return unauthorized()
  }

  const query = supabase
    .from('place')
    .select(
      'id, title, content, name, address, lat, lng, created_at, user_id, place_image(image_path, sort_order)',
    )
    // 소프트 삭제된 글은 목록에 없다. `place_select_public` 이 이미 같은 조건으로 막지만,
    // 조회 조건을 라우트에도 적어 두면 이 쿼리만 읽어도 무엇이 빠지는지 알 수 있다.
    .is('deleted_at', null)
    .order('created_at', { ascending: false })

  const { data: places, error } = await (authorId ? query.eq('user_id', authorId) : query)

  if (error) return unexpected('GET /api/places', error)

  const nicknames = await fetchNicknames(
    supabase,
    places.map((place) => place.user_id),
  )

  if (nicknames instanceof Response) return nicknames

  const items: PlaceListItem[] = places.map((place) => ({
    id: place.id,
    title: place.title,
    content: place.content,
    name: place.name,
    address: place.address,
    ...coordinateField(place),
    createdAt: place.created_at,
    imageUrls: [...place.place_image]
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((image) => placeImageUrl(image.image_path)),
    author: {
      userId: place.user_id,
      nickname: nicknames.get(place.user_id) ?? null,
    },
  }))

  return ok(items)
}

/**
 * 맛집 등록. `multipart/form-data` 로 받는다.
 *
 * 필드는 전부 필수다 — `title`, `content`(10자 이상), `images`(파일 1~5장),
 * 그리고 지도 정보 한 벌인 `name`·`address`·`lat`·`lng`.
 *
 * 지도 정보를 필수로 두는 이유는 목록·상세가 지도를 중심으로 돌아가서다. 네 칸 중
 * 하나라도 없으면 그 맛집은 지도에 자리를 못 잡는다. 값은 장소 고르기 화면에서 한꺼번에
 * 오고(검색해서 고른 장소이거나 지도를 끌어 맞춘 자리), 같은 규칙이 DB 의
 * `place_location_required` 에도 걸려 있다.
 *
 * 작성자는 받지 않는다. 클라이언트가 보낸 user id 는 믿지 않고 `getUserId()` 가
 * 검증한 쿠키 JWT 로만 정한다. `place_insert_own` 정책이 DB 에서 한 번 더 막는다.
 */
export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient()
  const userId = await getUserId(supabase)

  if (!userId) return unauthorized()

  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return fail(400, 'invalid_body', '요청 형식이 올바르지 않습니다.')
  }

  const title = requireTitle(form)
  if (title instanceof Response) return title

  const content = requireContent(form)
  if (content instanceof Response) return content

  const images = readNewImages(form)
  if (images instanceof Response) return images

  const countError = checkImageCount(images.length)
  if (countError) return countError

  const location = requireLocation(form)
  if (location instanceof Response) return location

  // 스토리지와 DB 를 묶는 트랜잭션은 없다. place 행을 먼저 만드는 이유는 여기서
  // 막히면(RLS·CHECK) 파일을 올리기 전에 끝나기 때문이다.
  const { data: place, error: insertError } = await supabase
    .from('place')
    .insert({
      title,
      content,
      user_id: userId,
      name: location.name,
      address: location.address,
      lat: location.coordinate.lat,
      lng: location.coordinate.lng,
    })
    .select('id')
    .single()

  if (insertError || !place) return unexpected('POST /api/places (place)', insertError)

  const paths = await uploadPlaceImages(supabase, userId, images, 'POST /api/places')

  if (paths instanceof Response) {
    // 사진 없는 place 행이 남으면 목록 카드에 그릴 게 없다. 되돌린다.
    await deletePlace(supabase, place.id)

    return paths
  }

  const rows = paths.map((image_path, index) => ({
    place_id: place.id,
    image_path,
    sort_order: index,
  }))

  const { error: imageError } = await supabase.from('place_image').insert(rows)

  if (imageError) {
    await deletePlace(supabase, place.id)
    await removePlaceImages(supabase, paths)

    return unexpected('POST /api/places (place_image)', imageError)
  }

  return created({ id: place.id } satisfies PlaceCreated)
}

/** 되돌리기. place_image 행은 FK 의 on delete cascade 가 같이 지운다. */
async function deletePlace(supabase: SupabaseServerClient, placeId: string): Promise<void> {
  const { error } = await supabase.from('place').delete().eq('id', placeId)

  if (error) console.error('[api] POST /api/places (되돌리기 실패)', { placeId, error })
}

/**
 * place 와 profile 은 둘 다 auth.users 를 가리킬 뿐 서로 FK 가 없다. PostgREST 가
 * 임베드하지 못하므로 작성자 닉네임은 따로 받아 붙인다.
 */
async function fetchNicknames(
  supabase: SupabaseServerClient,
  userIds: string[],
): Promise<Map<string, string | null> | Response> {
  const unique = [...new Set(userIds)]

  if (unique.length === 0) return new Map()

  const { data, error } = await supabase
    .from('profile')
    .select('user_id, nickname')
    .in('user_id', unique)

  if (error) return unexpected('GET /api/places (profile)', error)

  return new Map(data.map((profile) => [profile.user_id, profile.nickname]))
}
