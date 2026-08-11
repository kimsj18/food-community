import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { expectStyle } from '@/design-system/components/story-ui'
import { tokenRgb } from '@/design-system/tokens'

import { AppNavigation } from './AppNavigation'
import { NAV_ITEMS } from './nav'
import { atViewport } from './story-viewports'

const meta = {
  title: 'App/AppNavigation',
  component: AppNavigation,
  parameters: { layout: 'fullscreen' },
  args: { activeIndex: 0 },
} satisfies Meta<typeof AppNavigation>

export default meta

type Story = StoryObj<typeof meta>

export const Mobile: Story = {
  parameters: atViewport('mobile'),
}

export const Desktop: Story = {
  parameters: atViewport('desktop'),
}

/**
 * 모바일은 design.pen 의 Bottom Navigation 그대로다.
 * height 56 / fill background-surface / stroke top 1 border-default
 * 활성 text-brand · 비활성 text-tertiary / 아이콘 24 + label-md
 */
export const MatchesDesign: Story = {
  parameters: atViewport('mobile'),
  play: async ({ canvas, canvasElement }) => {
    await expect(window.innerWidth).toBe(360)

    const bottomNav = canvasElement.querySelector('[data-nav="bottom"]')!
    await expectStyle(bottomNav, {
      height: '56px',
      backgroundColor: tokenRgb('color-background-surface'),
      borderTopWidth: '1px',
      borderTopColor: tokenRgb('color-border-default'),
    })

    /* 탭 4개가 균등 분할 */
    const tabs = canvas.getAllByRole('button')
    await expect(tabs).toHaveLength(NAV_ITEMS.length)
    const widths = new Set(tabs.map((tab) => Math.round(tab.getBoundingClientRect().width)))
    await expect(widths.size).toBe(1)

    /* 홈이 활성 — text-brand, 나머지는 text-tertiary */
    await expectStyle(tabs[0], { color: tokenRgb('color-text-brand') })
    await expectStyle(tabs[1], { color: tokenRgb('color-text-tertiary') })

    /* 아이콘 24 + 라벨 label-md(12/400), 세로 gap 4.
       "홈" 은 숨어 있는 데스크톱 헤더에도 있으므로 하단 탭바 안에서 찾는다. */
    await expect(tabs[0].querySelector('svg')!.getAttribute('width')).toBe('24')
    await expectStyle(tabs[0], { rowGap: '4px' })
    await expectStyle(tabs[0].querySelector('span')!, { fontSize: '12px', fontWeight: '400' })

    /* 시안에 없는 데스크톱 헤더는 이 폭에서 숨어 있어야 한다 */
    await expect(
      getComputedStyle(canvasElement.querySelector('[data-nav="header"]')!).display,
    ).toBe('none')
  },
}

/**
 * md 이상에서는 같은 항목이 상단 헤더로 간다. 시안에 없는 확장이라
 * 대조할 시안 수치가 없고, 전환이 실제로 일어나는지만 확인한다.
 */
export const SwitchesToHeaderOnDesktop: Story = {
  parameters: atViewport('desktop'),
  play: async ({ canvas, canvasElement }) => {
    await expect(window.innerWidth).toBe(1280)

    const header = canvasElement.querySelector<HTMLElement>('[data-nav="header"]')!
    await expect(getComputedStyle(header).display).not.toBe('none')

    /* 하단 탭바는 사라진다 */
    const bottomNav = canvasElement.querySelector('[data-nav="bottom"]')!
    await expect(getComputedStyle(bottomNav).display).toBe('none')

    /* 항목은 같고, 링크로 바뀐다 */
    for (const item of NAV_ITEMS) {
      const link = canvas.getByRole('link', { name: item.label })
      await expect(link.getAttribute('href')).toBe(item.href)
    }

    /* 헤더 안쪽 콘텐츠는 1280 컨테이너를 넘지 않는다 */
    await expectStyle(header.firstElementChild!, { maxWidth: '1280px' })
  },
}
