import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { Specimen, Stage, expectStyle } from '@/design-system/components/story-ui'
import { tokenRgb } from '@/design-system/tokens'

import { MapPlaceholder } from './MapPlaceholder'
import { atViewport } from './story-viewports'

const meta = {
  title: 'App/MapPlaceholder',
  component: MapPlaceholder,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof MapPlaceholder>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

function Gallery() {
  return (
    <Stage>
      <Specimen label="16 Detail Page Map > Map Area — height 180">
        <MapPlaceholder label="상세 지도" className="w-70" />
      </Specimen>
      <Specimen label="12 Register Place > Map Box · 16 > Map Preview — height 160">
        <MapPlaceholder label="등록 지도" size="sm" className="w-70" />
      </Specimen>
      <Specimen label="13 Place Register > Map Section — height 280">
        <MapPlaceholder label="장소 등록 지도" size="lg" className="w-70" />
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
    const detail = canvas.getByRole('img', { name: '상세 지도' })
    const register = canvas.getByRole('img', { name: '등록 지도' })
    const place = canvas.getByRole('img', { name: '장소 등록 지도' })

    /* fill background-muted / cornerRadius 12 / 아이콘 색 text-tertiary */
    await expectStyle(detail, {
      height: '180px',
      borderRadius: '12px',
      backgroundColor: tokenRgb('color-background-muted'),
      color: tokenRgb('color-text-tertiary'),
    })

    /* 높이만 다르다 — 상세 180, 등록·미니맵 160, 장소 등록 280 */
    await expectStyle(register, { height: '160px', borderRadius: '12px' })
    await expectStyle(place, { height: '280px', borderRadius: '12px' })

    /* map 아이콘 32 */
    await expect(detail.querySelector('svg')!.getAttribute('width')).toBe('32')
  },
}
