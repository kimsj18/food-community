import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, waitFor } from 'storybook/test'

import { expectStyle } from '@/design-system/components/story-ui'
import { tokenRgb } from '@/design-system/tokens'
import { ADDRESS_PENDING } from '@/lib/places/rules'

import { formatPlaceDate } from '../../_components/format'
import { installNaverMapsStub, stubbedMaps } from '../../_components/story-naver-maps'
import { atViewport } from '../../_components/story-viewports'
import { PLACE_DETAIL, PLACE_DETAIL_WITHOUT_MAP } from '../../_data/places'
import { PlaceDetail } from './PlaceDetail'

/**
 * 장소를 골라 등록한 보통의 맛집. 지도 정보(장소명·주소·좌표)가 다 있다.
 *
 * 지도 SDK 를 심지 않은 스토리에서는 지도 두 자리가 시안과 같은 회색 면으로 남는다
 * (`MapView` 가 지도를 못 받으면 `MapPlaceholder` 와 같은 그림이 된다). 시안 대조는
 * 그 상태로 하고, 지도가 뜬 뒤는 `WithMap` 이 본다.
 */
const PLACE = PLACE_DETAIL

const meta = {
  title: 'Screens/Detail',
  component: PlaceDetail,
  parameters: { layout: 'fullscreen' },
  args: { place: PLACE },
  tags: ['ai-generated'],
} satisfies Meta<typeof PlaceDetail>

export default meta

type Story = StoryObj<typeof meta>

export const Mobile: Story = { parameters: atViewport('mobile') }
export const Tablet: Story = { parameters: atViewport('tablet') }
export const Desktop: Story = { parameters: atViewport('desktop') }
export const Wide: Story = { parameters: atViewport('wide') }

/**
 * 지도가 뜬 상태. 두 지도 다 DB 에 저장된 좌표(`place.lat/lng`)를 그대로 잡고, 그 자리에
 * 마커(중앙 고정 핀)가 선다.
 *
 * 상세에서 자리를 고칠 일은 없어 둘 다 못 옮기는 지도다. 못 옮기니 핀도 늘 저장된
 * 좌표를 가리킨다.
 */
export const WithMap: Story = {
  parameters: atViewport('mobile'),
  beforeEach: () => installNaverMapsStub(),
  play: async ({ canvas }) => {
    await waitFor(() => expect(stubbedMaps).toHaveLength(2))

    for (const map of stubbedMaps) {
      await expect(map.center).toEqual(PLACE.coordinate)
      await expect(map.options.draggable).toBe(false)
    }

    /* 못 옮기는 지도는 스크린리더에 그림으로 읽힌다. 자리표시자였을 때와 같은 역할이라
       시안 대조 스토리의 쿼리가 그대로 통한다. */
    await expect(
      canvas.getByRole('img', { name: `${PLACE.title} 위치 미리보기 지도` }),
    ).toBeInTheDocument()
    await expect(canvas.getByRole('img', { name: `${PLACE.title} 위치 지도` })).toBeInTheDocument()
  },
}

/**
 * design.pen: `16 Detail Page Map (Warm)` 대조.
 *
 * Nav Bar → Hero Image 240 + Image Indicator → Mini Map Section(위치 + 지도 160 + 주소)
 * → Detail Content(gap 16 / padding 16) → Address Section → Action Section
 *
 * 16 은 08 에 Mini Map Section 을 더한 시안이다. 아래쪽 Address Section 의 주소·지도는
 * 그대로 남아 있어서 한 화면에 지도가 두 번 나온다. 시안대로 옮겼다.
 */
export const MatchesDesign: Story = {
  parameters: atViewport('mobile'),
  play: async ({ canvas, canvasElement }) => {
    await expect(window.innerWidth).toBe(360)

    /* Nav Bar — 제목 "맛집 상세", 우측 버튼은 시안에서 opacity 0 이라 없다 */
    await expect(canvas.getByRole('heading', { name: '맛집 상세' })).toBeInTheDocument()
    await expect(canvas.queryByRole('button', { name: '더보기' })).toBeNull()
    await expect(canvas.getByRole('button', { name: '뒤로' })).toBeInTheDocument()

    /* 시안의 08 Detail 프레임에는 Bottom Nav 가 없다 — 탭에서 밀려 올라온 화면이다 */
    await expect(canvasElement.querySelector('[data-nav="bottom"]')).toBeNull()

    /* Hero Image — height 240, 화면 폭을 꽉 채운다. 첫 장이 히어로다. */
    const hero = canvasElement.querySelector('img')!.parentElement!
    await expectStyle(hero, { height: '240px' })
    await expect(Math.round(hero.getBoundingClientRect().width)).toBe(360)
    await expect(hero.querySelector('img')).toHaveAttribute('src', PLACE.images[0].url)

    /* Image Indicator — fill background-overlay / r 12 / 점은 등록된 사진 수만큼.
       background-overlay 는 #3D2E1F50 이라 알파가 있다. tokenRgb 는 알파를 버리므로
       여기서는 rgba 문자열을 그대로 비교한다. */
    const indicator = canvas.getByRole('img', { name: `이미지 1 / ${PLACE.images.length}` })
    await expectStyle(indicator, {
      backgroundColor: 'rgba(61, 46, 31, 0.314)',
      borderRadius: '12px',
      columnGap: '6px',
    })
    await expect(indicator.children).toHaveLength(PLACE.images.length)

    /* Mini Map Section — 16 이 08 에 더한 칸. padding [12,16] / gap 8 */
    const heading = canvas.getByRole('heading', { name: '위치' })
    await expectStyle(heading, { fontSize: '16px', fontWeight: '600' })
    await expectStyle(heading.closest('section')!, {
      paddingTop: '12px',
      paddingBottom: '12px',
      rowGap: '8px',
    })

    /* "지도에서 보기 ↗" — label-md text-brand. 시안에 목적지가 없어 네이버 지도로 보낸다. */
    await expectStyle(canvas.getByRole('link', { name: '지도에서 보기 ↗' }), {
      fontSize: '12px',
      color: tokenRgb('color-text-brand'),
    })

    /* Map Preview — height 160 / radius 12 */
    await expectStyle(canvas.getByRole('img', { name: `${PLACE.title} 위치 미리보기 지도` }), {
      height: '160px',
      borderRadius: '12px',
    })

    /* Address Row — 이 자리만 map-pin 이 text-secondary 다(아래 Addr Row 는 text-brand) */
    const [miniAddress, bottomAddress] = canvas.getAllByText(PLACE.address)
    const miniPin = miniAddress.parentElement!.querySelector('svg')!
    await expect(miniPin.getAttribute('width')).toBe('16')
    await expect(getComputedStyle(miniPin).stroke).toBe(tokenRgb('color-text-secondary'))
    await expectStyle(miniAddress, { fontSize: '14px', color: tokenRgb('color-text-secondary') })

    /* Detail Content — gap 16 / padding 16 / fill background-surface */
    const article = canvasElement.querySelector('article')!
    await expectStyle(article, {
      rowGap: '16px',
      padding: '16px',
      backgroundColor: tokenRgb('color-background-surface'),
    })

    /* 이름 — 시안은 DM Serif 22. DS 로는 heading-lg(24/700). */
    await expectStyle(canvas.getByRole('heading', { name: PLACE.title }), {
      fontSize: '24px',
      fontWeight: '700',
    })

    /* 작성자 13 → body-md(14) secondary / 날짜 12 → label-md tertiary.
       날짜는 BFF 가 준 ISO 를 화면이 "2025.07.15" 로 옮긴 것이다. */
    await expectStyle(canvas.getByText(PLACE.author.nickname!), {
      fontSize: '14px',
      color: tokenRgb('color-text-secondary'),
    })
    await expectStyle(canvas.getByText(formatPlaceDate(PLACE.createdAt)), {
      fontSize: '12px',
      color: tokenRgb('color-text-tertiary'),
    })

    /* 본문 — 시안 lineHeight 1.7 은 토큰에 없다. body-md 의 1.4 로 옮겼다. */
    const [firstParagraph] = PLACE.content.split('\n\n')
    await expectStyle(canvas.getByText(firstParagraph), {
      fontSize: '14px',
      fontWeight: '400',
      lineHeight: '19.6px',
    })

    /* Address Section pad [0,16] — Detail Content 바로 아래에 붙는다(프레임 gap 0) */
    const addressSection = bottomAddress.closest('section')!
    await expectStyle(addressSection, { paddingTop: '0px', paddingBottom: '0px', rowGap: '12px' })
    await expect(Math.round(addressSection.getBoundingClientRect().top)).toBe(
      Math.round(article.getBoundingClientRect().bottom),
    )

    /* 주소 — map-pin 16 text-brand */
    const pin = addressSection.querySelector('svg')!
    await expect(pin.getAttribute('width')).toBe('16')
    await expect(getComputedStyle(pin).stroke).toBe(tokenRgb('color-text-brand'))

    /* 지도 자리 — height 180 */
    await expectStyle(canvas.getByRole('img', { name: `${PLACE.title} 위치 지도` }), {
      height: '180px',
    })

    /* 액션 — Btn Secondary / Btn Destructive, gap 12, 둘 다 fill_container */
    const edit = canvas.getByRole('button', { name: '수정하기' })
    const remove = canvas.getByRole('button', { name: '삭제하기' })
    await expectStyle(edit, {
      backgroundColor: tokenRgb('color-background-surface'),
      borderTopColor: tokenRgb('color-border-default'),
    })
    await expectStyle(remove, { backgroundColor: tokenRgb('color-error-500') })
    await expectStyle(edit.parentElement!, { columnGap: '12px' })
    /* 둘은 정확히 같은 폭이어야 한다. Btn Secondary 의 보더 때문에 flex-1 로는 어긋난다. */
    await expect(edit.getBoundingClientRect().width).toBe(remove.getBoundingClientRect().width)
  },
}

/**
 * 시안은 내 글을 보고 있는 순간이다. 남의 글에서는 고칠 것도 지울 것도 없으므로
 * Action Section 을 띄우지 않는다. 눌러도 BFF 가 403 을 주지만 애초에 보이지 않는다.
 */
export const HidesActionsOnOthersPost: Story = {
  args: { place: { ...PLACE, isMine: false } },
  parameters: atViewport('mobile'),
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('button', { name: '수정하기' })).toBeNull()
    await expect(canvas.queryByRole('button', { name: '삭제하기' })).toBeNull()
  },
}

/**
 * "지도에서 보기" 는 장소명 + 주소로 지도를 검색한다. 장소 검색을 네이버로 붙였으니
 * 같은 지도다. 주소만 보내면 그 건물이 잡히고, 상호명이 같이 있어야 그 가게가 잡힌다.
 */
export const LinksToMapSearch: Story = {
  parameters: atViewport('mobile'),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: '지도에서 보기 ↗' })).toHaveAttribute(
      'href',
      `https://map.naver.com/p/search/${encodeURIComponent(`${PLACE.name!} ${PLACE.address}`)}`,
    )
  },
}

/**
 * 지도 정보가 필수가 되기 전에 등록된 글. 주소 자리에 '등록 대기중' 이 남아 있어
 * 검색할 말이 없으므로 링크를 걸지 않고, 좌표가 없으니 지도 자리는 자리표시자로 남는다.
 */
export const HidesMapLinkWithoutAddress: Story = {
  args: { place: PLACE_DETAIL_WITHOUT_MAP },
  parameters: atViewport('mobile'),
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('link', { name: '지도에서 보기 ↗' })).toBeNull()
    /* 주소 자리는 시안대로 두 곳에 남는다 */
    await expect(canvas.getAllByText(ADDRESS_PENDING)).toHaveLength(2)
  },
}

/** 사진이 한 장이면 넘길 것이 없다. 점 하나짜리 인디케이터는 뜻이 없어 띄우지 않는다. */
export const HidesIndicatorForSinglePhoto: Story = {
  args: { place: { ...PLACE, images: PLACE.images.slice(0, 1) } },
  parameters: atViewport('mobile'),
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('img', { name: /이미지 1 \// })).toBeNull()
  },
}

/**
 * 본문이 주인공인 화면이라 데스크톱에서도 1280 까지 늘리지 않고 720 에서 멈춘다.
 * 한 줄이 200자를 넘어가면 읽을 수 없기 때문이다. 남는 폭은 좌우 여백이 된다.
 */
export const CapsReadingWidthOnDesktop: Story = {
  parameters: atViewport('wide'),
  play: async ({ canvasElement }) => {
    await expect(window.innerWidth).toBe(1600)

    const main = canvasElement.querySelector('main')!
    await expectStyle(main, { maxWidth: '720px' })
    await expect(main.getBoundingClientRect().width).toBe(720)

    /* 좌우 여백이 같아야 가운데 정렬이다 */
    const box = main.getBoundingClientRect()
    await expect(Math.round(box.left)).toBe(Math.round(window.innerWidth - box.right))

    /* 히어로는 컨테이너 안으로 들어오며 모서리가 둥글어진다 */
    const hero = canvasElement.querySelector('img')!.parentElement!
    await expect(Math.round(hero.getBoundingClientRect().width)).toBe(672)
    await expect(getComputedStyle(hero).borderRadius).toBe('16px')
  },
}
