import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { Note } from '../foundations/doc-ui'
import { tokenRgb } from '../tokens'
import { Button } from './Button'
import { Modal, ModalOverlay } from './Modal'
import { Specimen, Stage, expectStyle } from './story-ui'

const BODY =
  '모달 본문 텍스트가 여기에 표시됩니다. 사용자에게 중요한 정보를 전달하거나 확인을 요청할 수 있습니다.'

const meta = {
  title: 'Components/Modal',
  component: Modal,
  parameters: { layout: 'centered' },
  args: { title: '제목', children: BODY },
} satisfies Meta<typeof Modal>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    onClose: () => {},
    footer: (
      <>
        <Button variant="secondary">취소</Button>
        <Button>확인</Button>
      </>
    ),
  },
}

function Gallery() {
  return (
    <Stage>
      <Specimen label="Modal — 시안 그대로">
        <Modal
          title="제목"
          onClose={() => {}}
          data-testid="modal"
          footer={
            <>
              <Button variant="secondary">취소</Button>
              <Button>확인</Button>
            </>
          }
        >
          {BODY}
        </Modal>
      </Specimen>

      <Specimen label="ModalOverlay 위에 올린 모습" className="flex-col">
        {/* fixed 대신 relative 로 바꿔 문서 안에서 보여준다. z-50 은 그대로 둔다. */}
        <ModalOverlay
          data-testid="modal-overlay"
          className="relative inset-auto h-72 w-full rounded-md"
        >
          <Modal
            title="삭제하시겠어요?"
            onClose={() => {}}
            footer={
              <>
                <Button variant="secondary">취소</Button>
                <Button variant="destructive">삭제</Button>
              </>
            }
          >
            삭제한 글은 되돌릴 수 없습니다.
          </Modal>
        </ModalOverlay>
      </Specimen>

      <Note>
        시안에는 그림자도 오버레이도 없다. ModalOverlay 는 컴포넌트로 정의돼 있진 않지만
        color-background-overlay 토큰이 이 용도로 있어서 같이 옮겼다. 마운트·닫기·포커스 트랩은
        앱이 맡는다. z-index 는 50 으로 고정한다 — 화면의 다른 고정 요소(하단 네비·FAB 가 z-10)
        보다 확실히 위여야 한다.
      </Note>
    </Stage>
  )
}

export const Examples: Story = {
  render: () => <Gallery />,
  parameters: { layout: 'fullscreen' },
}

export const MatchesDesign: Story = {
  render: () => <Gallery />,
  parameters: { layout: 'fullscreen' },
  play: async ({ canvas }) => {
    const modal = canvas.getByTestId('modal')

    /* width 300 / cornerRadius 16 / clip */
    await expectStyle(modal, {
      width: '300px',
      borderRadius: '16px',
      overflow: 'hidden',
      backgroundColor: tokenRgb('color-background-surface'),
    })

    /* Header padding [16,20] gap 12 */
    await expectStyle(modal.children[0], {
      paddingTop: '16px',
      paddingLeft: '20px',
      columnGap: '12px',
    })
    /* Body padding [0,20,20,20] */
    await expectStyle(modal.children[1], {
      paddingTop: '0px',
      paddingLeft: '20px',
      paddingBottom: '20px',
    })
    /* Footer 오른쪽 정렬 gap 12 */
    await expectStyle(modal.children[2], { justifyContent: 'flex-end', columnGap: '12px' })

    /* Title heading-sm */
    await expectStyle(canvas.getByRole('heading', { name: '제목' }), {
      fontSize: '16px',
      fontWeight: '600',
    })

    /* 닫기 아이콘만 16 이다 (다른 곳은 20) */
    await expect(modal.querySelector('button[aria-label="닫기"] svg')).toHaveAttribute(
      'width',
      '16',
    )

    /* 다이얼로그로 노출되고 제목이 이름이 된다 */
    await expect(modal).toHaveAttribute('aria-modal', 'true')
    await expect(modal).toHaveAccessibleName('제목')

    /* 오버레이는 화면의 다른 고정 요소(하단 네비·FAB 가 z-10)보다 위에 쌓인다.
       z-index 가 auto 로 돌아가면 뒤에 오는 카드 이미지가 모달을 덮는다. */
    await expectStyle(canvas.getByTestId('modal-overlay'), { zIndex: '50' })
  },
}
