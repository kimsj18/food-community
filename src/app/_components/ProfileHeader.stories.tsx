import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { Specimen, Stage, expectStyle } from '@/design-system/components/story-ui'
import { tokenRgb } from '@/design-system/tokens'

import { ME } from '../_data/places'
import { ProfileHeader } from './ProfileHeader'
import { atViewport } from './story-viewports'

const meta = {
  title: 'App/ProfileHeader',
  component: ProfileHeader,
  parameters: { layout: 'padded' },
  args: { nickname: ME.nickname, email: ME.email },
} satisfies Meta<typeof ProfileHeader>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

/**
 * 시안에는 없는 상태. 프로필 이미지를 올리면 user 아이콘 자리에 사진이 들어간다.
 * 스토리는 네트워크를 타지 않게 data URI 를 쓴다.
 */
const SAMPLE_IMAGE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><rect width="80" height="80" fill="%235E7A52"/></svg>',
  )

export const WithImage: Story = {
  args: { imageUrl: SAMPLE_IMAGE },
}

/** 시안의 상태 하나만 세운다. MatchesDesign 이 이 화면을 그대로 잰다. */
function Gallery() {
  return (
    <Stage>
      <Specimen label="11 My Page (Warm) > Profile Section">
        <ProfileHeader nickname={ME.nickname} email={ME.email} />
      </Specimen>
    </Stage>
  )
}

export const Examples: Story = {
  render: () => (
    <Stage>
      <Specimen label="11 My Page (Warm) > Profile Section">
        <ProfileHeader nickname={ME.nickname} email={ME.email} />
      </Specimen>
      <Specimen label="Profile Section — 이미지 있음(시안 밖)">
        <ProfileHeader nickname={ME.nickname} email={ME.email} imageUrl={SAMPLE_IMAGE} />
      </Specimen>
    </Stage>
  ),
  parameters: { layout: 'fullscreen' },
}

export const MatchesDesign: Story = {
  render: () => <Gallery />,
  parameters: { layout: 'fullscreen', ...atViewport('mobile') },
  play: async ({ canvas, canvasElement }) => {
    const nickname = canvas.getByText(ME.nickname)
    const email = canvas.getByText(ME.email)
    const section = canvasElement.querySelector('section')!

    /* Profile Section gap 12 */
    await expectStyle(section, { rowGap: '12px' })

    /* Profile Image 80 원 / fill background-muted / user 아이콘 32 text-tertiary */
    const avatar = section.firstElementChild!
    await expectStyle(avatar, {
      width: '80px',
      height: '80px',
      backgroundColor: tokenRgb('color-background-muted'),
      color: tokenRgb('color-text-tertiary'),
    })
    await expect(Number.parseFloat(getComputedStyle(avatar).borderRadius)).toBeGreaterThanOrEqual(40)
    await expect(avatar.querySelector('svg')!.getAttribute('width')).toBe('32')

    /* 닉네임 heading-md(20/700) / 이메일 body-md(14/400) text-secondary */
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

    /* 수정 버튼은 Icon Button Ghost. 시안은 안에 edit-16 을 넣었지만 DS 의
       IconButton 은 버튼 크기에서 아이콘 크기가 정해진다(48→24). DESIGN_FINDINGS 참고.
       라벨이 "닉네임 수정" 이 아닌 이유도 같은 문서에 있다 — 이 버튼 하나로 이미지까지 연다. */
    const editButton = canvas.getByRole('button', { name: '프로필 수정' })
    await expectStyle(editButton, { width: '48px', height: '48px' })
    await expect(editButton.querySelector('svg')!.getAttribute('width')).toBe('24')
  },
}
