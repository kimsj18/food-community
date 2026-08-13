/**
 * design.pen 의 17 Main + Banner / 18 Banner Detail / 19 Payment Complete /
 * 20 My Page + Payment / 21 My Page + Cancel History 프레임에 들어 있는 더미 콘텐츠.
 *
 * `_data/places.ts` 와 성격이 다르다. places 는 BFF(`/api/places`) 응답 모양을 그대로
 * 흉내 낸 것이지만, 결제(프로그램·주문·취소)는 아직 스키마도 BFF 라우트도 없다.
 * 이 핸드오프는 화면만 옮기는 단계라, 값의 출처를 여기 한 곳으로 모아 두고
 * 화면은 이 모듈만 읽는다.
 *
 * BFF 가 생기면 이 파일은 `places.ts` 처럼 "응답 모양을 흉내 낸 스토리 픽스처" 로
 * 역할이 바뀐다. 그때 화면의 import 만 `fetch('/api/...')` 로 갈아끼우면 되도록
 * 타입을 화면이 필요한 모양 그대로 두었다. CLAUDE.md "데이터 접근 = Next.js BFF" 참고.
 *
 * 이미지는 시안이 Unsplash CDN URL 을 물고 있었지만 `public/images/` 로 내려받았다.
 * 테스트가 네트워크를 타면 CI 에서 불안정해지고, 시안이 참조하던 URL 이 만료되면
 * 화면이 깨진다. places 사진과 같은 처리다.
 */

/** 결제 상품(강연·소모임). 시안의 배너와 상품 상세가 같은 것을 가리킨다. */
export type Program = {
  id: string
  /** 시안 Status Badge 의 문자열. 지금은 "모집중" 하나뿐이다. */
  status: string
  title: string
  /** 배너 카드용 짧은 제목. 시안 배너는 "구로 맛집 탐방\n소모임" 으로 줄을 나눈다. */
  bannerTitle: string
  /** 배너 카드 한 줄 설명. */
  bannerCaption: string
  description: string
  /** 상세의 `일시` 값. 시안: "2026년 8월 20일 (토) 14:00" */
  schedule: string
  /** 결제 요약(바텀시트·영수증)의 짧은 일시. 시안: "2026.08.20 (토) 14:00" */
  scheduleShort: string
  /** 상세의 `장소` 값. */
  location: string
  /** 현재 참여 인원. */
  participants: number
  /** 최대 참여 가능 인원. */
  capacity: number
  /** 참가비(원). 표시할 때만 3자리마다 끊는다. */
  price: number
  bannerImageUrl: string
  heroImageUrl: string
}

export const PROGRAMS: Program[] = [
  {
    id: 'guro-matjip-tamlbang',
    status: '모집중',
    title: '구로 맛집 탐방 소모임',
    bannerTitle: '구로 맛집 탐방\n소모임',
    bannerCaption: '8/20 (토) · 선착순 12명',
    description:
      '매주 토요일, 구로·금천 지역의 숨은 맛집을 함께 찾아가는 소모임입니다. 맛집 탐방 후 솔직한 리뷰를 남기며, 동네 미식 문화를 함께 만들어갑니다.',
    schedule: '2026년 8월 20일 (토) 14:00',
    scheduleShort: '2026.08.20 (토) 14:00',
    location: '구로디지털단지역 2번 출구',
    participants: 8,
    capacity: 12,
    price: 15000,
    bannerImageUrl: '/images/program-banner.jpg',
    heroImageUrl: '/images/program-hero.jpg',
  },
]

/** 메인 배너가 거는 상품. 시안에는 배너가 한 장뿐이다. */
export const FEATURED_PROGRAM = PROGRAMS[0]

export function findProgram(id: string): Program | undefined {
  return PROGRAMS.find((program) => program.id === id)
}

/**
 * 마이페이지 결제 내역 한 줄.
 *
 * 시안 20 의 카드 3장은 전부 `결제완료` 다. 상태 문자열을 그대로 들고 있는 이유는
 * 배지 라벨이 곧 그 값이기 때문이다.
 */
export type PaymentRecord = {
  id: string
  title: string
  /** 결제일. 시안: "2026.08.20" */
  paidAt: string
  price: number
}

export const PAYMENTS: PaymentRecord[] = [
  { id: 'ORD-20260820-001', title: '구로 맛집 탐방 소모임', paidAt: '2026.08.20', price: 15000 },
  { id: 'ORD-20260815-001', title: '동네 베이킹 클래스', paidAt: '2026.08.15', price: 25000 },
  { id: 'ORD-20260810-001', title: '주말 와인 시음회', paidAt: '2026.08.10', price: 30000 },
]

/** 마이페이지 취소 내역 한 줄. 시안 21 은 카드 1장이다. */
export type CancelRecord = {
  id: string
  title: string
  /** 취소일. 시안은 값 뒤에 "취소" 를 붙여 "2026.08.11 취소" 로 쓴다. */
  cancelledAt: string
  price: number
}

export const CANCELLATIONS: CancelRecord[] = [
  { id: 'ORD-20260810-001', title: '주말 와인 시음회', cancelledAt: '2026.08.11', price: 30000 },
]

/**
 * 결제 완료 화면의 영수증.
 *
 * 결제 수단과 주문번호는 상품이 아니라 주문에 붙는 값이다. 결제 연동이 없는 지금은
 * 시안 값이 유일한 출처라 여기 둔다.
 */
export type Receipt = {
  orderId: string
  programTitle: string
  schedule: string
  price: number
  method: string
}

export const SAMPLE_RECEIPT: Receipt = {
  orderId: 'ORD-20260820-001',
  programTitle: '구로 맛집 탐방 소모임',
  schedule: '2026.08.20 (토) 14:00',
  price: 15000,
  method: '카카오페이',
}

/** 시안이 금액을 전부 "15,000원" 꼴로 쓴다. 화면마다 toLocaleString 을 반복하지 않는다. */
export function formatPrice(price: number): string {
  return `${price.toLocaleString('ko-KR')}원`
}
