import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, userEvent } from 'storybook/test'

import { atViewport } from '../_components/story-viewports'
import { InstallGuideSheet } from './InstallGuideSheet'

/**
 * iOS 에서 띠배너를 눌렀을 때 열리는 설치 안내.
 * 시트 껍데기는 design.pen 의 Bottom Sheet 라 계약 테스트가 그쪽에 이미 있다.
 * 여기서는 안내로서 제 역할을 하는지(3단계·닫기 경로)만 본다.
 */
const meta = {
  title: 'App/InstallGuideSheet',
  component: InstallGuideSheet,
  parameters: { layout: 'fullscreen', ...atViewport('mobile') },
  args: { onClose: fn() },
} satisfies Meta<typeof InstallGuideSheet>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** 사파리 공유 시트 경로 3단계가 순서대로 있어야 한다. */
export const ShowsThreeSteps: Story = {
  play: async ({ canvas }) => {
    const steps = canvas.getAllByRole('listitem')
    await expect(steps).toHaveLength(3)
    await expect(steps[0]).toHaveTextContent('공유')
    await expect(steps[1]).toHaveTextContent('홈 화면에 추가')
    await expect(steps[2]).toHaveTextContent('추가')
  },
}

/** 닫는 길이 셋이다 — 닫기 버튼, 바깥 클릭, Esc. */
export const ClosesFromButton: Story = {
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: '닫기' }))
    await expect(args.onClose).toHaveBeenCalled()
  },
}

export const ClosesFromOverlay: Story = {
  play: async ({ canvasElement, args }) => {
    await userEvent.click(canvasElement.querySelector('[data-pwa="install-guide"]')!)
    await expect(args.onClose).toHaveBeenCalled()
  },
}

export const ClosesFromEscape: Story = {
  play: async ({ args }) => {
    await userEvent.keyboard('{Escape}')
    await expect(args.onClose).toHaveBeenCalled()
  },
}

/** 시트 안쪽을 눌러서 닫히면 안 된다. */
export const KeepsOpenOnSheetClick: Story = {
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole('heading', { name: '홈 화면에 추가하기' }))
    await expect(args.onClose).not.toHaveBeenCalled()
  },
}
