import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, within } from 'storybook/test'

import { expectStyle } from '@/design-system/components/story-ui'
import { tokenRgb } from '@/design-system/tokens'

import { atViewport } from '../../_components/story-viewports'
import { FEATURED_PROGRAM } from '../../_data/programs'
import { ProgramDetail } from './ProgramDetail'

const meta = {
  title: 'Screens/ProgramDetail',
  component: ProgramDetail,
  parameters: { layout: 'fullscreen' },
  tags: ['ai-generated'],
  args: { program: FEATURED_PROGRAM },
} satisfies Meta<typeof ProgramDetail>

export default meta

type Story = StoryObj<typeof meta>

export const Mobile: Story = { parameters: atViewport('mobile') }
export const Tablet: Story = { parameters: atViewport('tablet') }
export const Desktop: Story = { parameters: atViewport('desktop') }

/**
 * design.pen: `18 Banner Detail Page` 대조.
 *
 * Nav Bar("상품 상세") → Hero 240 → Product Content(배지·제목·설명·구분선·정보 3줄)
 * → Section Divider 8 → Price Section → Bottom Action(결제하기 48)
 */
export const MatchesDesign: Story = {
  parameters: atViewport('mobile'),
  play: async ({ canvas, canvasElement }) => {
    await expect(window.innerWidth).toBe(360)

    /* Nav Bar — 제목 "상품 상세", 우측 더보기는 시안에서 opacity 0 이라 없다 */
    const navBar = canvasElement.querySelector('main header')!
    await expectStyle(navBar, {
      height: '56px',
      backgroundColor: tokenRgb('color-background-surface'),
    })
    await expect(canvas.getByRole('heading', { name: '상품 상세', level: 1 })).toBeInTheDocument()
    await expect(canvas.getByRole('button', { name: '뒤로' })).toBeInTheDocument()
    await expect(canvas.queryByRole('button', { name: '더보기' })).toBeNull()

    /* Hero Image 240, 화면 폭을 꽉 채우고 잘라 채운다 */
    const hero = canvas.getByAltText(`${FEATURED_PROGRAM.title} 사진`)
    await expectStyle(hero, { objectFit: 'cover' })
    await expect(Math.round(hero.getBoundingClientRect().height)).toBe(240)
    await expect(Math.round(hero.getBoundingClientRect().width)).toBe(360)

    /* Status Badge — 성공 톤 */
    await expectStyle(canvas.getByText(FEATURED_PROGRAM.status), {
      backgroundColor: tokenRgb('color-border-success'),
      color: tokenRgb('color-text-on-brand'),
    })

    /* 제목 heading-lg(24/700) */
    await expectStyle(canvas.getByRole('heading', { name: FEATURED_PROGRAM.title }), {
      fontSize: '24px',
      fontWeight: '700',
      color: tokenRgb('color-text-default'),
    })

    /* 설명 body-md(14/400) text-secondary. 시안 lineHeight 1.6 은 타입 스타일 밖이라
       body-md 의 1.4 로 옮겼다 — DESIGN_FINDINGS 참고. */
    await expectStyle(canvas.getByText(FEATURED_PROGRAM.description), {
      fontSize: '14px',
      fontWeight: '400',
      color: tokenRgb('color-text-secondary'),
    })

    /* Info Section — 라벨 폭 32 고정, 아이콘은 text-brand. 값 3줄이 시안 문자열 그대로. */
    for (const [label, value] of [
      ['일시', FEATURED_PROGRAM.schedule],
      ['장소', FEATURED_PROGRAM.location],
      ['참여', `${FEATURED_PROGRAM.participants} / ${FEATURED_PROGRAM.capacity}명`],
    ]) {
      const term = canvas.getByText(label)
      await expectStyle(term, {
        width: '32px',
        fontSize: '14px',
        color: tokenRgb('color-text-secondary'),
      })
      await expectStyle(canvas.getByText(value), {
        fontSize: '14px',
        color: tokenRgb('color-text-default'),
      })
    }

    /* Section Divider — 선이 아니라 높이 8 의 띠다. 색은 border-subtle. */
    const band = canvas.getByTestId('section-divider')
    await expectStyle(band, {
      height: '8px',
      backgroundColor: tokenRgb('color-border-subtle'),
    })
    await expect(Math.round(band.getBoundingClientRect().width)).toBe(360)

    /* Price Section — 라벨 heading-sm, 값 heading-lg + 단위 body-md, 아래가 맞는다 */
    await expectStyle(canvas.getByRole('heading', { name: '참가비' }), {
      fontSize: '16px',
      fontWeight: '600',
    })
    const priceValue = canvas.getByText('15,000')
    await expectStyle(priceValue, { fontSize: '24px', fontWeight: '700' })
    await expectStyle(canvas.getByText('원'), {
      fontSize: '14px',
      color: tokenRgb('color-text-secondary'),
    })
    await expectStyle(priceValue.parentElement!, { alignItems: 'flex-end' })

    /* Bottom Action — Btn Primary 인스턴스가 height 48 로 덮어쓴다 */
    const pay = canvas.getByTestId('open-payment-sheet')
    await expectStyle(pay, {
      height: '48px',
      backgroundColor: tokenRgb('color-background-brand'),
      color: tokenRgb('color-text-on-brand'),
    })

    /* 상세 화면에는 Bottom Nav 가 없다(맛집 상세와 같다) */
    await expect(canvasElement.querySelector('[data-nav="bottom"]')).toBeNull()
  },
}

/**
 * design.pen: `18-1 Banner Detail + Sheet` 대조 — 결제하기를 누른 상태.
 *
 * Overlay + Payment Sheet(제목 · 요약 카드 4줄 · 확인 버튼 48)
 */
export const PaymentSheetOpen: Story = {
  parameters: atViewport('mobile'),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByTestId('open-payment-sheet'))

    /* Overlay — background-overlay 로 화면 전체를 덮는다 */
    const overlay = canvas.getByTestId('payment-sheet-overlay')
    await expectStyle(overlay, { backgroundColor: tokenRgb('color-background-overlay') })

    /* Sheet — 아래로 붙고 위 모서리만 16 으로 둥글다 */
    const sheet = canvas.getByRole('dialog', { name: '결제 확인' })
    await expectStyle(sheet, {
      backgroundColor: tokenRgb('color-background-surface'),
      borderTopLeftRadius: '16px',
      borderBottomLeftRadius: '0px',
    })
    await expect(Math.round(sheet.getBoundingClientRect().width)).toBe(360)
    await expect(Math.round(sheet.getBoundingClientRect().bottom)).toBe(window.innerHeight)

    /* 시트 뒤의 상세 화면이 같은 문자열(제목·"일시")을 그대로 갖고 있다.
       아래 조회는 전부 시트 안으로 좁힌다. */
    const inSheet = within(sheet)

    /* Sheet Title heading-sm */
    await expectStyle(inSheet.getByRole('heading', { name: '결제 확인' }), {
      fontSize: '16px',
      fontWeight: '600',
    })

    /* Summary Card — 시트 면보다 한 단계 어두운 background-default / radius 12 / gap 16 / pad 16 */
    const summary = inSheet.getByTestId('payment-summary')
    await expectStyle(summary, {
      backgroundColor: tokenRgb('color-background-default'),
      borderRadius: '12px',
      rowGap: '16px',
      paddingTop: '16px',
    })

    /* 4줄. 앞의 셋은 body-md ↔ body-md, 결제 금액만 값이 heading-sm + text-brand 다. */
    for (const [label, value] of [
      ['상품', FEATURED_PROGRAM.title],
      ['일시', FEATURED_PROGRAM.scheduleShort],
      ['참여자', `${FEATURED_PROGRAM.participants} / ${FEATURED_PROGRAM.capacity}명`],
    ]) {
      await expectStyle(inSheet.getByText(label), {
        fontSize: '14px',
        color: tokenRgb('color-text-secondary'),
      })
      await expectStyle(inSheet.getByText(value), {
        fontSize: '14px',
        color: tokenRgb('color-text-default'),
      })
    }
    await expectStyle(inSheet.getByTestId('sheet-total'), {
      fontSize: '16px',
      fontWeight: '600',
      color: tokenRgb('color-text-brand'),
    })

    /* Confirm Button — 라벨에 금액이 들어가고 height 48 */
    const confirm = inSheet.getByTestId('confirm-payment')
    await expect(confirm).toHaveTextContent('15,000원 결제하기')
    await expectStyle(confirm, {
      height: '48px',
      backgroundColor: tokenRgb('color-background-brand'),
    })
    /* 시안에 닫기 버튼이 없다. 열리면 이 버튼이 초점을 받는다. */
    await expect(confirm).toHaveFocus()
  },
}

/** 시안에 없는 동작. 닫기 버튼이 없어서 오버레이를 눌러 나갈 수 있어야 한다. */
export const ClosesSheetOnOverlayClick: Story = {
  parameters: atViewport('mobile'),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByTestId('open-payment-sheet'))
    await expect(canvas.getByRole('dialog', { name: '결제 확인' })).toBeInTheDocument()

    await userEvent.click(canvas.getByTestId('payment-sheet-overlay'))
    await expect(canvas.queryByRole('dialog', { name: '결제 확인' })).toBeNull()
  },
}
