/**
 * design.pen 의 07 Main / 08 Detail / 11 My Page 프레임에 들어 있는 더미 콘텐츠.
 *
 * 시안의 카드 인스턴스가 덮어쓴 문자열과 이미지를 그대로 옮겼다. 이미지는 Unsplash
 * CDN URL 이었지만 `public/images/` 로 내려받았다. 테스트가 네트워크를 타면
 * 오프라인/CI 에서 불안정해지고, 시안이 참조하던 URL 이 만료되면 화면이 깨진다.
 *
 * 모양은 BFF 응답(`PlaceListItem` / `PlaceDetailItem`)과 같다. 화면은 데이터를
 * `fetch('/api/places')` 로만 받으므로, 스토리가 시안 값을 세우려면 응답과 같은
 * 모양이어야 한다(`story-fetch.ts` 의 `mockFetch`).
 *
 * id 는 실제로는 uuid 다. 여기서는 스토리 어서션이 읽히도록 알아볼 수 있는 값을 썼다.
 */

import { ADDRESS_PENDING } from '@/lib/places/rules'

import type { Me } from '../api/auth/me/route'
import type { PlaceDetailItem } from '../api/places/[id]/route'
import type { PlaceListItem } from '../api/places/route'
import type { PlaceSearchItem } from '../api/places/search/route'

const AUTHOR = { userId: '00000000-0000-4000-8000-000000000000', nickname: '맛집탐험가' }
const NEIGHBOR = { userId: '00000000-0000-4000-8000-000000000001', nickname: '구로주민' }

/**
 * 지도 정보(`name` / `address` / `coordinate`)는 시안에 없다. 맛집마다 필수인 값이라
 * (`place_location_required`) 실제 응답에는 항상 실려 오므로 여기에도 채워 둔다.
 * 좌표는 각 주소가 있는 구로구 언저리다.
 *
 * `name` 은 글 제목과 다르다. 제목은 사용자가 붙인 말이고, 이름은 장소 검색에서 고른
 * 상호명이다. 스토리가 둘을 구별할 수 있도록 일부러 다른 문자열을 넣었다.
 */
export const PLACES: PlaceListItem[] = [
  {
    id: 'somunnan-kalguksu',
    title: '소문난 손칼국수',
    content:
      '구로시장 안쪽에 숨어있는 칼국수 맛집이에요.\n\n직접 반죽한 면발이 쫄깃하고, 멸치 육수가 시원하게 잘 우러나요. 김치도 직접 담그시는데 칼국수랑 같이 먹으면 진짜 맛있어요.\n\n주말 점심에 가면 좀 기다려야 하는데, 그만큼 가치 있습니다. 가족이랑 가기 딱 좋아요!',
    name: '소문난손칼국수 구로시장점',
    address: '서울 구로구 구로중앙로 123',
    coordinate: { lat: 37.4954, lng: 126.8874 },
    createdAt: '2025-07-15T03:00:00.000Z',
    imageUrls: ['/images/kalguksu.jpg'],
    author: AUTHOR,
  },
  {
    id: 'miso-garden',
    title: '미소가든',
    content:
      '계절 재료로만 상을 차리는 한정식집이에요.\n\n반찬이 매번 바뀌는데 하나도 빠짐없이 정갈합니다. 조용해서 어른들 모시고 가기 좋아요.',
    name: '미소가든 한정식',
    address: '서울 구로구 디지털로 250',
    coordinate: { lat: 37.4816, lng: 126.8994 },
    createdAt: '2025-07-02T03:00:00.000Z',
    imageUrls: ['/images/misogarden.jpg'],
    author: AUTHOR,
  },
  {
    id: 'haeundae-gopchang',
    title: '해운대 곱창',
    content:
      '양념 곱창이 매콤하고 불향이 제대로 배어 있어요.\n\n볶음밥까지 꼭 시키세요. 저녁에는 자리가 금방 차니 예약하는 편이 낫습니다.',
    name: '해운대곱창 구로점',
    address: '서울 구로구 경인로 445',
    coordinate: { lat: 37.5033, lng: 126.8823 },
    createdAt: '2025-06-28T03:00:00.000Z',
    imageUrls: ['/images/gopchang.jpg'],
    author: NEIGHBOR,
  },
  {
    id: 'mokhwa-bapsang',
    title: '목화밥상',
    content:
      '매일 반찬이 바뀌는 가정식 백반집이에요.\n\n혼자 가도 눈치 보이지 않고, 밥과 국을 계속 리필해 주십니다.',
    name: '목화밥상',
    address: '서울 구로구 구로동로 97',
    coordinate: { lat: 37.4919, lng: 126.8846 },
    createdAt: '2025-06-11T03:00:00.000Z',
    imageUrls: ['/images/mokhwa.jpg'],
    author: NEIGHBOR,
  },
]

/**
 * 08 Detail Page (Warm) 의 상세. 시안 히어로는 목록 썸네일과 다른 사진이고,
 * Image Indicator 는 점 3개다 — 사진 3장을 등록한 글이라는 뜻이다.
 */
export const PLACE_DETAIL: PlaceDetailItem = {
  ...PLACES[0],
  images: [
    { id: 'image-1', url: '/images/kalguksu-hero.jpg' },
    { id: 'image-2', url: '/images/kalguksu.jpg' },
    { id: 'image-3', url: '/images/kalguksu-hero.jpg' },
  ],
  isMine: true,
}

/**
 * 지도 정보가 필수가 되기 전에 등록된 글. 이름도 좌표도 없고 주소 자리에는 기본값이
 * 남아 있다.
 *
 * 새로 만들 수는 없는 모양이지만 DB 에는 아직 이런 행이 있다. 상세는 지도 자리에
 * 자리표시자를 세우고, 수정 화면은 장소를 고르기 전까지 저장을 잠근다.
 */
export const PLACE_DETAIL_WITHOUT_MAP: PlaceDetailItem = {
  ...PLACE_DETAIL,
  id: 'legacy-place',
  name: null,
  address: ADDRESS_PENDING,
  coordinate: undefined,
}

/**
 * 14 Place Search Result (Warm) 의 검색 결과. 시안의 5행을 그대로 옮겼다.
 * 다섯인 것은 우연이 아니다 — 네이버 지역검색의 `display` 상한이 5다.
 */
export const PLACE_SEARCH_QUERY = '역삼동 맛집'

/**
 * 14 Place Search Result (Warm) 의 결과 5행.
 *
 * `coordinate` 는 시안에 없다. BFF 가 네이버 지역검색의 mapx/mapy 를 실어 주는 값이라
 * 지도가 그 자리를 잡는지 보려면 스토리에도 있어야 한다. 역삼역 언저리의 좌표다.
 */
export const PLACE_SEARCH_RESULTS: PlaceSearchItem[] = [
  {
    id: 'place-1',
    name: '맛있는 식당',
    address: '서울시 강남구 역삼동 123-45',
    coordinate: { lat: 37.500622, lng: 127.036456 },
  },
  {
    id: 'place-2',
    name: '역삼동 참치집',
    address: '서울시 강남구 역삼동 234-56',
    coordinate: { lat: 37.501234, lng: 127.037891 },
  },
  {
    id: 'place-3',
    name: '행복한 밥상',
    address: '서울시 강남구 역삼동 345-67',
    coordinate: { lat: 37.499876, lng: 127.035012 },
  },
  {
    id: 'place-4',
    name: '역삼 브런치 카페',
    address: '서울시 강남구 역삼동 456-78',
    coordinate: { lat: 37.502345, lng: 127.034567 },
  },
  {
    id: 'place-5',
    name: '역삼 갈비 전문점',
    address: '서울시 강남구 역삼동 567-89',
    coordinate: { lat: 37.498765, lng: 127.038234 },
  },
]

/** 15 Place Search Empty (Warm) 의 검색어. 결과가 없는 상태를 그린 시안이다. */
export const PLACE_SEARCH_EMPTY_QUERY = '없는장소이름'

/** 11 My Page (Warm) 의 "내가 쓴 글 (3)" — 시안은 앞 3개만 보여준다. */
export const MY_PLACES = PLACES.slice(0, 3)

/** 11 My Page (Warm) 의 Profile Section. */
export const ME = {
  nickname: '김구로',
  email: 'kim.guro@gmail.com',
} as const

/**
 * 로그인 상태에서 `/api/auth/me` 가 주는 모양. 스토리가 BFF 응답을 대신할 때 쓴다.
 * 실제 화면의 값은 구글 계정에서 오고, 시안 값은 여기 하나로 모아 둔다.
 */
export const ME_SESSION: Me = {
  userId: AUTHOR.userId,
  email: ME.email,
  nickname: ME.nickname,
  avatarUrl: null,
}
