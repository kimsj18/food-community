import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { ICON_NAMES } from '../icons'
import { tokenRgb } from '../tokens'
import { IconButton } from './IconButton'
import { Specimen, Stage, expectPill, expectStyle } from './story-ui'

const meta = {
  title: 'Components/IconButton',
  component: IconButton,
  parameters: { layout: 'centered' },
  args: { icon: 'heart', label: '좋아요' },
  argTypes: {
    icon: { control: 'select', options: ICON_NAMES },
    variant: { control: 'inline-radio', options: ['ghost', 'brand', 'neutral'] },
    size: { control: 'inline-radio', options: [48, 32] },
  },
} satisfies Meta<typeof IconButton>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

function Gallery() {
  return (
    <Stage>
      <Specimen label="Icon Button Ghost / Brand / Neutral (48)">
        <IconButton icon="heart" label="좋아요" variant="ghost" data-testid="ghost" />
        <IconButton icon="heart" label="좋아요" variant="brand" data-testid="brand" />
        <IconButton icon="heart" label="좋아요" variant="neutral" data-testid="neutral" />
      </Specimen>

      <Specimen label="size 32 — FileItem 의 삭제 버튼이 쓰는 크기">
        <IconButton icon="close" label="삭제" size={32} data-testid="sm-ghost" />
        <IconButton icon="close" label="삭제" size={32} variant="brand" />
        <IconButton icon="close" label="삭제" size={32} variant="neutral" />
      </Specimen>

      <Specimen label="ghost 는 부모의 텍스트 색을 상속한다">
        <span className="text-text-default">
          <IconButton icon="more-vertical" label="더보기" />
        </span>
        <span className="text-text-brand">
          <IconButton icon="bookmark" label="저장" />
        </span>
        <span className="text-text-error">
          <IconButton icon="delete" label="삭제" />
        </span>
      </Specimen>
    </Stage>
  )
}

export const AllVariants: Story = {
  render: () => <Gallery />,
  parameters: { layout: 'fullscreen' },
}

export const MatchesDesign: Story = {
  render: () => <Gallery />,
  parameters: { layout: 'fullscreen' },
  play: async ({ canvas }) => {
    /* 48×48, cornerRadius 24 = 완전한 원 */
    await expectPill(canvas.getByTestId('ghost'))
    await expectStyle(canvas.getByTestId('ghost'), {
      width: '48px',
      height: '48px',
      backgroundColor: 'rgba(0, 0, 0, 0)',
    })
    await expectStyle(canvas.getByTestId('brand'), {
      backgroundColor: tokenRgb('color-background-brand'),
      color: tokenRgb('color-text-on-brand'),
    })
    await expectStyle(canvas.getByTestId('neutral'), {
      backgroundColor: tokenRgb('color-background-muted'),
      color: tokenRgb('color-text-default'),
    })
    await expectStyle(canvas.getByTestId('sm-ghost'), { width: '32px', height: '32px' })

    /* 48 은 아이콘 24, 32 는 아이콘 20 */
    await expect(canvas.getByTestId('ghost').querySelector('svg')).toHaveAttribute('width', '24')
    await expect(canvas.getByTestId('sm-ghost').querySelector('svg')).toHaveAttribute('width', '20')

    /* 아이콘만 있는 버튼이라 스크린리더 이름이 반드시 있어야 한다 */
    await expect(canvas.getByTestId('ghost')).toHaveAccessibleName('좋아요')
  },
}
