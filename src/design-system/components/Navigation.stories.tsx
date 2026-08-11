import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { tokenRgb } from '../tokens'
import { BottomNavigation, TabNavigation, TopNavigation, type NavItem } from './Navigation'
import { Specimen, Stage, expectStyle } from './story-ui'

const TABS: NavItem[] = [
  { icon: 'home', label: '홈' },
  { icon: 'search', label: '검색' },
  { icon: 'bookmark', label: '저장' },
  { icon: 'user', label: '마이' },
]

const meta = {
  title: 'Components/Navigation',
  component: TopNavigation,
  parameters: { layout: 'fullscreen' },
  args: { title: '페이지 제목' },
} satisfies Meta<typeof TopNavigation>

export default meta

type Story = StoryObj<typeof meta>

export const Top: Story = {
  args: { onBack: () => {}, onAction: () => {} },
}

function Gallery() {
  return (
    <Stage>
      <Specimen label="Top Navigation" className="flex-col">
        <div className="w-96" data-testid="top-wrap">
          <TopNavigation title="페이지 제목" onBack={() => {}} onAction={() => {}} />
        </div>
        <div className="w-96">
          <TopNavigation title="버튼 없이 — 자리는 비워둔다" />
        </div>
      </Specimen>

      <Specimen label="Bottom Navigation" className="flex-col">
        <div className="w-96" data-testid="bottom-wrap">
          <BottomNavigation items={TABS} activeIndex={0} />
        </div>
      </Specimen>

      <Specimen label="Tab Navigation" className="flex-col">
        <div className="w-96" data-testid="tab-wrap">
          <TabNavigation items={['전체', '인기', '최신']} activeIndex={0} />
        </div>
      </Specimen>
    </Stage>
  )
}

export const AllBars: Story = {
  render: () => <Gallery />,
}

export const MatchesDesign: Story = {
  render: () => <Gallery />,
  play: async ({ canvas }) => {
    /* Top Navigation: height 56 / padding [0,4] / fill background-surface */
    const top = canvas.getByTestId('top-wrap').firstElementChild!
    await expectStyle(top, {
      height: '56px',
      paddingLeft: '4px',
      backgroundColor: tokenRgb('color-background-surface'),
    })
    /* 좌우 버튼은 Icon Button Ghost 48 */
    await expectStyle(top.firstElementChild!, { width: '48px', height: '48px' })
    await expectStyle(canvas.getByRole('heading', { name: '페이지 제목' }), {
      fontSize: '16px',
      fontWeight: '600',
      textAlign: 'center',
    })

    /* Bottom Navigation: height 56 / 위쪽 보더 1 / 탭 4개 균등 */
    const bottom = canvas.getByTestId('bottom-wrap').firstElementChild!
    await expectStyle(bottom, {
      height: '56px',
      borderTopWidth: '1px',
      borderTopColor: tokenRgb('color-border-default'),
      backgroundColor: tokenRgb('color-background-surface'),
    })
    const bottomTabs = Array.from(bottom.children)
    await expect(bottomTabs).toHaveLength(4)
    await expectStyle(bottomTabs[0], { color: tokenRgb('color-text-brand'), rowGap: '4px' })
    await expectStyle(bottomTabs[1], { color: tokenRgb('color-text-tertiary') })
    await expect(bottomTabs[0].querySelector('svg')).toHaveAttribute('width', '24')
    /* 활성 탭이 스크린리더에 현재 위치로 노출된다 */
    await expect(bottomTabs[0]).toHaveAttribute('aria-current', 'page')

    /* Tab Navigation: height 48 / 아래쪽 보더 1 (border-subtle) */
    const tabs = canvas.getByTestId('tab-wrap').firstElementChild!
    await expectStyle(tabs, {
      height: '48px',
      borderBottomWidth: '1px',
      borderBottomColor: tokenRgb('color-border-subtle'),
    })

    /* 인디케이터 2px — 비활성도 투명으로 자리를 지킨다 */
    const [active, inactive] = Array.from(tabs.children)
    await expectStyle(active.lastElementChild!, {
      height: '2px',
      backgroundColor: tokenRgb('color-background-brand'),
    })
    await expectStyle(inactive.lastElementChild!, {
      height: '2px',
      backgroundColor: 'rgba(0, 0, 0, 0)',
    })
    await expect(active).toHaveAttribute('aria-selected', 'true')
  },
}
