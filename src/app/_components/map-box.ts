/**
 * 시안의 "지도 면" 상자. `MapPlaceholder`(빈 자리)와 `MapView`(진짜 지도)가 같이 쓴다.
 *
 * 지도가 뜨기 전·못 뜰 때는 자리표시자가 그려지고 뜨면 지도가 그려지는데, 두 상태가
 * 같은 크기·같은 모서리여야 화면이 튀지 않는다. 그래서 상자 값은 한 군데에 둔다.
 */

/** 시안에 존재하는 세 높이. lg = 장소 등록 280, md = 상세 180, sm = 등록·상세 미니맵 160. */
export type MapBoxSize = 'lg' | 'md' | 'sm'

/** 높이는 className 이 아니라 prop 으로 고른다. cn() 은 tailwind-merge 를 쓰지 않아서
 *  `h-40` 을 덧붙이면 Tailwind 의 클래스 정렬 순서에 따라 기본값이 이길 수 있다. */
export const MAP_BOX_HEIGHT: Record<MapBoxSize, string> = {
  lg: 'h-70',
  md: 'h-45',
  sm: 'h-40',
}

/** 시안의 지도 면: fill background-muted / cornerRadius 12($spacing-12 → rounded-md). */
export const MAP_BOX = 'bg-background-muted text-text-tertiary w-full overflow-hidden rounded-md'
