'use client'

import { useEffect, useRef } from 'react'

import { cn } from '@/design-system/cn'
import { Icon } from '@/design-system/Icon'
import type { IconName } from '@/design-system/icons'
import { BottomSheet, ModalOverlay } from '@/design-system/components'
import { FOCUS_RING } from '@/design-system/components/focus'

/**
 * iOS 설치 안내. 띠배너를 누르면 열린다.
 *
 * iOS 에는 beforeinstallprompt 가 없어서 코드로 설치를 시작할 방법 자체가 없다.
 * 사파리 공유 시트를 거쳐 사용자가 직접 추가하는 것이 유일한 경로라, 이 시트가 할 수
 * 있는 일은 그 경로를 정확히 알려주는 것뿐이다.
 *
 * 시트 껍데기는 design.pen 의 Bottom Sheet 를 그대로 쓴다.
 * (재사용 없이 새로 만드는 것은 띠배너뿐이다.)
 */
const STEPS: { icon: IconName; lead: string; target: string }[] = [
  { icon: 'share', lead: '아래쪽 메뉴에서', target: '공유' },
  { icon: 'plus', lead: '목록을 내려', target: '홈 화면에 추가' },
  { icon: 'check', lead: '오른쪽 위의', target: '추가' },
]

export function InstallGuideSheet({ onClose }: { onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    // 열리자마자 시트 안으로 포커스를 옮긴다. 그러지 않으면 키보드·스크린리더 사용자가
    // 뒤 페이지에 남아 있어서 시트가 열린 것을 알 수 없다.
    closeRef.current?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return (
    <ModalOverlay
      // 시트 바깥을 눌러 닫는다. 시트 안쪽 클릭은 여기까지 올라오면 안 된다.
      onClick={onClose}
      className="items-end p-0"
      data-pwa="install-guide"
    >
      <BottomSheet
        label="홈 화면에 추가하는 방법"
        onClick={(event) => event.stopPropagation()}
        className="max-w-160"
      >
        <div className="flex items-start gap-3 pb-4">
          <div className="min-w-0 flex-1">
            <h2 className="text-heading-sm text-text-default">홈 화면에 추가하기</h2>
            <p className="text-body-md text-text-secondary pt-1">
              사파리에서 아래 순서대로 누르면 앱처럼 쓸 수 있어요.
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className={cn('text-text-secondary shrink-0 cursor-pointer rounded-sm', FOCUS_RING)}
          >
            <Icon name="close" size={20} />
          </button>
        </div>

        <ol className="flex flex-col gap-3">
          {STEPS.map((step, index) => (
            <li key={step.target} className="flex items-center gap-3">
              <span
                aria-hidden
                className="bg-background-brand-subtle text-text-brand text-label-lg flex size-7 shrink-0 items-center justify-center rounded-full"
              >
                {index + 1}
              </span>
              <p className="text-body-md text-text-secondary min-w-0 flex-1">
                {step.lead} <span className="text-label-lg text-text-default">{step.target}</span>
                를 누르세요.
              </p>
              <span className="text-text-brand shrink-0">
                <Icon name={step.icon} size={20} />
              </span>
            </li>
          ))}
        </ol>
      </BottomSheet>
    </ModalOverlay>
  )
}
