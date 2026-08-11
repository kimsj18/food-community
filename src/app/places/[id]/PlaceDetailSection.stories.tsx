import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { mockFetch } from '../../_components/story-fetch'
import { atViewport } from '../../_components/story-viewports'
import { PLACE_DETAIL } from '../../_data/places'
import { PlaceDetailSection } from './PlaceDetailSection'

/**
 * 상세 화면의 연동 부분. 시안 대조는 `Screens/Detail`(PlaceDetail)이 하고,
 * 여기서는 BFF 응답이 화면 상태로 어떻게 갈리는지만 본다.
 *
 * 화면은 Supabase 를 모르고 `fetch('/api/places/[id]')` 로만 읽으므로,
 * 스토리가 붙잡을 이음매도 fetch 하나뿐이다.
 */
const meta = {
  title: 'Screens/Detail (Wiring)',
  component: PlaceDetailSection,
  parameters: { layout: 'fullscreen', ...atViewport('mobile') },
  args: { id: PLACE_DETAIL.id },
  tags: ['ai-generated'],
} satisfies Meta<typeof PlaceDetailSection>

export default meta

type Story = StoryObj<typeof meta>

const PATH = `/api/places/${PLACE_DETAIL.id}`

export const Ready: Story = {
  beforeEach: () => mockFetch({ [PATH]: { body: PLACE_DETAIL } }),
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('heading', { name: PLACE_DETAIL.title })).toBeInTheDocument()
    await expect(canvas.getByRole('button', { name: '수정하기' })).toBeInTheDocument()
  },
}

/** 값이 오기 전에도 화면 껍데기는 같은 자리를 잡는다. */
export const Loading: Story = {
  beforeEach: () => mockFetch({ [PATH]: { pending: true } }),
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText('맛집 불러오는 중')).toBeInTheDocument()
    await expect(canvas.getByRole('heading', { name: '맛집 상세' })).toBeInTheDocument()
  },
}

/** 지워졌거나 없는 id. BFF 의 404 를 그대로 화면으로 옮긴다. */
export const NotFound: Story = {
  beforeEach: () =>
    mockFetch({
      [PATH]: { status: 404, body: { error: { code: 'not_found', message: '없음' } } },
    }),
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('맛집을 찾을 수 없습니다')).toBeInTheDocument()
  },
}

export const Failed: Story = {
  beforeEach: () =>
    mockFetch({
      [PATH]: { status: 500, body: { error: { code: 'internal_error', message: '실패' } } },
    }),
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('맛집을 불러오지 못했습니다')).toBeInTheDocument()
  },
}
