import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { tokenRgb } from '../tokens'
import { Badge } from './Badge'
import { Card } from './Card'
import { Specimen, Stage, expectStyle } from './story-ui'

const meta = {
  title: 'Components/Card',
  component: Card,
  parameters: { layout: 'centered' },
  args: {
    title: '카드 제목',
    description: '카드에 대한 설명 텍스트가 여기에 표시됩니다.',
  },
} satisfies Meta<typeof Card>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

function Gallery() {
  return (
    <Stage>
      <Specimen label="Card — 시안 그대로">
        <Card
          title="카드 제목"
          description="카드에 대한 설명 텍스트가 여기에 표시됩니다."
          data-testid="card"
        />
      </Specimen>

      <Specimen label="media 와 children 을 채운 경우">
        <Card
          title="을지로 파스타"
          description="중구 을지로3가 · 양식"
          media={<div className="bg-brand-200 size-full" />}
        >
          <div className="flex gap-2">
            <Badge tone="success">영업중</Badge>
            <Badge>신규</Badge>
          </div>
        </Card>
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
  parameters: { layout: 'fullscreen' },
  play: async ({ canvas }) => {
    const card = canvas.getByTestId('card')

    /* width 280 / cornerRadius 12 / clip / stroke 1 */
    await expectStyle(card, {
      width: '280px',
      borderRadius: '12px',
      overflow: 'hidden',
      backgroundColor: tokenRgb('color-background-surface'),
      borderTopWidth: '1px',
      borderTopColor: tokenRgb('color-border-default'),
    })

    /* shadow: offset (0,2) blur 8 */
    await expect(getComputedStyle(card).boxShadow).toContain('0px 2px 8px')

    /* Image Area height 160, 플레이스홀더 면은 background-muted */
    await expectStyle(card.firstElementChild!, {
      height: '160px',
      backgroundColor: tokenRgb('color-background-muted'),
    })

    /* Content padding 16 / gap 8 */
    await expectStyle(card.lastElementChild!, { padding: '16px', rowGap: '8px' })

    /* Title heading-sm(16, 600) / Description body-md(14, 400) */
    await expectStyle(canvas.getByRole('heading', { name: '카드 제목' }), {
      fontSize: '16px',
      fontWeight: '600',
      color: tokenRgb('color-text-default'),
    })
    await expectStyle(canvas.getByText('카드에 대한 설명 텍스트가 여기에 표시됩니다.'), {
      fontSize: '14px',
      fontWeight: '400',
      color: tokenRgb('color-text-secondary'),
    })
  },
}
