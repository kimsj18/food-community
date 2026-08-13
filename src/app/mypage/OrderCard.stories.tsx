import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { Button } from '@/design-system/components'
import { Specimen, Stage, expectStyle } from '@/design-system/components/story-ui'
import { tokenRgb } from '@/design-system/tokens'

import { atViewport } from '../_components/story-viewports'
import { CANCELLATIONS, PAYMENTS } from '../_data/programs'
import { OrderCard } from './OrderCard'

const PAID = PAYMENTS[0]
const CANCELLED = CANCELLATIONS[0]

const meta = {
  title: 'App/OrderCard',
  component: OrderCard,
  parameters: { layout: 'padded' },
  args: {
    title: PAID.title,
    date: PAID.paidAt,
    price: PAID.price,
    status: '결제완료',
    tone: 'paid',
  },
} satisfies Meta<typeof OrderCard>

export default meta

type Story = StoryObj<typeof meta>

export const Paid: Story = {}

export const Cancelled: Story = {
  args: {
    title: CANCELLED.title,
    date: `${CANCELLED.cancelledAt} 취소`,
    price: CANCELLED.price,
    status: '취소됨',
    tone: 'cancelled',
  },
}

function Gallery() {
  return (
    <Stage>
      <Specimen label="20 My Page + Payment > Payment Section 의 카드" className="max-w-82">
        <OrderCard
          className="w-full"
          title={PAID.title}
          date={PAID.paidAt}
          price={PAID.price}
          status="결제완료"
          tone="paid"
          action={
            <Button variant="secondary" className="h-9 w-full">
              결제 취소
            </Button>
          }
        />
      </Specimen>

      <Specimen label="21 My Page + Cancel History > Cancel Section 의 카드" className="max-w-82">
        <OrderCard
          className="w-full"
          title={CANCELLED.title}
          date={`${CANCELLED.cancelledAt} 취소`}
          price={CANCELLED.price}
          status="취소됨"
          tone="cancelled"
        />
      </Specimen>
    </Stage>
  )
}

export const Examples: Story = {
  render: () => <Gallery />,
  parameters: { layout: 'fullscreen' },
}

export const MatchesDesign: Story = {
  render: () => <Gallery />,
  parameters: { layout: 'fullscreen', ...atViewport('mobile') },
  play: async ({ canvas, canvasElement }) => {
    const paid = canvasElement.querySelector('[data-order-card="paid"]')!
    const cancelled = canvasElement.querySelector('[data-order-card="cancelled"]')!

    /* 카드 껍데기: fill surface / radius 12 / 보더 1 border-subtle / gap 12 / padding 16 */
    for (const card of [paid, cancelled]) {
      await expectStyle(card, {
        borderRadius: '12px',
        backgroundColor: tokenRgb('color-background-surface'),
        borderTopWidth: '1px',
        borderTopColor: tokenRgb('color-border-subtle'),
        rowGap: '12px',
        paddingTop: '16px',
        paddingLeft: '16px',
      })
    }

    /* 결제 카드 — 제목 heading-sm(16/600) text-default */
    await expectStyle(canvas.getByRole('heading', { name: PAID.title }), {
      fontSize: '16px',
      fontWeight: '600',
      color: tokenRgb('color-text-default'),
    })
    /* 날짜 label-md(12/400) text-secondary */
    await expectStyle(canvas.getByText(PAID.paidAt), {
      fontSize: '12px',
      fontWeight: '400',
      color: tokenRgb('color-text-secondary'),
    })
    /* 금액 label-lg(14/600) text-default */
    await expectStyle(canvas.getByText('15,000원'), {
      fontSize: '14px',
      fontWeight: '600',
      color: tokenRgb('color-text-default'),
    })
    /* 배지는 성공 톤 */
    await expectStyle(canvas.getByText('결제완료'), {
      backgroundColor: tokenRgb('color-border-success'),
      color: tokenRgb('color-text-on-brand'),
    })
    /* 결제 카드에만 버튼이 있고, 시안 인스턴스가 height 를 36 으로 덮어쓴다.
       라벨은 시안에서 "버튼" 이었다 — DESIGN_FINDINGS 참고. */
    await expectStyle(canvas.getByRole('button', { name: '결제 취소' }), { height: '36px' })
    await expect(paid.querySelector('button')).not.toBeNull()

    /* 취소 카드 — 프레임 전체 opacity 0.7, 글자색이 한 단계씩 물러난다 */
    await expectStyle(cancelled, { opacity: '0.7' })
    await expectStyle(canvas.getByRole('heading', { name: CANCELLED.title }), {
      color: tokenRgb('color-text-secondary'),
    })
    await expectStyle(canvas.getByText(`${CANCELLED.cancelledAt} 취소`), {
      color: tokenRgb('color-text-tertiary'),
    })
    await expectStyle(canvas.getByText('30,000원'), {
      color: tokenRgb('color-text-secondary'),
    })
    await expectStyle(canvas.getByText('취소됨'), {
      backgroundColor: tokenRgb('color-border-error'),
    })
    /* 취소 카드에는 버튼이 없다 */
    await expect(cancelled.querySelector('button')).toBeNull()
  },
}
