'use client'

import Image from 'next/image'

import { cn } from '@/design-system/cn'
import { Icon } from '@/design-system/Icon'
import { FOCUS_RING } from '@/design-system/components/focus'

import { InstallGuideSheet } from './InstallGuideSheet'
import { useInstall, type InstallPlatform } from './use-install'

/**
 * 하단 고정 띠배너의 위치.
 *
 * 화면마다 하단 탭바가 있기도 없기도 하다 (PageShell 의 `tabBar`, 로그인 화면은
 * PageShell 자체를 안 쓴다). 배너는 root layout 에 있어서 그 사정을 모르므로,
 * 탭바가 실제로 DOM 에 있는지를 CSS 로 물어보고 그만큼(56px) 올라간다.
 *
 * 이 방식을 쓴 이유는, 배너를 화면마다 심으면 새 화면이 생길 때마다 빠뜨리기 때문이다.
 *
 * 올려 주는 규칙을 `max-md:` 안에 가둔 것은 우선순위 때문이다. `body:has(...) .배너` 는
 * `md:` 한 겹보다 특정도가 높아서, md 에서 되돌리려면 !important 로 이겨야 한다.
 * 아예 md 미만에서만 규칙이 존재하게 하면 싸울 일이 없다 —
 * md 부터는 탭바가 상단 헤더로 바뀌니 배너는 그냥 바닥에 붙는다.
 */
const ABOVE_TAB_BAR = 'bottom-0 max-md:[body:has([data-nav=bottom])_&]:bottom-14'

const COPY: Record<InstallPlatform, { action: string; hint: string }> = {
  android: { action: '설치', hint: '앱처럼 바로 열어 볼 수 있어요' },
  // iOS 는 눌러도 바로 설치되지 않고 안내 시트가 열린다. 라벨이 그 사실을 말해야 한다.
  ios: { action: '설치 방법', hint: '홈 화면에 추가하면 앱처럼 열려요' },
}

export type InstallBannerStripProps = {
  platform: InstallPlatform
  onInstall: () => void
  onDismiss: () => void
}

/**
 * 띠배너 본체. design.pen 에 없는 화면이고, 지시대로 디자인 시스템 컴포넌트를
 * 조합하지 않고 여기서 직접 만든다. 색·타이포·라운드는 semantic 토큰만 쓴다.
 *
 * 상태를 안 가지는 이유는 스토리에서 두 플랫폼을 그대로 세워 보기 위해서다.
 * 브라우저를 만지는 쪽은 InstallBanner 가 맡는다.
 */
export function InstallBannerStrip({ platform, onInstall, onDismiss }: InstallBannerStripProps) {
  const copy = COPY[platform]

  return (
    <div
      role="region"
      aria-label="앱 설치 안내"
      data-pwa="install-banner"
      data-platform={platform}
      className={cn(
        // 탭바(z-10)와 FAB 위에 오되 시트(z-50) 아래에 있어야 한다.
        'bg-background-surface border-border-subtle fixed inset-x-0 z-20 border-t',
        ABOVE_TAB_BAR,
      )}
    >
      <div className="mx-auto flex w-full max-w-320 items-center gap-3 px-4 py-3 md:px-6">
        <Image
          src="/icons/icon-192.png"
          alt=""
          width={40}
          height={40}
          className="size-10 shrink-0"
        />

        <div className="min-w-0 flex-1">
          <p className="text-label-lg text-text-default truncate">구로 한 바퀴 앱으로 보기</p>
          <p className="text-label-md text-text-secondary truncate">{copy.hint}</p>
        </div>

        <button
          type="button"
          onClick={onInstall}
          className={cn(
            'bg-background-brand text-text-on-brand text-label-lg rounded-control',
            'inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 px-3',
            FOCUS_RING,
          )}
        >
          <Icon name="arrow-down" size={16} />
          {copy.action}
        </button>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="설치 안내 닫기"
          className={cn(
            'text-text-tertiary -mr-1 shrink-0 cursor-pointer rounded-sm p-1',
            FOCUS_RING,
          )}
        >
          <Icon name="close" size={20} />
        </button>
      </div>
    </div>
  )
}

/**
 * 앱에 실제로 붙는 배너. root layout 이 항상 그리고, 띄울지 말지는 useInstall 이 정한다.
 * 설치 완료·이미 설치됨·최근에 닫음·인앱 브라우저면 아무것도 렌더하지 않는다.
 */
export function InstallBanner() {
  const { platform, install, dismiss, guideOpen, closeGuide } = useInstall()

  if (!platform) return null

  return (
    <>
      <InstallBannerStrip platform={platform} onInstall={install} onDismiss={dismiss} />
      {guideOpen ? <InstallGuideSheet onClose={closeGuide} /> : null}
    </>
  )
}
