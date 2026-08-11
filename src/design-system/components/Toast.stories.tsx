import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn } from 'storybook/test'

import { tokenRgb } from '../tokens'
import { Toast, type ToastTone } from './Toast'
import { Specimen, Stage, expectStyle } from './story-ui'

const meta = {
  title: 'Components/Toast',
  component: Toast,
  parameters: { layout: 'centered' },
  args: { children: '저장이 완료되었습니다', onClose: fn() },
  argTypes: { tone: { control: 'inline-radio', options: ['success', 'error', 'info', 'warning'] } },
} satisfies Meta<typeof Toast>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: { tone: 'success' },
  decorators: [
    (Story) => (
      <div className="w-96">
        <Story />
      </div>
    ),
  ],
}

const TONES: Array<[ToastTone, string]> = [
  ['success', '저장이 완료되었습니다'],
  ['error', '오류가 발생했습니다'],
  ['info', '새로운 업데이트가 있습니다'],
  ['warning', '네트워크 연결이 불안정합니다'],
]

function Gallery() {
  return (
    <Stage className="max-w-lg">
      <Specimen label="Toast Success / Error / Info / Warning" className="flex-col">
        {TONES.map(([tone, message]) => (
          <Toast key={tone} tone={tone} onClose={() => {}} data-testid={tone}>
            {message}
          </Toast>
        ))}
      </Specimen>

      <Specimen label="닫기 버튼 없이 — 자동으로 사라지는 토스트" className="flex-col">
        <Toast tone="info">잠시 후 사라집니다</Toast>
      </Specimen>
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
    const success = canvas.getByTestId('success')

    /* padding [12,16] / gap 12 / cornerRadius 10 / fill background-surface */
    await expectStyle(success, {
      paddingTop: '12px',
      paddingRight: '16px',
      borderRadius: '10px',
      columnGap: '12px',
      backgroundColor: tokenRgb('color-background-surface'),
      /* strokeWidth { left: 3 } — 왼쪽 변에만 보더가 있다 */
      borderLeftWidth: '3px',
      borderTopWidth: '0px',
      borderLeftColor: tokenRgb('color-border-success'),
    })

    /* shadow: offset (0,4) blur 12 */
    await expect(getComputedStyle(success).boxShadow).toContain('0px 4px 12px')

    for (const [tone] of TONES) {
      await expectStyle(canvas.getByTestId(tone), {
        borderLeftColor: tokenRgb(`color-border-${tone}`),
      })
    }

    /* 상태 아이콘은 20 이고 톤과 같은 색 */
    const icon = success.querySelector('span')!
    await expectStyle(icon, { color: tokenRgb('color-text-success') })
    await expect(icon.querySelector('svg')).toHaveAttribute('width', '20')

    /* 메시지는 body-md(14, 400) */
    await expectStyle(success.querySelector('p')!, {
      fontSize: '14px',
      fontWeight: '400',
      color: tokenRgb('color-text-default'),
    })

    /* 스크린리더가 알림으로 읽도록 */
    await expect(success).toHaveAttribute('role', 'status')
  },
}
