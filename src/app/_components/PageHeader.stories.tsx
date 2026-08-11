import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { expectStyle } from '@/design-system/components/story-ui'
import { tokenRgb } from '@/design-system/tokens'

import { PageHeader } from './PageHeader'
import { atViewport } from './story-viewports'

const meta = {
  title: 'App/PageHeader',
  component: PageHeader,
  parameters: { layout: 'fullscreen' },
  args: { title: '맛집 상세', backHref: '/' },
} satisfies Meta<typeof PageHeader>

export default meta

type Story = StoryObj<typeof meta>

export const Mobile: Story = { parameters: atViewport('mobile') }
export const Desktop: Story = { parameters: atViewport('desktop') }

export const WithAction: Story = {
  args: {
    title: '마이페이지',
    backHref: undefined,
    action: { icon: 'more-vertical', label: '더보기' },
  },
  parameters: atViewport('mobile'),
}

/**
 * 모바일은 design.pen 의 Top Navigation 그대로다.
 * height 56 / padding [0,4] / fill background-surface / 제목 heading-sm 가운데
 * 좌우 Icon Button Ghost 48 — 버튼이 없어도 자리는 비워 제목이 정중앙에 온다.
 */
export const MatchesDesign: Story = {
  args: { title: '마이페이지', backHref: undefined, action: { icon: 'more-vertical', label: '더보기' } },
  parameters: atViewport('mobile'),
  play: async ({ canvas, canvasElement }) => {
    await expect(window.innerWidth).toBe(360)

    const bar = canvasElement.querySelector('header')!
    await expectStyle(bar, {
      height: '56px',
      paddingLeft: '4px',
      paddingRight: '4px',
      backgroundColor: tokenRgb('color-background-surface'),
    })

    /* 제목 heading-sm(16/600) / 가운데 정렬 */
    const title = canvas.getByRole('heading', { name: '마이페이지' })
    await expectStyle(title, {
      fontSize: '16px',
      fontWeight: '600',
      textAlign: 'center',
      color: tokenRgb('color-text-default'),
    })

    /* 뒤로가기가 없어도 48 자리는 남아 제목이 화면 정중앙에 온다 */
    const titleBox = title.getBoundingClientRect()
    await expect(Math.round(titleBox.left + titleBox.width / 2)).toBe(180)

    /* 우측 액션은 Icon Button Ghost 48 */
    await expectStyle(canvas.getByRole('button', { name: '더보기' }), {
      width: '48px',
      height: '48px',
    })

    /* 데스크톱 제목 줄은 이 폭에서 숨는다 */
    const desktopTitle = canvasElement.querySelectorAll('h1')[1]
    await expect(getComputedStyle(desktopTitle.parentElement!).display).toBe('none')
  },
}

/**
 * md 이상에서는 AppNavigation 이 이미 상단 바를 차지하고 있어서, 같은 모양의 바를
 * 하나 더 쌓지 않고 제목을 본문 heading-lg 로 올린다. 시안에 없는 확장이다.
 */
export const BecomesHeadingOnDesktop: Story = {
  args: { title: '마이페이지', backHref: undefined, action: { icon: 'more-vertical', label: '더보기' } },
  parameters: atViewport('desktop'),
  play: async ({ canvas, canvasElement }) => {
    await expect(window.innerWidth).toBe(1280)

    /* 모바일 Top Navigation 은 숨는다. md:hidden 은 <header> 를 감싼 래퍼에 걸려 있다. */
    const mobileBar = canvasElement.querySelector('header')!.parentElement!
    await expect(getComputedStyle(mobileBar).display).toBe('none')

    /* 제목은 heading-lg(24/700) 로 커진다 */
    await expectStyle(canvas.getByRole('heading', { name: '마이페이지' }), {
      fontSize: '24px',
      fontWeight: '700',
    })

    /* 액션은 그대로 남는다 */
    await expect(canvas.getByRole('button', { name: '더보기' })).toBeInTheDocument()
  },
}
