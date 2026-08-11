import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { Note } from '../foundations/doc-ui'
import { tokenRgb } from '../tokens'
import { Dropzone, FileItem } from './Dropzone'
import { Specimen, Stage, expectStyle } from './story-ui'

const meta = {
  title: 'Components/Dropzone',
  component: Dropzone,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof Dropzone>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  decorators: [
    (Story) => (
      <div className="w-96">
        <Story />
      </div>
    ),
  ],
}

function Gallery() {
  return (
    <Stage className="max-w-lg">
      <Specimen label="Dropzone Default / Dragover / Disabled / Error" className="flex-col">
        <Dropzone data-testid="default" />
        <Dropzone dragover data-testid="dragover" />
        <Dropzone disabled data-testid="disabled" />
        <Dropzone invalid data-testid="error" />
      </Specimen>

      <Specimen label="FileItem Uploading / Complete / Error" className="flex-col">
        <FileItem
          name="photo.jpg"
          status="uploading"
          detail="업로드 중..."
          onRemove={() => {}}
          data-testid="uploading"
        />
        <FileItem
          name="photo.jpg"
          status="complete"
          detail="2.4 MB"
          onRemove={() => {}}
          data-testid="complete"
        />
        <FileItem
          name="photo.jpg"
          status="error"
          detail="업로드 실패"
          onRemove={() => {}}
          data-testid="file-error"
        />
      </Specimen>

      <Note>
        시안의 Dropzone 보더는 점선이 아니라 실선 1px 이다. Dragover 에만 2px + brand 그림자가
        붙고 버튼이 사라진다. 드래그 이벤트 처리는 파일 업로드 로직과 붙어 있어 앱이 맡고, 이
        컴포넌트는 dragover 를 prop 으로 받아 그리기만 한다.
      </Note>
    </Stage>
  )
}

export const AllStates: Story = {
  render: () => <Gallery />,
  parameters: { layout: 'fullscreen' },
}

export const MatchesDesign: Story = {
  render: () => <Gallery />,
  parameters: { layout: 'fullscreen' },
  play: async ({ canvas }) => {
    /* height 120 / padding 24 / gap 12 / cornerRadius 10 */
    await expectStyle(canvas.getByTestId('default'), {
      height: '120px',
      paddingTop: '24px',
      rowGap: '12px',
      borderRadius: '10px',
      backgroundColor: tokenRgb('color-background-default'),
      outlineWidth: '1px',
      outlineColor: tokenRgb('color-border-default'),
    })

    /* Dragover 만 2px + spread 3 그림자, 그리고 버튼이 없다 */
    const dragover = canvas.getByTestId('dragover')
    await expectStyle(dragover, {
      outlineWidth: '2px',
      outlineColor: tokenRgb('color-border-brand'),
    })
    await expect(getComputedStyle(dragover).boxShadow).toContain('0px 0px 0px 3px')
    await expect(dragover.querySelector('button')).toBeNull()
    await expectStyle(dragover.querySelector('p')!, { color: tokenRgb('color-text-brand') })
    await expect(canvas.getByTestId('default').querySelector('button')).toBeInTheDocument()

    await expectStyle(canvas.getByTestId('disabled'), {
      backgroundColor: tokenRgb('color-background-disabled'),
      outlineColor: tokenRgb('color-border-disabled'),
    })
    await expectStyle(canvas.getByTestId('error'), {
      outlineWidth: '1px',
      outlineColor: tokenRgb('color-border-error'),
    })

    /* 안의 버튼은 sm — height 32 / padding 12 / radius 8 */
    await expectStyle(canvas.getByTestId('default').querySelector('button')!, {
      height: '32px',
      paddingLeft: '12px',
      borderRadius: '8px',
    })

    /* FileItem: padding [8,12] / gap 12 / cornerRadius 8 / stroke 1 */
    await expectStyle(canvas.getByTestId('complete'), {
      paddingTop: '8px',
      paddingLeft: '12px',
      columnGap: '12px',
      borderRadius: '8px',
      backgroundColor: tokenRgb('color-background-surface'),
      borderTopWidth: '1px',
      borderTopColor: tokenRgb('color-border-default'),
    })
    await expectStyle(canvas.getByTestId('file-error'), {
      borderTopColor: tokenRgb('color-border-error'),
    })

    /* 썸네일 40×40, radius 6 (토큰에 없는 raw 값) */
    await expectStyle(canvas.getByTestId('complete').firstElementChild!, {
      width: '40px',
      height: '40px',
      borderRadius: '6px',
      backgroundColor: tokenRgb('color-background-muted'),
    })

    /* 실패한 파일만 상태 문구가 error 색 */
    await expect(canvas.getByText('업로드 실패')).toHaveStyle({
      color: tokenRgb('color-text-error'),
    })

    /* 안쪽 '파일 선택' 버튼에 포커스가 가도 dragover 로 보이면 안 된다.
       (:focus-within 을 쓰면 키보드 사용자에게 파일을 끌어다 올린 것처럼 보인다) */
    const zone = canvas.getByTestId('default')
    zone.querySelector('button')!.focus()
    await expectStyle(zone, {
      outlineWidth: '1px',
      outlineColor: tokenRgb('color-border-default'),
      boxShadow: 'none',
    })
  },
}
