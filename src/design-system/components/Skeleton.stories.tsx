import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { tokenRgb } from '../tokens'
import { Skeleton } from './Skeleton'
import { Specimen, Stage, expectStyle } from './story-ui'

const meta = {
  title: 'Components/Skeleton',
  component: Skeleton,
  parameters: { layout: 'centered' },
  argTypes: { shape: { control: 'inline-radio', options: ['text', 'rect', 'circle'] } },
} satisfies Meta<typeof Skeleton>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

function Gallery() {
  return (
    <Stage>
      <Specimen label="Skeleton Text (200×14, r4) / Rect (160×100, r8) / Circle (48×48)">
        <Skeleton shape="text" data-testid="text" />
        <Skeleton shape="rect" data-testid="rect" />
        <Skeleton shape="circle" data-testid="circle" />
      </Specimen>

      <Specimen label="실제 쓰임 — Card 자리를 잡아둘 때" className="flex-col">
        <div className="bg-background-surface border-border-default flex w-70 flex-col gap-4 rounded-md border p-4">
          <Skeleton shape="rect" width="100%" height={120} />
          <Skeleton shape="text" width="70%" />
          <Skeleton shape="text" width="100%" />
        </div>
      </Specimen>
    </Stage>
  )
}

export const AllShapes: Story = {
  render: () => <Gallery />,
  parameters: { layout: 'fullscreen' },
}

export const MatchesDesign: Story = {
  render: () => <Gallery />,
  parameters: { layout: 'fullscreen' },
  play: async ({ canvas }) => {
    const muted = tokenRgb('color-background-muted')

    /* NOTE: r4 는 radius 토큰(8/12/16/24)에 없는 raw 값이다 */
    await expectStyle(canvas.getByTestId('text'), {
      width: '200px',
      height: '14px',
      borderRadius: '4px',
      backgroundColor: muted,
    })
    await expectStyle(canvas.getByTestId('rect'), {
      width: '160px',
      height: '100px',
      borderRadius: '8px',
      backgroundColor: muted,
    })
    await expectStyle(canvas.getByTestId('circle'), {
      width: '48px',
      height: '48px',
      backgroundColor: muted,
    })

    /* 펄스는 시안에 없다. 움직이지 않으면 로딩으로 안 읽혀서 코드에서 붙였다 */
    await expect(getComputedStyle(canvas.getByTestId('text')).animationName).not.toBe('none')

    /* 순수 장식이라 스크린리더에서 감춰져야 한다 */
    await expect(canvas.getByTestId('text')).toHaveAttribute('aria-hidden', 'true')
  },
}
