import { Icon } from '@/design-system/Icon'
import { FOCUS_RING } from '@/design-system/components/focus'
import { cn } from '@/design-system/cn'

/**
 * design.pen: `10 Login Page (Warm)`
 *
 * Main Content(gap 48 / padding [0,32,48,32] / 상하좌우 가운데)
 *   Brand Area(gap 20): Logo 88 원(background-brand + home 24 on-brand)
 *                       / 앱 이름 heading-lg / 태그라인 body-md
 *   Login Area(gap 16): Google Login Button(h 50 / r 12 / border-default)
 *                       / 약관 안내 label-md text-tertiary 가운데
 *
 * 내비게이션이 없는 유일한 화면이라 PageShell 을 쓰지 않는다.
 * 어느 폭에서도 가운데 정렬이고, 로그인 블록은 384 에서 멈춘다.
 */
export default function LoginPage() {
  return (
    <div className="bg-background-default flex min-h-dvh flex-col items-center justify-center gap-12 px-8 pb-12">
      <div className="flex flex-col items-center gap-5">
        <div className="bg-background-brand text-text-on-brand flex size-22 items-center justify-center rounded-full">
          <Icon name="home" size={24} />
        </div>
        <h1 className="text-heading-lg text-text-default text-center">구로 한 바퀴</h1>
        <p className="text-body-md text-text-secondary text-center">숨은 맛집을 찾아서</p>
      </div>

      {/*
        구글 로그인은 BFF 가 시작한다. 이 화면은 Supabase 를 모르고, form 이 POST 하면
        `/api/auth/login` 이 인증 URL 을 만들어 리다이렉트한다.
        클라이언트 JS 없이 도는 흐름이라 이 화면은 서버 컴포넌트로 남는다.
      */}
      <form
        action="/api/auth/login"
        method="post"
        className="flex w-full max-w-96 flex-col items-center gap-4"
      >
        <button
          type="submit"
          className={cn(
            'bg-background-surface border-border-default text-text-default',
            'flex h-12.5 w-full cursor-pointer items-center justify-center gap-2.5 rounded-md border',
            FOCUS_RING,
          )}
        >
          {/* 시안의 "G" 는 브랜드 로고가 아니라 DS 폰트의 글자다. heading-md(20/700). */}
          <span aria-hidden className="text-heading-md text-text-brand">
            G
          </span>
          <span className="text-label-lg">구글로 시작하기</span>
        </button>

        <p className="text-label-md text-text-tertiary text-center">
          로그인하면 이용약관에 동의하는 것으로 간주합니다
        </p>
      </form>
    </div>
  )
}
