import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, userEvent, waitFor } from 'storybook/test'

import { expectStyle } from '@/design-system/components/story-ui'
import { tokenRgb } from '@/design-system/tokens'
import { SEOUL_CITY_HALL } from '@/lib/maps/coordinate'

import { mockFetch } from '../_components/story-fetch'
import { installNaverMapsStub, lastStubbedMap, stubbedMaps } from '../_components/story-naver-maps'
import { atViewport } from '../_components/story-viewports'
import { PLACE_SEARCH_RESULTS } from '../_data/places'
import { PlaceConfirmPanel } from './PlaceConfirmPanel'
import { DEFAULT_PICKED_PLACE, type PickedPlace } from './PlacePicker'

const REVERSE_GEOCODE = '/api/maps/reverse-geocode'

/** 지도를 끌어 멈춘 자리와, 거기서 받아올 주소. */
const MOVED = { lat: 37.4979, lng: 127.0276 }
const MOVED_ADDRESS = '서울특별시 강남구 역삼동 858'

/** 가짜 SDK + 리버스 지오코딩 응답을 같이 세운다. */
function setUp(route: Parameters<typeof mockFetch>[0][string]) {
  const restoreMaps = installNaverMapsStub()
  const restoreFetch = mockFetch({ [REVERSE_GEOCODE]: route })

  return () => {
    restoreFetch()
    restoreMaps()
  }
}

/** 검색으로 한 곳을 고르고 돌아온 상태. 시안 13 에는 없는, 흐름이 만드는 상태다. */
const [FOUND] = PLACE_SEARCH_RESULTS
const PICKED: PickedPlace = {
  name: FOUND.name,
  address: FOUND.address,
  coordinate: FOUND.coordinate!,
}

const meta = {
  title: 'Screens/PlaceRegister',
  component: PlaceConfirmPanel,
  parameters: { layout: 'fullscreen', ...atViewport('mobile') },
  /* 기본값은 "아직 아무것도 고르지 않은" 상태다. 장소 고르기를 열면 이 화면이 먼저 뜬다. */
  args: {
    place: DEFAULT_PICKED_PLACE,
    onBack: fn(),
    onSearch: fn(),
    onMove: fn(),
    onConfirm: fn(),
  },
  /* 지도는 브라우저가 네이버에서 받아 그린다. 스토리는 키 없이 도니 가짜 SDK 로 대신한다. */
  beforeEach: () => setUp({ body: { address: MOVED_ADDRESS } }),
  tags: ['ai-generated'],
} satisfies Meta<typeof PlaceConfirmPanel>

export default meta

type Story = StoryObj<typeof meta>

export const Mobile: Story = {}
export const Tablet: Story = { parameters: atViewport('tablet') }

/** 검색에서 한 곳을 고르고 돌아온 뒤. 검색창·지도·주소가 한꺼번에 그 장소를 가리킨다. */
export const Picked: Story = { args: { place: PICKED } }

/**
 * design.pen: `13 Place Register (Warm)` 대조.
 *
 * Place Nav Bar("장소 등록") → Content Wrapper(gap 24 / padding 16)
 *   장소 검색(label + TF Text Default) / 지도 280 / 검색된 주소(label + Address Box)
 * → Button Wrapper(Btn Primary "이 위치로 등록하기")
 *
 * 시안은 검색창이 비어 있는데 주소 칸에는 주소가 적혀 있다. 코드에서는 그게 "아직 안 고른"
 * 기본 상태이고, 주소는 기본 좌표(서울시청)의 지번주소다.
 */
export const MatchesDesign: Story = {
  play: async ({ canvas }) => {
    await expect(window.innerWidth).toBe(360)

    /* Place Nav Bar — 시안은 우측 버튼을 꺼 뒀다 */
    await expect(canvas.getByRole('heading', { name: '장소 등록' })).toBeInTheDocument()
    await expect(canvas.getByRole('button', { name: '뒤로' })).toBeInTheDocument()
    await expect(canvas.queryByRole('button', { name: '더보기' })).toBeNull()

    /* 장소 검색 — 시안의 입력은 비어 있다(TF Text Default) */
    const search = canvas.getByLabelText('장소 검색')
    await expect(search).toHaveValue('')
    await expect(search).toHaveAttribute('placeholder', '장소를 검색해주세요')
    await expectStyle(search.parentElement!, {
      height: '40px',
      outlineColor: tokenRgb('color-border-default'),
    })

    /* Map Section — height 280 / radius 12 */
    const map = canvas.getByLabelText('선택한 장소 위치 지도')
    await expectStyle(map, { height: '280px', borderRadius: '12px' })

    /* Content Wrapper — padding 16 / gap 24. 지도의 부모가 그 상자다. */
    await expectStyle(map.parentElement!, { padding: '16px', rowGap: '24px' })

    /* 검색된 주소 — label-lg */
    await expectStyle(canvas.getByText('검색된 주소'), { fontSize: '14px', fontWeight: '600' })

    /* Address Box — surface / border-default 1 / radius 12 / padding 16 / gap 12 → 높이 56 */
    const addressText = canvas.getByText(DEFAULT_PICKED_PLACE.address)
    const box = addressText.parentElement!
    await expectStyle(box, {
      backgroundColor: tokenRgb('color-background-surface'),
      borderTopWidth: '1px',
      borderTopColor: tokenRgb('color-border-default'),
      borderRadius: '12px',
      padding: '16px',
      columnGap: '12px',
    })
    /* 시안의 56 은 보더를 뺀 값이다(Pencil 은 stroke 를 바깥에 그린다). */
    await expect(box.clientHeight).toBe(56)

    /* home 아이콘 24 text-brand + 주소 body-lg default */
    const home = box.querySelector('svg')!
    await expect(home.getAttribute('width')).toBe('24')
    await expect(getComputedStyle(home).stroke).toBe(tokenRgb('color-text-brand'))
    await expectStyle(addressText, { fontSize: '16px', color: tokenRgb('color-text-default') })

    /* 등록 버튼 — Button Wrapper padding [12,16,24,16].
       시안은 Btn Primary Default 지만 아직 장소를 고르지 않은 이 상태에서는 잠겨 있다
       (지도 정보가 필수라서). 활성 상태의 면 색은 EnablesConfirmOncePicked 가 본다. */
    const register = canvas.getByRole('button', { name: '이 위치로 등록하기' })
    await expect(register).toBeDisabled()
    await expectStyle(register.parentElement!, {
      paddingTop: '12px',
      paddingBottom: '24px',
      paddingLeft: '16px',
      paddingRight: '16px',
    })
  },
}

/** 아직 아무것도 안 골랐으면 지도는 서울시청에서 시작한다. */
export const StartsAtDefaultPlace: Story = {
  play: async () => {
    await waitFor(() => expect(stubbedMaps).toHaveLength(1))

    await expect(lastStubbedMap().center).toEqual(SEOUL_CITY_HALL)
  },
}

/** 고른 뒤에는 그 장소의 좌표를 잡는다. mapx/mapy 를 lat/lng 로 옮긴 값이다. */
export const StartsAtPickedPlace: Story = {
  args: { place: PICKED },
  play: async ({ canvas }) => {
    await waitFor(() => expect(stubbedMaps).toHaveLength(1))

    await expect(lastStubbedMap().center).toEqual(PICKED.coordinate)
    await expect(canvas.getByLabelText('장소 검색')).toHaveValue(PICKED.name)
    await expect(canvas.getByText(PICKED.address)).toBeInTheDocument()
  },
}

/**
 * 검색창은 눌러서 검색 화면으로 넘어가는 자리다. 여기서 직접 고쳐 쓸 수는 없다 —
 * 적힌 이름과 지도·주소가 서로 다른 장소를 가리키게 되기 때문이다.
 */
export const OpensSearchOnClick: Story = {
  play: async ({ args, canvas }) => {
    const search = canvas.getByLabelText('장소 검색')

    await expect(search).toHaveAttribute('readonly')

    await userEvent.click(search)
    await expect(args.onSearch).toHaveBeenCalled()
  },
}

/** 마우스가 없어도 같은 일이 되어야 한다. */
export const OpensSearchOnKeyboard: Story = {
  play: async ({ args, canvas }) => {
    canvas.getByLabelText('장소 검색').focus()
    await userEvent.keyboard('{Enter}')

    await expect(args.onSearch).toHaveBeenCalled()
  },
}

/** 이 위치로 등록하면 고른 것이 그대로 폼으로 간다. */
export const ConfirmsPlace: Story = {
  args: { place: PICKED },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: '이 위치로 등록하기' }))

    await expect(args.onConfirm).toHaveBeenCalledWith(PICKED)
  },
}

/**
 * 장소를 고른 뒤라야 등록 버튼이 열린다. 그때의 면 색이 시안의 Btn Primary Default 다.
 */
export const EnablesConfirmOncePicked: Story = {
  args: { place: PICKED },
  play: async ({ canvas }) => {
    const register = canvas.getByRole('button', { name: '이 위치로 등록하기' })

    await expect(register).toBeEnabled()
    await expectStyle(register, { backgroundColor: tokenRgb('color-background-brand') })
  },
}

/**
 * 이름 없이 확정하면 폼이 저장할 수 없는 값을 들고 돌아간다. 지도 정보 네 칸은 DB 에서
 * 필수라(`place_location_required`) 이름만 빠져도 등록이 막히기 때문이다.
 *
 * 아직 아무것도 안 고른 상태(열자마자)가 정확히 그 모습이다. 검색해서 고르거나 검색
 * 화면에서 이름을 직접 입력하면 열린다.
 */
export const DisablesConfirmWithoutName: Story = {
  args: { place: { ...DEFAULT_PICKED_PLACE, name: '' } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: '이 위치로 등록하기' })).toBeDisabled()
  },
}

/**
 * 핀은 중앙 고정이라 지도를 끌면 핀 아래 좌표가 바뀐다. 멈춘 자리를 리버스 지오코딩에
 * 물어 받은 지번주소가 아래 주소 칸에 들어온다.
 *
 * 좌표가 먼저, 주소가 뒤에 따로 올라간다. 조회를 기다리는 동안에도 지도와 값이 어긋나면
 * 안 되기 때문이다.
 */
export const ResolvesAddressOnMapMove: Story = {
  args: { place: PICKED },
  play: async ({ args, canvas }) => {
    await waitFor(() => expect(stubbedMaps).toHaveLength(1))

    lastStubbedMap().dragTo(MOVED)

    await expect(args.onMove).toHaveBeenCalledWith({ coordinate: MOVED })
    await waitFor(() => expect(args.onMove).toHaveBeenCalledWith({ address: MOVED_ADDRESS }))
    await expect(canvas.queryByText('주소를 찾는 중…')).toBeNull()
  },
}

/** 조회를 기다리는 동안. 시안에 없는 상태라 주소가 앉을 자리에 그대로 적는다. */
export const LooksUpAddress: Story = {
  args: { place: PICKED },
  beforeEach: () => setUp({ pending: true }),
  play: async ({ canvas }) => {
    await waitFor(() => expect(stubbedMaps).toHaveLength(1))

    lastStubbedMap().dragTo(MOVED)

    await expect(await canvas.findByText('주소를 찾는 중…')).toBeInTheDocument()
    /* 앞 주소는 더 이상 지도가 가리키는 곳이 아니다. 남겨 두면 거짓말이 된다. */
    await expect(canvas.queryByText(PICKED.address)).toBeNull()
  },
}

/**
 * 바다 한가운데처럼 지번이 없는 자리로 옮겼다. 주소를 비워서 폼이 앞 장소의 주소를
 * 그대로 싣고 가지 않게 한다.
 */
export const ShowsAddressLookupFailure: Story = {
  args: { place: PICKED },
  beforeEach: () =>
    setUp({
      status: 404,
      body: { error: { code: 'address_not_found', message: '이 위치의 주소를 찾지 못했습니다.' } },
    }),
  play: async ({ args, canvas }) => {
    await waitFor(() => expect(stubbedMaps).toHaveLength(1))

    lastStubbedMap().dragTo(MOVED)

    await expect(await canvas.findByText('이 위치의 주소를 찾지 못했습니다.')).toBeInTheDocument()
    await expect(args.onMove).toHaveBeenCalledWith({ address: '' })

    /* 지금 자리의 주소를 모르는 상태다. 등록하면 지도와 다른 곳이 저장되므로 잠근다. */
    await expect(canvas.getByRole('button', { name: '이 위치로 등록하기' })).toBeDisabled()
  },
}
