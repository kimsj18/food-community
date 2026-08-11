import { cn } from '@/design-system/cn'
import { Icon } from '@/design-system/Icon'
import { IconButton } from '@/design-system/components'

export type ProfileHeaderProps = {
  nickname: string
  email: string
  /** 프로필 이미지. 없으면 시안의 user 아이콘 플레이스홀더가 나온다. */
  imageUrl?: string | null
  onEdit?: () => void
  className?: string
}

/**
 * design.pen: `11 My Page (Warm) > Profile Section`
 *
 * vertical / gap 12 / padding [32,16,24,16] / center
 * Profile Image 80 원 fill background-muted + user 아이콘 32 text-tertiary
 * Name Row: 닉네임 heading-md + edit Icon Button Ghost(text-secondary)
 * 이메일 body-md text-secondary
 *
 * 좌우 padding 은 화면 쪽 컨테이너가 이미 갖고 있어서 상하만 남겼다.
 *
 * 시안의 Edit 버튼은 Icon Button Ghost(48) 안에 edit-16 을 넣었지만, DS 의 IconButton 은
 * 버튼 크기에서 아이콘 크기가 정해진다(48→24). 히트 영역이 있는 48 을 택했고
 * 아이콘은 24 로 나온다. inventory.ts 의 DESIGN_FINDINGS 참고.
 *
 * 시안에는 프로필 이미지를 바꾸는 자리가 없다. 이 버튼 하나가 닉네임과 이미지를 같이
 * 열게 두고 라벨을 "프로필 수정" 으로 바꿨다. 그 사정도 DESIGN_FINDINGS 에 남겼다.
 */
export function ProfileHeader({
  nickname,
  email,
  imageUrl,
  onEdit,
  className,
}: ProfileHeaderProps) {
  return (
    <section className={cn('flex w-full flex-col items-center gap-3 pt-8 pb-6', className)}>
      <div
        aria-hidden
        className="bg-background-muted text-text-tertiary flex size-20 items-center justify-center overflow-hidden rounded-full"
      >
        {imageUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element --
             호스트가 환경변수(SUPABASE_STORAGE_URL)라 next/image 의 remotePatterns 에
             정적으로 적을 수 없다. 80px 아바타 한 장이라 최적화로 얻을 것도 적다. */
          <img src={imageUrl} alt="" className="size-full object-cover" />
        ) : (
          <Icon name="user" size={32} />
        )}
      </div>
      <div className="flex items-center gap-1">
        <p className="text-heading-md text-text-default">{nickname}</p>
        <IconButton
          icon="edit"
          label="프로필 수정"
          onClick={onEdit}
          className="text-text-secondary"
        />
      </div>
      <p className="text-body-md text-text-secondary">{email}</p>
    </section>
  )
}
