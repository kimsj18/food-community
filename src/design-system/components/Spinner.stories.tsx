import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { tokenRgb } from '../tokens'
import { Spinner } from './Spinner'
import { Specimen, Stage } from './story-ui'

const meta = {
  title: 'Components/Spinner',
  component: Spinner,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof Spinner>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

function Gallery() {
  return (
    <Stage>
      <Specimen label="Spinner — 시안은 24 하나. 나머지는 같은 비율로 늘렸다">
        <div data-testid="spinner-24">
          <Spinner />
        </div>
        <Spinner size={16} />
        <Spinner size={32} />
        <Spinner size={48} />
      </Specimen>

      <Specimen label="로딩 안내가 필요하면 label 을 넘긴다">
        <Spinner label="불러오는 중" />
      </Specimen>
    </Stage>
  )
}

export const Sizes: Story = {
  render: () => <Gallery />,
  parameters: { layout: 'fullscreen' },
}

export const MatchesDesign: Story = {
  render: () => <Gallery />,
  parameters: { layout: 'fullscreen' },
  play: async ({ canvas }) => {
    const svg = canvas.getByTestId('spinner-24').querySelector('svg')!

    await expect(svg).toHaveAttribute('width', '24')
    await expect(svg).toHaveAttribute('viewBox', '0 0 24 24')

    /* Track: ellipse 20×20 at (2,2) = cx/cy 12, r 10, stroke border-default 3 */
    const track = svg.querySelector('circle')!
    await expect(track).toHaveAttribute('r', '10')
    await expect(track).toHaveAttribute('stroke-width', '3')
    await expect(getComputedStyle(track).stroke).toBe(tokenRgb('color-border-default'))

    /* Arc: 시안의 path 를 그대로 옮긴 것 */
    const arc = svg.querySelector('path')!
    await expect(arc).toHaveAttribute('d', 'M12 2a10 10 0 1 1-10 10')
    await expect(arc).toHaveAttribute('stroke-linecap', 'round')
    await expect(getComputedStyle(arc).stroke).toBe(tokenRgb('color-text-brand'))

    /* 회전은 시안에 없지만 스피너의 본질이라 코드에서 붙였다 */
    await expect(getComputedStyle(svg).animationName).not.toBe('none')
  },
}
