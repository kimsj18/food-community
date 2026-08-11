import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, waitFor } from 'storybook/test'

import { expectPill, expectStyle } from '@/design-system/components/story-ui'
import { tokenRgb } from '@/design-system/tokens'

import { mockFetch } from '../_components/story-fetch'
import { atViewport } from '../_components/story-viewports'
import { MY_PLACES } from '../_data/places'
import { MyPlaceList } from './MyPlaceList'

const [FIRST] = MY_PLACES

/** mockFetch 는 pathname 으로만 찾는다. 목록의 `?mine=true` 는 키에 넣지 않는다. */
const LIST = '/api/places'
const DELETE_FIRST = `/api/places/${FIRST.id}`

/** 스토리가 확인할 요청 기록. 쓰는 스토리의 beforeEach 에서 비운다. */
const requests: string[] = []

const meta = {
  title: 'App/MyPlaceList',
  component: MyPlaceList,
  parameters: { layout: 'fullscreen', ...atViewport('mobile') },
  tags: ['ai-generated'],
  beforeEach: () => mockFetch({ [LIST]: { body: MY_PLACES } }),
} satisfies Meta<typeof MyPlaceList>

export default meta

type Story = StoryObj<typeof meta>

/** 내가 쓴 글. 카드마다 오른쪽 위에 삭제 버튼이 하나씩 붙는다. */
export const Default: Story = {}

/**
 * design.pen 대조.
 *
 * 카드 그리드 자체는 `Screens/MyPage` 의 MatchesDesign 이 본다. 여기서 볼 것은
 * 삭제 하나다 — 시안에 삭제 버튼도 확인 모달의 인스턴스도 없기 때문에, 대조 대상은
 * 화면이 아니라 두 컴포넌트의 스펙(`Icon Button Neutral` 32, `Modal`)이다.
 */
export const MatchesDesign: Story = {
  play: async ({ canvas }) => {
    await expect(window.innerWidth).toBe(360)

    /* 삭제 버튼 — Icon Button Neutral 의 32 크기. 카드 오른쪽 위에 8/8 로 겹친다. */
    const remove = await canvas.findByRole('button', { name: `${FIRST.title} 삭제` })
    await expectStyle(remove, {
      width: '32px',
      height: '32px',
      backgroundColor: tokenRgb('color-background-muted'),
      color: tokenRgb('color-text-default'),
    })
    await expectPill(remove)

    const card = remove.parentElement!.querySelector('[data-place-card]')!
    const cardBox = card.getBoundingClientRect()
    const removeBox = remove.getBoundingClientRect()
    await expect(Math.round(removeBox.top - cardBox.top)).toBe(8)
    await expect(Math.round(cardBox.right - removeBox.right)).toBe(8)

    /* 확인 모달 — Modal 스펙: width 300 / radius 16 / fill background-surface,
       Header padding [16,20], Footer padding [0,20,20,20] gap 12 */
    await userEvent.click(remove)

    const dialog = await canvas.findByRole('dialog')
    await expectStyle(dialog, {
      width: '300px',
      borderRadius: '16px',
      backgroundColor: tokenRgb('color-background-surface'),
    })
    await expectStyle(canvas.getByRole('heading', { name: '맛집 삭제' }).parentElement!, {
      paddingTop: '16px',
      paddingLeft: '20px',
      paddingRight: '20px',
      columnGap: '12px',
    })

    /* 푸터 — Btn Secondary "취소" + Btn Destructive "삭제" */
    const cancel = canvas.getByRole('button', { name: '취소' })
    const confirm = canvas.getByRole('button', { name: '삭제' })
    await expectStyle(cancel, { backgroundColor: tokenRgb('color-background-surface') })
    await expectStyle(confirm, {
      backgroundColor: tokenRgb('color-error-500'),
      color: tokenRgb('color-text-on-brand'),
    })
    await expectStyle(confirm.parentElement!, {
      paddingLeft: '20px',
      paddingRight: '20px',
      paddingBottom: '20px',
      columnGap: '12px',
    })

    /* 되돌릴 수 없는 동작이라 처음 포커스는 "취소" 에 있다 */
    await expect(cancel).toHaveFocus()
  },
}

/**
 * 삭제. 화면이 아는 것은 `DELETE /api/places/{id}` 하나뿐이다 — 소프트 삭제라는 것도,
 * `deleted_at` 이라는 컬럼이 있다는 것도 BFF 안쪽 사정이다.
 */
export const Deletes: Story = {
  beforeEach: () => {
    requests.length = 0

    return mockFetch({
      [LIST]: { body: MY_PLACES },
      [DELETE_FIRST]: {
        body: { id: FIRST.id },
        onRequest: (request) => requests.push(request.method),
      },
    })
  },
  play: async ({ canvas }) => {
    const heading = await canvas.findByRole('heading', {
      name: `내가 쓴 글 (${MY_PLACES.length})`,
    })
    await expect(heading).toBeInTheDocument()

    await userEvent.click(canvas.getByRole('button', { name: `${FIRST.title} 삭제` }))
    await userEvent.click(canvas.getByRole('button', { name: '삭제' }))

    /* 요청은 DELETE 한 번. 목록을 다시 받지 않고 그 카드만 뺀다. */
    await waitFor(() => expect(requests).toEqual(['DELETE']))
    await waitFor(() => expect(canvas.queryByRole('dialog')).toBeNull())
    await expect(canvas.queryByText(FIRST.title)).toBeNull()
    await expect(
      canvas.getByRole('heading', { name: `내가 쓴 글 (${MY_PLACES.length - 1})` }),
    ).toBeInTheDocument()
  },
}

/** 취소하면 아무 일도 일어나지 않는다. 요청도 나가지 않는다. */
export const CancelsDelete: Story = {
  beforeEach: () => {
    requests.length = 0

    return mockFetch({
      [LIST]: { body: MY_PLACES },
      [DELETE_FIRST]: {
        body: { id: FIRST.id },
        onRequest: (request) => requests.push(request.method),
      },
    })
  },
  play: async ({ canvas }) => {
    await userEvent.click(await canvas.findByRole('button', { name: `${FIRST.title} 삭제` }))
    await userEvent.click(canvas.getByRole('button', { name: '취소' }))

    await waitFor(() => expect(canvas.queryByRole('dialog')).toBeNull())
    await expect(requests).toEqual([])
    await expect(canvas.getByText(FIRST.title)).toBeInTheDocument()
  },
}

/**
 * 삭제가 실패했을 때. 카드를 먼저 지웠다가 되살리면 지워진 건지 아닌지 알 수 없다.
 * 모달을 열어 둔 채 그 자리에서 알린다.
 */
export const FailsToDelete: Story = {
  beforeEach: () =>
    mockFetch({
      [LIST]: { body: MY_PLACES },
      [DELETE_FIRST]: {
        status: 500,
        body: { error: { code: 'internal_error', message: '요청을 처리하지 못했습니다.' } },
      },
    }),
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(await canvas.findByRole('button', { name: `${FIRST.title} 삭제` }))
    await userEvent.click(canvas.getByRole('button', { name: '삭제' }))

    await expect(await canvas.findByRole('alert')).toHaveTextContent('요청을 처리하지 못했습니다.')
    await expect(canvas.getByRole('dialog')).toBeInTheDocument()
    /* 카드는 그대로다. 제목은 모달에도 있으므로 카드 쪽만 짚어서 본다. */
    await expect(canvasElement.querySelector(`[data-place-card="${FIRST.id}"]`)).not.toBeNull()
  },
}

/** 보내는 중에는 버튼이 잠긴다. 두 번 눌러 두 번 보내지 않게. */
export const Deleting: Story = {
  beforeEach: () =>
    mockFetch({ [LIST]: { body: MY_PLACES }, [DELETE_FIRST]: { pending: true } }),
  play: async ({ canvas }) => {
    await userEvent.click(await canvas.findByRole('button', { name: `${FIRST.title} 삭제` }))
    await userEvent.click(canvas.getByRole('button', { name: '삭제' }))

    await waitFor(() => expect(canvas.getByRole('button', { name: '삭제' })).toBeDisabled())
    await expect(canvas.getByRole('button', { name: '취소' })).toBeDisabled()
    /* 보내는 중에는 헤더의 닫기 버튼도 없다 */
    await expect(canvas.queryByRole('button', { name: '닫기' })).toBeNull()
  },
}
