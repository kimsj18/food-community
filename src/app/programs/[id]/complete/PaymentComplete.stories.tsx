import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { expectStyle } from '@/design-system/components/story-ui'
import { tokenRgb } from '@/design-system/tokens'

import { atViewport } from '../../../_components/story-viewports'
import { SAMPLE_RECEIPT } from '../../../_data/programs'
import { PaymentComplete } from './PaymentComplete'

const meta = {
  title: 'Screens/PaymentComplete',
  component: PaymentComplete,
  parameters: { layout: 'fullscreen' },
  tags: ['ai-generated'],
  args: { receipt: SAMPLE_RECEIPT },
} satisfies Meta<typeof PaymentComplete>

export default meta

type Story = StoryObj<typeof meta>

export const Mobile: Story = { parameters: atViewport('mobile') }
export const Tablet: Story = { parameters: atViewport('tablet') }
export const Desktop: Story = { parameters: atViewport('desktop') }

/**
 * design.pen: `19 Payment Complete` 대조.
 *
 * Nav Bar("결제 완료", 좌우 버튼 모두 opacity 0) → Center Content(체크 원 80 + 제목 + 설명)
 * → Receipt Card(5줄) → Bottom Actions(홈으로 48)
 */
export const MatchesDesign: Story = {
  parameters: atViewport('mobile'),
  play: async ({ canvas, canvasElement }) => {
    await expect(window.innerWidth).toBe(360)

    /* Nav Bar — 제목만 남는다. 시안이 좌우 버튼을 둘 다 껐다. */
    await expect(canvas.getByRole('heading', { name: '결제 완료', level: 1 })).toBeInTheDocument()
    await expect(canvas.queryByRole('button', { name: '뒤로' })).toBeNull()
    await expect(canvas.queryByRole('button', { name: '더보기' })).toBeNull()

    /* Check Circle — 80 원 / background-brand-subtle / 체크 24 text-brand */
    const circle = canvasElement.querySelector('.bg-background-brand-subtle')!
    await expectStyle(circle, {
      width: '80px',
      height: '80px',
      backgroundColor: tokenRgb('color-background-brand-subtle'),
      color: tokenRgb('color-text-brand'),
    })
    const check = circle.querySelector('svg')!
    await expectStyle(check, { width: '24px', height: '24px' })

    /* 완료 문구 — heading-lg(24/700) + body-md(14/400) text-secondary */
    await expectStyle(canvas.getByRole('heading', { name: '결제가 완료되었습니다' }), {
      fontSize: '24px',
      fontWeight: '700',
      color: tokenRgb('color-text-default'),
    })
    await expectStyle(canvas.getByText('소모임 참여가 확정되었습니다'), {
      fontSize: '14px',
      fontWeight: '400',
      color: tokenRgb('color-text-secondary'),
    })

    /* Receipt Card — surface / radius 12 / 보더 1 border-subtle / 그림자 0 2 8 / gap 16 / pad 16 */
    const receipt = canvasElement.querySelector('dl')!
    await expectStyle(receipt, {
      backgroundColor: tokenRgb('color-background-surface'),
      borderRadius: '12px',
      borderTopWidth: '1px',
      borderTopColor: tokenRgb('color-border-subtle'),
      rowGap: '16px',
      paddingTop: '16px',
    })
    await expect(getComputedStyle(receipt).boxShadow).toContain('0px 2px 8px')

    /* 5줄. 영수증은 라벨도 값도 전부 label-md(12/400)고 색만 다르다. */
    const rows: Array<[string, string]> = [
      ['상품명', SAMPLE_RECEIPT.programTitle],
      ['일시', SAMPLE_RECEIPT.schedule],
      ['결제 금액', '15,000원'],
      ['결제 수단', SAMPLE_RECEIPT.method],
      ['주문번호', SAMPLE_RECEIPT.orderId],
    ]
    await expect(receipt.children).toHaveLength(rows.length)

    for (const [label, value] of rows) {
      await expectStyle(canvas.getByText(label), {
        fontSize: '12px',
        fontWeight: '400',
        color: tokenRgb('color-text-secondary'),
      })
      await expectStyle(canvas.getByText(value), {
        fontSize: '12px',
        fontWeight: '400',
        color: tokenRgb('color-text-default'),
      })
    }

    /* Bottom Actions — Btn Primary 48. 누르면 홈으로 가는 게 전부라 링크로 뒀다. */
    const home = canvas.getByRole('link', { name: '홈으로' })
    await expect(home).toHaveAttribute('href', '/')
    await expectStyle(home, {
      height: '48px',
      backgroundColor: tokenRgb('color-background-brand'),
      color: tokenRgb('color-text-on-brand'),
      borderRadius: '10px',
    })

    /* 결제가 끝난 화면이라 Bottom Nav 가 없다 */
    await expect(canvasElement.querySelector('[data-nav="bottom"]')).toBeNull()
  },
}
