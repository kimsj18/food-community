'use client'

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'

/**
 * 설치 배너를 띄울 방식. null 이면 배너를 아예 그리지 않는다.
 *
 * 두 플랫폼의 설치 경로가 근본적으로 다르다.
 * - android: 브라우저가 beforeinstallprompt 를 준다. 그걸 붙잡아 뒀다가 누를 때 터뜨리면 한 번에 설치된다.
 *   (데스크톱 크롬도 같은 이벤트를 준다. 이름은 android 지만 뜻은 "브라우저가 대신 설치해 주는 경우"다.)
 * - ios: 그런 API 가 없다. 사용자가 공유 시트에서 직접 추가해야 해서 배너는 안내만 연다.
 */
export type InstallPlatform = 'android' | 'ios'

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

/** 닫기를 누른 시각. 이만큼 지나면 다시 보여준다. */
const DISMISS_KEY = 'pwa-install-dismissed-at'
const DISMISS_DAYS = 7

/**
 * 서버와 하이드레이션 렌더에서 false, 그 뒤 한 번 true 가 된다.
 *
 * 배너를 띄울지는 UA·display-mode·localStorage 로만 알 수 있는데 셋 다 브라우저에만
 * 있다. 서버에서 미리 그렸다가는 하이드레이션이 어긋나므로, 판단을 이 플래그 뒤로 미룬다.
 * (effect 에서 setState 하는 대신 이걸 쓰는 이유는 그 방식이 렌더를 한 번 더 유발해서다.)
 */
const useHydrated = () =>
  useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  )

/**
 * 이미 홈 화면에서 열린 상태인지.
 * display-mode 가 표준이고, navigator.standalone 은 그걸 지원하지 않는 구형 iOS 용이다.
 */
function isInstalled() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  )
}

function isIos() {
  const ua = navigator.userAgent
  // iPadOS 13+ 는 자신을 Macintosh 라고 말한다. 터치 지원 여부로만 구분된다.
  return /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
}

/**
 * 카카오톡·네이버·인스타그램 등에서 링크를 눌러 열린 인앱 브라우저인지.
 *
 * 여기서는 홈 화면 추가 자체가 불가능하다. 안내를 띄우면 사용자가 없는 버튼을 찾게 되므로
 * 배너를 접는다. (한국에서는 첫 방문의 상당수가 이 경로다.)
 */
function isInAppBrowser() {
  return /KAKAOTALK|NAVER|Instagram|FBAN|FBAV|Line\//i.test(navigator.userAgent)
}

function dismissedRecently() {
  const at = Number(localStorage.getItem(DISMISS_KEY))
  if (!at) return false
  return Date.now() - at < DISMISS_DAYS * 24 * 60 * 60 * 1000
}

/** 설치 배너의 상태와 동작. */
export function useInstall() {
  const hydrated = useHydrated()
  const [prompt, setPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [hidden, setHidden] = useState(false)
  const [guideOpen, setGuideOpen] = useState(false)

  useEffect(() => {
    const onBeforeInstallPrompt = (event: Event) => {
      // 막지 않으면 크롬이 자기 미니 인포바를 띄워서 배너와 두 겹이 된다.
      event.preventDefault()
      setPrompt(event as BeforeInstallPromptEvent)
    }

    const onInstalled = () => {
      setHidden(true)
      setGuideOpen(false)
    }

    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  /**
   * 안드로이드 조건을 코드로 다시 판정하지 않는다. 설치 가능 여부(이미 설치됨, 조건 미달,
   * 지원 안 함)를 아는 것은 브라우저뿐이라, 이벤트가 왔다는 사실만 근거로 삼는다.
   */
  const platform: InstallPlatform | null = (() => {
    if (!hydrated || hidden) return null
    if (isInstalled() || isInAppBrowser() || dismissedRecently()) return null
    if (prompt) return 'android'
    return isIos() ? 'ios' : null
  })()

  const install = useCallback(async () => {
    if (!prompt) {
      // iOS. 코드로 설치를 시작할 방법이 없어서 안내를 연다.
      setGuideOpen(true)
      return
    }

    await prompt.prompt()
    await prompt.userChoice
    // 결과와 무관하게 배너를 접는다. 이 이벤트는 한 번만 쓸 수 있어서, 남겨 두면
    // 다음 클릭이 아무 반응 없는 버튼이 된다. 거절했다면 다음 방문에 다시 온다.
    setPrompt(null)
    setHidden(true)
  }, [prompt])

  const dismiss = useCallback(() => {
    localStorage.setItem(DISMISS_KEY, String(Date.now()))
    setHidden(true)
    setGuideOpen(false)
  }, [])

  return {
    platform,
    install,
    dismiss,
    guideOpen,
    closeGuide: useCallback(() => setGuideOpen(false), []),
  }
}
