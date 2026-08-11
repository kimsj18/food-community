import { cn } from '../cn'

export type SpinnerProps = {
  /** design.pen 은 24 하나만 정의한다. 나머지는 같은 비율로 확대/축소된다. */
  size?: number
  /** 로딩 상태를 스크린리더에 알린다. 주변에서 이미 설명하고 있으면 생략한다. */
  label?: string
  className?: string
}

/**
 * design.pen: Spinner (24×24)
 * - Track: ellipse 20×20 at (2,2), stroke $color-border-default 3
 * - Arc: path `M12 2a10 10 0 1 1-10 10`, stroke $color-text-brand 3, round cap
 *
 * 회전 애니메이션은 정적 시안에 표현할 수 없어 design.pen 에 없다.
 * 스피너의 존재 이유가 회전이므로 여기서 붙인다.
 */
export function Spinner({ size = 24, label, className }: SpinnerProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      role={label ? 'status' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn('animate-spin', className)}
    >
      <circle cx="12" cy="12" r="10" stroke="var(--color-border-default)" strokeWidth="3" />
      <path
        d="M12 2a10 10 0 1 1-10 10"
        stroke="var(--color-text-brand)"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  )
}
