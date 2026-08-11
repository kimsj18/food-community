import { fail } from '@/lib/api/response'
import { isInKorea, type LatLng } from '@/lib/maps/coordinate'

import type { PlaceLocation } from './location'
import {
  ADDRESS_MAX,
  ADDRESS_PENDING,
  CONTENT_MAX,
  CONTENT_MIN,
  KEEP_IMAGE_IDS_FIELD,
  MAX_PLACE_IMAGES,
  MAX_PLACE_IMAGE_BYTES,
  MIN_PLACE_IMAGES,
  NAME_MAX,
  NEW_IMAGES_FIELD,
  TITLE_MAX,
  isAllowedImageType,
} from './rules'

/**
 * 맛집 등록·수정 폼의 관문. 규칙 값 자체는 `rules.ts` 에 있고 화면도 같은 값을 본다.
 *
 * 화면 검사는 편의고 판정은 여기서 한다 — 브라우저를 거치지 않는 요청도 있다.
 * 규칙의 최종 근거는 DB 의 CHECK 제약(`place_title_not_blank` 등)이다. 여기서 한 번 더
 * 막는 이유는 제약 위반 메시지 대신 사용자가 읽을 문장을 돌려주기 위해서다.
 *
 * 어긋나면 400 `Response` 를 돌려준다. 라우트는 `instanceof Response` 로 갈라 그대로 반환한다.
 */

/** 제목. 필수 입력이라 값이 없으면 그 자체가 에러다. */
export function requireTitle(form: FormData): string | Response {
  const raw = form.get('title')

  if (typeof raw !== 'string' || raw.trim() === '') {
    return fail(400, 'invalid_title', '맛집 이름은 필수 입력 항목입니다.')
  }

  const title = raw.trim()

  if (title.length > TITLE_MAX) {
    return fail(400, 'invalid_title', `맛집 이름은 ${TITLE_MAX}자까지 쓸 수 있습니다.`)
  }

  return title
}

/** 내용. 필수이면서 10자 이상이다. */
export function requireContent(form: FormData): string | Response {
  const raw = form.get('content')

  if (typeof raw !== 'string' || raw.trim() === '') {
    return fail(400, 'invalid_content', '내용은 필수 입력 항목입니다.')
  }

  const content = raw.trim()

  if (content.length < CONTENT_MIN) {
    return fail(400, 'invalid_content', `내용은 ${CONTENT_MIN}자 이상 입력해주세요.`)
  }

  if (content.length > CONTENT_MAX) {
    return fail(400, 'invalid_content', `내용은 ${CONTENT_MAX}자까지 쓸 수 있습니다.`)
  }

  return content
}

/**
 * 새로 올라온 이미지 파일. 개수는 여기서 보지 않는다.
 *
 * 수정에서는 남기는 기존 이미지와 합쳐야 총 개수가 나오므로, 총량 판정은
 * `checkImageCount` 가 따로 한다.
 *
 * 타입·용량 검사는 여기서 끝낸다. 버킷에 file_size_limit / allowed_mime_types 를
 * 걸어두지 않았으므로 무엇이든 올라갈 수 있는 상태다.
 */
export function readNewImages(form: FormData): File[] | Response {
  const images: File[] = []

  for (const entry of form.getAll(NEW_IMAGES_FIELD)) {
    // 파일을 고르지 않은 input 도 필드는 실려 온다. size 0 이면 고르지 않은 것이다.
    if (!(entry instanceof File) || entry.size === 0) continue

    if (!isAllowedImageType(entry.type)) {
      return fail(400, 'invalid_image', 'JPG · PNG · WebP · GIF 이미지만 올릴 수 있습니다.')
    }

    if (entry.size > MAX_PLACE_IMAGE_BYTES) {
      const mb = MAX_PLACE_IMAGE_BYTES / 1024 / 1024

      return fail(400, 'image_too_large', `사진은 한 장에 ${mb}MB 까지 올릴 수 있습니다.`)
    }

    images.push(entry)
  }

  return images
}

/**
 * 지도 정보 한 벌(`name` / `address` / `lat` / `lng`). 등록에서는 넷이 다 있어야 한다.
 *
 * 값은 장소 고르기 화면에서만 온다(시안 `13`~`15`) — 검색해서 고른 장소이거나, 지도를
 * 끌어 맞춘 자리다. 그래도 여기서 다시 검사하는 이유는 브라우저를 거치지 않는 요청도
 * 있기 때문이다. 같은 규칙이 DB 의 `place_location_required` 에도 걸려 있다.
 */
export function requireLocation(form: FormData): PlaceLocation | Response {
  const name = requireName(form)
  if (name instanceof Response) return name

  const address = requireAddress(form)
  if (address instanceof Response) return address

  const coordinate = requireCoordinate(form)
  if (coordinate instanceof Response) return coordinate

  return { name, address, coordinate }
}

/**
 * 수정에서 온 지도 정보. 보낸 칸만 돌려주고, 보낸 칸은 등록과 같은 규칙으로 검사한다.
 *
 * 한 칸만 보내는 것도 막지 않는다 — 라우트가 지금 저장된 값과 합친 뒤에 네 칸이 다
 * 찼는지 본다. 폼은 항상 네 칸을 같이 보내지만, 그건 폼의 사정이다.
 */
export function readLocationPatch(form: FormData): Partial<PlaceLocation> | Response {
  const patch: Partial<PlaceLocation> = {}

  if (form.has('name')) {
    const name = requireName(form)
    if (name instanceof Response) return name

    patch.name = name
  }

  if (form.has('address')) {
    const address = requireAddress(form)
    if (address instanceof Response) return address

    patch.address = address
  }

  if (form.has('lat') || form.has('lng')) {
    const coordinate = requireCoordinate(form)
    if (coordinate instanceof Response) return coordinate

    patch.coordinate = coordinate
  }

  return patch
}

/** 장소명. 검색 결과의 상호명이거나 사용자가 직접 적은 이름이다. */
function requireName(form: FormData): string | Response {
  const raw = form.get('name')

  if (typeof raw !== 'string' || raw.trim() === '') {
    return fail(400, 'invalid_name', '장소를 선택해주세요.')
  }

  const name = raw.trim()

  if (name.length > NAME_MAX) {
    return fail(400, 'invalid_name', `장소명은 ${NAME_MAX}자까지 저장할 수 있습니다.`)
  }

  return name
}

/**
 * 지번주소. `ADDRESS_PENDING` 은 주소가 아니라 "아직 없다" 는 표시라 거절한다 —
 * 그 값이 실려 오는 건 옛 글을 고치면서 장소를 다시 고르지 않은 경우다.
 */
function requireAddress(form: FormData): string | Response {
  const raw = form.get('address')

  if (typeof raw !== 'string' || raw.trim() === '' || raw.trim() === ADDRESS_PENDING) {
    return fail(400, 'invalid_address', '주소가 비어 있습니다. 장소를 다시 골라주세요.')
  }

  const address = raw.trim()

  if (address.length > ADDRESS_MAX) {
    return fail(400, 'invalid_address', `주소는 ${ADDRESS_MAX}자까지 저장할 수 있습니다.`)
  }

  return address
}

/**
 * 좌표. `lat` 과 `lng` 는 항상 같이 온다 — 한쪽만 보내면 400 이다.
 *
 * 한반도 밖은 거절한다. 제공자가 다른 좌표계로 준 값이거나 손으로 지어낸 값이다.
 * 같은 조건이 DB 의 `place_coordinate_pair` / `place_coordinate_in_korea` 에도 있다.
 */
function requireCoordinate(form: FormData): LatLng | Response {
  if (!form.has('lat') || !form.has('lng')) {
    return fail(400, 'invalid_coordinate', '좌표가 올바르지 않습니다.')
  }

  const point = { lat: Number(form.get('lat')), lng: Number(form.get('lng')) }

  if (!Number.isFinite(point.lat) || !Number.isFinite(point.lng) || !isInKorea(point)) {
    return fail(400, 'invalid_coordinate', '좌표가 올바르지 않습니다.')
  }

  return point
}

/** 수정에서 남길 기존 이미지의 id. 중복은 걷어낸다. */
export function readKeepImageIds(form: FormData): string[] {
  const ids = form
    .getAll(KEEP_IMAGE_IDS_FIELD)
    .filter((entry): entry is string => typeof entry === 'string' && entry !== '')

  return [...new Set(ids)]
}

/** 저장 후 남을 사진 수. 어긋나면 400 Response, 맞으면 null. */
export function checkImageCount(total: number): Response | null {
  if (total < MIN_PLACE_IMAGES) {
    return fail(400, 'image_required', '사진을 최소 한 장 등록해주세요.')
  }

  if (total > MAX_PLACE_IMAGES) {
    return fail(400, 'too_many_images', `사진은 ${MAX_PLACE_IMAGES}장까지 올릴 수 있습니다.`)
  }

  return null
}

/**
 * PostgREST 에 uuid 가 아닌 문자열을 넘기면 "invalid input syntax" 에러가 난다.
 * 그건 서버 잘못이 아니라 없는 주소를 부른 것이므로 404 로 돌린다.
 */
export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
}
