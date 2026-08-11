import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { expectStyle } from '@/design-system/components/story-ui'
import { tokenRgb } from '@/design-system/tokens'

import { mockFetch } from '../_components/story-fetch'
import { atViewport } from '../_components/story-viewports'
import { ME, ME_SESSION } from '../_data/places'
import { ProfileSection } from './ProfileSection'

const ME_ROUTE = '/api/auth/me'

/**
 * 시안 Profile Section 의 높이. pad [32,·,24,·] + 아바타 80 + gap 12 + 닉네임 줄 48
 * + gap 12 + 이메일 줄 20. 로딩 자리도 같은 값이라야 값이 들어올 때 화면이 흔들리지 않는다.
 */
const PROFILE_HEIGHT = 32 + 80 + 12 + 48 + 12 + 20 + 24

const meta = {
  title: 'App/ProfileSection',
  component: ProfileSection,
  parameters: { layout: 'padded' },
  tags: ['ai-generated'],
  beforeEach: () => mockFetch({ [ME_ROUTE]: { body: ME_SESSION } }),
} satisfies Meta<typeof ProfileSection>

export default meta

type Story = StoryObj<typeof meta>

/** 로그인한 사용자의 닉네임·이메일. 값은 `/api/auth/me` 에서 온다. */
export const Default: Story = {}

/** 응답을 기다리는 동안. 시안에 없는 상태라 ProfileHeader 의 자리만 그대로 잡아 둔다. */
export const Loading: Story = {
  beforeEach: () => mockFetch({ [ME_ROUTE]: { pending: true } }),
  parameters: { layout: 'fullscreen', ...atViewport('mobile') },
  play: async ({ canvasElement }) => {
    /* 값이 들어와도 아래 목록이 밀리지 않게, 시안 Profile Section 과 같은 자리를 차지한다 */
    const skeleton = canvasElement.querySelector('section[aria-busy="true"]')!
    await expectStyle(skeleton, { rowGap: '12px', paddingTop: '32px', paddingBottom: '24px' })
    await expect(Math.round(skeleton.getBoundingClientRect().height)).toBe(PROFILE_HEIGHT)
  },
}

/** 닉네임이 비어 있는 계정. 시안에 빈 이름 자리는 없으므로 대체 문구를 넣는다. */
export const WithoutNickname: Story = {
  beforeEach: () => mockFetch({ [ME_ROUTE]: { body: { ...ME_SESSION, nickname: null } } }),
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('이름 없음')).toBeInTheDocument()
  },
}

/** BFF 가 실패한 경우. 프로필 자리를 비워 두지 않고 실패를 말한다. */
export const Failed: Story = {
  beforeEach: () => mockFetch({ [ME_ROUTE]: { status: 500, body: { error: {} } } }),
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('alert')).toHaveTextContent(
      '로그인 정보를 불러오지 못했습니다',
    )
  },
}

/**
 * design.pen: `11 My Page (Warm) > Profile Section` 대조.
 *
 * 모양은 ProfileHeader 가 책임진다(App/ProfileHeader 의 MatchesDesign). 여기서 확인할 것은
 * "그 시안 자리에 로그인한 사용자의 값이 들어오는가" 다.
 */
export const MatchesDesign: Story = {
  parameters: { layout: 'fullscreen', ...atViewport('mobile') },
  play: async ({ canvas }) => {
    /* BFF 가 준 닉네임·이메일이 시안의 두 자리에 그대로 들어간다 */
    const nickname = await canvas.findByText(ME.nickname)
    const email = canvas.getByText(ME.email)

    await expectStyle(nickname, {
      fontSize: '20px',
      fontWeight: '700',
      color: tokenRgb('color-text-default'),
    })
    await expectStyle(email, {
      fontSize: '14px',
      fontWeight: '400',
      color: tokenRgb('color-text-secondary'),
    })

    const section = nickname.closest('section')!
    await expectStyle(section, { rowGap: '12px', paddingTop: '32px', paddingBottom: '24px' })
    await expect(Math.round(section.getBoundingClientRect().height)).toBe(PROFILE_HEIGHT)
  },
}
