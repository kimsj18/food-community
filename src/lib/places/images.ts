import { unexpected } from '@/lib/api/response'
import type { SupabaseServerClient } from '@/lib/supabase/server'
import { PLACE_IMAGE_BUCKET, placeImagePath, publicImageUrl } from '@/lib/supabase/storage'

/**
 * 맛집 사진의 스토리지 쪽 일. 버킷 이름과 되돌리기를 한곳에 모은다.
 *
 * 라우트가 스토리지와 DB 를 둘 다 건드리는데 그 둘을 묶는 트랜잭션은 없다. 그래서
 * 실패했을 때 무엇을 지워야 하는지가 이 파일의 주제다. 남겨 두면 아무도 가리키지
 * 않는 오브젝트가 버킷에 쌓인다.
 */

/** 공개 URL. 호스트는 SUPABASE_STORAGE_URL 에서 온다. */
export function placeImageUrl(path: string): string {
  return publicImageUrl(PLACE_IMAGE_BUCKET, path)
}

/**
 * 파일들을 버킷에 올리고 저장된 경로를 순서대로 돌려준다.
 *
 * 한 장이라도 실패하면 그 요청에서 올라간 것들을 도로 지우고 Response 를 준다.
 * 절반만 올라간 채로 성공을 돌려주면 사진 수가 사용자가 고른 것과 달라진다.
 */
export async function uploadPlaceImages(
  supabase: SupabaseServerClient,
  userId: string,
  files: File[],
  context: string,
): Promise<string[] | Response> {
  const bucket = supabase.storage.from(PLACE_IMAGE_BUCKET)

  const results = await Promise.all(
    files.map(async (file) => {
      const path = placeImagePath(userId, file.type)

      // readNewImages 가 이미 타입을 걸렀다. 여기까지 null 이면 두 곳의 목록이 어긋난 것이다.
      if (!path) return { path: null, cause: file.type }

      const { error } = await bucket.upload(path, file, { contentType: file.type })

      return error ? { path: null, cause: error } : { path, cause: null }
    }),
  )

  const uploaded = results.map((result) => result.path).filter((path) => path !== null)
  const failure = results.find((result) => result.path === null)

  if (failure) {
    await removePlaceImages(supabase, uploaded)

    return unexpected(`${context} (upload)`, failure.cause)
  }

  return uploaded
}

/**
 * 오브젝트를 지운다.
 *
 * 실패해도 요청은 실패로 만들지 않는다. 이 함수를 부르는 시점에는 사용자가 볼 상태
 * (place 행과 place_image 행)가 이미 정리돼 있고, 남는 건 청소 대상 파일뿐이다.
 * 지워지지 않은 파일 때문에 성공한 저장을 되돌리는 게 더 나쁘다.
 */
export async function removePlaceImages(
  supabase: SupabaseServerClient,
  paths: string[],
): Promise<void> {
  if (paths.length === 0) return

  const { error } = await supabase.storage.from(PLACE_IMAGE_BUCKET).remove(paths)

  if (error) console.error('[api] place 이미지 삭제 실패', { paths, error })
}
