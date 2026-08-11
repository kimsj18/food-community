/**
 * 화면 폭 규칙. design.pen 에는 360 모바일 프레임밖에 없어서, 태블릿·데스크톱은
 * 여기서 정한다. 규칙은 하나다 — 콘텐츠는 정해진 최대 폭까지만 커지고 나머지는
 * 좌우 여백이 된다.
 *
 * Tailwind v4 의 `max-w-<n>` 은 `calc(var(--spacing) * n)` 이라 320 = 80rem = 1280px.
 */

/** 카드 그리드가 있는 화면(메인·마이페이지). 최대 1280. */
export const CONTAINER = 'mx-auto w-full max-w-320 px-4 md:px-6'

/**
 * 본문 텍스트가 주인공인 화면(상세). 720px.
 * 1280 까지 늘리면 한 줄이 200자를 넘어 읽을 수 없다.
 */
export const READING = 'mx-auto w-full max-w-180 px-4 md:px-6'

/** 폼 화면(등록). 640px. 입력 필드는 넓어질수록 쓰기 나빠진다. */
export const FORM = 'mx-auto w-full max-w-160 px-4 md:px-6'

/**
 * 모바일에서 하단 고정 탭바에 콘텐츠가 가리지 않도록 비우는 자리.
 * 탭바 높이 56 + 여유. md 부터는 탭바가 상단 헤더로 바뀌므로 필요 없다.
 */
export const BOTTOM_NAV_SPACE = 'pb-20 md:pb-0'

/**
 * 카드 그리드. 모바일 1열에서 시작해 1280 컨테이너에서 4열이 된다.
 * gap 은 시안 List Section 의 spacing-12.
 */
export const CARD_GRID = 'grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
