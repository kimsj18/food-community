import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { Cell, DocPage, Note, Row, Section, Table } from '../foundations/doc-ui'
import {
  ADDITIONS,
  COMPONENT_INVENTORY,
  DESIGN_FINDINGS,
  INVENTORY_TOTAL,
  SCREEN_COMPONENTS,
  SCREEN_INVENTORY,
} from './inventory'

function OverviewPage() {
  return (
    <DocPage
      source="design.pen · UI Components"
      title="Components"
      description={`design.pen 의 UI 컴포넌트 ${INVENTORY_TOTAL}개를 React 컴포넌트 ${COMPONENT_INVENTORY.length}묶음으로 옮긴 결과.`}
    >
      <Section
        title="시안 이름 → 코드 이름"
        description="시안은 상태마다 별도 컴포넌트를 두지만, 코드에서는 하나가 prop 으로 상태를 받는다."
      >
        <Table headers={['design.pen', '개수', 'React', '상태 매핑']}>
          {COMPONENT_INVENTORY.map((row) => (
            <Row key={row.react}>
              <Cell mono>{row.source}</Cell>
              <Cell mono>{row.count}</Cell>
              <Cell mono>{row.react}</Cell>
              <Cell>{row.mapping}</Cell>
            </Row>
          ))}
        </Table>
        <Note>
          Focused / Dragover 는 prop 이 아니다. 디자인 파일에서만 별도 컴포넌트일 뿐 실제로는
          상태라서 :focus-within 과 런타임 상태로 구현했다. 문서에서 나란히 보여줘야 하는
          자리에만 previewFocus / dragover 로 강제한다.
        </Note>
      </Section>

      <Section
        title="컴포넌트로 등록돼 있지 않은 것"
        description="reusable 심볼은 아니지만 DS 토큰만 쓰고 있어서 컴포넌트로 취급해 같이 옮긴 것들. 심볼 목록만 훑으면 놓치는 자리다."
      >
        <Table headers={['design.pen', 'React', '비고']}>
          {SCREEN_COMPONENTS.map((row) => (
            <Row key={row.react}>
              <Cell mono>{row.source}</Cell>
              <Cell mono>{row.react}</Cell>
              <Cell>{row.mapping}</Cell>
            </Row>
          ))}
        </Table>
        <Note>
          같은 화면의 Search Bar 와 섹션 헤더는 DM Sans / DM Serif Text 에 raw 폰트 크기를 쓰고
          있어서 DS 이전 프로토타입 잔여물이다. DS 컴포넌트로 올리지 않고, 화면을 옮길 때
          app/_components 아래에 가장 가까운 타입 스타일로 옮겼다. 아래 &ldquo;옮기면서 발견한
          것&rdquo;의 폰트 항목 참고.
        </Note>
      </Section>

      <Section
        title="화면"
        description="design.pen 의 화면 프레임이 어느 라우트로 갔는지. 시안은 360 고정이고, 데스크톱 확장은 콘텐츠 최대 폭 규칙 하나로 처리한다. 12·16 은 09·08 의 갱신판이고, 13~15 는 등록 폼 위에 덮이는 화면이라 라우트가 없다."
      >
        <Table headers={['design.pen', '라우트', '파일', '콘텐츠 최대 폭']}>
          {SCREEN_INVENTORY.map((row) => (
            <Row key={row.route}>
              <Cell mono>{row.source}</Cell>
              <Cell mono>{row.route}</Cell>
              <Cell mono>{row.file}</Cell>
              <Cell>{row.maxWidth}</Cell>
            </Row>
          ))}
        </Table>
        <Note>
          넘치는 폭은 전부 좌우 여백이 된다. 카드 그리드는 모바일 1열 → sm 2열 → lg 3열 → xl
          4열로 늘고 1280 에서 멈춘다. 하단 탭바는 md 부터 상단 헤더로 바뀐다.
        </Note>
      </Section>

      <Section
        title="옮기면서 발견한 것"
        description="임의로 고치지 않고 시안 그대로 옮긴 뒤 여기에 남겼다. 디자인에서 정리되면 코드도 같이 정리한다."
      >
        <div className="flex flex-col gap-4" data-testid="findings">
          {DESIGN_FINDINGS.map((finding) => (
            <div key={finding.title} className="flex flex-col gap-1">
              <h3 className="text-heading-sm text-text-default">{finding.title}</h3>
              <p className="text-body-md text-text-secondary">{finding.detail}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="시안에 없지만 코드에 넣은 것"
        description="정적 시안으로는 표현할 수 없는 동작이거나, 생략할 수 없는 접근성 요구사항."
      >
        <div className="flex flex-col gap-4">
          {ADDITIONS.map((addition) => (
            <div key={addition.title} className="flex flex-col gap-1">
              <h3 className="text-heading-sm text-text-default">{addition.title}</h3>
              <p className="text-body-md text-text-secondary">{addition.detail}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="쓰는 법">
        <pre className="bg-background-muted text-body-md text-text-default overflow-x-auto rounded-md p-4 font-mono">
          {`import { Button, TextField, Toast } from '@/design-system/components'

<Button variant="primary" loading>저장</Button>
<TextField placeholder="검색어" invalid />
<Toast tone="success" onClose={dismiss}>저장되었습니다</Toast>`}
        </pre>
        <Note>
          색은 넘기지 않는다. 모든 컴포넌트가 semantic 토큰만 쓰므로, 톤을 바꾸려면 variant /
          tone prop 을 쓰거나 design.pen 의 토큰을 고친 뒤 다시 핸드오프한다.
        </Note>
      </Section>
    </DocPage>
  )
}

const meta = {
  title: 'Components/Overview',
  component: OverviewPage,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof OverviewPage>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** 대조표가 실제 컴포넌트·화면 수와 어긋나면 실패한다. */
export const InventoryIsComplete: Story = {
  play: async ({ canvas }) => {
    /* design.pen 의 UI 컴포넌트 84개 (아이콘 144, 타이포 10 제외) */
    await expect(INVENTORY_TOTAL).toBe(84)

    /* 화면 프레임 8줄. 07·10·11 과, 09→12 / 08→16 으로 갱신된 두 줄, 그리고
       라우트 없이 폼 위에 덮이는 13·14·15 다. */
    await expect(SCREEN_INVENTORY).toHaveLength(8)

    /* 표 세 개 각각 헤더 1줄 + 내용 행 */
    const rows = canvas.getAllByRole('row')
    await expect(rows).toHaveLength(
      COMPONENT_INVENTORY.length + SCREEN_COMPONENTS.length + SCREEN_INVENTORY.length + 3,
    )
  },
}
