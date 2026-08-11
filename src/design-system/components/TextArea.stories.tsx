import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { tokenRgb } from '../tokens'
import { TextArea } from './TextArea'
import { Specimen, Stage, expectStyle } from './story-ui'

const SAMPLE = '오늘 방문한 맛집에서 정말 맛있는 파스타를 먹었습니다. 분위기도 좋고 서비스도 훌륭했어요.'

const meta = {
  title: 'Components/TextArea',
  component: TextArea,
  parameters: { layout: 'centered' },
  args: { placeholder: '내용을 입력해주세요' },
} satisfies Meta<typeof TextArea>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  decorators: [
    (Story) => (
      <div className="w-96">
        <Story />
      </div>
    ),
  ],
}

const shellOf = (control: HTMLElement) => control.parentElement!

function Gallery() {
  return (
    <Stage className="max-w-lg">
      <Specimen label="TA Default / Focused / Disabled / Error" className="flex-col">
        <TextArea placeholder="내용을 입력해주세요" data-testid="default" />
        <TextArea defaultValue={SAMPLE} previewFocus data-testid="focused" />
        <TextArea placeholder="내용을 입력해주세요" disabled data-testid="disabled" />
        <TextArea defaultValue={SAMPLE} invalid data-testid="error" />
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
    /* height 96 / padding [12,16] / cornerRadius 10 / clip */
    await expectStyle(shellOf(canvas.getByTestId('default')), {
      height: '96px',
      borderRadius: '10px',
      paddingTop: '12px',
      paddingLeft: '16px',
      overflow: 'hidden',
      backgroundColor: tokenRgb('color-background-surface'),
      outlineWidth: '1px',
      outlineColor: tokenRgb('color-border-default'),
    })

    const focused = shellOf(canvas.getByTestId('focused'))
    await expectStyle(focused, {
      outlineWidth: '2px',
      outlineColor: tokenRgb('color-border-brand'),
    })
    await expect(getComputedStyle(focused).boxShadow).toContain('0px 0px 0px 3px')

    await expectStyle(shellOf(canvas.getByTestId('disabled')), {
      backgroundColor: tokenRgb('color-background-disabled'),
      outlineColor: tokenRgb('color-border-disabled'),
    })
    await expectStyle(shellOf(canvas.getByTestId('error')), {
      outlineWidth: '1px',
      outlineColor: tokenRgb('color-border-error'),
    })

    /* 본문은 body-lg(16, 400) */
    await expectStyle(canvas.getByTestId('default'), { fontSize: '16px', fontWeight: '400' })
  },
}
