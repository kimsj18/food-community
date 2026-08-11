import type { ReactNode } from 'react'
import { expect } from 'storybook/test'

import { cn } from '../cn'

/** 컴포넌트 스토리가 공유하는 배경. 실제 화면과 같은 background-default 위에 올린다. */
export function Stage({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('bg-background-default flex flex-col gap-8 p-8', className)}>{children}</div>
  )
}

/** design.pen 컴포넌트 이름을 라벨로 달아 시안과 나란히 대조할 수 있게 한다. */
export function Specimen({
  label,
  children,
  className,
}: {
  label: string
  children: ReactNode
  className?: string
}) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-label-md text-text-tertiary font-mono">{label}</p>
      <div className={cn('flex flex-wrap items-start gap-4', className)}>{children}</div>
    </div>
  )
}

/**
 * 렌더된 computed style 을 design.pen 스펙과 대조한다.
 * 어긋난 항목만 골라 한 번에 보여줘야 실패 원인을 바로 알 수 있어서
 * 속성별 assert 가 아니라 객체 비교로 만들었다.
 */
export async function expectStyle(element: Element, expected: Record<string, string>) {
  const style = getComputedStyle(element)
  const actual = Object.fromEntries(
    Object.keys(expected).map((key) => [key, style.getPropertyValue(toCssProperty(key))]),
  )
  await expect(actual).toEqual(expected)
}

function toCssProperty(key: string) {
  return key.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`)
}

/**
 * 시안이 높이의 절반을 cornerRadius 로 준 것들(Chip 16/32, Badge 10/20, Icon Button 24/48,
 * Switch·Radio 10/20)은 코드에서 rounded-full 로 옮겼다.
 * rounded-full 은 `calc(infinity * 1px)` 이라 computed 값을 문자열로 비교할 수 없어서
 * "반지름이 높이의 절반 이상"인지로 확인한다.
 */
export async function expectPill(element: Element) {
  const style = getComputedStyle(element)
  const radius = Number.parseFloat(style.borderRadius)
  const height = Number.parseFloat(style.height)
  await expect(radius).toBeGreaterThanOrEqual(height / 2)
}
