/** PWA 에셋 생성의 입력값. generate-pwa-assets.mjs 가 이 파일만 읽는다. */

import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

/**
 * 색은 앱과 한 곳에서 관리한다. 스플래시 이미지의 바탕색이 manifest 의
 * background_color 와 어긋나면 스플래시에서 앱으로 넘어갈 때 색이 한 번 튄다.
 * 그래서 값을 여기 복사해 두지 않고 src/app/_pwa/theme.ts 에서 읽는다.
 */
function themeToken(name) {
  const source = readFileSync(
    path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src/app/_pwa/theme.ts'),
    'utf8',
  )
  const found = source.match(new RegExp(`export const ${name} = '(#[0-9a-f]{6})'`))
  if (!found) throw new Error(`src/app/_pwa/theme.ts 에서 ${name} 을 못 찾았다.`)
  return found[1]
}

/** 스플래시 바탕이자 body 배경. */
export const BACKGROUND = themeToken('PWA_BACKGROUND')

/** 주소창·상태바 색. */
export const THEME = themeToken('PWA_THEME')

/**
 * 로고 원본. 1024×1024 래스터이고 마크(핀) + 워드마크가 가로로 붙은 락업이다.
 * 앱 아이콘은 정사각이라 마크만 잘라 쓴다 — 잘라낼 위치는 알파 프로파일로 찾는다.
 */
export const SOURCE = 'logo.png'

/**
 * iOS 스플래시(apple-touch-startup-image)는 기기 해상도가 정확히 맞는 이미지가
 * 있을 때만 뜬다. 하나라도 어긋나면 그 기기는 흰 화면으로 시작한다.
 * CSS px 기준 device-width/height 와 dpr 조합이고, 세로·가로 두 벌을 만든다.
 *
 * 414×896 이 dpr 2 와 3 에 모두 있는 것은 오타가 아니다 (XR/11 은 2, XS Max/11 Pro Max 는 3).
 * 미디어쿼리의 -webkit-device-pixel-ratio 가 둘을 갈라 준다.
 */
export const IOS_DEVICES = [
  { w: 440, h: 956, dpr: 3, name: 'iPhone 16 Pro Max' },
  { w: 430, h: 932, dpr: 3, name: 'iPhone 16 Plus / 15 Pro Max' },
  { w: 428, h: 926, dpr: 3, name: 'iPhone 14 Plus / 13 Pro Max' },
  { w: 414, h: 896, dpr: 3, name: 'iPhone 11 Pro Max / XS Max' },
  { w: 414, h: 896, dpr: 2, name: 'iPhone 11 / XR' },
  { w: 414, h: 736, dpr: 3, name: 'iPhone 8 Plus / 7 Plus' },
  { w: 402, h: 874, dpr: 3, name: 'iPhone 16 Pro' },
  { w: 393, h: 852, dpr: 3, name: 'iPhone 16 / 15 Pro / 14 Pro' },
  { w: 390, h: 844, dpr: 3, name: 'iPhone 14 / 13 / 12' },
  { w: 375, h: 812, dpr: 3, name: 'iPhone 13 mini / 12 mini / X' },
  { w: 375, h: 667, dpr: 2, name: 'iPhone SE 3 / 8 / 7' },
  { w: 320, h: 568, dpr: 2, name: 'iPhone SE 1' },
  { w: 1024, h: 1366, dpr: 2, name: 'iPad Pro 12.9' },
  { w: 834, h: 1194, dpr: 2, name: 'iPad Pro 11' },
  { w: 834, h: 1112, dpr: 2, name: 'iPad Pro 10.5' },
  { w: 820, h: 1180, dpr: 2, name: 'iPad Air 10.9' },
  { w: 810, h: 1080, dpr: 2, name: 'iPad 10.2' },
  { w: 768, h: 1024, dpr: 2, name: 'iPad 9.7' },
  { w: 744, h: 1133, dpr: 2, name: 'iPad mini 8.3' },
]
