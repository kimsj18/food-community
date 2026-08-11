import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { tokenRgb } from '../tokens'
import { Chip } from './Chip'
import { Specimen, Stage, expectPill, expectStyle } from './story-ui'

const meta = {
  title: 'Components/Chip',
  component: Chip,
  parameters: { layout: 'centered' },
  args: { children: '한식' },
} satisfies Meta<typeof Chip>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

function Gallery() {
  return (
    <Stage>
      <Specimen label="Chip Unselected/Selected × Default/Disabled">
        <Chip data-testid="unselected">라벨</Chip>
        <Chip selected data-testid="selected">
          라벨
        </Chip>
        <Chip disabled data-testid="unselected-disabled">
          라벨
        </Chip>
        <Chip selected disabled data-testid="selected-disabled">
          라벨
        </Chip>
      </Specimen>

      <Specimen label="실제 쓰임 — 카테고리 필터">
        <Chip selected>전체</Chip>
        <Chip>한식</Chip>
        <Chip>양식</Chip>
        <Chip>일식</Chip>
        <Chip>카페</Chip>
      </Specimen>
    </Stage>
  )
}

export const AllStates: Story = {
  render: () => <Gallery />,
  parameters: { layout: 'fullscreen' },
}

export const MatchesDesign: Story = {
  render: () => <Gallery />,
  parameters: { layout: 'fullscreen' },
  play: async ({ canvas }) => {
    /* height 32 / padding [0,16] / cornerRadius 16 = pill / label-lg */
    await expectPill(canvas.getByTestId('unselected'))
    await expectStyle(canvas.getByTestId('unselected'), {
      height: '32px',
      paddingLeft: '16px',
      fontSize: '14px',
      fontWeight: '600',
      borderTopColor: tokenRgb('color-border-default'),
      color: tokenRgb('color-text-default'),
      backgroundColor: 'rgba(0, 0, 0, 0)',
    })
    await expectStyle(canvas.getByTestId('selected'), {
      backgroundColor: tokenRgb('color-background-brand'),
      color: tokenRgb('color-text-on-brand'),
      borderTopWidth: '0px',
    })
    await expectStyle(canvas.getByTestId('unselected-disabled'), {
      borderTopColor: tokenRgb('color-border-disabled'),
      color: tokenRgb('color-text-disabled'),
    })
    await expectStyle(canvas.getByTestId('selected-disabled'), {
      backgroundColor: tokenRgb('color-background-disabled'),
      color: tokenRgb('color-text-disabled'),
    })

    /* 토글이라 눌린 상태가 스크린리더에 노출돼야 한다 */
    await expect(canvas.getByTestId('selected')).toHaveAttribute('aria-pressed', 'true')
    await expect(canvas.getByTestId('unselected')).toHaveAttribute('aria-pressed', 'false')
  },
}
