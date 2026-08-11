import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, waitFor } from 'storybook/test'

import { mockFetch } from '../../../_components/story-fetch'
import { atViewport } from '../../../_components/story-viewports'
import { PLACE_DETAIL, PLACE_DETAIL_WITHOUT_MAP } from '../../../_data/places'
import { EditForm } from './EditForm'

/**
 * 수정 화면. 폼 자체는 등록과 같은 `PlaceForm` 이라 시안 대조는 `Screens/Register` 가 한다.
 * 여기서는 초기값이 채워지는지, 사진 목록을 어떻게 보내는지를 본다.
 */
const meta = {
  title: 'Screens/Edit',
  component: EditForm,
  parameters: { layout: 'fullscreen', ...atViewport('mobile') },
  args: { id: PLACE_DETAIL.id },
  tags: ['ai-generated'],
} satisfies Meta<typeof EditForm>

export default meta

type Story = StoryObj<typeof meta>

const PATH = `/api/places/${PLACE_DETAIL.id}`

/** 지금 값이 그대로 채워져 있어야 무엇을 고치는지 알 수 있다. */
export const Ready: Story = {
  beforeEach: () => mockFetch({ [PATH]: { body: PLACE_DETAIL } }),
  play: async ({ canvas }) => {
    // 제목 줄은 불러오는 동안에도 같은 자리에 있다. 폼이 들어왔는지는 입력으로 본다.
    await expect(await canvas.findByPlaceholderText('맛집 이름을 입력하세요')).toHaveValue(
      PLACE_DETAIL.title,
    )
    await expect(canvas.getByRole('heading', { name: '맛집 수정' })).toBeInTheDocument()
    await expect(canvas.getByPlaceholderText('맛집에 대한 후기를 작성해주세요')).toHaveValue(
      PLACE_DETAIL.content,
    )

    /* 등록된 사진이 썸네일로 붙고 카운터가 장수를 센다 */
    await expect(
      canvas.getByRole('button', { name: `사진 추가 (${PLACE_DETAIL.images.length}/5)` }),
    ).toBeInTheDocument()

    /* 지도 정보도 저장돼 있던 값으로 들어온다. 장소 버튼에는 글 제목이 아니라 장소명이 붙는다. */
    await expect(canvas.getByPlaceholderText('주소를 검색하세요')).toHaveValue(PLACE_DETAIL.address)
    await expect(
      canvas.getByRole('button', { name: `장소 변경 (${PLACE_DETAIL.name!})` }),
    ).toBeInTheDocument()

    /* 이미 채워져 있으니 바로 저장할 수 있다 */
    await expect(canvas.getByRole('button', { name: '저장하기' })).toBeEnabled()
  },
}

/**
 * 지도 정보가 필수가 되기 전에 등록된 글. 이름도 좌표도 없고 주소 자리에는 '등록 대기중'
 * 이 남아 있다.
 *
 * 그런 글은 장소를 고르기 전까지 저장할 수 없다. 화면이 먼저 잠그고, 보내더라도 BFF 가
 * `location_required` 로 막는다 — DB 의 `place_location_required` 가 어차피 그 UPDATE 를
 * 거절하기 때문이다.
 */
export const RequiresPlaceForOldPost: Story = {
  beforeEach: () =>
    mockFetch({
      [`/api/places/${PLACE_DETAIL_WITHOUT_MAP.id}`]: { body: PLACE_DETAIL_WITHOUT_MAP },
    }),
  args: { id: PLACE_DETAIL_WITHOUT_MAP.id },
  play: async ({ canvas }) => {
    const save = await canvas.findByRole('button', { name: '저장하기' })

    await expect(save).toBeDisabled()

    /* '등록 대기중' 은 주소가 아니라 "아직 없다" 는 표시다. 주소 칸을 그 문자열로 채우면
       고른 것처럼 보인다. */
    await expect(canvas.getByPlaceholderText('주소를 검색하세요')).toHaveValue('')
    await expect(canvas.getByRole('button', { name: '장소 입력하기' })).toBeInTheDocument()

    save.closest('form')!.requestSubmit()

    await expect(await canvas.findByText('장소를 선택해주세요')).toBeInTheDocument()
  },
}

export const Loading: Story = {
  beforeEach: () => mockFetch({ [PATH]: { pending: true } }),
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText('맛집 불러오는 중')).toBeInTheDocument()
  },
}

/** 남의 글은 폼을 열지 않는다. 열어봐야 저장에서 403 을 받는다. */
export const NotMine: Story = {
  beforeEach: () => mockFetch({ [PATH]: { body: { ...PLACE_DETAIL, isMine: false } } }),
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('수정할 수 없는 글입니다')).toBeInTheDocument()
    await expect(canvas.queryByRole('button', { name: '저장하기' })).toBeNull()
  },
}

/**
 * 사진은 "최종 목록" 으로 보낸다. 남길 것은 id(`keepImageIds`)로, 새로 고른 것은
 * 파일(`images`)로. 목록에서 빠진 기존 이미지는 BFF 가 지운다.
 */
export const SendsFinalPhotoList: Story = {
  // 화면은 마운트하자마자 지금 값을 읽는다. 가짜 fetch 는 play 가 아니라 여기서 세운다.
  beforeEach: () => {
    patched = undefined

    return mockFetch({
      [PATH]: {
        body: PLACE_DETAIL,
        onRequest: (request) => {
          if (request.method === 'PATCH') patched = request
        },
      },
    })
  },
  play: async ({ canvas }) => {
    /* 첫 장을 뺀다 — 남은 두 장만 keepImageIds 로 나가야 한다 */
    await userEvent.click(await canvas.findByRole('button', { name: '사진 1 삭제' }))
    await userEvent.click(canvas.getByRole('button', { name: '저장하기' }))

    await waitFor(() => expect(patched).toBeDefined())

    await expect(patched!.method).toBe('PATCH')

    const form = await patched!.formData()
    await expect(form.getAll('keepImageIds')).toEqual(
      PLACE_DETAIL.images.slice(1).map((image) => image.id),
    )
    await expect(form.getAll('images')).toHaveLength(0)
    await expect(form.get('title')).toBe(PLACE_DETAIL.title)

    /* 지도 정보는 손대지 않아도 네 칸을 같이 보낸다. 저장 뒤의 행이 온전해야 하는데
       (`place_location_required`), 빠뜨린 칸이 있으면 BFF 가 지금 값과 합쳐야 한다. */
    await expect(form.get('name')).toBe(PLACE_DETAIL.name)
    await expect(form.get('address')).toBe(PLACE_DETAIL.address)
    await expect(form.get('lat')).toBe(String(PLACE_DETAIL.coordinate!.lat))
    await expect(form.get('lng')).toBe(String(PLACE_DETAIL.coordinate!.lng))
  },
}

/** 저장 요청을 붙잡아 둘 자리. beforeEach 가 비우고 onRequest 가 채운다. */
let patched: Request | undefined
