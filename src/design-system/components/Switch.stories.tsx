import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent } from 'storybook/test'

import { Note } from '../foundations/doc-ui'
import { tokenRgb } from '../tokens'
import { Switch } from './Switch'
import { Specimen, Stage, expectPill, expectStyle } from './story-ui'

const meta = {
  title: 'Components/Switch',
  component: Switch,
  parameters: { layout: 'centered' },
  args: { children: '알림 받기' },
} satisfies Meta<typeof Switch>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

const trackOf = (input: HTMLElement) => input.nextElementSibling!
const thumbOf = (input: HTMLElement) => input.nextElementSibling!.firstElementChild!

function Gallery() {
  return (
    <Stage>
      <Specimen label="Switch Off/On × Default/Disabled" className="flex-col">
        <Switch data-testid="off">스위치</Switch>
        <Switch defaultChecked data-testid="on">
          스위치
        </Switch>
        <Switch disabled data-testid="off-disabled">
          스위치
        </Switch>
        <Switch defaultChecked disabled data-testid="on-disabled">
          스위치
        </Switch>
      </Specimen>

      <Note tone="warning">
        트랙과 썸 색에 semantic 이 아니라 primitive 가 새어 있다. off 트랙 = color-neutral-300,
        on+disabled 트랙 = color-neutral-400, off+disabled 썸 = color-neutral-300. 대응하는
        background 토큰이 없어서 그런 것으로 보인다.
      </Note>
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
    /* Track 40×20 / cornerRadius 10 = pill / padding 2 */
    await expectPill(trackOf(canvas.getByTestId('off')))
    await expectStyle(trackOf(canvas.getByTestId('off')), {
      width: '40px',
      height: '20px',
      paddingTop: '2px',
      paddingLeft: '2px',
      backgroundColor: tokenRgb('color-neutral-300'),
      color: tokenRgb('color-background-surface'),
      justifyContent: 'flex-start',
    })

    /* 켜지면 시안이 justifyContent 를 end 로 바꾼다 */
    await expectStyle(trackOf(canvas.getByTestId('on')), {
      backgroundColor: tokenRgb('color-background-brand'),
      justifyContent: 'flex-end',
    })

    await expectStyle(trackOf(canvas.getByTestId('off-disabled')), {
      backgroundColor: tokenRgb('color-background-disabled'),
      color: tokenRgb('color-neutral-300'),
    })
    await expectStyle(trackOf(canvas.getByTestId('on-disabled')), {
      backgroundColor: tokenRgb('color-neutral-400'),
      color: tokenRgb('color-background-surface'),
    })

    /* Thumb 16×16 */
    await expectStyle(thumbOf(canvas.getByTestId('off')), { width: '16px', height: '16px' })

    /* role="switch" 로 켬/끔이 스크린리더에 노출된다 */
    const input = canvas.getByTestId('off') as HTMLInputElement
    await expect(input).toHaveAttribute('role', 'switch')
    await userEvent.click(input.closest('label')!)
    await expect(input.checked).toBe(true)
    await expectStyle(trackOf(input), { justifyContent: 'flex-end' })
  },
}
