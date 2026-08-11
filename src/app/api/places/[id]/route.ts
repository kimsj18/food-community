import { fail, notFound, ok, unauthorized, unexpected } from '@/lib/api/response'
import { coordinateField, type LatLng } from '@/lib/maps/coordinate'
import {
  checkImageCount,
  isUuid,
  readKeepImageIds,
  readLocationPatch,
  readNewImages,
  requireContent,
  requireTitle,
} from '@/lib/places/form'
import { isCompleteLocation } from '@/lib/places/location'
import { placeImageUrl, removePlaceImages, uploadPlaceImages } from '@/lib/places/images'
import { createSupabaseServerClient, getUserId } from '@/lib/supabase/server'
import type { SupabaseServerClient } from '@/lib/supabase/server'

/**
 * 맛집 상세와 수정, 삭제.
 *
 * 상세는 공개다(`place_select_public`). 수정과 삭제는 작성자만 한다 — 판단은 쿠키
 * 세션으로만 하고, `place_update_own` 정책이 DB 에서 한 번 더 막는다.
 *
 * 삭제는 소프트 삭제다. 행은 남고 `deleted_at` 만 찬다. 그래서 삭제도 UPDATE 이고
 * 정책도 `place_update_own` 이 맡는다.
 */
export type PlaceDetailItem = {
  id: string
  title: string
  content: string
  /**
   * 장소명. 사용자가 붙인 글 제목(`title`)과 다르다 — "소문난 손칼국수" 라는 글의
   * 장소명은 네이버 지역검색에서 고른 상호명이다. 지도 정보가 없는 옛 글에만 null 이다.
   */
  name: string | null
  address: string
  /**
   * 상세 화면의 지도가 잡을 자리. 지금은 필수라 항상 있다 — 없는 것은 지도 정보가
   * 생기기 전에 등록된 옛 글뿐이고, 그런 글은 고칠 때 장소부터 골라야 한다.
   */
  coordinate?: LatLng
  /** ISO 8601. "2025.07.15" 같은 표기는 화면이 정한다. */
  createdAt: string
  /** sort_order 순. 첫 장이 히어로다. id 는 수정 화면이 "남길 사진" 을 가리킬 때 쓴다. */
  images: { id: string; url: string }[]
  author: {
    userId: string
    nickname: string | null
  }
  /** 지금 보는 사람이 작성자인가. 수정 버튼을 띄울지 화면이 이 값으로 정한다. */
  isMine: boolean
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  if (!isUuid(id)) return notFound('맛집을 찾을 수 없습니다.')

  const supabase = await createSupabaseServerClient()
  const viewerId = await getUserId(supabase)

  return loadDetail(supabase, id, viewerId, 'GET /api/places/[id]')
}

/**
 * 맛집 수정. `multipart/form-data` 로 받는다.
 *
 * 필드는 전부 선택이고 보낸 것만 바뀐다.
 * - `title` / `content` — 있으면 등록과 같은 규칙으로 검사한다.
 * - `name` / `address` / `lat` / `lng` — 지도 정보. 보낸 칸만 바뀌고, 나머지는 지금
 *   저장된 값이 남는다.
 * - `keepImageIds` — 남길 기존 이미지의 id. 여러 장이면 같은 이름으로 여러 번.
 * - `images` — 새로 추가하는 파일.
 *
 * 사진은 "최종 목록" 으로 받는다. `keepImageIds` 에 없는 기존 이미지는 지워진다.
 * 둘 다 비어 있으면 사진은 건드리지 않은 것으로 본다 — 제목만 고치는 경우다.
 * 사진을 0장으로 만드는 요청은 애초에 규칙 위반이라 이 해석이 모호해지지 않는다.
 *
 * 무엇을 고치든 저장이 끝난 뒤의 지도 정보는 네 칸이 다 차 있어야 한다. 지도 정보가
 * 생기기 전에 등록된 옛 글은 그래서 장소를 고르지 않으면 제목 한 줄도 못 고친다 —
 * DB 의 `place_location_required` 가 어차피 그 UPDATE 를 거절하므로, 여기서 먼저
 * 읽을 수 있는 문장으로 돌려준다.
 */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  if (!isUuid(id)) return notFound('맛집을 찾을 수 없습니다.')

  const supabase = await createSupabaseServerClient()
  const userId = await getUserId(supabase)

  if (!userId) return unauthorized()

  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return fail(400, 'invalid_body', '요청 형식이 올바르지 않습니다.')
  }

  // 지도 정보까지 읽는다. 보낸 칸과 합쳐서 저장 뒤의 모습이 온전한지 봐야 한다.
  const { data: place, error: readError } = await supabase
    .from('place')
    .select('id, user_id, name, address, lat, lng')
    .eq('id', id)
    .is('deleted_at', null)
    .maybeSingle()

  if (readError) return unexpected('PATCH /api/places/[id] (select)', readError)
  if (!place) return notFound('맛집을 찾을 수 없습니다.')

  // RLS 도 남의 행은 막지만, 그때는 "0행이 바뀜" 으로 나와서 없는 글과 구별되지 않는다.
  if (place.user_id !== userId) {
    return fail(403, 'forbidden', '내가 등록한 맛집만 수정할 수 있습니다.')
  }

  const title = form.has('title') ? requireTitle(form) : undefined
  if (title instanceof Response) return title

  const content = form.has('content') ? requireContent(form) : undefined
  if (content instanceof Response) return content

  const patch = readLocationPatch(form)
  if (patch instanceof Response) return patch

  const newImages = readNewImages(form)
  if (newImages instanceof Response) return newImages

  const keepIds = readKeepImageIds(form)
  const touchesImages = keepIds.length > 0 || newImages.length > 0
  const touchesLocation =
    patch.name !== undefined || patch.address !== undefined || patch.coordinate !== undefined

  if (title === undefined && content === undefined && !touchesLocation && !touchesImages) {
    return fail(400, 'empty_patch', '바꿀 내용이 없습니다.')
  }

  /* 저장 뒤의 지도 정보. 보낸 칸이 이기고 나머지는 지금 값이 남는다.
     사진만 바꾸는 수정에도 같은 검사를 건다 — 지도 정보가 반쪽인 맛집은 어느 화면에도
     제대로 서지 못하므로, 고치는 김에 채우게 한다. */
  const location = {
    name: patch.name ?? place.name ?? '',
    address: patch.address ?? place.address,
    coordinate: patch.coordinate ?? coordinateField(place).coordinate,
  }

  if (!isCompleteLocation(location)) {
    return fail(400, 'location_required', '장소를 선택해야 저장할 수 있습니다.')
  }

  const plan = touchesImages ? await planImages(supabase, id, keepIds, newImages.length) : null
  if (plan instanceof Response) return plan

  // 여기까지가 검증이다. 아래부터 실제로 바꾼다.
  // 스토리지와 DB 를 묶는 트랜잭션이 없으므로, 되돌릴 수 없는 일(업로드)을 먼저 하고
  // DB 변경은 몰아서 한다. 중간에 실패하면 되돌릴 수 있는 데까지 되돌린다.
  const uploaded = plan
    ? await uploadPlaceImages(supabase, userId, newImages, 'PATCH /api/places/[id]')
    : []

  if (uploaded instanceof Response) return uploaded

  if (title !== undefined || content !== undefined || touchesLocation) {
    const { error } = await supabase
      .from('place')
      .update({
        ...(title !== undefined && { title }),
        ...(content !== undefined && { content }),
        /* 지도 정보는 네 칸을 같이 쓴다. 한 칸만 보낸 요청이어도 나머지는 위에서 지금
           값으로 채워 뒀으므로, 저장된 모습은 항상 온전한 한 벌이다. */
        ...(touchesLocation && {
          name: location.name,
          address: location.address,
          lat: location.coordinate.lat,
          lng: location.coordinate.lng,
        }),
      })
      .eq('id', id)

    if (error) {
      await removePlaceImages(supabase, uploaded)

      return unexpected('PATCH /api/places/[id] (update)', error)
    }
  }

  if (plan) {
    const applied = await applyImagePlan(supabase, id, plan, uploaded)

    if (applied instanceof Response) return applied
  }

  return loadDetail(supabase, id, userId, 'PATCH /api/places/[id]')
}

/** 삭제 결과. 화면은 이 id 를 목록에서 뺀다. */
export type PlaceDeleted = { id: string }

/**
 * 맛집 삭제. 행을 지우지 않고 `deleted_at` 만 채운다(소프트 삭제).
 *
 * 지운 글은 목록에도 상세에도 나오지 않는다. 그 판단은 라우트마다 붙인 필터가 아니라
 * `place_select_public` 정책이 한다 — 필터는 새 조회를 하나 만들 때마다 빠뜨릴 수 있지만
 * 정책은 모든 경로에 한 번에 걸린다.
 *
 * 사진은 스토리지에 그대로 둔다. 되살릴 때 필요하고, 오브젝트는 조회 경로가 아니라
 * `place_image` 행을 통해서만 주소가 나가기 때문이다.
 *
 * 작성자만 지울 수 있다. 판단은 쿠키 세션으로만 하고 `soft_delete_place` 가 DB 에서
 * 한 번 더 막는다.
 */
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  if (!isUuid(id)) return notFound('맛집을 찾을 수 없습니다.')

  const supabase = await createSupabaseServerClient()
  const userId = await getUserId(supabase)

  if (!userId) return unauthorized()

  const { data: place, error: readError } = await supabase
    .from('place')
    .select('id, user_id')
    .eq('id', id)
    .is('deleted_at', null)
    .maybeSingle()

  if (readError) return unexpected('DELETE /api/places/[id] (select)', readError)
  // 이미 지운 글도 여기로 떨어진다. 두 번 눌러도 없는 글과 같은 404 다.
  if (!place) return notFound('맛집을 찾을 수 없습니다.')

  // PATCH 와 같은 이유로 소유자를 여기서 본다. RLS 만으로는 "0행이 바뀜" 이 되어
  // 남의 글과 없는 글이 구별되지 않는다.
  if (place.user_id !== userId) {
    return fail(403, 'forbidden', '내가 등록한 맛집만 삭제할 수 있습니다.')
  }

  // 평범한 UPDATE 로는 못 지운다. WHERE 절이 컬럼을 읽는 UPDATE 에는 SELECT 정책이
  // "바뀐 뒤의 행" 에도 걸리는데, `place_select_public` 은 deleted_at is null 만
  // 통과시키므로 deleted_at 을 채우는 순간 그 행이 자기 정책에 걸려 튕긴다.
  // RLS 를 우회하는 `soft_delete_place` 가 대신 지운다 — 소유자 검사는 그 안에 있다.
  const { data: deletedId, error } = await supabase.rpc('soft_delete_place', { place_id: id })

  if (error) return unexpected('DELETE /api/places/[id] (soft delete)', error)
  // 위 조회와 이 호출 사이에 누가 먼저 지웠다. 두 번 눌렀을 때와 같은 404 다.
  if (!deletedId) return notFound('맛집을 찾을 수 없습니다.')

  return ok({ id } satisfies PlaceDeleted)
}

type ImagePlan = {
  /** 지울 기존 이미지. 행을 먼저 지우고 오브젝트를 지운다. */
  removed: { id: string; image_path: string }[]
  /** 새 이미지 행의 시작 순번. 남긴 이미지 뒤에 붙는다. */
  nextSortOrder: number
}

/**
 * 사진 최종 목록을 검사해서 무엇을 지울지 정한다. 아직 아무것도 바꾸지 않는다.
 */
async function planImages(
  supabase: SupabaseServerClient,
  placeId: string,
  keepIds: string[],
  newCount: number,
): Promise<ImagePlan | Response> {
  const { data: existing, error } = await supabase
    .from('place_image')
    .select('id, image_path, sort_order')
    .eq('place_id', placeId)

  if (error) return unexpected('PATCH /api/places/[id] (place_image select)', error)

  const keep = existing.filter((image) => keepIds.includes(image.id))

  // 남기라고 한 id 가 이 맛집에 없다. 화면이 낡은 목록을 들고 있는 상황이다.
  if (keep.length !== keepIds.length) {
    return fail(400, 'invalid_image_selection', '사진 목록이 최신이 아닙니다. 새로고침해주세요.')
  }

  const countError = checkImageCount(keep.length + newCount)
  if (countError) return countError

  return {
    removed: existing.filter((image) => !keepIds.includes(image.id)),
    // 남긴 사진의 순번은 그대로 두고 새 사진을 뒤에 붙인다. 전체를 다시 매기면
    // 바뀌지 않은 행까지 전부 UPDATE 해야 한다.
    nextSortOrder: keep.reduce((max, image) => Math.max(max, image.sort_order + 1), 0),
  }
}

/** 새 이미지 행을 넣고 빠진 이미지를 지운다. 실패하면 이 함수가 한 일만 되돌린다. */
async function applyImagePlan(
  supabase: SupabaseServerClient,
  placeId: string,
  plan: ImagePlan,
  uploaded: string[],
): Promise<null | Response> {
  if (uploaded.length > 0) {
    const rows = uploaded.map((image_path, index) => ({
      place_id: placeId,
      image_path,
      sort_order: plan.nextSortOrder + index,
    }))

    const { error } = await supabase.from('place_image').insert(rows)

    if (error) {
      await removePlaceImages(supabase, uploaded)

      return unexpected('PATCH /api/places/[id] (place_image insert)', error)
    }
  }

  if (plan.removed.length === 0) return null

  const { error } = await supabase
    .from('place_image')
    .delete()
    .in(
      'id',
      plan.removed.map((image) => image.id),
    )

  if (error) {
    // 지우기가 실패하면 사진이 남긴 것 + 지울 것 + 새것이 되어 상한을 넘을 수 있다.
    // 방금 넣은 행을 도로 빼서 사진 목록은 원래대로 돌린다.
    await supabase.from('place_image').delete().eq('place_id', placeId).in('image_path', uploaded)
    await removePlaceImages(supabase, uploaded)

    return unexpected('PATCH /api/places/[id] (place_image delete)', error)
  }

  // 행이 사라진 뒤에 오브젝트를 지운다. 순서가 반대면 실패했을 때 깨진 URL 이 남는다.
  await removePlaceImages(
    supabase,
    plan.removed.map((image) => image.image_path),
  )

  return null
}

/** 상세 응답 한 벌. GET 과 PATCH 가 같은 모양을 돌려주도록 한곳에 모은다. */
async function loadDetail(
  supabase: SupabaseServerClient,
  id: string,
  viewerId: string | null,
  context: string,
): Promise<Response> {
  const { data: place, error } = await supabase
    .from('place')
    .select(
      'id, title, content, name, address, lat, lng, created_at, user_id, place_image(id, image_path, sort_order)',
    )
    .eq('id', id)
    // 소프트 삭제된 글은 없는 글과 똑같이 다룬다. 목록과 같은 이유로 조건을 여기에도 적는다.
    .is('deleted_at', null)
    .maybeSingle()

  if (error) return unexpected(context, error)
  if (!place) return notFound('맛집을 찾을 수 없습니다.')

  // place 와 profile 사이에는 FK 가 없어서 PostgREST 가 임베드하지 못한다. 따로 읽는다.
  const { data: profile, error: profileError } = await supabase
    .from('profile')
    .select('nickname')
    .eq('user_id', place.user_id)
    .maybeSingle()

  if (profileError) return unexpected(`${context} (profile)`, profileError)

  const detail: PlaceDetailItem = {
    id: place.id,
    title: place.title,
    content: place.content,
    name: place.name,
    address: place.address,
    ...coordinateField(place),
    createdAt: place.created_at,
    images: [...place.place_image]
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((image) => ({ id: image.id, url: placeImageUrl(image.image_path) })),
    author: {
      userId: place.user_id,
      nickname: profile?.nickname ?? null,
    },
    isMine: viewerId === place.user_id,
  }

  return ok(detail)
}
