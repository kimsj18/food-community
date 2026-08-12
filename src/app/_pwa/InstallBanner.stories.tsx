import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, userEvent, waitFor } from 'storybook/test'

import { BottomNavigation } from '@/design-system/components'
import { expectStyle } from '@/design-system/components/story-ui'
import { tokenRgb } from '@/design-system/tokens'

import { NAV_ITEMS } from '../_components/nav'
import { atViewport } from '../_components/story-viewports'
import { InstallBannerStrip } from './InstallBanner'

/**
 * 설치 유도 띠배너.
 *
 * design.pen 에 없는 화면이다. PWA 설치는 시안이 나온 뒤에 붙은 요구사항이라
 * 대조할 프레임이 없고, 지시에 따라 디자인 시스템 컴포넌트를 조합하지 않고 직접 만들었다.
 * 그래서 MatchesDesign 계약 테스트가 없다 — 대신 아래 스토리들이 토큰을 벗어나지
 * 않았는지와 위치 규칙을 확인한다.
 */
const meta = {
  title: 'App/InstallBanner',
  component: InstallBannerStrip,
  parameters: { layout: 'fullscreen', ...atViewport('mobile') },
  args: { platform: 'android', onInstall: fn(), onDismiss: fn() },
} satisfies Meta<typeof InstallBannerStrip>

export default meta

type Story = StoryObj<typeof meta>

/** 안드로이드: 누르면 브라우저가 설치를 진행한다. 그래서 라벨이 "설치" 다. */
export const Android: Story = {}

/** iOS: 눌러도 설치되지 않고 안내 시트가 열린다. 라벨이 그 사실을 미리 말한다. */
export const Ios: Story = {
  args: { platform: 'ios' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: '설치 방법' })).toBeVisible()
  },
}

export const Desktop: Story = {
  parameters: atViewport('desktop'),
}

/** 배너가 토큰 밖으로 나가지 않았는지. 배경·보더·브랜드 버튼 세 군데만 본다. */
export const UsesTokens: Story = {
  play: async ({ canvas, canvasElement }) => {
    const banner = canvasElement.querySelector('[data-pwa="install-banner"]')!
    await expectStyle(banner, {
      backgroundColor: tokenRgb('color-background-surface'),
      borderTopWidth: '1px',
      borderTopColor: tokenRgb('color-border-subtle'),
    })

    await expectStyle(canvas.getByRole('button', { name: '설치' }), {
      backgroundColor: tokenRgb('color-background-brand'),
      color: tokenRgb('color-text-on-brand'),
      borderRadius: '10px',
    })
  },
}

export const CallsHandlers: Story = {
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: '설치' }))
    await expect(args.onInstall).toHaveBeenCalled()

    await userEvent.click(canvas.getByRole('button', { name: '설치 안내 닫기' }))
    await expect(args.onDismiss).toHaveBeenCalled()
  },
}

/**
 * 탭바가 있는 화면에서는 배너가 탭바(56) 위로 올라가야 한다.
 * 배너는 root layout 에 있어서 화면 사정을 모르고, CSS 로 탭바의 존재만 보고 판단한다.
 * 그 규칙이 실제로 먹는지 확인하는 스토리다.
 */
export const AboveBottomNav: Story = {
  decorators: [
    (Story) => (
      <>
        <Story />
        <BottomNavigation
          items={NAV_ITEMS}
          activeIndex={0}
          aria-label="주요 메뉴"
          data-nav="bottom"
          className="fixed inset-x-0 bottom-0 z-10 md:hidden"
        />
      </>
    ),
  ],
  play: async ({ canvasElement }) => {
    const banner = canvasElement.querySelector('[data-pwa="install-banner"]')!
    await waitFor(async () => {
      await expectStyle(banner, { bottom: '56px' })
    })

    /* 탭바를 가리지 않는다 — 배너 아래끝이 탭바 위끝과 맞닿아야 한다 */
    const nav = canvasElement.querySelector('[data-nav="bottom"]')!
    await expect(Math.round(banner.getBoundingClientRect().bottom)).toBe(
      Math.round(nav.getBoundingClientRect().top),
    )
  },
}

/** 탭바가 없는 화면(상세·등록·로그인)에서는 그냥 바닥에 붙는다. */
export const WithoutBottomNav: Story = {
  play: async ({ canvasElement }) => {
    const banner = canvasElement.querySelector('[data-pwa="install-banner"]')!
    await expectStyle(banner, { bottom: '0px' })
  },
}

/** md 부터는 탭바가 상단 헤더로 바뀌므로, 탭바가 DOM 에 남아 있어도 바닥에 붙는다. */
export const StaysAtBottomOnDesktop: Story = {
  parameters: atViewport('desktop'),
  decorators: [
    (Story) => (
      <>
        <Story />
        <BottomNavigation
          items={NAV_ITEMS}
          activeIndex={0}
          aria-label="주요 메뉴"
          data-nav="bottom"
          className="fixed inset-x-0 bottom-0 z-10 md:hidden"
        />
      </>
    ),
  ],
  play: async ({ canvasElement }) => {
    const banner = canvasElement.querySelector('[data-pwa="install-banner"]')!
    await expectStyle(banner, { bottom: '0px' })
  },
}
