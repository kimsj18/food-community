import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, userEvent, waitFor } from 'storybook/test'

import { mockFetch } from '../_components/story-fetch'
import { installNaverMapsStub, lastStubbedMap, stubbedMaps } from '../_components/story-naver-maps'
import { atViewport } from '../_components/story-viewports'
import { PLACE_SEARCH_RESULTS } from '../_data/places'
import { DEFAULT_PICKED_PLACE, PlacePicker } from './PlacePicker'

const SEARCH = '/api/places/search'
const REVERSE_GEOCODE = '/api/maps/reverse-geocode'
const [FIRST] = PLACE_SEARCH_RESULTS

/** 지도를 끌어 멈춘 자리와, 거기서 받아올 주소. */
const MOVED = { lat: 37.4979, lng: 127.0276 }
const MOVED_ADDRESS = '서울특별시 강남구 역삼동 858'

/** 가짜 지도 SDK + 두 BFF 응답. 검색 결과만 스토리마다 갈아 끼운다. */
function setUp(results: unknown) {
  const restoreMaps = installNaverMapsStub()
  const restoreFetch = mockFetch({
    [SEARCH]: { body: results },
    [REVERSE_GEOCODE]: { body: { address: MOVED_ADDRESS } },
  })

  return () => {
    restoreFetch()
    restoreMaps()
  }
}

/**
 * 시안 13~15 를 잇는 흐름. 화면 하나하나의 시안 대조는 `Screens/PlaceSearch` 와
 * `Screens/PlaceRegister` 가 하고, 여기서는 세 화면이 어떻게 이어지는지만 본다.
 *
 * 13 이 먼저 열리고, 13 의 검색창을 누르면 14/15 로 갔다가 다시 13 으로 돌아온다.
 */
const meta = {
  title: 'Screens/PlacePicker',
  component: PlacePicker,
  parameters: { layout: 'fullscreen', ...atViewport('mobile') },
  args: { onClose: fn(), onSelect: fn() },
  beforeEach: () => setUp(PLACE_SEARCH_RESULTS),
  tags: ['ai-generated'],
} satisfies Meta<typeof PlacePicker>

export default meta

type Story = StoryObj<typeof meta>

/** 열면 지도가 있는 장소 등록 화면(13)부터다. 아직 아무것도 고르지 않았다. */
export const Start: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: '장소 등록' })).toBeInTheDocument()
    await expect(canvas.getByLabelText('장소 검색')).toHaveValue('')
    await expect(canvas.getByText(DEFAULT_PICKED_PLACE.address)).toBeInTheDocument()

    /* 이름이 없으면 폼으로 들고 갈 수 없다. 지도 정보 네 칸이 다 필요하기 때문이다. */
    await expect(canvas.getByRole('button', { name: '이 위치로 등록하기' })).toBeDisabled()
  },
}

/**
 * 이미 고른 게 있으면 거기서 다시 시작한다. 수정 화면이 장소를 손보려고 다시 열 때다.
 * 서울시청으로 되돌아가면 사용자가 저장해 둔 자리를 처음부터 다시 찾아야 한다.
 */
export const StartsFromCurrentPlace: Story = {
  args: {
    initial: { name: FIRST.name, address: FIRST.address, coordinate: FIRST.coordinate! },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText('장소 검색')).toHaveValue(FIRST.name)
    await expect(canvas.getByText(FIRST.address)).toBeInTheDocument()
    await waitFor(() => expect(lastStubbedMap().center).toEqual(FIRST.coordinate))
    await expect(canvas.getByRole('button', { name: '이 위치로 등록하기' })).toBeEnabled()
  },
}

/** 13 의 검색창 → 검색(14) → 결과 선택 → 13 으로 복귀. 세 칸이 한꺼번에 채워진다. */
export const PicksPlaceThroughSearch: Story = {
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByLabelText('장소 검색'))

    /* 검색 화면(14)으로 넘어간다 */
    await expect(await canvas.findByRole('heading', { name: '장소 검색' })).toBeInTheDocument()

    await userEvent.type(canvas.getByRole('textbox', { name: '장소 검색' }), '역삼동')
    await userEvent.click(await canvas.findByRole('button', { name: new RegExp(FIRST.name) }))

    /* 13 으로 돌아와 이름·주소·지도가 고른 장소를 가리킨다 */
    await expect(await canvas.findByRole('heading', { name: '장소 등록' })).toBeInTheDocument()
    await expect(canvas.getByLabelText('장소 검색')).toHaveValue(FIRST.name)
    await expect(canvas.getByText(FIRST.address)).toBeInTheDocument()
    await waitFor(() => expect(lastStubbedMap().center).toEqual(FIRST.coordinate))

    await userEvent.click(canvas.getByRole('button', { name: '이 위치로 등록하기' }))

    await expect(args.onSelect).toHaveBeenCalledWith({
      name: FIRST.name,
      address: FIRST.address,
      coordinate: FIRST.coordinate,
    })
  },
}

/** 검색 화면에서 뒤로 가면 13 으로 돌아온다. 고르던 것은 그대로다. */
export const ReturnsToStartFromSearch: Story = {
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByLabelText('장소 검색'))
    await userEvent.click(await canvas.findByRole('button', { name: '뒤로' }))

    await expect(await canvas.findByRole('heading', { name: '장소 등록' })).toBeInTheDocument()
    /* 장소 고르기 자체를 그만둔 것은 아니다 */
    await expect(args.onClose).not.toHaveBeenCalled()
  },
}

/** 13 에서 뒤로 가면 장소 고르기를 그만둔 것이다. Esc 도 같다. */
export const ClosesOnEscape: Story = {
  play: async ({ args }) => {
    await userEvent.keyboard('{Escape}')

    await expect(args.onClose).toHaveBeenCalled()
  },
}

/** 검색 중의 Esc 는 검색만 닫는다. 한 번에 폼까지 튕겨 나가면 고르던 것이 사라진다. */
export const EscapeFromSearchReturnsToStart: Story = {
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByLabelText('장소 검색'))
    await expect(await canvas.findByRole('heading', { name: '장소 검색' })).toBeInTheDocument()

    await userEvent.keyboard('{Escape}')

    await expect(await canvas.findByRole('heading', { name: '장소 등록' })).toBeInTheDocument()
    await expect(args.onClose).not.toHaveBeenCalled()
  },
}

/**
 * 검색 결과가 없으면 이름을 직접 입력한다. 돌아오면 이름만 그 값이고 주소·좌표는
 * 기본값(서울시청)이 그대로 남는다 — 알 길이 없는 값을 지어내지 않는다.
 * 리버스 지오코딩을 붙이면 사용자가 지도를 옮겨 이 두 칸을 채우게 된다.
 */
export const SubmitsTypedName: Story = {
  beforeEach: () => setUp([]),
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByLabelText('장소 검색'))
    await userEvent.type(canvas.getByRole('textbox', { name: '장소 검색' }), '없는장소이름')

    await userEvent.type(
      await canvas.findByPlaceholderText('장소명을 입력해주세요'),
      '할머니 손칼국수',
    )
    await userEvent.click(canvas.getByRole('button', { name: '이 이름으로 등록하기' }))

    /* 13 으로 돌아와 이름만 바뀌어 있다 */
    await expect(await canvas.findByRole('heading', { name: '장소 등록' })).toBeInTheDocument()
    await expect(canvas.getByLabelText('장소 검색')).toHaveValue('할머니 손칼국수')
    await expect(canvas.getByText(DEFAULT_PICKED_PLACE.address)).toBeInTheDocument()
    await waitFor(() =>
      expect(lastStubbedMap().center).toEqual(DEFAULT_PICKED_PLACE.coordinate),
    )

    await userEvent.click(canvas.getByRole('button', { name: '이 위치로 등록하기' }))

    await expect(args.onSelect).toHaveBeenCalledWith({
      ...DEFAULT_PICKED_PLACE,
      name: '할머니 손칼국수',
    })
  },
}

/**
 * 제공자가 주소나 좌표를 비워 준 행이 있다. 그 칸만 기본값을 지킨다 —
 * 반쪽짜리 값으로 덮으면 지도와 주소가 서로 다른 곳을 가리키게 된다.
 */
export const KeepsDefaultsWhenProviderOmitsThem: Story = {
  beforeEach: () => setUp([{ id: 'no-address', name: '이름만 있는 가게', address: '' }]),
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByLabelText('장소 검색'))
    await userEvent.type(canvas.getByRole('textbox', { name: '장소 검색' }), '이름만')
    await userEvent.click(await canvas.findByRole('button', { name: '이름만 있는 가게' }))

    await expect(await canvas.findByRole('heading', { name: '장소 등록' })).toBeInTheDocument()
    await expect(canvas.getByText(DEFAULT_PICKED_PLACE.address)).toBeInTheDocument()

    await userEvent.click(canvas.getByRole('button', { name: '이 위치로 등록하기' }))

    await expect(args.onSelect).toHaveBeenCalledWith({
      ...DEFAULT_PICKED_PLACE,
      name: '이름만 있는 가게',
    })
  },
}

/**
 * 검색 결과의 자리가 실제와 조금 다를 때. 고른 뒤에 지도를 끌어 맞추면 멈춘 자리의
 * 주소를 리버스 지오코딩으로 받아 주소 칸에 세우고, 이름은 고른 것을 그대로 들고 간다.
 *
 * 이름 없이 지도만 끌어서는 끝낼 수 없다. 장소명도 DB 에서 필수라 등록 버튼이 잠긴다.
 */
export const CarriesDraggedAddress: Story = {
  play: async ({ args, canvas }) => {
    await waitFor(() => expect(stubbedMaps).toHaveLength(1))

    /* 이름이 없는 동안에는 지도를 맞춰 놔도 등록할 수 없다 */
    lastStubbedMap().dragTo(MOVED)
    await expect(await canvas.findByText(MOVED_ADDRESS)).toBeInTheDocument()
    await expect(canvas.getByRole('button', { name: '이 위치로 등록하기' })).toBeDisabled()

    /* 검색해서 이름을 채우고 다시 자리를 맞춘다 */
    await userEvent.click(canvas.getByLabelText('장소 검색'))
    await userEvent.type(canvas.getByRole('textbox', { name: '장소 검색' }), '역삼동')
    await userEvent.click(await canvas.findByRole('button', { name: new RegExp(FIRST.name) }))

    await waitFor(() => expect(stubbedMaps).toHaveLength(2))
    lastStubbedMap().dragTo(MOVED)

    await expect(await canvas.findByText(MOVED_ADDRESS)).toBeInTheDocument()

    await userEvent.click(canvas.getByRole('button', { name: '이 위치로 등록하기' }))

    await expect(args.onSelect).toHaveBeenCalledWith({
      name: FIRST.name,
      address: MOVED_ADDRESS,
      coordinate: MOVED,
    })
  },
}

/** 지도는 화면을 오가도 한 장이다. 13 → 14 → 13 에서 앞 지도는 치우고 새로 만든다. */
export const CleansUpMapAcrossScreens: Story = {
  play: async ({ canvas }) => {
    await waitFor(() => expect(stubbedMaps).toHaveLength(1))

    await userEvent.click(canvas.getByLabelText('장소 검색'))
    await waitFor(() => expect(stubbedMaps[0].destroyed).toBe(true))

    await userEvent.click(await canvas.findByRole('button', { name: '뒤로' }))
    await waitFor(() => expect(stubbedMaps).toHaveLength(2))
    await expect(lastStubbedMap().destroyed).toBe(false)
  },
}
