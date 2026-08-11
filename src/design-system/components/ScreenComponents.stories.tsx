import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { Note } from '../foundations/doc-ui'
import { tokenRgb } from '../tokens'
import { Fab } from './Fab'
import { ImageIndicator } from './ImageIndicator'
import { Specimen, Stage, expectPill, expectStyle } from './story-ui'

/**
 * 재사용 컴포넌트로는 등록돼 있지 않고 화면 프레임 안에만 있지만, DS 토큰만 쓰고 있어서
 * 컴포넌트로 취급해 옮긴 둘.
 */
function Gallery() {
  return (
    <Stage>
      <Specimen label="FAB — 07 Main Page (Warm) > FAB">
        <Fab label="맛집 등록" data-testid="fab" />
        <Fab icon="edit" label="글 쓰기" />
      </Specimen>

      <Specimen label="Image Indicator — 08 Detail Page (Warm) > Image Indicator">
        {/* 시안에서는 히어로 이미지 위에 얹히므로 어두운 면 위에서 확인한다 */}
        <div className="bg-neutral-700 flex items-center justify-center rounded-md p-6">
          <ImageIndicator count={3} activeIndex={0} data-testid="indicator" />
        </div>
        <div className="bg-neutral-700 flex items-center justify-center rounded-md p-6">
          <ImageIndicator count={5} activeIndex={2} />
        </div>
      </Specimen>

      <Note>
        Image Indicator 는 color-indicator-inactive 세만틱 토큰의 유일한 소비자다. 이걸
        빼면 파운데이션에 실어 보낸 토큰 하나가 쓰이는 데 없이 남는다. FAB 도 마찬가지로
        shadow-brand 를 쓰는 유일한 컴포넌트다.
      </Note>
    </Stage>
  )
}

const meta = {
  title: 'Components/Screen-only',
  component: Fab,
  parameters: { layout: 'fullscreen' },
  args: { label: '맛집 등록' },
} satisfies Meta<typeof Fab>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = { render: () => <Gallery /> }

export const MatchesDesign: Story = {
  render: () => <Gallery />,
  play: async ({ canvas }) => {
    /* FAB 52×52 / cornerRadius 26 = 원 */
    const fab = canvas.getByTestId('fab')
    await expectPill(fab)
    await expectStyle(fab, {
      width: '52px',
      height: '52px',
      backgroundColor: tokenRgb('color-background-brand'),
      color: tokenRgb('color-text-on-brand'),
    })
    /* 다른 컴포넌트와 달리 shadow-default 가 아니라 shadow-brand 를 쓴다 */
    await expect(getComputedStyle(fab).boxShadow).toContain('0px 4px 12px')
    await expect(getComputedStyle(fab).boxShadow).toContain('rgba(94, 122, 82, 0.25)')
    await expect(fab.querySelector('svg')).toHaveAttribute('width', '24')

    /* Image Indicator: cornerRadius 12 / gap 6 / padding [6,12] */
    const indicator = canvas.getByTestId('indicator')
    await expectStyle(indicator, {
      borderRadius: '12px',
      columnGap: '6px',
      paddingTop: '6px',
      paddingLeft: '12px',
      backgroundColor: 'rgba(61, 46, 31, 0.314)',
    })

    /* Dot 6×6, 현재 장만 brand */
    const dots = Array.from(indicator.children)
    await expect(dots).toHaveLength(3)
    await expectStyle(dots[0], {
      width: '6px',
      height: '6px',
      backgroundColor: tokenRgb('color-text-brand'),
    })
    /* color-indicator-inactive = #FFFFFF60 */
    await expectStyle(dots[1], { backgroundColor: 'rgba(255, 255, 255, 0.376)' })

    await expect(indicator).toHaveAccessibleName('이미지 1 / 3')
  },
}
