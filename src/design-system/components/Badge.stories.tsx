import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { tokenRgb } from '../tokens'
import { Note } from '../foundations/doc-ui'
import { Badge, type BadgeTone } from './Badge'
import { Specimen, Stage, expectPill, expectStyle } from './story-ui'

const meta = {
  title: 'Components/Badge',
  component: Badge,
  parameters: { layout: 'centered' },
  args: { children: 'New' },
  argTypes: {
    tone: { control: 'inline-radio', options: ['neutral', 'success', 'error', 'info', 'warning'] },
  },
} satisfies Meta<typeof Badge>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

const TONES: Array<[BadgeTone, string]> = [
  ['neutral', 'New'],
  ['success', '완료'],
  ['error', '오류'],
  ['info', '알림'],
  ['warning', '경고'],
]

function Gallery() {
  return (
    <Stage>
      <Specimen label="Badge Neutral / Success / Error / Info / Warning">
        {TONES.map(([tone, label]) => (
          <Badge key={tone} tone={tone} data-testid={tone}>
            {label}
          </Badge>
        ))}
      </Specimen>

      <Note tone="warning">
        status 배지의 면이 background 토큰이 아니라 color-border-* 다. design.pen 이 그렇게 되어
        있어 그대로 옮겼다. 그리고 warning 위의 흰 글자는 12px 기준 WCAG AA(4.5:1)에 못 미친다 —
        a11y 탭에서 확인할 수 있다.
      </Note>
    </Stage>
  )
}

export const AllTones: Story = {
  render: () => <Gallery />,
  parameters: { layout: 'fullscreen' },
}

export const MatchesDesign: Story = {
  render: () => <Gallery />,
  parameters: { layout: 'fullscreen' },
  play: async ({ canvas }) => {
    /* height 20 / padding [0,8] / cornerRadius 10 = pill / label-md(12, 400) */
    await expectPill(canvas.getByTestId('neutral'))
    await expectStyle(canvas.getByTestId('neutral'), {
      height: '20px',
      paddingLeft: '8px',
      paddingRight: '8px',
      fontSize: '12px',
      fontWeight: '400',
      backgroundColor: tokenRgb('color-background-muted'),
      color: tokenRgb('color-text-default'),
    })

    /* 시안대로 border 토큰을 면에 쓴다 */
    for (const tone of ['success', 'error', 'info', 'warning'] as const) {
      await expectStyle(canvas.getByTestId(tone), {
        backgroundColor: tokenRgb(`color-border-${tone}`),
        color: tokenRgb('color-text-on-brand'),
      })
    }
  },
}
