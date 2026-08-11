import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { tokenRgb } from '../tokens'
import { Button } from './Button'
import { EmptyState } from './EmptyState'
import { Specimen, Stage, expectStyle } from './story-ui'

const meta = {
  title: 'Components/EmptyState',
  component: EmptyState,
  parameters: { layout: 'centered' },
  args: {
    title: '검색 결과가 없습니다',
    description: '다른 키워드로 검색해 보세요.',
  },
} satisfies Meta<typeof EmptyState>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    children: (
      <>
        <Button variant="secondary">돌아가기</Button>
        <Button>다시 검색</Button>
      </>
    ),
  },
}

function Gallery() {
  return (
    <Stage>
      <Specimen label="Empty State — 시안 그대로" className="flex-col">
        <div className="bg-background-surface w-full max-w-md rounded-md" data-testid="wrapper">
          <EmptyState
            title="검색 결과가 없습니다"
            description="다른 키워드로 검색해 보세요."
            data-testid="empty"
          >
            <Button variant="secondary">돌아가기</Button>
            <Button>다시 검색</Button>
          </EmptyState>
        </div>
      </Specimen>

      <Specimen label="아이콘과 액션은 상황에 맞게" className="flex-col">
        <div className="bg-background-surface w-full max-w-md rounded-md">
          <EmptyState icon="bookmark" title="저장한 맛집이 없습니다" description="마음에 드는 곳을 저장해 보세요.">
            <Button startIcon="search">둘러보기</Button>
          </EmptyState>
        </div>
      </Specimen>
    </Stage>
  )
}

export const Examples: Story = {
  render: () => <Gallery />,
  parameters: { layout: 'fullscreen' },
}

export const MatchesDesign: Story = {
  render: () => <Gallery />,
  parameters: { layout: 'fullscreen' },
  play: async ({ canvas }) => {
    const empty = canvas.getByTestId('empty')

    /* padding 40 / gap 16 / 세로 가운데 정렬 */
    await expectStyle(empty, {
      padding: '40px',
      rowGap: '16px',
      flexDirection: 'column',
      alignItems: 'center',
    })

    /* Visual 64×64 원, 면은 background-muted */
    await expectStyle(empty.firstElementChild!, {
      width: '64px',
      height: '64px',
      backgroundColor: tokenRgb('color-background-muted'),
      color: tokenRgb('color-text-tertiary'),
    })

    /* Title heading-sm / Description body-md, 둘 다 가운데 정렬 */
    await expectStyle(canvas.getByRole('heading', { name: '검색 결과가 없습니다' }), {
      fontSize: '16px',
      fontWeight: '600',
      textAlign: 'center',
    })
    await expectStyle(canvas.getByText('다른 키워드로 검색해 보세요.'), {
      fontSize: '14px',
      color: tokenRgb('color-text-secondary'),
      textAlign: 'center',
    })

    /* Actions gap 12 */
    await expectStyle(empty.lastElementChild!, { columnGap: '12px' })
    await expect(canvas.getByRole('button', { name: '다시 검색' })).toBeInTheDocument()
  },
}
