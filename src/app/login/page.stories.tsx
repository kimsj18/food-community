import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { expectStyle } from '@/design-system/components/story-ui'
import { tokenRgb } from '@/design-system/tokens'

import { atViewport } from '../_components/story-viewports'
import LoginPage from './page'

const meta = {
  title: 'Screens/Login',
  component: LoginPage,
  parameters: { layout: 'fullscreen' },
  tags: ['ai-generated'],
} satisfies Meta<typeof LoginPage>

export default meta

type Story = StoryObj<typeof meta>

export const Mobile: Story = { parameters: atViewport('mobile') }
export const Tablet: Story = { parameters: atViewport('tablet') }
export const Desktop: Story = { parameters: atViewport('desktop') }

/**
 * design.pen: `10 Login Page (Warm)` 대조.
 *
 * Brand Area(Logo 88 원 + 앱 이름 heading-lg + 태그라인 body-md)
 * + Login Area(Google 버튼 h50 r12 + 약관 안내 label-md)
 */
export const MatchesDesign: Story = {
  parameters: atViewport('mobile'),
  play: async ({ canvas, canvasElement }) => {
    await expect(window.innerWidth).toBe(360)

    /* 로고 — 88 원 / fill background-brand / home 아이콘 24 text-on-brand */
    const logo = canvasElement.querySelector('svg')!.parentElement!
    await expectStyle(logo, {
      width: '88px',
      height: '88px',
      backgroundColor: tokenRgb('color-background-brand'),
      color: tokenRgb('color-text-on-brand'),
    })
    await expect(Number.parseFloat(getComputedStyle(logo).borderRadius)).toBeGreaterThanOrEqual(44)
    await expect(logo.querySelector('svg')!.getAttribute('width')).toBe('24')

    /* 앱 이름 heading-lg(24/700) / 태그라인 body-md(14/400) secondary, 둘 다 가운데 */
    await expectStyle(canvas.getByRole('heading', { name: '구로 한 바퀴' }), {
      fontSize: '24px',
      fontWeight: '700',
      textAlign: 'center',
      color: tokenRgb('color-text-default'),
    })
    await expectStyle(canvas.getByText('숨은 맛집을 찾아서'), {
      fontSize: '14px',
      fontWeight: '400',
      textAlign: 'center',
      color: tokenRgb('color-text-secondary'),
    })

    /* Google 버튼 — height 50 / r 12 / fill background-surface / stroke border-default 1 / gap 10 */
    const google = canvas.getByRole('button', { name: /구글로 시작하기/ })
    await expectStyle(google, {
      height: '50px',
      borderRadius: '12px',
      columnGap: '10px',
      backgroundColor: tokenRgb('color-background-surface'),
      borderTopWidth: '1px',
      borderTopColor: tokenRgb('color-border-default'),
    })

    /* "G" 는 로고가 아니라 DS 폰트 글자다 — heading-md(20/700) text-brand */
    await expectStyle(canvas.getByText('G'), {
      fontSize: '20px',
      fontWeight: '700',
      color: tokenRgb('color-text-brand'),
    })
    /* 라벨 label-lg(14/600) */
    await expectStyle(canvas.getByText('구글로 시작하기'), { fontSize: '14px', fontWeight: '600' })

    /* 약관 안내 label-md(12/400) tertiary, 가운데 */
    await expectStyle(canvas.getByText('로그인하면 이용약관에 동의하는 것으로 간주합니다'), {
      fontSize: '12px',
      fontWeight: '400',
      textAlign: 'center',
      color: tokenRgb('color-text-tertiary'),
    })

    /* 내비게이션이 없는 유일한 화면 */
    await expect(canvasElement.querySelector('[data-nav="bottom"]')).toBeNull()
    await expect(canvasElement.querySelector('[data-nav="header"]')).toBeNull()
  },
}

/** 어느 폭에서도 가운데. 로그인 블록만 384 에서 멈춘다. */
export const StaysCenteredOnDesktop: Story = {
  parameters: atViewport('wide'),
  play: async ({ canvas }) => {
    const google = canvas.getByRole('button', { name: /구글로 시작하기/ })
    const box = google.getBoundingClientRect()

    await expect(Math.round(box.width)).toBe(384)
    await expect(Math.round(box.left)).toBe(Math.round(window.innerWidth - box.right))
  },
}
