import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { Specimen, Stage, expectStyle } from '@/design-system/components/story-ui'
import { tokenRgb } from '@/design-system/tokens'

import { FEATURED_PROGRAM } from '../_data/programs'
import { PromoBanner } from './PromoBanner'
import { atViewport } from './story-viewports'

const meta = {
  title: 'App/PromoBanner',
  component: PromoBanner,
  parameters: { layout: 'padded' },
  args: { program: FEATURED_PROGRAM },
} satisfies Meta<typeof PromoBanner>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

function Gallery() {
  return (
    <Stage>
      <Specimen label="17 Main Page + Banner > Banner Section > Banner Card" className="max-w-82">
        <PromoBanner program={FEATURED_PROGRAM} className="w-full" />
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
    const link = canvasElement.querySelector<HTMLAnchorElement>(
      `[data-promo-banner="${FEATURED_PROGRAM.id}"]`,
    )!

    /* 시안에는 링크가 없다. 배너를 상품 상세의 입구로 보고 카드 전체를 링크로 감쌌다. */
    await expect(link.getAttribute('href')).toBe(`/programs/${FEATURED_PROGRAM.id}`)

    /* Banner Card: height 160 / fill background-brand / cornerRadius 12 / clip */
    const card = link.firstElementChild!
    await expectStyle(card, {
      height: '160px',
      borderRadius: '12px',
      backgroundColor: tokenRgb('color-background-brand'),
      overflow: 'hidden',
    })

    /* Banner Image: 고정폭 140 × fill 높이. mode "fill" = object-cover */
    const image = card.querySelector('img')!
    await expectStyle(image, { width: '140px', height: '160px', objectFit: 'cover' })

    /* Text Area: fill / vertical / gap 8 / padding 16 / justify center */
    const textArea = card.lastElementChild!
    await expectStyle(textArea, {
      rowGap: '8px',
      paddingTop: '16px',
      paddingLeft: '16px',
      justifyContent: 'center',
    })

    /* Badge: label-lg(14/600), text-on-brand, opacity 0.7 */
    await expectStyle(canvas.getByText(FEATURED_PROGRAM.status), {
      fontSize: '14px',
      fontWeight: '600',
      color: tokenRgb('color-text-on-brand'),
      opacity: '0.7',
    })

    /* Title: 16/600, lineHeight 1.3 (=20.8px). 타입 래더 밖의 값이라 그대로 옮겼다. */
    const title = canvas.getByRole('heading', { level: 2 })
    await expectStyle(title, {
      fontSize: '16px',
      fontWeight: '600',
      lineHeight: '20.8px',
      color: tokenRgb('color-text-on-brand'),
      whiteSpace: 'pre-line',
    })
    /* 시안 제목은 두 줄이다. 줄바꿈이 살아 있는지는 높이로 확인한다. */
    await expect(title.clientHeight).toBeGreaterThan(21 * 1.5)

    /* Desc: label-md(12/400), text-on-brand, opacity 0.8 */
    await expectStyle(canvas.getByText(FEATURED_PROGRAM.bannerCaption), {
      fontSize: '12px',
      fontWeight: '400',
      color: tokenRgb('color-text-on-brand'),
      opacity: '0.8',
    })
  },
}
