import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, userEvent } from 'storybook/test'

import { Specimen, Stage, expectStyle } from '@/design-system/components/story-ui'
import { tokenRgb } from '@/design-system/tokens'

import { PhotoUploader } from './PhotoUploader'
import { atViewport } from './story-viewports'

const PHOTOS = [
  { id: 'image-1', url: '/images/kalguksu.jpg' },
  { id: 'image-2', url: '/images/misogarden.jpg' },
]

const meta = {
  title: 'App/PhotoUploader',
  component: PhotoUploader,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof PhotoUploader>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

function Gallery() {
  return (
    <Stage>
      <Specimen label="09 Register Error (Warm) > Add Photo — 0/5">
        <PhotoUploader />
      </Specimen>
      <Specimen label="사진을 담은 경우 — 시안에 없는 상태다. DESIGN_FINDINGS 참고.">
        <PhotoUploader photos={PHOTOS} />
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
    const tile = canvas.getByRole('button', { name: '사진 추가 (0/5)' })

    /* 80×80 / gap 4 / fill background-surface / stroke border-default 1 */
    await expectStyle(tile, {
      width: '80px',
      height: '80px',
      rowGap: '4px',
      backgroundColor: tokenRgb('color-background-surface'),
      borderTopWidth: '1px',
      borderTopColor: tokenRgb('color-border-default'),
      color: tokenRgb('color-text-tertiary'),
    })

    /* 시안은 cornerRadius 14 인데 radius 토큰(8/12/16/24)에 없다. 12 로 맞췄다.
       inventory.ts 의 DESIGN_FINDINGS 참고. */
    await expectStyle(tile, { borderRadius: '12px' })

    /* image 아이콘 24 + label-md(12/400) 카운터 */
    await expect(tile.querySelector('svg')!.getAttribute('width')).toBe('24')
    await expectStyle(canvas.getByText('0/5'), { fontSize: '12px', fontWeight: '400' })

    /* 썸네일은 시안 밖이다. 타일과 같은 기하(80 정사각 / radius 12 / border-default)로 맞췄다. */
    const thumbnail = canvas.getByRole('button', { name: '사진 1 삭제' }).parentElement!
    await expectStyle(thumbnail, {
      width: '80px',
      height: '80px',
      borderRadius: '12px',
      borderTopWidth: '1px',
      borderTopColor: tokenRgb('color-border-default'),
    })
    await expect(getComputedStyle(thumbnail.querySelector('img')!).objectFit).toBe('cover')

    /* 카운터는 담긴 사진 수를 따른다 */
    await expect(canvas.getByRole('button', { name: '사진 추가 (2/5)' })).toBeInTheDocument()
  },
}

/** 사진을 다 채우면 더 담을 수 없다. 카운터는 그대로 보여야 몇 장인지 알 수 있다. */
export const StopsAtMax: Story = {
  args: {
    photos: Array.from({ length: 5 }, (_, index) => ({
      id: `image-${index}`,
      url: '/images/kalguksu.jpg',
    })),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: '사진 추가 (5/5)' })).toBeDisabled()
  },
}

/** 지우기는 담은 사진마다 붙는다. 어느 장인지 순번으로 읽힌다. */
export const RemovesPhoto: Story = {
  args: { photos: PHOTOS, onRemove: fn() },
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: '사진 2 삭제' }))

    await expect(args.onRemove).toHaveBeenCalledWith('image-2')
  },
}
