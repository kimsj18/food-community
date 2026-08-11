import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { Specimen, Stage, expectPill, expectStyle } from '@/design-system/components/story-ui'
import { tokenRgb } from '@/design-system/tokens'

import { SearchBar } from './SearchBar'
import { atViewport } from './story-viewports'

const meta = {
  title: 'App/SearchBar',
  component: SearchBar,
  parameters: { layout: 'padded' },
  args: { placeholder: '맛집 이름으로 검색', 'aria-label': '맛집 검색' },
} satisfies Meta<typeof SearchBar>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

function Gallery() {
  return (
    <Stage>
      <Specimen label="07 Main Page (Warm) > Search Bar">
        <SearchBar placeholder="맛집 이름으로 검색" aria-label="맛집 검색" />
      </Specimen>
      <Specimen label="값이 들어간 경우 — 입력 글자는 text-default">
        <SearchBar defaultValue="손칼국수" aria-label="맛집 검색 (값 있음)" />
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
  parameters: { layout: 'fullscreen', ...atViewport('mobile') },
  play: async ({ canvas }) => {
    // design.pen 은 360 프레임만 있다. 계약 테스트는 그 폭에서 돈다.
    await expect(window.innerWidth).toBe(360)

    /* 컴포넌트가 남은 props 를 input 에 넘기므로 껍데기는 부모로 잡는다 */
    const input = canvas.getByLabelText('맛집 검색')
    const shell = input.parentElement!

    /* height 44 / padding [0,14] / gap 10 / fill background-surface / stroke border-default 1 */
    await expectStyle(shell, {
      height: '44px',
      paddingLeft: '14px',
      paddingRight: '14px',
      columnGap: '10px',
      backgroundColor: tokenRgb('color-background-surface'),
      outlineWidth: '1px',
      outlineColor: tokenRgb('color-border-default'),
    })

    /* cornerRadius 22 = 높이의 절반이라 rounded-full 로 옮겼다 */
    await expectPill(shell)

    /* search 아이콘 20, text-tertiary */
    const icon = shell.querySelector('svg')!
    await expect(icon.getAttribute('width')).toBe('20')
    await expect(getComputedStyle(icon).stroke).toBe(tokenRgb('color-text-tertiary'))

    /* placeholder body-md(14/400) tertiary, 입력 값은 text-default */
    await expectStyle(input, {
      fontSize: '14px',
      fontWeight: '400',
      color: tokenRgb('color-text-default'),
    })
  },
}
