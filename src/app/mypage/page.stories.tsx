import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { expectStyle } from '@/design-system/components/story-ui'
import { tokenRgb } from '@/design-system/tokens'

import { mockFetch } from '../_components/story-fetch'
import { atViewport } from '../_components/story-viewports'
import { ME, ME_SESSION, MY_PLACES } from '../_data/places'
import MyPage from './page'

function columnCount(grid: Element) {
  return getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length
}

const meta = {
  title: 'Screens/MyPage',
  component: MyPage,
  parameters: { layout: 'fullscreen' },
  tags: ['ai-generated'],
  // 프로필도 글 목록도 로그인한 사용자의 값이다. 스토리에서는 BFF 응답을 대신 세워 준다.
  // mockFetch 는 pathname 으로만 찾으므로 `?mine=true` 는 키에 넣지 않는다.
  beforeEach: () =>
    mockFetch({ '/api/auth/me': { body: ME_SESSION }, '/api/places': { body: MY_PLACES } }),
} satisfies Meta<typeof MyPage>

export default meta

type Story = StoryObj<typeof meta>

export const Mobile: Story = { parameters: atViewport('mobile') }
export const Tablet: Story = { parameters: atViewport('tablet') }
export const Desktop: Story = { parameters: atViewport('desktop') }
export const Wide: Story = { parameters: atViewport('wide') }

/**
 * design.pen: `11 My Page (Warm)` 대조.
 *
 * Top Nav(좌측 버튼 opacity 0) → Profile Section → Divider
 * → Posts Section("내가 쓴 글 (3)" + 카드 3장) → Logout → Bottom Nav(마이 활성)
 */
export const MatchesDesign: Story = {
  parameters: atViewport('mobile'),
  play: async ({ canvas, canvasElement }) => {
    await expect(window.innerWidth).toBe(360)

    /* Top Nav — 제목 "마이페이지", 좌측 뒤로가기는 시안에서 opacity 0 이라 없다 */
    await expect(canvas.getByRole('heading', { name: '마이페이지' })).toBeInTheDocument()
    await expect(canvas.queryByRole('button', { name: '뒤로' })).toBeNull()
    await expect(canvas.getByRole('button', { name: '더보기' })).toBeInTheDocument()

    /* 프로필 — 시안의 값이 아니라 `/api/auth/me` 가 준 값이다 */
    await expect(await canvas.findByText(ME.nickname)).toBeInTheDocument()
    await expect(canvas.getByText(ME.email)).toBeInTheDocument()

    /* Divider — border-default 1, 화면 폭을 꽉 채운다(컨테이너 padding 을 상쇄) */
    const divider = canvasElement.querySelector('hr')!
    await expectStyle(divider, { borderTopWidth: '1px', borderTopColor: tokenRgb('color-border-default') })
    await expect(Math.round(divider.getBoundingClientRect().width)).toBe(360)

    /* 글 목록 — 제목 heading-sm, 카드 3장, 모바일 1열 gap 12.
       목록은 BFF 에서 오므로 첫 렌더에는 스켈레톤이다. 값이 들어온 뒤를 본다. */
    const grid = await canvas.findByTestId('my-place-grid')
    await expectStyle(
      canvas.getByRole('heading', { name: `내가 쓴 글 (${MY_PLACES.length})` }),
      { fontSize: '16px', fontWeight: '600' },
    )
    await expect(grid.children).toHaveLength(MY_PLACES.length)
    await expect(columnCount(grid)).toBe(1)
    await expectStyle(grid, { rowGap: '12px' })

    /* Posts Section pad 16 / Logout Section pad [8,16,16,16] */
    await expectStyle(grid.parentElement!, { paddingTop: '16px', paddingBottom: '16px' })

    /* 로그아웃 — Btn Secondary, fill_container */
    const logout = canvas.getByRole('button', { name: '로그아웃' })
    await expectStyle(logout.parentElement!, { paddingTop: '8px', paddingBottom: '16px' })
    await expectStyle(logout, {
      backgroundColor: tokenRgb('color-background-surface'),
      borderTopColor: tokenRgb('color-border-default'),
    })
    await expect(Math.round(logout.getBoundingClientRect().width)).toBe(328)

    /* Bottom Nav — 마이 탭이 활성 */
    await expect(canvas.getByRole('button', { name: /마이/ })).toHaveAttribute(
      'aria-current',
      'page',
    )
    await expect(canvas.getByRole('button', { name: /홈/ })).not.toHaveAttribute('aria-current')
  },
}

export const ExpandsGridOnDesktop: Story = {
  parameters: atViewport('wide'),
  play: async ({ canvas, canvasElement }) => {
    /* 메인과 같은 그리드 규칙 — xl 이상 4열. 글이 3개라 3칸만 찬다. */
    await expect(columnCount(await canvas.findByTestId('my-place-grid'))).toBe(4)

    const main = canvasElement.querySelector('main')!
    await expectStyle(main, { maxWidth: '1280px' })

    /* 하단 탭바 대신 상단 헤더, 마이 링크가 활성 */
    await expect(getComputedStyle(canvasElement.querySelector('[data-nav="bottom"]')!).display).toBe(
      'none',
    )
    await expect(canvas.getByRole('link', { name: '마이' })).toHaveAttribute('aria-current', 'page')
  },
}

/** 아직 쓴 글이 없을 때. 시안에 없는 상태라 DS 의 Empty State 로 세운다. */
export const EmptyPosts: Story = {
  parameters: atViewport('mobile'),
  beforeEach: () =>
    mockFetch({ '/api/auth/me': { body: ME_SESSION }, '/api/places': { body: [] } }),
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('아직 쓴 글이 없어요')).toBeInTheDocument()
    await expect(canvas.queryByTestId('my-place-grid')).toBeNull()
    /* 개수는 값이 온 뒤에만 붙는다. 0 이어도 붙는다. */
    await expect(canvas.getByRole('heading', { name: '내가 쓴 글 (0)' })).toBeInTheDocument()
  },
}

/** BFF 가 실패했을 때. 빈 화면 대신 다시 시도할 수 있다는 걸 알린다. */
export const FailedPosts: Story = {
  parameters: atViewport('mobile'),
  beforeEach: () =>
    mockFetch({
      '/api/auth/me': { body: ME_SESSION },
      '/api/places': { status: 500, body: { error: { code: 'internal_error', message: '실패' } } },
    }),
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('목록을 불러오지 못했습니다')).toBeInTheDocument()
    /* 개수를 모르는 동안에는 제목만 선다. */
    await expect(canvas.getByRole('heading', { name: '내가 쓴 글' })).toBeInTheDocument()
  },
}

/** 값이 오기 전에는 카드와 같은 자리를 스켈레톤이 차지한다. */
export const LoadingPosts: Story = {
  parameters: atViewport('mobile'),
  beforeEach: () =>
    mockFetch({ '/api/auth/me': { body: ME_SESSION }, '/api/places': { pending: true } }),
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText('내가 쓴 글 불러오는 중')).toBeInTheDocument()
    await expect(canvas.queryByTestId('my-place-grid')).toBeNull()
  },
}
