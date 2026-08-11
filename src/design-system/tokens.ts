/**
 * design.pen 의 variables 를 그대로 옮긴 토큰 데이터.
 *
 * globals.css 의 @theme 이 실제 스타일 계약이고, 이 파일은 그 값을 문서화용으로
 * 구조화한 것이다. 둘 중 하나만 고치면 어긋나므로 항상 같이 갱신할 것.
 */

export const COLOR_SCALE_STEPS = [
  '50',
  '100',
  '200',
  '300',
  '400',
  '500',
  '600',
  '700',
  '800',
  '900',
  '950',
] as const

export type ColorStep = (typeof COLOR_SCALE_STEPS)[number]

export type ColorRamp = {
  /** design.pen 의 토큰 접두사. color-<name>-<step> */
  name: string
  description: string
  steps: Record<ColorStep, string>
}

export const COLOR_RAMPS: ColorRamp[] = [
  {
    name: 'brand',
    description: '브랜드 그린. 주요 액션과 선택 상태에 사용',
    steps: {
      '50': '#F3F6F1',
      '100': '#E4EBE0',
      '200': '#C9D8C2',
      '300': '#A5BD9B',
      '400': '#80A173',
      '500': '#5E7A52',
      '600': '#4B6342',
      '700': '#3C4E35',
      '800': '#313F2C',
      '900': '#293425',
      '950': '#141C12',
    },
  },
  {
    name: 'neutral',
    description: '따뜻한 톤의 뉴트럴. 배경·텍스트·보더의 기반',
    steps: {
      '50': '#FFFDF8',
      '100': '#F5F0E8',
      '200': '#E8E0D4',
      '300': '#D6CBBB',
      '400': '#B5A898',
      '500': '#8C7B6B',
      '600': '#706153',
      '700': '#574A3E',
      '800': '#3D2E1F',
      '900': '#2B2016',
      '950': '#1A120B',
    },
  },
  {
    name: 'success',
    description: '성공 상태',
    steps: {
      '50': '#F0FDF4',
      '100': '#DCFCE7',
      '200': '#BBF7D0',
      '300': '#86EFAC',
      '400': '#4ADE80',
      '500': '#16A34A',
      '600': '#15803D',
      '700': '#166534',
      '800': '#14532D',
      '900': '#134427',
      '950': '#052E16',
    },
  },
  {
    name: 'warning',
    description: '경고 상태',
    steps: {
      '50': '#FFFBEB',
      '100': '#FEF3C7',
      '200': '#FDE68A',
      '300': '#FCD34D',
      '400': '#FBBF24',
      '500': '#D97706',
      '600': '#B45309',
      '700': '#92400E',
      '800': '#783412',
      '900': '#652B12',
      '950': '#3B1506',
    },
  },
  {
    name: 'error',
    description: '오류·파괴적 액션. 브랜드 톤에 맞춘 테라코타 레드',
    steps: {
      '50': '#FDF3F1',
      '100': '#FCE4DF',
      '200': '#FACCC3',
      '300': '#F5A797',
      '400': '#EE7D67',
      '500': '#C25B4A',
      '600': '#B34434',
      '700': '#963729',
      '800': '#7C3126',
      '900': '#692D25',
      '950': '#381412',
    },
  },
  {
    name: 'info',
    description: '정보성 안내',
    steps: {
      '50': '#EFF6FF',
      '100': '#DBEAFE',
      '200': '#BFDBFE',
      '300': '#93C5FD',
      '400': '#60A5FA',
      '500': '#3B82F6',
      '600': '#2563EB',
      '700': '#1D4ED8',
      '800': '#1E40AF',
      '900': '#1E3A8A',
      '950': '#172554',
    },
  },
]

export type AlphaToken = { token: string; value: string; usage: string }

export const ALPHA_TOKENS: AlphaToken[] = [
  { token: 'color-brand-500-alpha-25', value: '#5E7A5240', usage: '브랜드 포커스 링/그림자' },
  { token: 'color-neutral-800-alpha-31', value: '#3D2E1F50', usage: '모달 오버레이' },
  { token: 'color-neutral-800-alpha-6', value: '#3D2E1F10', usage: '기본 그림자' },
  { token: 'color-white-alpha-38', value: '#FFFFFF60', usage: '비활성 인디케이터' },
  { token: 'color-transparent', value: '#00000000', usage: '투명' },
]

export type SemanticToken = {
  /** design.pen 의 토큰 이름 */
  token: string
  /** design.pen 에서 이 토큰이 가리키는 대상 */
  reference: string
  /** 최종 해석된 hex */
  value: string
  /** Tailwind 유틸리티 접미사. bg-/text-/border- 앞에 붙여 사용 */
  utility: string
  note?: string
}

export type SemanticGroup = {
  name: string
  description: string
  /** 이 그룹을 쓸 때 기본이 되는 Tailwind 유틸리티 접두사 */
  prefix: string
  tokens: SemanticToken[]
}

export const SEMANTIC_GROUPS: SemanticGroup[] = [
  {
    name: 'background',
    description: '면(surface)과 상태 배경',
    prefix: 'bg-',
    tokens: [
      { token: 'color-background-brand', reference: 'color-brand-500', value: '#5E7A52', utility: 'background-brand' },
      { token: 'color-background-brand-subtle', reference: 'color-brand-50', value: '#F3F6F1', utility: 'background-brand-subtle' },
      { token: 'color-background-default', reference: 'color-neutral-100', value: '#F5F0E8', utility: 'background-default' },
      { token: 'color-background-surface', reference: 'color-neutral-50', value: '#FFFDF8', utility: 'background-surface' },
      { token: 'color-background-muted', reference: 'color-neutral-200', value: '#E8E0D4', utility: 'background-muted' },
      { token: 'color-background-disabled', reference: 'color-neutral-200', value: '#E8E0D4', utility: 'background-disabled' },
      { token: 'color-background-overlay', reference: 'color-neutral-800-alpha-31', value: '#3D2E1F50', utility: 'background-overlay' },
      { token: 'color-background-success', reference: 'color-success-50', value: '#F0FDF4', utility: 'background-success' },
      { token: 'color-background-warning', reference: 'color-warning-50', value: '#FFFBEB', utility: 'background-warning' },
      { token: 'color-background-info', reference: 'color-info-50', value: '#EFF6FF', utility: 'background-info' },
      {
        token: 'color-background-error',
        reference: 'd-error',
        value: '#FF6B6B',
        utility: 'background-error',
        note: '다른 status 배경은 모두 *-50 인데 이 토큰만 다크 테마 토큰을 참조한다. design.pen 확인 필요',
      },
    ],
  },
  {
    name: 'text',
    description: '텍스트와 아이콘 전경색',
    prefix: 'text-',
    tokens: [
      { token: 'color-text-default', reference: 'color-neutral-800', value: '#3D2E1F', utility: 'text-default' },
      { token: 'color-text-secondary', reference: 'color-neutral-500', value: '#8C7B6B', utility: 'text-secondary' },
      { token: 'color-text-tertiary', reference: 'color-neutral-400', value: '#B5A898', utility: 'text-tertiary' },
      { token: 'color-text-disabled', reference: 'color-neutral-400', value: '#B5A898', utility: 'text-disabled' },
      { token: 'color-text-brand', reference: 'color-brand-500', value: '#5E7A52', utility: 'text-brand' },
      { token: 'color-text-on-brand', reference: 'color-neutral-50', value: '#FFFDF8', utility: 'text-on-brand' },
      { token: 'color-text-on-error', reference: 'color-neutral-50', value: '#FFFDF8', utility: 'text-on-error' },
      { token: 'color-text-success', reference: 'color-success-600', value: '#15803D', utility: 'text-success' },
      { token: 'color-text-warning', reference: 'color-warning-600', value: '#B45309', utility: 'text-warning' },
      { token: 'color-text-error', reference: 'color-error-500', value: '#C25B4A', utility: 'text-error' },
      { token: 'color-text-info', reference: 'color-info-600', value: '#2563EB', utility: 'text-info' },
    ],
  },
  {
    name: 'border',
    description: '보더와 구분선',
    prefix: 'border-',
    tokens: [
      { token: 'color-border-brand', reference: 'color-brand-500', value: '#5E7A52', utility: 'border-brand' },
      { token: 'color-border-default', reference: 'color-neutral-300', value: '#D6CBBB', utility: 'border-default' },
      { token: 'color-border-subtle', reference: 'color-neutral-200', value: '#E8E0D4', utility: 'border-subtle' },
      { token: 'color-border-disabled', reference: 'color-neutral-300', value: '#D6CBBB', utility: 'border-disabled' },
      { token: 'color-border-success', reference: 'color-success-500', value: '#16A34A', utility: 'border-success' },
      { token: 'color-border-warning', reference: 'color-warning-500', value: '#D97706', utility: 'border-warning' },
      { token: 'color-border-error', reference: 'color-error-500', value: '#C25B4A', utility: 'border-error' },
      { token: 'color-border-info', reference: 'color-info-500', value: '#3B82F6', utility: 'border-info' },
    ],
  },
  {
    name: 'shadow / indicator',
    description: '그림자와 인디케이터',
    prefix: '',
    tokens: [
      { token: 'color-shadow-default', reference: 'color-neutral-800-alpha-6', value: '#3D2E1F10', utility: 'shadow-default' },
      { token: 'color-shadow-brand', reference: 'color-brand-500-alpha-25', value: '#5E7A5240', utility: 'shadow-brand' },
      { token: 'color-indicator-inactive', reference: 'color-white-alpha-38', value: '#FFFFFF60', utility: 'indicator-inactive' },
    ],
  },
]

/* ------------------------------------------------------------ 토큰 조회 */

const SEMANTIC_INDEX = new Map(
  SEMANTIC_GROUPS.flatMap((group) => group.tokens.map((token) => [token.token, token.value])),
)

const RAMP_INDEX = new Map(COLOR_RAMPS.map((ramp) => [ramp.name, ramp.steps]))

/**
 * design.pen 의 토큰 이름을 문서화된 hex 로 바꾼다.
 * semantic → alpha → primitive 램프 순으로 찾는다.
 */
export function tokenHex(token: string): string {
  const semantic = SEMANTIC_INDEX.get(token)
  if (semantic) return semantic

  const alpha = ALPHA_TOKENS.find((entry) => entry.token === token)
  if (alpha) return alpha.value

  const ramp = /^color-([a-z]+)-(50|[1-9]50|[1-9]00)$/.exec(token)
  const step = ramp && RAMP_INDEX.get(ramp[1])?.[ramp[2] as ColorStep]
  if (step) return step

  throw new Error(`알 수 없는 토큰: ${token}`)
}

/** getComputedStyle 이 돌려주는 형식(`rgb(r, g, b)`)으로 변환한다. 알파는 무시한다. */
export function hexToRgb(hex: string): string {
  const int = Number.parseInt(hex.slice(1, 7), 16)
  return `rgb(${(int >> 16) & 255}, ${(int >> 8) & 255}, ${int & 255})`
}

/** 토큰 이름을 바로 computed style 비교용 문자열로. 계약 테스트에서 쓴다. */
export function tokenRgb(token: string): string {
  return hexToRgb(tokenHex(token))
}

/* ---------------------------------------------------------------- 타이포 */

export const FONT_FAMILY = 'Pretendard Variable'

export const FONT_SIZE_RAMP = [
  { token: 'font-size-100', px: 12 },
  { token: 'font-size-200', px: 14 },
  { token: 'font-size-300', px: 16 },
  { token: 'font-size-400', px: 20 },
  { token: 'font-size-500', px: 24 },
  { token: 'font-size-600', px: 28 },
  { token: 'font-size-700', px: 32 },
  { token: 'font-size-800', px: 36 },
  { token: 'font-size-900', px: 40, note: '토큰만 정의됨. 타입 래더에서는 아직 미사용' },
] as const

export const FONT_WEIGHTS = [
  { token: 'font-weight-regular', value: 400 },
  { token: 'font-weight-semibold', value: 600 },
  { token: 'font-weight-bold', value: 700 },
] as const

export const LINE_HEIGHTS = [
  { token: 'font-line-height-tight', value: 1.2, utility: 'leading-tight' },
  { token: 'font-line-height-normal', value: 1.4, utility: 'leading-normal' },
] as const

export type TypeStyle = {
  /** design.pen 컴포넌트 이름이자 Tailwind 유틸리티 이름 (text-<name>) */
  name: string
  sizeToken: string
  sizePx: number
  weightToken: string
  weight: number
  lineHeightToken: string
  lineHeight: number
  /** 전 단계 공통 -2% */
  letterSpacing: string
  usage: string
}

const style = (
  name: string,
  sizePx: number,
  weight: 400 | 600 | 700,
  lineHeight: 1.2 | 1.4,
  usage: string,
): TypeStyle => ({
  name,
  sizeToken: `font-size-${{ 12: 100, 14: 200, 16: 300, 20: 400, 24: 500, 28: 600, 32: 700, 36: 800, 40: 900 }[sizePx]}`,
  sizePx,
  weightToken: `font-weight-${{ 400: 'regular', 600: 'semibold', 700: 'bold' }[weight]}`,
  weight,
  lineHeightToken: lineHeight === 1.2 ? 'font-line-height-tight' : 'font-line-height-normal',
  lineHeight,
  letterSpacing: '-0.02em',
  usage,
})

export const TYPE_SCALE: TypeStyle[] = [
  style('display-lg', 36, 700, 1.2, '랜딩 히어로 타이틀'),
  style('display-md', 32, 700, 1.2, '주요 페이지 타이틀'),
  style('display-sm', 28, 700, 1.2, '보조 페이지 타이틀'),
  style('heading-lg', 24, 700, 1.2, '섹션 헤딩'),
  style('heading-md', 20, 700, 1.2, '서브섹션 헤딩'),
  style('heading-sm', 16, 600, 1.2, '카드·리스트 제목'),
  style('body-lg', 16, 400, 1.4, '본문 기본'),
  style('body-md', 14, 400, 1.4, '보조 본문, 설명'),
  style('label-lg', 14, 600, 1.4, '버튼·폼 라벨'),
  style('label-md', 12, 400, 1.4, '캡션, 메타 정보'),
]

/* ------------------------------------------------------- 스페이싱 / 라운드 */

export const SPACING_TOKENS = [
  { token: 'spacing-8', px: 8, tailwind: 'p-2 / gap-2', usage: '칩 나열' },
  { token: 'spacing-12', px: 12, tailwind: 'p-3 / gap-3', usage: '리스트, 카드 갭' },
  { token: 'spacing-16', px: 16, tailwind: 'p-4 / gap-4', usage: '화면 좌우 마진, 카드 갭' },
  { token: 'spacing-20', px: 20, tailwind: 'p-5 / gap-5', usage: '' },
  { token: 'spacing-24', px: 24, tailwind: 'p-6 / gap-6', usage: '섹션 구분' },
  { token: 'spacing-32', px: 32, tailwind: 'p-8 / gap-8', usage: '큰 섹션 구분, 페이지 상하 여백' },
] as const

export const RADIUS_TOKENS = [
  { token: 'radius-sm', px: 8, utility: 'rounded-sm' },
  { token: 'radius-md', px: 12, utility: 'rounded-md' },
  { token: 'radius-lg', px: 16, utility: 'rounded-lg' },
  { token: 'radius-xl', px: 24, utility: 'rounded-xl' },
] as const

/**
 * design.pen 에 남아있지만 정식 DS 레이어가 아닌 토큰들.
 * w-* 는 07~09 프로토타입 화면이 쓰던 warm 팔레트로, 지금은 color-* 시맨틱
 * 레이어가 대체한다. d-* 는 다크 테마 후보값이지만 시맨틱 레이어에 연결되어
 * 있지 않아 이번 핸드오프 범위에서 제외했다.
 */
export const LEGACY_TOKEN_PREFIXES = [
  { prefix: 'w-*', count: 18, status: 'color-* 시맨틱 레이어로 대체됨' },
  { prefix: 'd-*', count: 17, status: '다크 테마 미연결 — 시맨틱 토큰에 테마 값이 없음' },
  { prefix: '(무접두)', count: 15, status: 'bg, surface, primary, text-primary 등 초기 프로토타입 잔여물' },
] as const
