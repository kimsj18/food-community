/**
 * 클래스 이름을 합친다. tailwind-merge 는 쓰지 않는다.
 *
 * 컴포넌트가 상태별로 서로 배타적인 클래스 문자열을 고르는 구조라 충돌이 없고,
 * 소비자가 넘긴 className 은 항상 마지막에 붙어 CSS 우선순위로 이긴다.
 */
export function cn(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(' ')
}
