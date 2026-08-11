import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, userEvent, waitFor } from 'storybook/test'

import { expectStyle } from '@/design-system/components/story-ui'
import { tokenRgb } from '@/design-system/tokens'

import { mockFetch } from '../_components/story-fetch'
import { atViewport } from '../_components/story-viewports'
import {
  PLACE_SEARCH_EMPTY_QUERY,
  PLACE_SEARCH_QUERY,
  PLACE_SEARCH_RESULTS,
} from '../_data/places'
import { PlaceSearchPanel } from './PlaceSearchPanel'

const SEARCH = '/api/places/search'

const meta = {
  title: 'Screens/PlaceSearch',
  component: PlaceSearchPanel,
  parameters: { layout: 'fullscreen', ...atViewport('mobile') },
  args: {
    initialQuery: PLACE_SEARCH_QUERY,
    onBack: fn(),
    onSelect: fn(),
    onSubmitName: fn(),
  },
  beforeEach: () => mockFetch({ [SEARCH]: { body: PLACE_SEARCH_RESULTS } }),
  tags: ['ai-generated'],
} satisfies Meta<typeof PlaceSearchPanel>

export default meta

type Story = StoryObj<typeof meta>

const [FIRST] = PLACE_SEARCH_RESULTS

/** 결과가 없는 검색. 시안 `15 Place Search Empty` 의 조건이다. */
const emptyResult = {
  args: { initialQuery: PLACE_SEARCH_EMPTY_QUERY },
  beforeEach: () => mockFetch({ [SEARCH]: { body: [] } }),
} satisfies Partial<Story>

export const Mobile: Story = {}
export const Empty: Story = { ...emptyResult }
export const Tablet: Story = { parameters: atViewport('tablet') }

/**
 * design.pen: `14 Place Search Result (Warm)` 대조.
 *
 * Search Nav Bar("장소 검색") → Content Wrapper(gap 16 / padding 16)
 *   검색 입력(TF Text Focused) → 결과 5행(body-lg 이름 + body-md 주소, 아래 보더)
 */
export const MatchesDesign: Story = {
  play: async ({ canvas, canvasElement }) => {
    await expect(window.innerWidth).toBe(360)

    /* Search Nav Bar — 시안은 우측 버튼을 꺼 뒀다(Right Button enabled false) */
    await expect(canvas.getByRole('heading', { name: '장소 검색' })).toBeInTheDocument()
    await expect(canvas.getByRole('button', { name: '뒤로' })).toBeInTheDocument()
    await expect(canvas.queryByRole('button', { name: '더보기' })).toBeNull()

    /* Content Wrapper — padding 16 / gap 16(결과가 있을 때) */
    const wrapper = canvasElement.querySelector('header')!.nextElementSibling!
    await expectStyle(wrapper, { padding: '16px', rowGap: '16px' })

    /* 검색 입력 — TF Text Focused: 보더 2 border-brand. 코드에서는 :focus-within 이다. */
    const input = canvas.getByRole('textbox', { name: '장소 검색' })
    await expect(input).toHaveValue(PLACE_SEARCH_QUERY)
    await userEvent.click(input)
    await expectStyle(input.parentElement!, {
      height: '40px',
      outlineWidth: '2px',
      outlineColor: tokenRgb('color-border-brand'),
    })

    /* 결과 5행. 네이버 지역검색의 display 상한도 5라 시안과 맞는다. */
    const rows = await canvas.findAllByRole('button', { name: /서울시 강남구 역삼동/ })
    await expect(rows).toHaveLength(PLACE_SEARCH_RESULTS.length)

    /* 행 — padding [12,0] / gap 8 / 아래 보더 1 border-subtle → 높이 74 */
    const [first] = rows
    await expectStyle(first, {
      paddingTop: '12px',
      paddingBottom: '12px',
      rowGap: '8px',
      borderBottomWidth: '1px',
      borderBottomColor: tokenRgb('color-border-subtle'),
    })
    /* 시안의 74 는 아래 보더를 뺀 값이다(Pencil 은 stroke 를 바깥에 그린다). */
    await expect(first.clientHeight).toBe(74)

    /* 이름 body-lg default / 주소 body-md secondary */
    await expectStyle(canvas.getByText(FIRST.name), {
      fontSize: '16px',
      color: tokenRgb('color-text-default'),
    })
    await expectStyle(canvas.getByText(FIRST.address), {
      fontSize: '14px',
      color: tokenRgb('color-text-secondary'),
    })

    /* 결과가 있는 시안에는 직접 입력 자리도 등록 버튼도 없다 */
    await expect(canvas.queryByText('장소명 직접 입력')).toBeNull()
    await expect(canvas.queryByRole('button', { name: '이 이름으로 등록하기' })).toBeNull()
  },
}

/**
 * design.pen: `15 Place Search Empty (Warm)` 대조.
 *
 * Content Wrapper(gap 24) → 검색 입력 → Empty State → Divider → 장소명 직접 입력
 * → Button Wrapper(Btn Primary "이 이름으로 등록하기")
 */
export const MatchesDesignEmpty: Story = {
  ...emptyResult,
  play: async ({ canvas, canvasElement }) => {
    await expect(window.innerWidth).toBe(360)

    /* 결과가 없을 때의 Content Wrapper gap 은 24 다(결과가 있으면 16) */
    const wrapper = canvasElement.querySelector('header')!.nextElementSibling!
    await waitFor(() => expect(getComputedStyle(wrapper).rowGap).toBe('24px'))
    await expectStyle(wrapper, { padding: '16px' })

    /* Empty State — Actions 프레임은 시안에서 꺼져 있다. 문구는 컴포넌트 기본값 그대로. */
    const title = await canvas.findByRole('heading', { name: '검색 결과가 없습니다' })
    await expectStyle(title, { fontSize: '16px', fontWeight: '600' })
    await expect(canvas.getByText('다른 키워드로 검색해 보세요.')).toBeInTheDocument()
    await expectStyle(canvasElement.querySelector('h3')!.previousElementSibling!, {
      width: '64px',
      height: '64px',
      backgroundColor: tokenRgb('color-background-muted'),
    })

    /* Divider 1px border-subtle */
    await expectStyle(canvasElement.querySelector('hr')!, {
      borderTopWidth: '1px',
      borderTopColor: tokenRgb('color-border-subtle'),
    })

    /* Manual Section — gap 12 / 라벨 label-lg / 안내 body-md secondary */
    const manualLabel = canvas.getByText('장소명 직접 입력')
    await expectStyle(manualLabel, { fontSize: '14px', fontWeight: '600' })
    await expectStyle(manualLabel.parentElement!, { rowGap: '12px' })
    await expectStyle(
      canvas.getByText('검색 결과에 없는 장소는 이름을 직접 입력할 수 있습니다.'),
      { fontSize: '14px', color: tokenRgb('color-text-secondary') },
    )
    await expect(canvas.getByPlaceholderText('장소명을 입력해주세요')).toBeInTheDocument()

    /* Button Wrapper — padding [12,16,24,16] */
    const register = canvas.getByRole('button', { name: '이 이름으로 등록하기' })
    await expectStyle(register.parentElement!, {
      paddingTop: '12px',
      paddingBottom: '24px',
      paddingLeft: '16px',
      paddingRight: '16px',
    })

    /* 시안은 Btn Primary Default(활성)지만, 이름이 비어 있으면 등록할 게 없어 잠가 둔다.
       시안이 그리지 못하는 상태다 — DESIGN_FINDINGS 참고. */
    await expect(register).toBeDisabled()
  },
}

/** 결과를 고르면 고른 행을 그대로 앞 화면(13)으로 넘긴다. 이름·주소·좌표가 다 실려 있다. */
export const SelectsResult: Story = {
  play: async ({ args, canvas }) => {
    await userEvent.click(await canvas.findByRole('button', { name: new RegExp(FIRST.name) }))

    await expect(args.onSelect).toHaveBeenCalledWith(FIRST)
  },
}

/** 검색어가 바뀌면 BFF 를 다시 부른다. 글자마다가 아니라 손이 멈춘 뒤 한 번이다. */
export const SearchesWhatIsTyped: Story = {
  args: { initialQuery: '' },
  beforeEach: () => {
    queries = []

    return mockFetch({
      [SEARCH]: {
        body: PLACE_SEARCH_RESULTS,
        onRequest: (request) => {
          queries.push(new URL(request.url).searchParams.get('q') ?? '')
        },
      },
    })
  },
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByRole('textbox', { name: '장소 검색' }), '역삼동')

    await waitFor(() => expect(queries).toEqual(['역삼동']))
    await expect(await canvas.findByText(FIRST.name)).toBeInTheDocument()
  },
}

/** 검색이 보낸 쿼리를 받아 두는 자리. beforeEach 가 비우고 onRequest 가 채운다. */
let queries: string[] = []

/** 검색으로 못 찾은 장소는 이름만 직접 등록한다. 주소는 없이 폼으로 돌아간다. */
export const RegistersTypedName: Story = {
  ...emptyResult,
  play: async ({ args, canvas }) => {
    const input = await canvas.findByPlaceholderText('장소명을 입력해주세요')
    await userEvent.type(input, '동네 분식')

    const register = canvas.getByRole('button', { name: '이 이름으로 등록하기' })
    await expect(register).toBeEnabled()
    await userEvent.click(register)

    await expect(args.onSubmitName).toHaveBeenCalledWith('동네 분식')
  },
}

/**
 * 검색 키가 없거나 제공자가 막혔을 때. 시안에 없는 상태지만 길이 막히면 안 되므로
 * 결과 없음과 같은 자리(이름 직접 입력)를 연다.
 */
export const FallsBackWhenSearchUnavailable: Story = {
  beforeEach: () =>
    mockFetch({
      [SEARCH]: {
        status: 503,
        body: {
          error: {
            code: 'search_unavailable',
            message: '장소 검색을 쓸 수 없습니다. 이름을 직접 입력해주세요.',
          },
        },
      },
    }),
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByRole('heading', { name: '장소를 검색하지 못했습니다' }),
    ).toBeInTheDocument()
    await expect(
      canvas.getByText('장소 검색을 쓸 수 없습니다. 이름을 직접 입력해주세요.'),
    ).toBeInTheDocument()
    await expect(canvas.getByPlaceholderText('장소명을 입력해주세요')).toBeInTheDocument()
  },
}
