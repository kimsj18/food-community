'use client'

import { useRouter } from 'next/navigation'

import { cn } from '@/design-system/cn'
import type { IconName } from '@/design-system/icons'
import { IconButton, TopNavigation } from '@/design-system/components'

export type PageHeaderAction = {
  icon: IconName
  label: string
  onClick?: () => void
}

export type PageHeaderProps = {
  title: string
  /** 지정하면 그 경로로, 생략하고 back 만 켜면 history 뒤로. */
  backHref?: string
  showBack?: boolean
  action?: PageHeaderAction
  className?: string
}

/**
 * 화면 제목 줄.
 *
 * - 모바일(<md): design.pen 의 Top Navigation 그대로. 높이 56, 제목 heading-sm 가운데,
 *   좌우 48 Icon Button Ghost.
 * - md 이상: AppNavigation 이 이미 상단 헤더를 차지하고 있어서 같은 모양의 바를 하나 더
 *   쌓으면 화면 위가 무거워진다. 제목을 본문 안 heading-lg 로 올리고 액션은 우측에 붙인다.
 *
 * 두 모드가 같은 제목·같은 액션을 쓰므로 호출부는 폭을 신경 쓰지 않는다.
 */
export function PageHeader({
  title,
  backHref,
  showBack = Boolean(backHref),
  action,
  className,
}: PageHeaderProps) {
  const router = useRouter()
  const goBack = () => (backHref ? router.push(backHref) : router.back())

  return (
    <>
      <div className={cn('md:hidden', className)}>
        <TopNavigation
          title={title}
          onBack={showBack ? goBack : undefined}
          actionIcon={action?.icon}
          actionLabel={action?.label}
          onAction={action ? (action.onClick ?? (() => {})) : undefined}
        />
      </div>

      <div className={cn('hidden items-center justify-between gap-4 md:flex', className)}>
        <h1 className="text-heading-lg text-text-default min-w-0 truncate">{title}</h1>
        {action ? (
          <IconButton
            icon={action.icon}
            label={action.label}
            onClick={action.onClick}
            className="text-text-default shrink-0"
          />
        ) : null}
      </div>
    </>
  )
}
