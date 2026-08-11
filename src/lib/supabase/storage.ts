import { IMAGE_EXTENSION_BY_TYPE, isAllowedImageType } from '@/lib/places/rules'

import { supabaseStorageUrl } from './env'

/**
 * Storage 규약. 버킷 이름과 경로 규칙을 한곳에 모은다.
 *
 * DB 에는 경로만 저장하고 공개 URL 은 읽을 때 조립한다(`supabaseStorageUrl()`).
 * SDK 의 `getPublicUrl()` 을 쓰지 않는 이유도 같다 — 그 함수는 클라이언트에 박힌
 * 프로젝트 URL 을 쓰므로 주소를 환경변수로 바꿀 여지가 없다.
 *
 * 허용 타입 목록은 `@/lib/places/rules` 에 있다. 화면도 같은 목록을 봐야 해서
 * (파일 input 의 accept) Supabase 를 모르는 쪽에 두었다.
 */

export const PROFILE_IMAGE_BUCKET = 'profile-image'

export const PLACE_IMAGE_BUCKET = 'place-image'

/** 2MB. 버킷에는 file_size_limit 이 없어서 BFF 가 문지기 노릇을 한다. */
export const MAX_PROFILE_IMAGE_BYTES = 2 * 1024 * 1024

export { isAllowedImageType }

/**
 * 이미지를 올릴 경로. `<user-id>/<uuid-v4>.<ext>`. 허용하지 않는 타입이면 null.
 *
 * 파일명은 uuid v4 다. 원본 이름을 쓰면 같은 이름끼리 덮어쓰고, 이름 자체가
 * 공개 URL 로 새어 나간다.
 *
 * 사용자 id 폴더로 한 번 감싸는 건 스토리지 RLS 정책이 요구하는 모양이다
 * (`<bucket>_object_insert_own`: `(storage.foldername(name))[1] = auth.uid()`).
 * 남의 폴더에는 애초에 쓸 수 없으므로, BFF 의 권한 검사가 뚫려도 DB 가 한 번 더 막는다.
 */
function imageObjectPath(userId: string, contentType: string): string | null {
  const extension = IMAGE_EXTENSION_BY_TYPE.get(contentType)

  if (!extension) return null

  return `${userId}/${crypto.randomUUID()}.${extension}`
}

export function profileImagePath(userId: string, contentType: string): string | null {
  return imageObjectPath(userId, contentType)
}

export function placeImagePath(userId: string, contentType: string): string | null {
  return imageObjectPath(userId, contentType)
}

/** 공개 버킷의 오브젝트 URL. 경로 조각은 인코딩해서 붙인다. */
export function publicImageUrl(bucket: string, path: string): string {
  const encoded = path.split('/').map(encodeURIComponent).join('/')

  return `${supabaseStorageUrl()}/${bucket}/${encoded}`
}
