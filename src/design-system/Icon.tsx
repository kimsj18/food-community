import type { ComponentPropsWithoutRef } from 'react'

import { ICON_REGISTRY, type IconName, type IconSize } from './icons'

export type IconProps = {
  name: IconName
  /** design.pen 에 정의된 4개 사이즈. 기본 24 */
  size?: IconSize
  /**
   * 스크린리더에 읽힐 이름.
   * 생략하면 장식용으로 보고 aria-hidden 처리한다. 아이콘만 있는 버튼이라면
   * 버튼 쪽에 aria-label 을 주거나 여기에 label 을 넘길 것.
   */
  label?: string
} & Omit<ComponentPropsWithoutRef<'svg'>, 'width' | 'height' | 'name'>

/**
 * 색은 지정하지 않는다. lucide 가 stroke="currentColor" 로 그리므로
 * 부모의 텍스트 색(= semantic 토큰)을 그대로 상속한다.
 *
 * @example
 * <span className="text-text-brand"><Icon name="heart" size={20} /></span>
 */
export function Icon({ name, size = 24, label, ...svgProps }: IconProps) {
  const { component: Glyph } = ICON_REGISTRY[name]

  return (
    <Glyph
      width={size}
      height={size}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      {...svgProps}
    />
  )
}
