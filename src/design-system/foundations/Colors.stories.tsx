import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { ALPHA_TOKENS, COLOR_RAMPS, COLOR_SCALE_STEPS, SEMANTIC_GROUPS, hexToRgb } from '../tokens'
import { Cell, DocPage, Note, Row, Section, Table } from './doc-ui'

/**
 * 스와치는 Tailwind 클래스가 아니라 CSS 변수를 직접 읽는다.
 * 그래야 globals.css 의 @theme 값이 그대로 화면에 나오고, play 함수가
 * tokens.ts 에 적힌 값과 대조해서 둘이 어긋났는지 잡아낼 수 있다.
 */
function Swatch({ token, value, caption }: { token: string; value: string; caption: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <div
        className="border-border-subtle h-14 w-full rounded-sm border"
        style={{ backgroundColor: `var(--${token})` }}
        data-token={token}
        data-expected={value}
      />
      <span className="text-label-md text-text-default truncate font-mono">{caption}</span>
      <span className="text-label-md text-text-tertiary truncate font-mono">{value}</span>
    </div>
  )
}

function ColorsPage() {
  return (
    <DocPage
      source="design.pen · Color Palette"
      title="Colors"
      description="6개 primitive 램프와 그 위에 얹힌 semantic 토큰. 컴포넌트는 semantic 만 쓴다."
    >
      <Section
        title="Primitive"
        description="50 → 950 의 11단계 램프. 직접 쓰지 말고 semantic 토큰을 통해 참조한다."
      >
        <div className="flex flex-col gap-6">
          {COLOR_RAMPS.map((ramp) => (
            <div key={ramp.name} className="flex flex-col gap-2">
              <div className="flex items-baseline gap-3">
                <h3 className="text-heading-sm text-text-default">{ramp.name}</h3>
                <span className="text-body-md text-text-secondary">{ramp.description}</span>
              </div>
              <div className="overflow-x-auto">
                <div className="grid min-w-3xl grid-cols-11 gap-2">
                  {COLOR_SCALE_STEPS.map((step) => (
                    <Swatch
                      key={step}
                      token={`color-${ramp.name}-${step}`}
                      value={ramp.steps[step]}
                      caption={step}
                    />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Alpha" description="투명도가 들어간 primitive. 오버레이·그림자·포커스 링에 쓴다.">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          {ALPHA_TOKENS.map((alpha) => (
            <div key={alpha.token} className="flex flex-col gap-1">
              {/* 알파를 눈으로 확인하려면 밑에 대비되는 면이 필요하다.
                  캡션까지 브랜드 면 위에 올리면 대비가 나빠지므로 칩만 올린다. */}
              <div className="bg-background-brand rounded-sm p-2">
                <div
                  className="h-10 w-full rounded-sm"
                  style={{ backgroundColor: `var(--${alpha.token})` }}
                  data-token={alpha.token}
                  data-expected={alpha.value}
                />
              </div>
              <span className="text-label-md text-text-default truncate font-mono">
                {alpha.token.replace('color-', '')}
              </span>
              <span className="text-label-md text-text-tertiary truncate font-mono">
                {alpha.value}
              </span>
              <span className="text-label-md text-text-secondary">{alpha.usage}</span>
            </div>
          ))}
        </div>
      </Section>

      {SEMANTIC_GROUPS.map((group) => (
        <Section key={group.name} title={`Semantic · ${group.name}`} description={group.description}>
          <Table headers={['', '토큰', '참조', '값', 'Tailwind']}>
            {group.tokens.map((token) => (
              <Row key={token.token}>
                <Cell>
                  <span
                    className="border-border-subtle block size-8 rounded-sm border"
                    style={{ backgroundColor: `var(--${token.token})` }}
                    data-token={token.token}
                    data-expected={token.value}
                  />
                </Cell>
                <Cell mono>{token.token}</Cell>
                <Cell mono>{token.reference}</Cell>
                <Cell mono>{token.value}</Cell>
                <Cell mono>{group.prefix ? `${group.prefix}${token.utility}` : '—'}</Cell>
              </Row>
            ))}
          </Table>
          {group.tokens.some((token) => token.note) ? (
            <Note tone="warning">
              {group.tokens.find((token) => token.note)?.token}: {group.tokens.find((token) => token.note)?.note}
            </Note>
          ) : null}
        </Section>
      ))}
    </DocPage>
  )
}

const meta = {
  title: 'Foundations/Colors',
  component: ColorsPage,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof ColorsPage>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

/**
 * globals.css 의 @theme 값과 tokens.ts 에 문서화된 값이 어긋나면 실패한다.
 * 디자인 파일을 다시 핸드오프했을 때 한쪽만 갱신하는 사고를 막는 계약 테스트.
 */
export const MatchesDocumentedValues: Story = {
  play: async ({ canvasElement }) => {
    const swatches = Array.from(
      canvasElement.querySelectorAll<HTMLElement>('[data-token][data-expected]'),
    )

    // 6램프 × 11단계 + 알파 5 + semantic 33
    await expect(swatches).toHaveLength(104)

    const mismatches = swatches
      .filter((swatch) => swatch.dataset.expected!.length === 7)
      .map((swatch) => ({
        token: swatch.dataset.token!,
        expected: hexToRgb(swatch.dataset.expected!),
        actual: getComputedStyle(swatch).backgroundColor,
      }))
      .filter((result) => result.expected !== result.actual)

    await expect(mismatches).toEqual([])
  },
}
