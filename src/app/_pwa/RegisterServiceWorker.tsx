'use client'

import { useEffect } from 'react'

/**
 * public/sw.js 를 등록한다. 화면에는 아무것도 그리지 않는다.
 *
 * 오프라인을 안 하는데 워커를 두는 이유는 public/sw.js 주석에 적어 뒀다 — 요약하면
 * Chrome 이 fetch 핸들러를 가진 워커를 요구해서다. 등록에 실패해도 앱은 그대로 돌고
 * 안드로이드에서 설치 버튼만 안 뜬다. 그래서 사용자에게 오류를 보여주지 않는다.
 */
export function RegisterServiceWorker() {
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return

    // dev 서버에서 등록해 두면 HMR 로 갈아끼운 코드 위에 죽은 워커가 남아 원인 찾기 어려운
    // 캐시 문제를 만든다. 설치 조건은 어차피 배포본에서만 확인할 수 있다.
    if (process.env.NODE_ENV !== 'production') return

    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch((error) => {
      console.warn('[pwa] 서비스 워커 등록 실패 — 설치 배너가 안 뜰 수 있다.', error)
    })
  }, [])

  return null
}
