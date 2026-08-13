'use client'

import { useEffect } from 'react'

import { BottomSheet, Button, ModalOverlay } from '@/design-system/components'

import { formatPrice, type Program } from '../../_data/programs'

export type PaymentSheetProps = {
  program: Program
  /** 결제를 보내는 중. 버튼이 스피너로 바뀌고 시트를 닫을 수 없다. */
  pending?: boolean
  onConfirm: () => void
  onClose: () => void
}

/**
 * design.pen: `18-1 Banner Detail + Sheet > Payment Sheet`
 *
 * Overlay(background-overlay) 위에 화면 하단으로 붙는 시트.
 * Bottom Sheet(handle 40×4 / radius [16,16,0,0] / fill background-surface)
 * ├ Sheet Title  "결제 확인" heading-sm
 * ├ Summary Card fill background-default / radius 12 / gap 16 / padding 16
 * │  └ 상품 · 일시 · 참여자 · 결제 금액 4줄 (label text-secondary ↔ value text-default)
 * │     결제 금액 줄만 값이 heading-sm + text-brand 다.
 * └ Confirm Button  Btn Primary, height 48 오버라이드, "15,000원 결제하기"
 *
 * 시안 Sheet Content 는 padding [8,20,24,20] / gap 24 인데 DS 의 BottomSheet 는
 * [4,20,20,20] 이다. 시트마다 다른 값이라 컴포넌트를 고치지 않고 여기서 덮어쓴다.
 *
 * BottomSheet 는 패널만 그린다("열고 닫는 애니메이션은 앱이 맡는다"). 그래서 Esc·
 * 오버레이 클릭·열릴 때의 포커스는 PlaceDeleteDialog 와 같은 얼개로 여기서 처리한다.
 * 시안에 닫기 버튼이 없어서, 이 둘이 없으면 시트에 갇힌다.
 *
 * 결제를 보내는 일은 여기서 하지 않는다. 요청을 보내고 완료 화면으로 넘기는 것까지가
 * 한 동작이라 그건 ProgramDetail 이 하고, 이 컴포넌트는 "확인" 만 받는다.
 */
export function PaymentSheet({ program, pending = false, onConfirm, onClose }: PaymentSheetProps) {
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !pending) onClose()
    }

    document.addEventListener('keydown', onKeyDown)

    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose, pending])

  /* 결제 금액은 급이 달라서 아래에 따로 그린다. */
  const rows: Array<[string, string]> = [
    ['상품', program.title],
    ['일시', program.scheduleShort],
    ['참여자', `${program.participants} / ${program.capacity}명`],
  ]

  return (
    <ModalOverlay
      onClick={(event) => {
        // 시트 안쪽에서 올라온 클릭은 무시한다. 보내는 중에는 닫지 않는다.
        if (event.target === event.currentTarget && !pending) onClose()
      }}
      /* ModalOverlay 기본은 가운데 정렬 + padding 16 이다. 시안 시트는 화면 아래에
         여백 없이 붙는다. cn() 이 tailwind-merge 를 쓰지 않으므로 `!` 로 이긴다. */
      className="items-end! p-0!"
      data-testid="payment-sheet-overlay"
    >
      {/* 시안 시트는 화면 폭을 꽉 채운다. 데스크톱에서 1600 폭 시트는 읽을 수 없어
          480 에서 멈추고 가운데로 온다. 시안에 없는 확장 구간이다. */}
      <BottomSheet label="결제 확인" className="w-full max-w-120">
        {/* Sheet Content pad [8,20,24,20] / gap 24. BottomSheet 의 [4,20,20,20] 을 상쇄하고 다시 준다. */}
        <div className="-mx-5 -mt-1 -mb-5 flex flex-col gap-6 px-5 pt-2 pb-6">
          <h2 className="text-heading-sm text-text-default">결제 확인</h2>

          {/* Summary Card — 시트 면(surface)보다 한 단계 어두운 background-default 다. */}
          <dl
            className="bg-background-default flex flex-col gap-4 rounded-md p-4"
            data-testid="payment-summary"
          >
            {rows.map(([label, value]) => (
              <div key={label} className="flex items-center justify-between gap-4">
                <dt className="text-body-md text-text-secondary shrink-0">{label}</dt>
                <dd className="text-body-md text-text-default min-w-0 truncate text-right">
                  {value}
                </dd>
              </div>
            ))}

            <div className="flex items-center justify-between gap-4">
              <dt className="text-body-md text-text-secondary shrink-0">결제 금액</dt>
              <dd className="text-heading-sm text-text-brand" data-testid="sheet-total">
                {formatPrice(program.price)}
              </dd>
            </div>
          </dl>

          {/* 열리는 순간 포커스가 갈 곳. 시트에는 이 버튼 하나뿐이라 여기에 준다.
              시안 인스턴스가 height 를 48 로 덮어쓴다(Btn 기본은 40). */}
          <Button
            autoFocus
            className="h-12 w-full"
            loading={pending}
            onClick={onConfirm}
            data-testid="confirm-payment"
          >
            {formatPrice(program.price)} 결제하기
          </Button>
        </div>
      </BottomSheet>
    </ModalOverlay>
  )
}
