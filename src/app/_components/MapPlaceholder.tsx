import { cn } from '@/design-system/cn'
import { Icon } from '@/design-system/Icon'

import { MAP_BOX, MAP_BOX_HEIGHT, type MapBoxSize } from './map-box'

/** 시안에 존재하는 세 높이. lg = 장소 등록 280, md = 상세 180, sm = 등록·상세 미니맵 160. */
export type MapPlaceholderSize = MapBoxSize

export type MapPlaceholderProps = {
  /** 스크린리더용 이름. 지도가 붙기 전까지는 자리표시자라는 걸 알려야 한다. */
  label?: string
  size?: MapPlaceholderSize
  className?: string
}

/**
 * design.pen: `08/16 Detail Page > Map Area`(180), `16 Detail Page Map > Map Preview`(160),
 * `12 Register Place > Map Box`(160), `13 Place Register > Map Section`(280)
 *
 * fill background-muted / cornerRadius 12 / map 아이콘 32 text-tertiary. 높이만 다르다.
 *
 * 지도가 없는 자리다. 시안의 지도 면에는 지도 스크린샷 이미지가 깔려 있지만, 그건 실제
 * 좌표와 무관한 목업이라 그대로 옮기지 않는다 — 코드에 넣으면 어느 맛집을 열어도 같은
 * 동네가 그려져서 사용자를 속인다.
 *
 * 좌표를 아는 자리에는 대신 `MapView` 가 들어간다. 이 컴포넌트가 남는 곳은 좌표가 없을
 * 때다 — 상세 화면(DB 에 좌표 컬럼이 없다), 등록 폼에서 아직 장소를 안 골랐을 때,
 * 그리고 `MapView` 가 지도를 못 받았을 때의 안쪽 그림.
 */
export function MapPlaceholder({
  label = '지도 자리',
  size = 'md',
  className,
}: MapPlaceholderProps) {
  return (
    <div
      role="img"
      aria-label={label}
      className={cn(MAP_BOX, MAP_BOX_HEIGHT[size], 'flex items-center justify-center', className)}
    >
      <Icon name="map" size={32} />
    </div>
  )
}
