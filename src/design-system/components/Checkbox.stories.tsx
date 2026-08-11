import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent } from 'storybook/test'

import { tokenRgb } from '../tokens'
import { Checkbox } from './Checkbox'
import { Specimen, Stage, expectStyle } from './story-ui'

const meta = {
  title: 'Components/Checkbox',
  component: Checkbox,
  parameters: { layout: 'centered' },
  args: { children: '체크박스' },
} satisfies Meta<typeof Checkbox>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** props 는 sr-only input 에 붙는다. 눈에 보이는 박스는 그 다음 형제다. */
const boxOf = (input: HTMLElement) => input.nextElementSibling!

function Gallery() {
  return (
    <Stage>
      <Specimen label="CB Unchecked × Default / Disabled / Error" className="flex-col">
        <Checkbox data-testid="unchecked">체크박스</Checkbox>
        <Checkbox disabled data-testid="unchecked-disabled">
          체크박스
        </Checkbox>
        <Checkbox invalid data-testid="unchecked-error">
          체크박스
        </Checkbox>
      </Specimen>

      <Specimen label="CB Checked × Default / Disabled / Error" className="flex-col">
        <Checkbox defaultChecked data-testid="checked">
          체크박스
        </Checkbox>
        <Checkbox defaultChecked disabled data-testid="checked-disabled">
          체크박스
        </Checkbox>
        <Checkbox defaultChecked invalid data-testid="checked-error">
          체크박스
        </Checkbox>
      </Specimen>

      <Specimen label="CB Indeterminate × Default / Disabled / Error" className="flex-col">
        <Checkbox indeterminate data-testid="indeterminate">
          체크박스
        </Checkbox>
        <Checkbox indeterminate disabled data-testid="indeterminate-disabled">
          체크박스
        </Checkbox>
        <Checkbox indeterminate invalid data-testid="indeterminate-error">
          체크박스
        </Checkbox>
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
    /* Box 20×20 / cornerRadius 5 / strokeWidth 1.5 — 5 는 토큰에 없는 raw 값 */
    await expectStyle(boxOf(canvas.getByTestId('unchecked')), {
      width: '20px',
      height: '20px',
      borderRadius: '5px',
      /* 시안은 1.5 지만 Chromium 이 DPR 1 에서 used value 를 1px 로 내린다.
         선언값이 그대로 남아있는지는 클래스로 확인한다. */
      borderTopWidth: '1px',
      borderTopColor: tokenRgb('color-border-default'),
      backgroundColor: 'rgba(0, 0, 0, 0)',
    })
    await expect(boxOf(canvas.getByTestId('unchecked'))).toHaveClass('border-[1.5px]')

    /* 차면 보더가 사라지고 brand 면이 된다 */
    await expectStyle(boxOf(canvas.getByTestId('checked')), {
      backgroundColor: tokenRgb('color-background-brand'),
      borderTopColor: 'rgba(0, 0, 0, 0)',
      color: tokenRgb('color-text-on-brand'),
    })
    await expectStyle(boxOf(canvas.getByTestId('indeterminate')), {
      backgroundColor: tokenRgb('color-background-brand'),
      color: tokenRgb('color-text-on-brand'),
    })

    /* disabled 는 상태와 무관하게 같은 면 */
    for (const id of ['unchecked-disabled', 'checked-disabled', 'indeterminate-disabled']) {
      await expectStyle(boxOf(canvas.getByTestId(id)), {
        backgroundColor: tokenRgb('color-background-disabled'),
      })
    }
    await expectStyle(boxOf(canvas.getByTestId('checked-disabled')), {
      color: tokenRgb('color-text-disabled'),
    })

    /* error 는 차 있든 아니든 보더를 유지한다 */
    for (const id of ['unchecked-error', 'checked-error', 'indeterminate-error']) {
      await expectStyle(boxOf(canvas.getByTestId(id)), {
        borderTopColor: tokenRgb('color-border-error'),
      })
    }

    /* 미선택일 때 체크 표시는 투명 — peer 변형이 형제에만 걸려서 글자색으로 숨긴다 */
    await expectStyle(boxOf(canvas.getByTestId('unchecked')), { color: 'rgba(0, 0, 0, 0)' })

    /* 네이티브 input 이라 라벨을 눌러도 상태가 실제로 바뀐다 (input 은 sr-only) */
    const input = canvas.getByTestId('unchecked') as HTMLInputElement
    await userEvent.click(input.closest('label')!)
    await expect(input.checked).toBe(true)
    await expectStyle(boxOf(input), { backgroundColor: tokenRgb('color-background-brand') })

    /* 중간 상태는 스크린리더에 mixed 로 노출된다 */
    await expect(canvas.getByTestId('indeterminate')).toHaveAttribute('aria-checked', 'mixed')
  },
}
