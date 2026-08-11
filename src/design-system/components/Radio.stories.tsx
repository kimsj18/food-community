import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { tokenRgb } from '../tokens'
import { Radio } from './Radio'
import { Specimen, Stage, expectPill, expectStyle } from './story-ui'

const meta = {
  title: 'Components/Radio',
  component: Radio,
  parameters: { layout: 'centered' },
  args: { children: '라디오', name: 'demo' },
} satisfies Meta<typeof Radio>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

const circleOf = (input: HTMLElement) => input.nextElementSibling!
const dotOf = (input: HTMLElement) => input.nextElementSibling!.firstElementChild!

function Gallery() {
  return (
    <Stage>
      <Specimen label="Radio Unselected/Selected × Default/Disabled" className="flex-col">
        <Radio name="states" data-testid="unselected">
          라디오
        </Radio>
        <Radio name="states" defaultChecked data-testid="selected">
          라디오
        </Radio>
        <Radio name="states-disabled" disabled data-testid="unselected-disabled">
          라디오
        </Radio>
        <Radio name="states-disabled-on" defaultChecked disabled data-testid="selected-disabled">
          라디오
        </Radio>
      </Specimen>

      <Specimen label="실제 쓰임 — 같은 name 이면 브라우저가 그룹으로 묶는다" className="flex-col">
        <Radio name="sort" defaultChecked>
          최신순
        </Radio>
        <Radio name="sort">인기순</Radio>
        <Radio name="sort">거리순</Radio>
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
    /* Circle 20×20 / cornerRadius 10 = 원 / strokeWidth 1.5 */
    await expectPill(circleOf(canvas.getByTestId('unselected')))
    await expectStyle(circleOf(canvas.getByTestId('unselected')), {
      width: '20px',
      height: '20px',
      /* 시안은 1.5 지만 Chromium 이 DPR 1 에서 used value 를 1px 로 내린다. */
      borderTopWidth: '1px',
      borderTopColor: tokenRgb('color-border-default'),
      /* 미선택이면 점이 투명하다 */
      color: 'rgba(0, 0, 0, 0)',
    })
    await expect(circleOf(canvas.getByTestId('unselected'))).toHaveClass('border-[1.5px]')

    /* NOTE: 선택된 원의 보더는 color-border-brand 가 아니라 color-background-brand 다 */
    await expectStyle(circleOf(canvas.getByTestId('selected')), {
      borderTopColor: tokenRgb('color-background-brand'),
      color: tokenRgb('color-background-brand'),
    })

    /* Dot 10×10 */
    await expectStyle(dotOf(canvas.getByTestId('selected')), { width: '10px', height: '10px' })

    await expectStyle(circleOf(canvas.getByTestId('unselected-disabled')), {
      borderTopColor: tokenRgb('color-border-disabled'),
    })
    await expectStyle(circleOf(canvas.getByTestId('selected-disabled')), {
      borderTopColor: tokenRgb('color-border-disabled'),
      color: tokenRgb('color-text-disabled'),
    })

    /* 라벨은 body-md(14, 400) */
    await expectStyle(circleOf(canvas.getByTestId('unselected')).nextElementSibling!, {
      fontSize: '14px',
      fontWeight: '400',
      color: tokenRgb('color-text-default'),
    })

    await expect(canvas.getByTestId('selected')).toBeChecked()
  },
}
