import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { Icon } from '../Icon'
import { DOCUMENTED_ICON_COUNT, ICON_NAMES, ICON_REGISTRY, ICON_SIZES } from '../icons'
import { DocPage, Note, Section } from './doc-ui'

const RENAMED = ICON_NAMES.filter((name) => ICON_REGISTRY[name].lucide !== name)

/** Iconography 프레임에 없고 화면 프레임이 직접 쓰던 것들. */
const SCREEN_ONLY = ICON_NAMES.slice(DOCUMENTED_ICON_COUNT)

const COLOR_DEMO = [
  { className: 'text-text-default', label: 'text-text-default' },
  { className: 'text-text-secondary', label: 'text-text-secondary' },
  { className: 'text-text-brand', label: 'text-text-brand' },
  { className: 'text-text-error', label: 'text-text-error' },
  { className: 'text-text-disabled', label: 'text-text-disabled' },
]

function IconographyPage() {
  return (
    <DocPage
      source="design.pen · Iconography"
      title="Iconography"
      description={`lucide 기반 ${ICON_NAMES.length}종 × 4사이즈. <Icon /> 컴포넌트 하나로 전부 접근한다.`}
    >
      <Section
        title="쓰는 법"
        description="색을 넘기지 않는다. lucide 가 currentColor 로 그리므로 부모의 텍스트 색을 상속한다."
      >
        <div className="flex flex-col gap-4">
          <pre className="bg-background-muted text-body-md text-text-default overflow-x-auto rounded-md p-4 font-mono">
            {'import { Icon } from \'@/design-system/Icon\'\n\n<span className="text-text-brand">\n  <Icon name="heart" size={20} />\n</span>\n\n// 아이콘만 있는 버튼이면 이름을 넘겨 스크린리더에 노출한다\n<Icon name="close" label="닫기" />'}
          </pre>
          <div className="flex flex-wrap items-center gap-6">
            {COLOR_DEMO.map((demo) => (
              <div key={demo.className} className="flex flex-col items-center gap-2">
                <span className={demo.className} data-color-demo={demo.className}>
                  <Icon name="heart" size={32} />
                </span>
                <span className="text-label-md text-text-tertiary font-mono">{demo.label}</span>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section
        title="Sizes"
        description="16 / 20 / 24 / 32 네 가지만 쓴다. 그 외 값은 디자인에 존재하지 않는다."
      >
        <div className="flex items-end gap-8">
          {ICON_SIZES.map((size) => (
            <div key={size} className="flex flex-col items-center gap-2">
              <Icon name="search" size={size} />
              <span className="text-label-md text-text-tertiary font-mono">{size}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title={`전체 아이콘 (${ICON_NAMES.length}종)`}>
        <div className="grid grid-cols-1 gap-x-10 gap-y-1 lg:grid-cols-2">
          {ICON_NAMES.map((name) => (
            <div
              key={name}
              className="border-border-subtle flex items-center gap-4 border-b py-2 last:border-b-0"
            >
              <div className="flex w-32 items-end gap-3">
                {ICON_SIZES.map((size) => (
                  <span key={size} data-icon={name} data-icon-size={size}>
                    <Icon name={name} size={size} />
                  </span>
                ))}
              </div>
              <span className="text-body-md text-text-default font-mono">{name}</span>
              {ICON_REGISTRY[name].lucide !== name ? (
                <span className="text-label-md text-text-tertiary font-mono">
                  → {ICON_REGISTRY[name].lucide}
                </span>
              ) : null}
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="이름이 다른 아이콘"
        description="DS 이름과 lucide 원본 이름이 다른 것들. lucide 문서를 찾을 때 필요하다."
      >
        <div className="flex flex-wrap gap-2">
          {RENAMED.map((name) => (
            <span
              key={name}
              className="bg-background-muted text-label-md text-text-default rounded-sm px-3 py-1 font-mono"
            >
              {name} → {ICON_REGISTRY[name].lucide}
            </span>
          ))}
        </div>
        <Note>
          stroke-width 는 lucide 기본값 2 를 그대로 쓴다. design.pen 의 아이콘 노드에도 별도 지정이 없다.
        </Note>
      </Section>

      <Section
        title="Iconography 프레임 밖에서 온 아이콘"
        description="컴포넌트로 정의돼 있지 않고 화면 프레임이 lucide 노드를 직접 쓰던 것들. 화면을 옮기려면 필요해서 레지스트리에 추가했다. design.pen 의 Iconography 프레임에도 넣어주면 좋겠다."
      >
        <div className="flex flex-wrap gap-2">
          {SCREEN_ONLY.map((name) => (
            <span
              key={name}
              data-screen-only-icon={name}
              className="bg-background-muted text-label-md text-text-default flex items-center gap-2 rounded-sm px-3 py-1 font-mono"
            >
              <Icon name={name} size={16} />
              {name}
            </span>
          ))}
        </div>
      </Section>
    </DocPage>
  )
}

const meta = {
  title: 'Foundations/Iconography',
  component: IconographyPage,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof IconographyPage>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

/**
 * 전체 아이콘 × 4사이즈가 전부 렌더되고, 사이즈와 색 상속이 디자인대로인지 확인한다.
 */
export const MatchesDocumentedValues: Story = {
  play: async ({ canvasElement }) => {
    // Iconography 프레임의 36종은 그대로 있고, 화면에서 온 2종만 뒤에 붙었다
    await expect(ICON_NAMES.slice(0, DOCUMENTED_ICON_COUNT)).toHaveLength(36)
    await expect(SCREEN_ONLY).toEqual(['map', 'map-pin'])

    const rendered = Array.from(
      canvasElement.querySelectorAll<HTMLElement>('[data-icon][data-icon-size]'),
    )
    await expect(rendered).toHaveLength(ICON_NAMES.length * ICON_SIZES.length)

    const wrongSize = rendered
      .map((wrapper) => {
        const svg = wrapper.querySelector('svg')!
        return {
          icon: `${wrapper.dataset.icon}-${wrapper.dataset.iconSize}`,
          expected: wrapper.dataset.iconSize,
          actual: svg.getAttribute('width'),
        }
      })
      .filter((result) => result.expected !== result.actual)

    await expect(wrongSize).toEqual([])

    // 장식용 아이콘은 스크린리더에서 감춰져야 한다
    await expect(rendered[0].querySelector('svg')).toHaveAttribute('aria-hidden', 'true')

    // currentColor 상속: text-text-brand -> --color-brand-500 -> #5E7A52
    const brandDemo = canvasElement.querySelector<HTMLElement>(
      '[data-color-demo="text-text-brand"] svg',
    )!
    await expect(getComputedStyle(brandDemo).stroke).toBe('rgb(94, 122, 82)')
  },
}
