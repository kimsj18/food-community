import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { Note } from '../foundations/doc-ui'
import { tokenRgb } from '../tokens'
import { Select, SelectItem } from './Select'
import { Specimen, Stage, expectStyle } from './story-ui'

const OPTIONS = ['한식', '양식', '일식', '중식']

const meta = {
  title: 'Components/Select',
  component: Select,
  parameters: { layout: 'centered' },
  args: {
    placeholder: '선택해주세요',
    children: OPTIONS.map((option) => (
      <option key={option} value={option}>
        {option}
      </option>
    )),
  },
} satisfies Meta<typeof Select>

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

const shellOf = (control: HTMLElement) => control.parentElement!

const options = OPTIONS.map((option) => (
  <option key={option} value={option}>
    {option}
  </option>
))

function Gallery() {
  return (
    <Stage className="max-w-md">
      <Specimen label="Select Default / Focused / Disabled / Error" className="flex-col">
        <Select placeholder="선택해주세요" data-testid="default">
          {options}
        </Select>
        <Select defaultValue="한식" previewFocus data-testid="focused">
          {options}
        </Select>
        <Select placeholder="선택해주세요" disabled data-testid="disabled">
          {options}
        </Select>
        <Select defaultValue="한식" invalid data-testid="error">
          {options}
        </Select>
      </Specimen>

      <Specimen label="SelectItem Default / Selected / Disabled" className="flex-col">
        <div
          role="listbox"
          aria-label="카테고리"
          className="bg-background-surface border-border-default w-full rounded-md border p-2"
        >
          <SelectItem data-testid="item-default">항목</SelectItem>
          <SelectItem selected data-testid="item-selected">
            항목
          </SelectItem>
          <SelectItem disabled data-testid="item-disabled">
            항목
          </SelectItem>
        </div>
      </Specimen>

      <Note>
        Select 는 네이티브 select 를 씌운 형태다. 그래서 SelectItem 은 이 안에 쓰이지 않는다 —
        option 은 스타일이 먹지 않기 때문이다. SelectItem 은 Bottom Sheet 안의 선택 목록처럼
        시안대로 목록을 직접 그려야 하는 자리에서 쓴다.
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
    /* height 40 / padding [0,16] / gap 8 / cornerRadius 10 */
    await expectStyle(shellOf(canvas.getByTestId('default')), {
      height: '40px',
      borderRadius: '10px',
      paddingLeft: '16px',
      backgroundColor: tokenRgb('color-background-surface'),
      outlineWidth: '1px',
      outlineColor: tokenRgb('color-border-default'),
      /* 아무것도 안 골랐으면 placeholder 색. chevron 도 같이 따라간다 */
      color: tokenRgb('color-text-tertiary'),
    })

    /* 값이 있으면 본문 색 */
    await expectStyle(shellOf(canvas.getByTestId('focused')), {
      color: tokenRgb('color-text-default'),
      outlineWidth: '2px',
      outlineColor: tokenRgb('color-border-brand'),
    })

    await expectStyle(shellOf(canvas.getByTestId('disabled')), {
      backgroundColor: tokenRgb('color-background-disabled'),
      outlineColor: tokenRgb('color-border-disabled'),
      color: tokenRgb('color-text-disabled'),
    })
    await expectStyle(shellOf(canvas.getByTestId('error')), {
      outlineWidth: '1px',
      outlineColor: tokenRgb('color-border-error'),
    })

    /* chevron-down 20 이 오른쪽 끝에 */
    const chevron = shellOf(canvas.getByTestId('default')).querySelector('svg')!
    await expect(chevron).toHaveAttribute('width', '20')

    /* SelectItem: height 40 / cornerRadius 8 / 선택 시 background-default + text-brand */
    await expectStyle(canvas.getByTestId('item-default'), {
      height: '40px',
      borderRadius: '8px',
      paddingLeft: '16px',
      color: tokenRgb('color-text-default'),
    })
    await expectStyle(canvas.getByTestId('item-selected'), {
      backgroundColor: tokenRgb('color-background-default'),
      color: tokenRgb('color-text-brand'),
    })
    await expectStyle(canvas.getByTestId('item-disabled'), {
      color: tokenRgb('color-text-disabled'),
    })

    /* 선택된 항목에만 체크가 붙는다 */
    await expect(canvas.getByTestId('item-selected').querySelector('svg')).toBeInTheDocument()
    await expect(canvas.getByTestId('item-default').querySelector('svg')).toBeNull()
  },
}
