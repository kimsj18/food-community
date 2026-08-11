import { fail, notFound, ok, unauthorized, unexpected } from '@/lib/api/response'
import { createSupabaseServerClient, getUserId } from '@/lib/supabase/server'
import {
  MAX_PROFILE_IMAGE_BYTES,
  PROFILE_IMAGE_BUCKET,
  isAllowedImageType,
  profileImagePath,
  publicImageUrl,
} from '@/lib/supabase/storage'
import type { TablesUpdate } from '@/lib/supabase/types'

/**
 * 내 프로필. user 와 1:1 이라 id 를 받지 않는다 — 대상은 언제나 쿠키 세션의 사용자다.
 *
 * `GET` 은 두지 않는다. 화면이 프로필을 읽는 통로는 `/api/auth/me` 하나뿐이고,
 * 여기에 또 두면 같은 값을 주는 곳이 둘이 된다.
 */
export type Profile = {
  nickname: string | null
  /** 조립된 공개 URL. DB 에 저장되는 건 경로뿐이다. */
  imageUrl: string | null
}

const NICKNAME_MAX = 20

/**
 * 닉네임·이미지 변경. `multipart/form-data` 로 받는다.
 *
 * 필드는 `nickname`(문자열)과 `image`(파일)이고 둘 다 선택이다. 보낸 것만 바뀐다.
 *
 * 클라이언트가 보낸 user id 는 쓰지 않는다. 대상 행은 `getUserId()` 가 검증한
 * 쿠키 JWT 로만 정하고, `profile_update_own` 정책이 DB 에서 한 번 더 막는다.
 */
export async function PATCH(request: Request) {
  const supabase = await createSupabaseServerClient()
  const userId = await getUserId(supabase)

  if (!userId) return unauthorized()

  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return fail(400, 'invalid_body', '요청 형식이 올바르지 않습니다.')
  }

  const patch = readPatch(form)
  if (patch instanceof Response) return patch

  // 이미지를 바꾸면 이전 오브젝트를 지워야 해서 현재 경로를 먼저 읽어둔다.
  const { data: current, error: readError } = await supabase
    .from('profile')
    .select('image_path')
    .eq('user_id', userId)
    .maybeSingle()

  if (readError) return unexpected('PATCH /api/profile (select)', readError)
  if (!current) return notFound('프로필이 없습니다.')

  const update: TablesUpdate<'profile'> = {}
  if (patch.nickname !== undefined) update.nickname = patch.nickname

  let uploadedPath: string | null = null

  if (patch.image) {
    const path = profileImagePath(userId, patch.image.type)

    // readPatch 가 이미 타입을 걸렀다. 여기까지 null 이면 두 곳의 목록이 어긋난 것이다.
    if (!path) return unexpected('PATCH /api/profile (path)', patch.image.type)

    const { error } = await supabase.storage
      .from(PROFILE_IMAGE_BUCKET)
      .upload(path, patch.image, { contentType: patch.image.type })

    if (error) return unexpected('PATCH /api/profile (upload)', error)

    uploadedPath = path
    update.image_path = path
  }

  const { data: updated, error: updateError } = await supabase
    .from('profile')
    .update(update)
    .eq('user_id', userId)
    .select('nickname, image_path')
    .single()

  if (updateError || !updated) {
    // 행이 안 바뀌었는데 파일만 남으면 아무도 가리키지 않는 오브젝트가 된다.
    if (uploadedPath) await supabase.storage.from(PROFILE_IMAGE_BUCKET).remove([uploadedPath])

    return unexpected('PATCH /api/profile (update)', updateError)
  }

  await removeReplaced(supabase, uploadedPath ? current.image_path : null)

  const profile: Profile = {
    nickname: updated.nickname,
    imageUrl: updated.image_path
      ? publicImageUrl(PROFILE_IMAGE_BUCKET, updated.image_path)
      : null,
  }

  return ok(profile)
}

type Patch = {
  nickname?: string
  image?: File
}

/**
 * 폼을 검증해서 바꿀 값만 남긴다. 하나라도 어긋나면 400 Response 를 돌려준다.
 *
 * 이미지 검증은 여기서 끝낸다. 버킷에 file_size_limit / allowed_mime_types 를
 * 걸어두지 않았으므로 무엇이든 올라갈 수 있는 상태다.
 */
function readPatch(form: FormData): Patch | Response {
  const patch: Patch = {}
  const nickname = form.get('nickname')

  if (typeof nickname === 'string') {
    const trimmed = nickname.trim()

    if (!trimmed) {
      return fail(400, 'invalid_nickname', '닉네임을 입력해주세요.')
    }

    if (trimmed.length > NICKNAME_MAX) {
      return fail(400, 'invalid_nickname', `닉네임은 ${NICKNAME_MAX}자까지 쓸 수 있습니다.`)
    }

    patch.nickname = trimmed
  }

  const image = form.get('image')

  // 파일을 고르지 않은 input 도 필드는 실려 온다. size 0 이면 고르지 않은 것이다.
  if (image instanceof File && image.size > 0) {
    if (!isAllowedImageType(image.type)) {
      return fail(400, 'invalid_image', 'JPG · PNG · WebP · GIF 이미지만 올릴 수 있습니다.')
    }

    if (image.size > MAX_PROFILE_IMAGE_BYTES) {
      const mb = MAX_PROFILE_IMAGE_BYTES / 1024 / 1024

      return fail(400, 'image_too_large', `이미지는 ${mb}MB 까지 올릴 수 있습니다.`)
    }

    patch.image = image
  }

  if (patch.nickname === undefined && !patch.image) {
    return fail(400, 'empty_patch', '바꿀 내용이 없습니다.')
  }

  return patch
}

/**
 * 교체된 이전 이미지를 지운다.
 *
 * 실패해도 요청은 성공이다. 행은 이미 새 경로를 가리키고 있어서 사용자가 볼 화면은
 * 정상이다. 남는 건 청소 대상 파일 하나뿐이라 로그로만 남긴다.
 */
async function removeReplaced(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  path: string | null,
): Promise<void> {
  if (!path) return

  const { error } = await supabase.storage.from(PROFILE_IMAGE_BUCKET).remove([path])

  if (error) console.error('[api] PATCH /api/profile (이전 이미지 삭제)', error)
}
