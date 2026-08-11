import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { TextField } from '@/design-system/components'
import { Specimen, Stage, expectStyle } from '@/design-system/components/story-ui'
import { tokenRgb } from '@/design-system/tokens'

import { Field } from './Field'
import { atViewport } from './story-viewports'

const meta = {
  title: 'App/Field',
  component: Field,
  parameters: { layout: 'padded' },
  args: {
    label: '맛집 이름',
    children: ({ id }) => <TextField id={id} placeholder="맛집 이름을 입력하세요" />,
  },
} satisfies Meta<typeof Field>

export default meta

type Story = StoryObj<typeof meta>

function Gallery() {
  return (
    <Stage className="max-w-90">
      <Specimen label="09 Register Error (Warm) > Name Field — 에러 상태">
        <Field label="맛집 이름" error="맛집 이름은 필수 입력 항목입니다">
          {({ id, describedBy }) => (
            <TextField id={id} aria-describedby={describedBy} invalid placeholder="맛집 이름을 입력하세요" />
          )}
        </Field>
      </Specimen>
      <Specimen label="09 Register Error (Warm) > Addr Field — 기본 상태">
        <Field label="주소">{({ id }) => <TextField id={id} placeholder="주소를 검색하세요" />}</Field>
      </Specimen>
    </Stage>
  )
}

export const Default: Story = {
  render: () => <Gallery />,
  parameters: { layout: 'fullscreen' },
}

export const MatchesDesign: Story = {
  render: () => <Gallery />,
  parameters: { layout: 'fullscreen', ...atViewport('mobile') },
  play: async ({ canvas }) => {
    const label = canvas.getByText('맛집 이름')
    const error = canvas.getByText('맛집 이름은 필수 입력 항목입니다')

    /* 필드 묶음 gap 8 */
    await expectStyle(label.parentElement!, { rowGap: '8px' })

    /* 라벨 label-lg(14/600) text-default */
    await expectStyle(label, {
      fontSize: '14px',
      fontWeight: '600',
      color: tokenRgb('color-text-default'),
    })

    /* 에러 label-md(12/400) text-error */
    await expectStyle(error, {
      fontSize: '12px',
      fontWeight: '400',
      color: tokenRgb('color-text-error'),
    })

    /* 시안에는 없지만 스크린리더가 어떤 필드의 오류인지 읽으려면 필요한 연결 */
    const input = canvas.getByPlaceholderText('맛집 이름을 입력하세요')
    await expect(input.getAttribute('aria-describedby')).toBe(error.id)
    await expect(input.id).toBe(label.getAttribute('for'))

    /* 에러가 없는 필드에는 describedby 가 붙지 않는다 */
    await expect(
      canvas.getByPlaceholderText('주소를 검색하세요').getAttribute('aria-describedby'),
    ).toBeNull()
  },
}
