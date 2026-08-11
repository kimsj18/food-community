import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent } from 'storybook/test'

import { Note } from '../foundations/doc-ui'
import { tokenRgb } from '../tokens'
import { TextField } from './TextField'
import { Specimen, Stage, expectStyle } from './story-ui'

const meta = {
  title: 'Components/TextField',
  component: TextField,
  parameters: { layout: 'centered' },
  args: { placeholder: '텍스트를 입력해주세요' },
} satisfies Meta<typeof TextField>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
}

/** data-testid 는 input 에 붙는다. 껍데기는 input.parentElement 로 잡는다. */
const shellOf = (input: HTMLElement) => input.parentElement!

function Gallery() {
  return (
    <Stage className="max-w-md">
      <Specimen label="TF Text × Default / Focused / Disabled / Error" className="flex-col">
        <TextField placeholder="텍스트를 입력해주세요" data-testid="default" />
        <TextField defaultValue="입력된 텍스트" previewFocus data-testid="focused" />
        <TextField placeholder="텍스트를 입력해주세요" disabled data-testid="disabled" />
        <TextField defaultValue="입력된 텍스트" invalid data-testid="error" />
      </Specimen>

      <Specimen label="TF Password × Default / Focused / Disabled / Error" className="flex-col">
        <TextField type="password" placeholder="비밀번호를 입력해주세요" />
        <TextField type="password" defaultValue="secret" previewFocus />
        <TextField type="password" placeholder="비밀번호를 입력해주세요" disabled />
        <TextField type="password" defaultValue="secret" invalid />
      </Specimen>

      <Note>
        Focused 는 prop 이 아니다. 디자인 파일에서만 별도 컴포넌트일 뿐 실제로는 상태라서
        :focus-within 으로 구현했다. 위 두 번째 줄은 시안을 나란히 보여주려고 previewFocus 로
        강제한 것이고, 실제 코드에서는 쓰지 않는다.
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
    const input = canvas.getByTestId('default')

    /* height 40 / padding [0,16] / gap 8 / cornerRadius 10 / stroke 1 */
    await expectStyle(shellOf(input), {
      height: '40px',
      borderRadius: '10px',
      paddingLeft: '16px',
      columnGap: '8px',
      backgroundColor: tokenRgb('color-background-surface'),
      outlineWidth: '1px',
      outlineStyle: 'solid',
      outlineColor: tokenRgb('color-border-default'),
    })

    /* Focused: stroke 2 + spread 3 그림자 */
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

    /* Error 는 보더 색만 바뀐다. 면도 두께도 Default 와 같다 */
    await expectStyle(shellOf(canvas.getByTestId('error')), {
      backgroundColor: tokenRgb('color-background-surface'),
      outlineWidth: '1px',
      outlineColor: tokenRgb('color-border-error'),
    })

    /* 입력값은 body-lg(16, 400) text-default */
    await expectStyle(input, {
      fontSize: '16px',
      fontWeight: '400',
      color: tokenRgb('color-text-default'),
    })

    /* previewFocus 없이도 :focus-within 이 같은 결과를 내는지 */
    await userEvent.click(input)
    await expectStyle(shellOf(input), {
      outlineWidth: '2px',
      outlineColor: tokenRgb('color-border-brand'),
    })
  },
}
