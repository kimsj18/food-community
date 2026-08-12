import type { MetadataRoute } from 'next'

import { PWA_BACKGROUND, PWA_THEME } from './_pwa/theme'

/**
 * Android 는 이 파일 하나로 설치와 스플래시가 다 된다.
 * 홈 화면에서 앱을 열면 `name` + 512 아이콘 + `background_color` 로 스플래시를 직접 그린다.
 * 그래서 안드로이드용 스플래시 이미지는 따로 만들지 않는다 (iOS 는 그게 안 돼서 만든다 —
 * `_pwa/apple-splash.generated.ts` 참고).
 *
 * 아이콘은 두 벌이다.
 * - any: 배경이 투명한 마크. 브라우저가 그대로 쓴다.
 * - maskable: Android 런처가 원·스퀘어클 등 자기 모양대로 잘라내는 용도. 잘려도 남도록
 *   바탕을 깔고 안전 영역 안에 마크를 넣었다. 이게 없으면 런처가 투명 아이콘 뒤에
 *   흰 판을 깔아 버려서 다른 앱들 사이에서 혼자 튄다.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: '구로 한 바퀴',
    short_name: '구로한바퀴',
    description: '숨은 맛집을 찾아서',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    // orientation 은 정하지 않는다. 세로로 잠그면 지도를 가로로 넓게 보는 길이 막히는데,
    // 그건 제품 결정이라 여기서 임의로 내리지 않는다. iOS 스플래시도 가로 몫을 같이 만들어 뒀다.
    lang: 'ko',
    dir: 'ltr',
    background_color: PWA_BACKGROUND,
    theme_color: PWA_THEME,
    categories: ['food', 'lifestyle', 'travel'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      {
        src: '/icons/icon-maskable-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/icons/icon-maskable-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  }
}
