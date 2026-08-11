import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { useState } from 'react'
import { expect, fn, userEvent, waitFor } from 'storybook/test'

import { Specimen, Stage, expectStyle } from '@/design-system/components/story-ui'
import { tokenRgb } from '@/design-system/tokens'
import { SEOUL_CITY_HALL, type LatLng } from '@/lib/maps/coordinate'

import { DEFAULT_ZOOM, MapView } from './MapView'
import {
  installNaverMapsStub,
  lastStubbedMap,
  stubbedMaps,
  withoutNaverMaps,
} from './story-naver-maps'
import { atViewport } from './story-viewports'

/** 시안 13 의 장소(역삼동)와 같은 자리. */
const YEOKSAM: LatLng = { lat: 37.500622, lng: 127.036456 }

const meta = {
  title: 'App/MapView',
  component: MapView,
  parameters: { layout: 'padded' },
  args: { label: '장소 위치 지도', size: 'lg' },
  /* 스토리북은 지도 키 없이 돈다. 가짜 SDK 를 심어 "지도가 뜬 뒤" 를 그린다. */
  beforeEach: () => installNaverMapsStub(),
  tags: ['ai-generated'],
} satisfies Meta<typeof MapView>

export default meta

type Story = StoryObj<typeof meta>

/** 좌표를 넘기지 않으면 서울시청이다. */
export const Default: Story = {}

/** 고른 장소의 좌표를 넘긴 상태. */
export const PickedPlace: Story = { args: { center: YEOKSAM } }

/**
 * 키가 없거나 지도를 못 받은 상태. 회색 면 + map 아이콘은 `MapPlaceholder` 와 같은 그림이다.
 */
export const WithoutMap: Story = {
  beforeEach: () => withoutNaverMaps(),
  play: async ({ canvas }) => {
    const box = canvas.getByLabelText('장소 위치 지도')

    /* 지도가 없어도 상자 크기는 그대로다 — 지도가 늦게 떠도 화면이 튀지 않는다. */
    await expectStyle(box, {
      height: '280px',
      borderRadius: '12px',
      backgroundColor: tokenRgb('color-background-muted'),
    })
    await expect(stubbedMaps).toHaveLength(0)
    await expect(getComputedStyle(box.querySelector('svg')!).stroke).toBe(
      tokenRgb('color-text-tertiary'),
    )
  },
}

function Gallery() {
  return (
    <Stage>
      <Specimen label="13 Place Register > Map Section — height 280">
        <MapView label="장소 등록 지도" size="lg" center={YEOKSAM} className="w-70" />
      </Specimen>
      <Specimen label="08/16 Detail Page > Map Area — height 180">
        <MapView label="상세 지도" center={YEOKSAM} className="w-70" />
      </Specimen>
      <Specimen label="12 Register Place > Map Box — height 160">
        <MapView label="등록 지도" size="sm" center={YEOKSAM} className="w-70" />
      </Specimen>
    </Stage>
  )
}

export const Examples: Story = {
  render: () => <Gallery />,
  parameters: { layout: 'fullscreen' },
}

/**
 * design.pen 에 지도가 뜬 그림은 없다. 대조할 수 있는 건 지도가 들어가는 "면" 뿐이라
 * `MapPlaceholder` 와 같은 상자(높이 3종 / radius 12 / background-muted)인지 확인하고,
 * 그 위에 얹는 핀이 상자 정중앙을 가리키는지 본다.
 */
export const MatchesDesign: Story = {
  render: () => <Gallery />,
  parameters: { layout: 'fullscreen', ...atViewport('mobile') },
  play: async ({ canvas }) => {
    const place = canvas.getByLabelText('장소 등록 지도')
    const detail = canvas.getByLabelText('상세 지도')
    const register = canvas.getByLabelText('등록 지도')

    /* 지도 면 — fill background-muted / cornerRadius 12, 높이만 다르다 */
    await expectStyle(place, {
      height: '280px',
      borderRadius: '12px',
      backgroundColor: tokenRgb('color-background-muted'),
    })
    await expectStyle(detail, { height: '180px', borderRadius: '12px' })
    await expectStyle(register, { height: '160px', borderRadius: '12px' })

    /* 지도 세 장이 각자 붙었다 */
    await waitFor(() => expect(stubbedMaps).toHaveLength(3))

    /* 핀 — map-pin 32 text-brand */
    const pin = await waitFor(() => {
      const svg = place.querySelector('svg')

      expect(getComputedStyle(svg!).stroke).toBe(tokenRgb('color-text-brand'))

      return svg!
    })

    await expect(pin.getAttribute('width')).toBe('32')

    /* 핀의 뾰족한 끝이 상자 정중앙 = 지도 중심 좌표에 온다 */
    const tip = pin.parentElement!.getBoundingClientRect()
    const box = place.getBoundingClientRect()

    await expect(Math.round(tip.bottom - (box.top + box.height / 2))).toBe(0)
    await expect(Math.round(tip.left + tip.width / 2 - (box.left + box.width / 2))).toBe(0)
  },
}

/** 좌표를 모르는 장소는 서울시청에서 시작한다. */
export const StartsAtSeoulCityHall: Story = {
  play: async () => {
    await waitFor(() => expect(stubbedMaps).toHaveLength(1))

    await expect(lastStubbedMap().center).toEqual(SEOUL_CITY_HALL)
    await expect(lastStubbedMap().zoom).toBe(DEFAULT_ZOOM)
  },
}

/**
 * 지도가 붙은 요소가 상자를 꽉 채우는지.
 *
 * SDK 는 컨테이너의 `position` 을 인라인으로 덮어쓴다. 크기를 absolute + inset-0 으로
 * 줬다가 높이가 0 으로 주저앉은 적이 있는데, 에러도 경고도 없이 "지도만 안 보이는"
 * 상태라 원인을 찾는 데 오래 걸렸다. 크기는 여기서 지킨다.
 */
export const FillsTheBox: Story = {
  args: { center: YEOKSAM },
  play: async ({ canvas }) => {
    await waitFor(() => expect(stubbedMaps).toHaveLength(1))

    const { element } = lastStubbedMap()
    const box = canvas.getByLabelText('장소 위치 지도')

    await expect(element.clientHeight).toBe(280)
    await expect(element.clientWidth).toBe(box.clientWidth)
  },
}

/** 좌표를 아는 장소는 그 자리를 잡는다. */
export const StartsAtPickedPlace: Story = {
  args: { center: YEOKSAM },
  play: async () => {
    await waitFor(() => expect(stubbedMaps).toHaveLength(1))

    await expect(lastStubbedMap().center).toEqual(YEOKSAM)
  },
}

/**
 * 핀은 고정이고 지도가 움직인다. 끌기를 멈추면 핀 아래로 온 좌표를 밖으로 알린다.
 * 끄는 내내가 아니라 멈춘 뒤 한 번이다('idle').
 */
export const ReportsDraggedCenter: Story = {
  args: { center: YEOKSAM, onCenterChange: fn() },
  play: async ({ args }) => {
    await waitFor(() => expect(stubbedMaps).toHaveLength(1))

    const moved = { lat: 37.4979, lng: 127.0276 }

    lastStubbedMap().dragTo(moved)

    await expect(args.onCenterChange).toHaveBeenCalledWith(moved)
  },
}

/**
 * 보여주기만 하는 지도 — 폼의 "위치" 미리보기(160)가 이것이다.
 *
 * 끌기·휠·핀치·더블탭을 다 잠근다. 하나만 열어 둬도 사용자가 바꾼 화면이 아무 데도
 * 남지 않은 채로 남는다. 다룰 것이 없으니 스크린리더에도 영역이 아니라 그림으로 읽힌다.
 */
export const NotInteractive: Story = {
  args: { center: YEOKSAM, size: 'sm', interactive: false },
  play: async ({ canvas }) => {
    await waitFor(() => expect(stubbedMaps).toHaveLength(1))

    const { options } = lastStubbedMap()

    await expect(options.draggable).toBe(false)
    await expect(options.scrollWheel).toBe(false)
    await expect(options.pinchZoom).toBe(false)
    await expect(options.disableDoubleClickZoom).toBe(true)
    await expect(options.disableDoubleTapZoom).toBe(true)

    await expect(canvas.getByRole('img', { name: '장소 위치 지도' })).toBeInTheDocument()
    await expect(canvas.queryByRole('group')).toBeNull()
  },
}

/**
 * 다른 장소를 고르면 지도가 그리로 옮겨 간다. 끌어 둔 자리를 그대로 다시 내려주는
 * 부모여도 지도를 되돌리지 않는다 — 그러면 사용자가 맞춘 자리가 튕겨 나간다.
 */
export const FollowsPickedPlace: Story = {
  args: { center: YEOKSAM },
  render: (args) => <CenterSwitcher {...args} />,
  play: async ({ canvas }) => {
    await waitFor(() => expect(stubbedMaps).toHaveLength(1))

    const map = lastStubbedMap()
    const dragged = { lat: 37.4979, lng: 127.0276 }

    /* 사용자가 끌어 옮긴 자리를 부모가 그대로 center 로 되돌려준다 */
    map.dragTo(dragged)
    await waitFor(() => expect(map.center).toEqual(dragged))

    /* 다른 장소를 고르면 그때만 옮긴다 */
    await userEvent.click(canvas.getByRole('button', { name: '서울시청 고르기' }))
    await waitFor(() => expect(map.center).toEqual(SEOUL_CITY_HALL))

    /* 지도는 다시 만들지 않는다 */
    await expect(stubbedMaps).toHaveLength(1)
  },
}

/** 부모가 `onCenterChange` 를 받아 다시 `center` 로 내려주는, 가장 험한 사용법. */
function CenterSwitcher({ center, ...props }: Parameters<typeof MapView>[0]) {
  const [picked, setPicked] = useState(center)

  return (
    <div className="flex flex-col gap-4">
      <MapView {...props} center={picked} onCenterChange={setPicked} />
      <button type="button" onClick={() => setPicked(SEOUL_CITY_HALL)}>
        서울시청 고르기
      </button>
    </div>
  )
}
