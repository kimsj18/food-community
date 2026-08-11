/**
 * 화면 표기 규칙. BFF 는 ISO 8601 을 그대로 주고, 사람이 읽는 모양은 화면이 정한다.
 */

/**
 * 시간대는 Asia/Seoul 로 고정한다.
 *
 * 브라우저 로컬 시간대를 쓰면 같은 글이 보는 사람에 따라 하루 다른 날짜로 보이고,
 * 계약 테스트도 실행 머신의 TZ 를 타서 CI 에서만 깨진다. 동네 맛집 서비스라
 * 기준 시간대는 하나뿐이다.
 */
const DATE = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

/**
 * design.pen `08 Detail Page (Warm)` 의 날짜 표기 — "2025.07.15".
 *
 * ko-KR 의 기본 조합은 "2025. 07. 15." 라 부분을 직접 잇는다.
 */
export function formatPlaceDate(iso: string): string {
  const parts = DATE.formatToParts(new Date(iso))
  const value = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? ''

  return `${value('year')}.${value('month')}.${value('day')}`
}

/** 카드 한 줄 요약. 본문의 문단 구분을 없애 한 줄로 만든다. 자르는 건 CSS 가 한다. */
export function summarize(content: string): string {
  return content.replace(/\s+/g, ' ').trim()
}
