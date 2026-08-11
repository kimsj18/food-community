import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { ICON_NAMES } from '../icons'
import { tokenRgb } from '../tokens'
import { Button, type ButtonVariant } from './Button'
import { Specimen, Stage, expectStyle } from './story-ui'

const meta = {
  title: 'Components/Button',
  component: Button,
  parameters: { layout: 'centered' },
  args: { children: '버튼' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'destructive'] },
    size: { control: 'inline-radio', options: ['md', 'sm'] },
    startIcon: { control: 'select', options: [undefined, ...ICON_NAMES] },
  },
} satisfies Meta<typeof Button>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

const VARIANTS: ButtonVariant[] = ['primary', 'secondary', 'destructive']

function StatesGrid() {
  return (
    <Stage>
      {VARIANTS.map((variant) => (
        <Specimen key={variant} label={`Btn ${variant} × Default / Disabled / Loading`}>
          <Button variant={variant} data-testid={`${variant}-default`}>
            버튼
          </Button>
          <Button variant={variant} disabled data-testid={`${variant}-disabled`}>
            버튼
          </Button>
          <Button variant={variant} loading data-testid={`${variant}-loading`}>
            버튼
          </Button>
        </Specimen>
      ))}
    </Stage>
  )
}

/** design.pen 의 Buttons 프레임 9종을 그대로 늘어놓은 것. */
export const AllStates: Story = {
  render: () => <StatesGrid />,
  parameters: { layout: 'fullscreen' },
}

export const WithIcon: Story = {
  render: () => (
    <Stage>
      <Specimen label="startIcon">
        <Button startIcon="plus">글 쓰기</Button>
        <Button variant="secondary" startIcon="share">
          공유하기
        </Button>
        <Button variant="destructive" startIcon="delete">
          삭제하기
        </Button>
      </Specimen>
    </Stage>
  ),
  parameters: { layout: 'fullscreen' },
}

/**
 * sm 은 별도 컴포넌트가 아니라 Dropzone 의 Select Button 인스턴스가 덮어쓴 값이다.
 * height 32 / padding 12 / radius 8 / gap 6.
 */
export const Sizes: Story = {
  render: () => (
    <Stage>
      <Specimen label="md (Btn *) / sm (Dropzone > Select Button)">
        <Button size="md">파일 선택</Button>
        <Button size="sm" variant="secondary">
          파일 선택
        </Button>
      </Specimen>
    </Stage>
  ),
  parameters: { layout: 'fullscreen' },
}

/** design.pen 의 치수·색과 렌더 결과가 어긋나면 실패한다. */
export const MatchesDesign: Story = {
  render: () => <StatesGrid />,
  parameters: { layout: 'fullscreen' },
  play: async ({ canvas }) => {
    /* height 40 / cornerRadius 10 / padding [0,16] / gap 8 / label-lg(14, 600) */
    await expectStyle(canvas.getByTestId('primary-default'), {
      height: '40px',
      borderRadius: '10px',
      paddingLeft: '16px',
      paddingRight: '16px',
      columnGap: '8px',
      fontSize: '14px',
      fontWeight: '600',
      backgroundColor: tokenRgb('color-background-brand'),
      color: tokenRgb('color-text-on-brand'),
    })

    await expectStyle(canvas.getByTestId('secondary-default'), {
      backgroundColor: tokenRgb('color-background-surface'),
      color: tokenRgb('color-text-default'),
      borderTopWidth: '1px',
      borderTopColor: tokenRgb('color-border-default'),
    })

    /* destructive 만 semantic 이 아니라 primitive 를 직접 쓴다 */
    await expectStyle(canvas.getByTestId('destructive-default'), {
      backgroundColor: tokenRgb('color-error-500'),
      color: tokenRgb('color-text-on-brand'),
    })

    /* 세 variant 모두 같은 면으로 떨어지고, secondary 의 보더는 사라진다 */
    for (const variant of VARIANTS) {
      await expectStyle(canvas.getByTestId(`${variant}-disabled`), {
        backgroundColor: tokenRgb('color-background-disabled'),
        color: tokenRgb('color-text-disabled'),
      })
    }
    await expectStyle(canvas.getByTestId('secondary-disabled'), {
      borderTopColor: 'rgba(0, 0, 0, 0)',
    })

    /* loading 은 disabled 면이 아니라 기본 면을 유지한다 */
    await expectStyle(canvas.getByTestId('primary-loading'), {
      backgroundColor: tokenRgb('color-background-brand'),
    })
  },
}
