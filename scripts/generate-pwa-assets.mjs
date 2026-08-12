#!/usr/bin/env node
/**
 * logo.png 하나에서 PWA 에셋 전부를 만든다. `npm run pwa:assets`
 *
 * 원본은 마크(핀) + 워드마크가 가로로 붙은 1024 정사각 래스터이고, 배경이 투명이
 * 아니라 옅은 미색(#f7f9f3)으로 칠해져 있다. 앱 아이콘·파비콘은 정사각이라
 * 워드마크가 들어가면 16px 에서 뭉개지므로, 이 스크립트는 두 가지를 한다.
 *
 *   1. 미색 배경을 알파로 바꾼다 (파비콘 뒤에 흰 판이 생기지 않게 한다).
 *   2. 알파 프로파일에서 마크와 워드마크 사이의 빈 열을 찾아 마크만 잘라낸다.
 *
 * 좌표를 손으로 박지 않는 이유는 로고가 바뀌어도 다시 돌리면 되게 하기 위해서다.
 *
 * 출력물은 전부 생성물이다. 손으로 고치지 말고 원본을 갈아끼운 뒤 이 스크립트를 다시 돌린다.
 *   public/icons/*            manifest 아이콘 (any / maskable)
 *   public/splash/*           iOS apple-touch-startup-image
 *   src/app/favicon.ico       파비콘 16·32·48 (투명)
 *   src/app/apple-icon.png    iOS 홈 화면 아이콘 (투명 금지 — iOS 가 검게 칠한다)
 *   src/app/_pwa/apple-splash.generated.ts  스플래시 링크 목록
 */

import { mkdir, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import sharp from 'sharp'

import { BACKGROUND, IOS_DEVICES, SOURCE, THEME } from './pwa-assets.config.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const at = (...parts) => path.join(ROOT, ...parts)

/* ---------------------------------------------------------------- 배경 제거 */

/**
 * 배경색 위에 그려진 로고에서 알파를 복원한다.
 *
 * 로고는 사실상 2색이다. 그래서 픽셀을 배경→전경 축에 정사영하면 그 위치가
 * 곧 알파가 된다 (px = bg*(1-a) + fg*a 를 a 에 대해 푼 것). 안티에일리어싱된
 * 경계 픽셀까지 매끄럽게 살아나서, 임계값으로 자를 때 생기는 계단이 없다.
 *
 * 색은 되살린다(언매팅). 그러지 않고 원본 RGB 를 그대로 두면 경계 픽셀에 섞여
 * 있던 미색이 남아서, 어두운 배경 위에 얹었을 때 흰 테두리로 보인다.
 */
function unmatte({ data, info }) {
  const { width, height } = info

  const background = borderMedian(data, width, height)
  const foreground = darkestCluster(data, background)
  const axis = foreground.map((c, i) => c - background[i])
  const axisLengthSq = axis.reduce((sum, c) => sum + c * c, 0)

  const out = Buffer.alloc(width * height * 4)
  for (let i = 0; i < width * height; i += 1) {
    const o = i * 4
    const dot =
      (data[o] - background[0]) * axis[0] +
      (data[o + 1] - background[1]) * axis[1] +
      (data[o + 2] - background[2]) * axis[2]
    const alpha = Math.min(1, Math.max(0, dot / axisLengthSq))

    if (alpha < 0.02) continue // 완전한 배경

    for (let c = 0; c < 3; c += 1) {
      // 알파가 낮은 경계 픽셀은 나눗셈이 노이즈를 증폭시킨다. 어차피 거의 전경색이라 그대로 쓴다.
      out[o + c] =
        alpha < 0.6
          ? foreground[c]
          : clamp8((data[o + c] - background[c] * (1 - alpha)) / alpha)
    }
    out[o + 3] = Math.round(alpha * 255)
  }

  return { data: out, width, height, background, foreground }
}

const clamp8 = (v) => Math.min(255, Math.max(0, Math.round(v)))

/** 테두리 1px 의 중앙값. 로고가 화면 끝까지 닿지 않는 한 이게 배경색이다. */
function borderMedian(data, width, height) {
  const samples = [[], [], []]
  const push = (x, y) => {
    const o = (y * width + x) * 4
    for (let c = 0; c < 3; c += 1) samples[c].push(data[o + c])
  }
  for (let x = 0; x < width; x += 1) {
    push(x, 0)
    push(x, height - 1)
  }
  for (let y = 0; y < height; y += 1) {
    push(0, y)
    push(width - 1, y)
  }
  return samples.map(median)
}

/** 배경에서 가장 먼 픽셀들(= 잉크)의 중앙값. 로고의 실제 잉크 색이다. */
function darkestCluster(data, background) {
  const distanceOf = (o) => {
    let sum = 0
    for (let c = 0; c < 3; c += 1) sum += (data[o + c] - background[c]) ** 2
    return sum
  }

  let max = 0
  for (let o = 0; o < data.length; o += 4) max = Math.max(max, distanceOf(o))

  const cutoff = max * 0.81 // 축의 90% 지점부터를 순수 잉크로 본다
  const samples = [[], [], []]
  for (let o = 0; o < data.length; o += 4) {
    if (distanceOf(o) < cutoff) continue
    for (let c = 0; c < 3; c += 1) samples[c].push(data[o + c])
  }
  return samples.map(median)
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b)
  return sorted[sorted.length >> 1]
}

/* -------------------------------------------------------------- 마크 잘라내기 */

/**
 * 알파의 열 프로파일에서 잉크가 끊기는 구간을 찾아 락업을 덩어리로 쪼갠다.
 * 왼쪽 첫 덩어리가 마크(핀), 그 뒤가 워드마크다.
 */
function splitLockup({ data, width, height }, minGap = Math.round(width * 0.02)) {
  const columns = new Float64Array(width)
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) columns[x] += data[(y * width + x) * 4 + 3]
  }

  const peak = Math.max(...columns)
  const inked = (x) => columns[x] > peak * 0.005

  const groups = []
  let start = null
  let gap = 0
  for (let x = 0; x < width; x += 1) {
    if (inked(x)) {
      if (start === null) start = x - gap > 0 ? x : 0
      gap = 0
      continue
    }
    if (start === null) continue
    gap += 1
    if (gap >= minGap) {
      groups.push({ left: start, right: x - gap })
      start = null
      gap = 0
    }
  }
  if (start !== null) groups.push({ left: start, right: width - 1 })

  if (groups.length === 0) throw new Error('로고에서 잉크를 못 찾았다. SOURCE 를 확인할 것.')
  return groups
}

/** 주어진 열 범위 안에서 잉크의 상하 경계를 찾는다. */
function rowBounds({ data, width, height }, { left, right }) {
  let top = null
  let bottom = null
  for (let y = 0; y < height; y += 1) {
    let inked = false
    for (let x = left; x <= right; x += 1) {
      if (data[(y * width + x) * 4 + 3] > 2) {
        inked = true
        break
      }
    }
    if (!inked) continue
    if (top === null) top = y
    bottom = y
  }
  return { top, bottom }
}

/* ------------------------------------------------------------------ 합성 */

/**
 * 마크를 정사각 캔버스 가운데에 얹는다.
 *
 * @param scale 마크의 긴 변이 캔버스에서 차지할 비율.
 *   maskable 은 0.6 — Android 가 아이콘을 원·스퀘어클 등 임의 모양으로 잘라내는데,
 *   안전 영역이 가운데 지름 80% 원이라 그 안에 들어가야 한다.
 * @param background null 이면 투명.
 */
async function square(mark, size, { scale, background = null }) {
  const inner = Math.round(size * scale)
  const resized = await sharp(mark)
    .resize(inner, inner, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .toBuffer()

  return sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: background ?? { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([{ input: resized, gravity: 'centre' }])
    .png()
    .toBuffer()
}

/* -------------------------------------------------------------------- ICO */

/**
 * PNG 를 담은 .ico 컨테이너. sharp 가 ico 를 못 써서 직접 만든다.
 * PNG 를 그대로 품는 형식은 Vista 이후 윈도우와 모든 현행 브라우저가 읽고,
 * BMP 방식과 달리 알파가 그대로 살아 있다 (= 파비콘 뒤에 흰 판이 없다).
 */
function encodeIco(images) {
  const header = Buffer.alloc(6)
  header.writeUInt16LE(0, 0) // reserved
  header.writeUInt16LE(1, 2) // type: icon
  header.writeUInt16LE(images.length, 4)

  const directory = Buffer.alloc(16 * images.length)
  let offset = header.length + directory.length

  images.forEach(({ size, png }, i) => {
    const e = i * 16
    directory.writeUInt8(size >= 256 ? 0 : size, e) // 0 == 256
    directory.writeUInt8(size >= 256 ? 0 : size, e + 1)
    directory.writeUInt8(0, e + 2) // 팔레트 없음
    directory.writeUInt8(0, e + 3) // reserved
    directory.writeUInt16LE(1, e + 4) // color planes
    directory.writeUInt16LE(32, e + 6) // bits per pixel
    directory.writeUInt32LE(png.length, e + 8)
    directory.writeUInt32LE(offset, e + 12)
    offset += png.length
  })

  return Buffer.concat([header, directory, ...images.map((image) => image.png)])
}

/* ------------------------------------------------------------------ 스플래시 */

const mediaQuery = ({ w, h, dpr }, orientation) =>
  `(device-width: ${w}px) and (device-height: ${h}px) and ` +
  `(-webkit-device-pixel-ratio: ${dpr}) and (orientation: ${orientation})`

/* -------------------------------------------------------------------- main */

const log = (...args) => console.log(' ', ...args)

const raw = await sharp(at(SOURCE))
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true })

const image = unmatte(raw)
const hex = (rgb) => '#' + rgb.map((c) => c.toString(16).padStart(2, '0')).join('')
log(`원본 ${SOURCE} ${image.width}×${image.height}`)
log(`배경 ${hex(image.background)} → 투명, 잉크 ${hex(image.foreground)}`)

const groups = splitLockup(image)
const [markColumns] = groups
const { top, bottom } = rowBounds(image, markColumns)
log(`락업 덩어리 ${groups.length}개 — 마크는 x ${markColumns.left}–${markColumns.right}`)

if (groups.length < 2) {
  log('⚠ 워드마크를 못 찾았다. 락업 전체를 마크로 쓴다 — 결과 아이콘을 눈으로 확인할 것.')
}

/** 여백을 완전히 턴 마크. 이후 모든 아이콘의 원본이다. */
const mark = await sharp(image.data, {
  raw: { width: image.width, height: image.height, channels: 4 },
})
  .extract({
    left: markColumns.left,
    top,
    width: markColumns.right - markColumns.left + 1,
    height: bottom - top + 1,
  })
  .png()
  .toBuffer()

await Promise.all([
  rm(at('public/icons'), { recursive: true, force: true }),
  rm(at('public/splash'), { recursive: true, force: true }),
])
await Promise.all([
  mkdir(at('public/icons'), { recursive: true }),
  mkdir(at('public/splash'), { recursive: true }),
  mkdir(at('src/app/_pwa'), { recursive: true }),
])

/* --- manifest 아이콘 ------------------------------------------------------ */

// any: 투명. 런처가 그대로 쓰므로 여백을 조금만 준다.
for (const size of [192, 512]) {
  await writeFile(at(`public/icons/icon-${size}.png`), await square(mark, size, { scale: 0.88 }))
}

// maskable: 잘려 나갈 것을 전제로 바탕을 깔고 안전 영역 안에 넣는다.
for (const size of [192, 512]) {
  await writeFile(
    at(`public/icons/icon-maskable-${size}.png`),
    await square(mark, size, { scale: 0.6, background: BACKGROUND }),
  )
}
log('public/icons/ — any 192·512, maskable 192·512')

/* --- 파비콘 --------------------------------------------------------------- */

// 배경을 깔지 않는다. 탭·북마크가 어떤 색이든 마크만 떠 있게 한다.
const favicon = []
for (const size of [16, 32, 48]) {
  favicon.push({ size, png: await square(mark, size, { scale: 0.92 }) })
}
await writeFile(at('src/app/favicon.ico'), encodeIco(favicon))
log('src/app/favicon.ico — 16·32·48, 배경 투명')

/* --- iOS 홈 화면 아이콘 ---------------------------------------------------- */

// iOS 는 apple-touch-icon 의 알파를 검정으로 채운다. 여기만 바탕을 깐다.
await writeFile(
  at('src/app/apple-icon.png'),
  await square(mark, 180, { scale: 0.72, background: BACKGROUND }),
)
log(`src/app/apple-icon.png — 180, 배경 ${BACKGROUND}`)

/* --- iOS 스플래시 ---------------------------------------------------------- */

const written = new Set()
const entries = []

for (const device of IOS_DEVICES) {
  for (const orientation of ['portrait', 'landscape']) {
    const width = (orientation === 'portrait' ? device.w : device.h) * device.dpr
    const height = (orientation === 'portrait' ? device.h : device.w) * device.dpr
    const file = `apple-splash-${width}x${height}.png`

    if (!written.has(file)) {
      written.add(file)
      // 마크는 짧은 변의 30%. Android 가 그리는 스플래시 아이콘 비율과 비슷하게 맞췄다.
      const logo = Math.round(Math.min(width, height) * 0.3)
      const canvas = sharp({
        create: { width, height, channels: 4, background: BACKGROUND },
      }).composite([
        { input: await sharp(mark).resize(logo, logo, { fit: 'inside' }).toBuffer(), gravity: 'centre' },
      ])
      // 단색 바탕 + 단색 로고라 실제로 쓰이는 색은 2개뿐이고, 나머지는 경계의 중간색이다.
      // 8색 팔레트로 줄여도 확대해서 봐야 차이를 알 수 있는 수준이고 장당 45KB → 5KB 가 된다.
      await writeFile(
        at('public/splash', file),
        await canvas.png({ palette: true, colors: 8, effort: 10 }).toBuffer(),
      )
    }

    entries.push({ url: `/splash/${file}`, media: mediaQuery(device, orientation), device: device.name })
  }
}
log(`public/splash/ — 이미지 ${written.size}장, 링크 ${entries.length}개`)

/* --- 스플래시 링크 목록 ----------------------------------------------------- */

const generated = `// 이 파일은 scripts/generate-pwa-assets.mjs 가 만든다. 손으로 고치지 말 것.
// 로고나 기기 목록을 바꿨으면 \`npm run pwa:assets\` 를 다시 돌린다.

/**
 * iOS 는 기기 해상도가 정확히 맞는 apple-touch-startup-image 가 있을 때만
 * 스플래시를 띄운다. 목록에 없는 기기는 흰 화면으로 시작한다.
 */
export const APPLE_SPLASH: { url: string; media: string }[] = [
${entries.map((e) => `  // ${e.device}\n  { url: '${e.url}', media: '${e.media}' },`).join('\n')}
]
`
await writeFile(at('src/app/_pwa/apple-splash.generated.ts'), generated)
log('src/app/_pwa/apple-splash.generated.ts')

log(`색은 src/app/_pwa/theme.ts 에서 읽었다 — 바탕 ${BACKGROUND} / 테마 ${THEME}`)
