import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { expectStyle } from '@/design-system/components/story-ui'
import { tokenRgb } from '@/design-system/tokens'

import { mockFetch } from './_components/story-fetch'
import { atViewport } from './_components/story-viewports'
import { PLACES } from './_data/places'
import { FEATURED_PROGRAM } from './_data/programs'
import MainPage from './page'

/** grid-template-columns 의 트랙 수 = 실제 열 수. */
function columnCount(grid: Element) {
  return getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length
}

const meta = {
  title: 'Screens/Main',
  component: MainPage,
  parameters: { layout: 'fullscreen' },
  tags: ['ai-generated'],
  // 목록은 `/api/places` 에서 온다. 스토리에서는 BFF 응답을 대신 세워 준다.
  beforeEach: () => mockFetch({ '/api/places': { body: PLACES } }),
} satisfies Meta<typeof MainPage>

export default meta

type Story = StoryObj<typeof meta>

export const Mobile: Story = { parameters: atViewport('mobile') }
export const Tablet: Story = { parameters: atViewport('tablet') }
export const Desktop: Story = { parameters: atViewport('desktop') }
export const Wide: Story = { parameters: atViewport('wide') }

/**
 * design.pen: `17 Main Page + Banner` 대조.
 *
 * Greeting Section → Banner Section → Search Wrapper
 * → List Section(Section Header + 카드 4장) + 우하단 FAB + 하단 Bottom Nav.
 */
export const MatchesDesign: Story = {
  parameters: atViewport('mobile'),
  play: async ({ canvas, canvasElement }) => {
    await expect(window.innerWidth).toBe(360)

    /* Header — 시안의 Top Navigation("동네맛집"). 화면 폭을 꽉 채운다.
       AppNavigation 의 데스크톱 헤더도 <header> 라서 main 안쪽으로 좁힌다. */
    const navBar = canvasElement.querySelector('main header')!
    await expectStyle(navBar, {
      height: '56px',
      backgroundColor: tokenRgb('color-background-surface'),
    })
    await expect(Math.round(navBar.getBoundingClientRect().width)).toBe(360)
    await expect(canvas.getByRole('heading', { name: '동네맛집' })).toBeInTheDocument()
    await expect(canvas.getByRole('button', { name: '더보기' })).toBeInTheDocument()
    /* 루트 화면이라 뒤로가기는 자리만 비웠다. DESIGN_FINDINGS 참고. */
    await expect(canvas.queryByRole('button', { name: '뒤로' })).toBeNull()

    /* 인사말 — 17 에서 body-md / heading-md 타입 스타일로 정리됐다(07 은 DM Sans 14 /
       DM Serif 22 였다). DESIGN_FINDINGS 의 "화면이 DS 밖 폰트를 쓴다" 항목 참고. */
    await expectStyle(canvas.getByText('안녕하세요'), {
      fontSize: '14px',
      fontWeight: '400',
      color: tokenRgb('color-text-secondary'),
    })
    await expectStyle(canvas.getByText('이번 주말, 어디로 갈까요?'), {
      fontSize: '20px',
      fontWeight: '700',
      color: tokenRgb('color-text-default'),
    })

    /* Greeting Section pad [24,16,0,16] / gap 8 */
    const greeting = canvas.getByText('안녕하세요').parentElement!
    await expectStyle(greeting, { paddingTop: '24px', rowGap: '8px' })

    /* Banner Section — 인사말 바로 아래. 위아래 padding 이 0 이라 인사말에 붙는다. */
    const banner = canvas.getByRole('link', { name: /구로 맛집 탐방/ })
    await expect(banner).toHaveAttribute('href', `/programs/${FEATURED_PROGRAM.id}`)
    await expectStyle(banner.firstElementChild!, {
      height: '160px',
      backgroundColor: tokenRgb('color-background-brand'),
    })
    await expect(
      Math.round(banner.getBoundingClientRect().top - greeting.getBoundingClientRect().bottom),
    ).toBe(0)

    /* 검색 */
    await expect(canvas.getByPlaceholderText('맛집 이름으로 검색')).toBeInTheDocument()

    /* 섹션 헤더 — 제목 heading-sm(16/600), 전체보기 label-md(12/400) tertiary */
    await expectStyle(canvas.getByRole('heading', { name: '내가 저장한 맛집' }), {
      fontSize: '16px',
      fontWeight: '600',
    })
    await expectStyle(canvas.getByRole('link', { name: '전체보기' }), {
      fontSize: '12px',
      fontWeight: '400',
      color: tokenRgb('color-text-tertiary'),
    })

    /* 카드 4장, 모바일에서는 1열 + gap 12(spacing-12).
       목록은 BFF 에서 오므로 첫 렌더에는 스켈레톤이다. 값이 들어온 뒤를 본다. */
    const grid = await canvas.findByTestId('place-grid')
    await expect(grid.children).toHaveLength(PLACES.length)
    await expect(columnCount(grid)).toBe(1)
    await expectStyle(grid, { rowGap: '12px' })

    /* List Section pad [8,16,16,16] — 좌우 16 은 컨테이너가 갖는다 */
    await expectStyle(grid.parentElement!, { paddingTop: '8px', paddingBottom: '16px' })

    /* 화면 좌우 마진 16(spacing-16) */
    await expectStyle(canvasElement.querySelector('main')!, {
      paddingLeft: '16px',
      paddingRight: '16px',
    })

    /* FAB — 52 원 / background-brand / 오른쪽 여백 20(시안 x 288 + 52 = 340) */
    const fab = canvas.getByRole('button', { name: '맛집 등록' })
    await expectStyle(fab, {
      width: '52px',
      height: '52px',
      backgroundColor: tokenRgb('color-background-brand'),
    })
    await expect(getComputedStyle(fab).boxShadow).toContain('0px 4px 12px')
    await expect(Math.round(window.innerWidth - fab.getBoundingClientRect().right)).toBe(20)

    /* 하단 Bottom Nav 가 보이고 홈 탭이 활성 */
    const bottomNav = canvasElement.querySelector('[data-nav="bottom"]')!
    await expect(getComputedStyle(bottomNav).display).not.toBe('none')
    await expect(canvas.getByRole('button', { name: /홈/ })).toHaveAttribute('aria-current', 'page')
  },
}

/**
 * 시안에 없는 확장 구간. 카드 그리드가 폭에 따라 늘고, 1280 에서 멈춘 뒤
 * 남는 폭은 좌우 여백이 된다.
 */
export const ExpandsToFourColumns: Story = {
  parameters: atViewport('wide'),
  play: async ({ canvas, canvasElement }) => {
    await expect(window.innerWidth).toBe(1600)

    /* xl(1280) 이상 → 4열 */
    await expect(columnCount(await canvas.findByTestId('place-grid'))).toBe(4)

    /* 컨테이너는 1280 에서 멈추고 나머지는 좌우 여백 */
    const main = canvasElement.querySelector('main')!
    await expectStyle(main, { maxWidth: '1280px' })
    await expect(main.getBoundingClientRect().width).toBe(1280)

    /* 하단 탭바 대신 상단 헤더 */
    await expect(getComputedStyle(canvasElement.querySelector('[data-nav="bottom"]')!).display).toBe(
      'none',
    )
    await expect(
      getComputedStyle(canvasElement.querySelector('[data-nav="header"]')!).display,
    ).not.toBe('none')
  },
}

export const GridStepsPerBreakpoint: Story = {
  parameters: atViewport('tablet'),
  play: async ({ canvas }) => {
    /* sm(640) 이상 lg(1024) 미만 → 2열 */
    await expect(window.innerWidth).toBe(834)
    await expect(columnCount(await canvas.findByTestId('place-grid'))).toBe(2)
  },
}

/** 아직 등록된 맛집이 없을 때. 시안에 없는 상태라 DS 의 Empty State 로 세운다. */
export const EmptyList: Story = {
  parameters: atViewport('mobile'),
  beforeEach: () => mockFetch({ '/api/places': { body: [] } }),
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('아직 등록된 맛집이 없어요')).toBeInTheDocument()
    await expect(canvas.queryByTestId('place-grid')).toBeNull()
  },
}

/** BFF 가 실패했을 때. 빈 화면 대신 다시 시도할 수 있다는 걸 알린다. */
export const FailedList: Story = {
  parameters: atViewport('mobile'),
  beforeEach: () =>
    mockFetch({
      '/api/places': { status: 500, body: { error: { code: 'internal_error', message: '실패' } } },
    }),
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('목록을 불러오지 못했습니다')).toBeInTheDocument()
  },
}

/** 값이 오기 전에는 카드와 같은 자리를 스켈레톤이 차지한다. */
export const LoadingList: Story = {
  parameters: atViewport('mobile'),
  beforeEach: () => mockFetch({ '/api/places': { pending: true } }),
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText('맛집 목록 불러오는 중')).toBeInTheDocument()
    await expect(canvas.queryByTestId('place-grid')).toBeNull()
  },
}
