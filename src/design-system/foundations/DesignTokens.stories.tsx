import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import {
  FONT_FAMILY,
  FONT_SIZE_RAMP,
  FONT_WEIGHTS,
  LEGACY_TOKEN_PREFIXES,
  LINE_HEIGHTS,
  RADIUS_TOKENS,
  SPACING_TOKENS,
} from '../tokens'
import { Cell, DocPage, Note, Row, Section, Table } from './doc-ui'

const LAYERS = [
  {
    layer: 'Primitive',
    example: 'color-brand-500, font-size-300, spacing-16',
    role: '원시값. 팔레트 램프와 수치 스케일. 컴포넌트에서 직접 쓰지 않는다.',
  },
  {
    layer: 'Semantic',
    example: 'color-text-default, color-background-surface',
    role: '역할 기반. primitive 를 가리키며, 컴포넌트가 쓰는 레이어.',
  },
  {
    layer: 'Component',
    example: 'Btn Primary Default, TF Text Error',
    role: 'design.pen 의 컴포넌트. semantic 토큰만 참조한다.',
  },
]

function DesignTokensPage() {
  return (
    <DocPage
      source="design.pen · variables"
      title="Design Tokens"
      description="디자인 파일의 variables 를 Tailwind @theme 으로 옮긴 결과. 컬러를 제외한 나머지 토큰 전체."
    >
      <Section
        title="토큰 레이어"
        description="세 단계로 나뉜다. 컴포넌트는 semantic 만 참조하고 primitive 를 직접 쓰지 않는다."
      >
        <Table headers={['레이어', '예시', '역할']}>
          {LAYERS.map((row) => (
            <Row key={row.layer}>
              <Cell>{row.layer}</Cell>
              <Cell mono>{row.example}</Cell>
              <Cell>{row.role}</Cell>
            </Row>
          ))}
        </Table>
      </Section>

      <Section title="Font family" description={`font-family 토큰은 ${FONT_FAMILY} 하나다.`}>
        <div className="flex flex-col gap-2">
          <p className="text-label-md text-text-tertiary font-mono">--font-sans</p>
          <p className="text-display-sm text-text-default">나만의 맛집을 찾아보세요</p>
          <p className="text-body-md text-text-secondary">
            가변 폰트(weight 45–920)를 <code className="font-mono">public/fonts/PretendardVariable.woff2</code> 에서
            self-host 한다.
          </p>
        </div>
      </Section>

      <Section
        title="Font size"
        description="9단계 원시 스케일. 실제 사용은 Typography 문서의 10개 텍스트 스타일을 통한다."
      >
        <Table headers={['토큰', 'px', '비고']}>
          {FONT_SIZE_RAMP.map((size) => (
            <Row key={size.token}>
              <Cell mono>{size.token}</Cell>
              <Cell mono>{size.px}</Cell>
              <Cell>{'note' in size ? size.note : ''}</Cell>
            </Row>
          ))}
        </Table>
      </Section>

      <Section title="Font weight · Line height">
        <div className="flex flex-col gap-6 sm:flex-row">
          <div className="flex-1">
            <Table headers={['토큰', '값']}>
              {FONT_WEIGHTS.map((weight) => (
                <Row key={weight.token}>
                  <Cell mono>{weight.token}</Cell>
                  <Cell mono>{weight.value}</Cell>
                </Row>
              ))}
            </Table>
          </div>
          <div className="flex-1">
            <Table headers={['토큰', '값', 'Tailwind']}>
              {LINE_HEIGHTS.map((leading) => (
                <Row key={leading.token}>
                  <Cell mono>{leading.token}</Cell>
                  <Cell mono>{leading.value}</Cell>
                  <Cell mono>{leading.utility}</Cell>
                </Row>
              ))}
            </Table>
          </div>
        </div>
      </Section>

      <Section
        title="Spacing"
        description="디자인 스케일이 Tailwind 기본 스케일과 1:1로 맞아떨어져서 --spacing-* 을 덮어쓰지 않았다."
      >
        <div className="flex flex-col gap-3">
          {SPACING_TOKENS.map((space) => (
            <div key={space.token} className="flex items-center gap-4">
              <span className="text-body-md text-text-default w-28 font-mono">{space.token}</span>
              {/* 바 자체가 가변폭이라 고정폭 칸에 넣어야 뒤 컬럼이 어긋나지 않는다 */}
              <span className="flex w-8 justify-start">
                <span
                  className="bg-background-brand h-4"
                  style={{ width: `${space.px}px` }}
                  data-testid={`spacing-${space.px}`}
                />
              </span>
              <span className="text-body-md text-text-secondary w-32 font-mono">{space.tailwind}</span>
              <span className="text-body-md text-text-secondary">{space.usage}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="Radius"
        description="Tailwind 기본 rounded-* 스케일을 디자인 값으로 덮어썼다. rounded-sm 은 4px 가 아니라 8px 다."
      >
        <div className="flex flex-wrap gap-4">
          {RADIUS_TOKENS.map((radius) => (
            <div key={radius.token} className="flex flex-col items-center gap-2">
              <div
                className="bg-background-brand-subtle border-border-brand size-20 border-2"
                style={{ borderRadius: `var(--${radius.token})` }}
              />
              <span className="text-label-md text-text-default font-mono">{radius.token}</span>
              <span className="text-label-md text-text-tertiary font-mono">
                {radius.px}px · {radius.utility}
              </span>
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="핸드오프에서 제외한 토큰"
        description="design.pen 에 남아있지만 정식 DS 레이어가 아니라 @theme 에 옮기지 않은 것들."
      >
        <Table headers={['접두사', '개수', '상태']}>
          {LEGACY_TOKEN_PREFIXES.map((legacy) => (
            <Row key={legacy.prefix}>
              <Cell mono>{legacy.prefix}</Cell>
              <Cell mono>{legacy.count}</Cell>
              <Cell>{legacy.status}</Cell>
            </Row>
          ))}
        </Table>
        <Note tone="warning">
          다크 테마는 아직 없다. d-* 토큰이 값으로만 존재하고 semantic 레이어에 테마가 연결되어 있지 않아서,
          현재 DS 는 라이트 단일 테마다.
        </Note>
      </Section>
    </DocPage>
  )
}

const meta = {
  title: 'Foundations/Design Tokens',
  component: DesignTokensPage,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof DesignTokensPage>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

/**
 * 프로젝트 전체에서 유일한 CSS 검증 스토리.
 * globals.css 의 @theme 이 로드되지 않으면 여기서 잡힌다.
 */
export const CssCheck: Story = {
  play: async ({ canvas }) => {
    const heading = canvas.getByRole('heading', { name: 'Design Tokens' })
    const headingStyle = getComputedStyle(heading)

    // --color-text-default -> --color-neutral-800 -> #3D2E1F
    await expect(headingStyle.color).toBe('rgb(61, 46, 31)')
    // text-display-sm -> --font-size-600 -> 28px
    await expect(headingStyle.fontSize).toBe('28px')
    await expect(headingStyle.fontWeight).toBe('700')
    await expect(headingStyle.letterSpacing).toBe('-0.56px')
    await expect(headingStyle.fontFamily).toContain('Pretendard Variable')

    // spacing 토큰이 Tailwind 기본 스케일과 어긋나지 않았는지
    await expect(canvas.getByTestId('spacing-16')).toHaveStyle({ width: '16px' })
  },
}
