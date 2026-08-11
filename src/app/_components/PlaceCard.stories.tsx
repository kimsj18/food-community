import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { Specimen, Stage, expectStyle } from '@/design-system/components/story-ui'
import { tokenRgb } from '@/design-system/tokens'

import { PLACES } from '../_data/places'
import { summarize } from './format'
import { PlaceCard } from './PlaceCard'
import { atViewport } from './story-viewports'

const meta = {
  title: 'App/PlaceCard',
  component: PlaceCard,
  parameters: { layout: 'padded' },
  args: { place: PLACES[0] },
} satisfies Meta<typeof PlaceCard>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

function Gallery() {
  return (
    <Stage>
      <Specimen label="07 Main Page (Warm) > List Section 의 카드 인스턴스" className="max-w-80">
        <PlaceCard place={PLACES[0]} className="w-full" />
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
  play: async ({ canvas, canvasElement }) => {
    const place = PLACES[0]
    const link = canvasElement.querySelector<HTMLAnchorElement>(`[data-place-card="${place.id}"]`)!

    /* 카드 전체가 상세로 가는 링크다 */
    await expect(link.getAttribute('href')).toBe(`/places/${place.id}`)

    /* 시안 인스턴스는 width 를 fill_container 로 덮어쓴다. Card 기본값 280 이 아니다. */
    const card = link.firstElementChild!
    await expect(card.clientWidth).toBeGreaterThan(280)

    /* Card 자체 스펙: cornerRadius 12 / fill background-surface / stroke border-default 1 */
    await expectStyle(card, {
      borderRadius: '12px',
      backgroundColor: tokenRgb('color-background-surface'),
      borderTopWidth: '1px',
      borderTopColor: tokenRgb('color-border-default'),
    })

    /* Image Area height 160. 시안 인스턴스는 이 면을 이미지 fill 로 덮고
       Placeholder Icon 을 끈다 → 여기서도 img 만 있고 아이콘은 없다. */
    const media = card.firstElementChild!
    await expectStyle(media, { height: '160px' })
    await expect(media.querySelector('svg')).toBeNull()

    const image = media.querySelector('img')!
    await expect(getComputedStyle(image).objectFit).toBe('cover')

    /* 제목 heading-sm(16/600) / 설명 body-md(14/400) text-secondary */
    await expectStyle(canvas.getByRole('heading', { name: place.title }), {
      fontSize: '16px',
      fontWeight: '600',
    })

    /* 설명은 본문 첫 줄이다. 시안의 "…" 는 문자열이 아니라 line-clamp-1 이 만든다.
       computed 로는 -webkit-line-clamp 이 빈 문자열로 나와서, 잘렸다는 사실로 확인한다. */
    const description = canvas.getByText(summarize(place.content))
    await expectStyle(description, {
      fontSize: '14px',
      fontWeight: '400',
      color: tokenRgb('color-text-secondary'),
      overflow: 'hidden',
    })
    await expect(description.scrollHeight).toBeGreaterThan(description.clientHeight)
  },
}
