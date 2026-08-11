'use client'

import { useEffect, useId } from 'react'

import { Button, Modal, ModalOverlay } from '@/design-system/components'

export type PlaceDeleteDialogProps = {
  /** 무엇을 지우는지 다시 확인할 수 있게 제목을 보여준다. */
  title: string
  deleting: boolean
  /** 삭제 요청이 실패했을 때의 문구. 모달은 열어 둔 채 여기에 표시한다. */
  error?: string
  onConfirm: () => void
  onClose: () => void
}

/**
 * 맛집 삭제 확인. design.pen 의 Modal 위에 세운 화면 조합이다(ProfileEditDialog 와 같은 얼개).
 *
 * Modal 은 패널만 그린다("마운트·닫기·포커스 트랩은 앱이 맡는다"). 그래서 Esc 와
 * 오버레이 클릭, 열릴 때의 포커스는 여기서 처리한다.
 *
 * 지우는 일 자체는 여기서 하지 않는다. 요청을 보내고 목록에서 카드를 빼는 것까지가
 * 한 동작이라 그건 MyPlaceList 가 하고, 이 컴포넌트는 "확인" 만 받는다.
 */
export function PlaceDeleteDialog({
  title,
  deleting,
  error,
  onConfirm,
  onClose,
}: PlaceDeleteDialogProps) {
  const alertId = useId()

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !deleting) onClose()
    }

    document.addEventListener('keydown', onKeyDown)

    return () => document.removeEventListener('keydown', onKeyDown)
  }, [deleting, onClose])

  return (
    <ModalOverlay
      onClick={(event) => {
        // 패널 안쪽에서 올라온 클릭은 무시한다. 보내는 중에는 닫지 않는다.
        if (event.target === event.currentTarget && !deleting) onClose()
      }}
    >
      <Modal
        title="맛집 삭제"
        onClose={deleting ? undefined : onClose}
        footer={
          <>
            {/* 열리는 순간 포커스가 갈 곳이 필요하다. 되돌릴 수 없는 동작이라
                "삭제" 가 아니라 "취소" 에 준다 — Enter 한 번에 지워지면 안 된다. */}
            <Button autoFocus variant="secondary" onClick={onClose} disabled={deleting}>
              취소
            </Button>
            <Button variant="destructive" loading={deleting} onClick={onConfirm}>
              삭제
            </Button>
          </>
        }
      >
        <p>
          <span className="text-label-lg">{title}</span> 을(를) 삭제할까요?
        </p>
        <p className="text-label-md text-text-secondary pt-2">
          삭제하면 목록과 상세에서 바로 사라집니다.
        </p>

        {error ? (
          <p id={alertId} role="alert" className="text-label-md text-text-error pt-3">
            {error}
          </p>
        ) : null}
      </Modal>
    </ModalOverlay>
  )
}
