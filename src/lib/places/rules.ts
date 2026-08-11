/**
 * 맛집 등록·수정 입력 규칙. 화면과 BFF 가 같은 값을 본다.
 *
 * 이 파일은 아무것도 import 하지 않는다. 화면(클라이언트 컴포넌트)이 그대로 가져다
 * 쓰기 때문이다. Supabase 쪽 모듈을 하나라도 끌어오면 서버 전용 env 코드가 브라우저
 * 번들에 섞여 들어간다.
 *
 * 규칙의 최종 근거는 DB 의 CHECK 제약이고, 관문은 BFF(`form.ts`)다. 화면이 이 값을
 * 같이 보는 이유는 저장 버튼을 미리 잠가 400 을 왕복하지 않기 위해서다.
 */

export const TITLE_MAX = 60
export const CONTENT_MIN = 10
export const CONTENT_MAX = 2000

/**
 * 지도 정보가 없는 옛 글의 주소에 남아 있는 값.
 *
 * 예전에는 주소가 선택 입력이었고, 고르지 않으면 `place.address` 의 DB 기본값으로
 * 이 문자열이 들어갔다. 지금은 지도 정보가 필수라 새로 들어가는 일이 없다 — 기본값도
 * 뺐고, `place_location_required` 가 이 값으로는 저장되지 않게 막는다.
 *
 * 상수를 남겨 두는 이유는 그때 등록된 행이 아직 있어서다. 화면은 이 문자열을
 * "아직 주소가 없다" 는 뜻으로 읽고, 그런 글은 고치려면 장소부터 골라야 한다.
 */
export const ADDRESS_PENDING = '등록 대기중'

/**
 * 주소 길이 상한. DB 에는 CHECK 가 없고 사용자가 직접 타이핑하는 값도 아니지만
 * (장소 검색 결과에서만 온다), BFF 는 클라이언트가 보낸 값을 믿지 않는다.
 */
export const ADDRESS_MAX = 200

/**
 * 장소명 길이 상한. DB 의 `place_name_max_length` 와 같은 값이다.
 *
 * 글 제목(`TITLE_MAX` 60)보다 넉넉한 이유는 출처가 다르기 때문이다. 제목은 사용자가
 * 직접 치지만 장소명은 네이버 지역검색이 돌려준 상호명이라 길이를 우리가 정하지 못한다.
 */
export const NAME_MAX = 100

/** 한 맛집에 붙일 수 있는 사진 수. 시안 Add Photo 타일의 카운터("0/5")와 같은 값이다. */
export const MAX_PLACE_IMAGES = 5

/** 사진은 최소 한 장이다. 이미지 없는 맛집 카드는 시안에 없다. */
export const MIN_PLACE_IMAGES = 1

/** 5MB. 맛집 사진은 아바타와 달리 화면 폭을 채우는 히어로로 쓰여서 조금 더 준다. */
export const MAX_PLACE_IMAGE_BYTES = 5 * 1024 * 1024

/**
 * 허용 이미지 타입 → 저장할 파일 확장자.
 *
 * 확장자를 원본 파일명에서 뽑지 않는다. 파일명은 사용자가 주는 값이라
 * `../..` 이나 `.html` 같은 게 그대로 경로에 실릴 수 있다.
 */
export const IMAGE_EXTENSION_BY_TYPE = new Map([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
  ['image/gif', 'gif'],
])

/** `<input type="file" accept>` 에 그대로 넣는 값. */
export const IMAGE_ACCEPT = [...IMAGE_EXTENSION_BY_TYPE.keys()].join(',')

export function isAllowedImageType(contentType: string): boolean {
  return IMAGE_EXTENSION_BY_TYPE.has(contentType)
}

/**
 * 새로 올리는 파일이 실려 오는 필드 이름. 여러 장이면 같은 이름으로 여러 번 붙인다.
 * 수정에서 남길 기존 이미지는 `keepImageIds` 로 id 만 보낸다.
 */
export const NEW_IMAGES_FIELD = 'images'
export const KEEP_IMAGE_IDS_FIELD = 'keepImageIds'
