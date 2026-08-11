import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { FONT_FAMILY, TYPE_SCALE } from '../tokens'
import { Cell, DocPage, Note, Row, Section, Table } from './doc-ui'

/**
 * Tailwind 는 소스에 문자열로 박힌 클래스만 생성한다.
 * `text-${name}` 처럼 조립하면 클래스가 만들어지지 않으므로 리터럴로 나열한다.
 */
const TYPE_CLASS: Record<string, string> = {
  'display-lg': 'text-display-lg',
  'display-md': 'text-display-md',
  'display-sm': 'text-display-sm',
  'heading-lg': 'text-heading-lg',
  'heading-md': 'text-heading-md',
  'heading-sm': 'text-heading-sm',
  'body-lg': 'text-body-lg',
  'body-md': 'text-body-md',
  'label-lg': 'text-label-lg',
  'label-md': 'text-label-md',
}

const SAMPLE = '나만의 맛집을 찾아보세요'

function TypographyPage() {
  return (
    <DocPage
      source="design.pen · Typography Ladder"
      title="Typography"
      description={`${FONT_FAMILY} 기반 10단계 타입 래더. 자간은 전 단계 공통 -2%.`}
    >
      <Section
        title="Ladder"
        description="text-<이름> 클래스 하나로 크기·행간·굵기·자간이 한 번에 적용된다."
      >
        <div className="flex flex-col gap-6">
          {TYPE_SCALE.map((style) => (
            <div key={style.name} className="flex flex-col gap-1">
              <div className="flex items-baseline gap-3">
                <span className="text-label-md text-text-tertiary font-mono">
                  {TYPE_CLASS[style.name]}
                </span>
                <span className="text-label-md text-text-tertiary">{style.usage}</span>
              </div>
              <p
                className={`text-text-default ${TYPE_CLASS[style.name]}`}
                data-type-style={style.name}
              >
                {SAMPLE}
              </p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Spec" description="각 스타일이 참조하는 primitive 토큰.">
        <Table headers={['스타일', 'size', 'weight', 'line-height', '자간']}>
          {TYPE_SCALE.map((style) => (
            <Row key={style.name}>
              <Cell mono>{style.name}</Cell>
              <Cell mono>
                {style.sizeToken} · {style.sizePx}px
              </Cell>
              <Cell mono>
                {style.weightToken} · {style.weight}
              </Cell>
              <Cell mono>
                {style.lineHeightToken} · {style.lineHeight}
              </Cell>
              <Cell mono>{style.letterSpacing}</Cell>
            </Row>
          ))}
        </Table>
      </Section>

      <Section title="쓰는 법">
        <div className="flex flex-col gap-3">
          <p className="text-body-md text-text-secondary">
            색은 타입 스타일에 포함되어 있지 않다. semantic 텍스트 토큰과 조합해서 쓴다.
          </p>
          <pre className="bg-background-muted text-body-md text-text-default overflow-x-auto rounded-md p-4 font-mono">
            {'<h2 className="text-heading-lg text-text-default">섹션 제목</h2>\n<p className="text-body-md text-text-secondary">설명 문장</p>'}
          </pre>
          <Note>
            heading-sm 과 body-lg 는 둘 다 16px 이고 굵기(600 / 400)와 행간(1.2 / 1.4)으로만 갈린다.
            제목이면 heading-sm, 본문이면 body-lg 를 쓴다.
          </Note>
        </div>
      </Section>
    </DocPage>
  )
}

const meta = {
  title: 'Foundations/Typography',
  component: TypographyPage,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof TypographyPage>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

/**
 * 10개 스타일이 실제로 디자인 스펙대로 렌더되는지 계약 테스트.
 * @theme 의 --text-* 정의가 틀어지면 여기서 잡힌다.
 */
export const MatchesDocumentedValues: Story = {
  play: async ({ canvasElement }) => {
    const rendered = Array.from(
      canvasElement.querySelectorAll<HTMLElement>('[data-type-style]'),
    )
    await expect(rendered).toHaveLength(TYPE_SCALE.length)

    const mismatches: string[] = []

    for (const element of rendered) {
      const style = TYPE_SCALE.find((entry) => entry.name === element.dataset.typeStyle)!
      const computed = getComputedStyle(element)

      if (computed.fontSize !== `${style.sizePx}px`) {
        mismatches.push(`${style.name} font-size: ${computed.fontSize} !== ${style.sizePx}px`)
      }
      if (computed.fontWeight !== String(style.weight)) {
        mismatches.push(`${style.name} font-weight: ${computed.fontWeight} !== ${style.weight}`)
      }
      // line-height 와 letter-spacing 은 px 로 계산되므로 소수점 오차를 감안해 비교
      const expectedLeading = style.sizePx * style.lineHeight
      if (Math.abs(Number.parseFloat(computed.lineHeight) - expectedLeading) > 0.05) {
        mismatches.push(`${style.name} line-height: ${computed.lineHeight} !== ${expectedLeading}px`)
      }
      const expectedTracking = style.sizePx * -0.02
      if (Math.abs(Number.parseFloat(computed.letterSpacing) - expectedTracking) > 0.05) {
        mismatches.push(
          `${style.name} letter-spacing: ${computed.letterSpacing} !== ${expectedTracking}px`,
        )
      }
      if (!computed.fontFamily.includes(FONT_FAMILY)) {
        mismatches.push(`${style.name} font-family: ${computed.fontFamily}`)
      }
    }

    await expect(mismatches).toEqual([])
  },
}
