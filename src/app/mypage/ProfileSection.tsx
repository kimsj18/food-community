'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import { Skeleton } from '@/design-system/components'

import { ProfileHeader } from '../_components'
import type { Me } from '../api/auth/me/route'
import { ProfileEditDialog } from './ProfileEditDialog'

/**
 * design.pen: `11 My Page (Warm) > Profile Section`
 *
 * 시안의 프로필 자리에 로그인한 사용자의 닉네임과 이메일을 넣는다. 값의 출처는
 * 구글 계정이고, 화면까지 오는 길은 `/api/auth/me` 하나뿐이다. 이 컴포넌트는
 * Supabase 를 모른다(CLAUDE.md "데이터 접근 = Next.js BFF").
 *
 * 서버 컴포넌트에서 받지 않고 클라이언트에서 부르는 이유: 서버 컴포넌트가 자기
 * Route Handler 를 부르면 렌더 프로세스에서 핸들러로 HTTP 를 한 번 더 돈다
 * (`next/dist/docs` 의 backend-for-frontend "Caveats > Server Components").
 * Route Handler 는 클라이언트에서 부르는 게 제 용법이다.
 *
 * 세션 쿠키는 HttpOnly 라 JS 가 읽지 못하지만, same-origin 요청에는 자동으로 실린다.
 * 그래서 이 fetch 는 토큰을 만지지 않고도 로그인 사용자로 인증된다.
 */
export function ProfileSection() {
  const router = useRouter()
  const [state, setState] = useState<State>({ status: 'loading' })
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      const response = await fetch('/api/auth/me', { signal: controller.signal })

      // proxy 가 /mypage 를 이미 막고 있으니, 여기서 401 이면 보는 중에 세션이 끊긴 것이다.
      if (response.status === 401) {
        router.replace('/login')
        return
      }

      if (!response.ok) throw new Error(`GET /api/auth/me → ${response.status}`)

      setState({ status: 'ready', me: (await response.json()) as Me })
    }

    load().catch((error: unknown) => {
      if (controller.signal.aborted) return

      console.error('[mypage] 프로필을 불러오지 못했다', error)
      setState({ status: 'failed' })
    })

    return () => controller.abort()
  }, [router])

  if (state.status === 'ready') {
    // 두 값 모두 DB 에서 nullable 이다. 닉네임은 첫 로그인 때 채워지지만 믿고 쓰지 않는다.
    const nickname = state.me.nickname ?? '이름 없음'

    return (
      <>
        <ProfileHeader
          nickname={nickname}
          email={state.me.email ?? ''}
          imageUrl={state.me.avatarUrl}
          onEdit={() => setEditing(true)}
        />
        {editing ? (
          <ProfileEditDialog
            nickname={state.me.nickname ?? ''}
            imageUrl={state.me.avatarUrl}
            onClose={() => setEditing(false)}
            onSaved={(profile) => {
              // 저장된 값은 PATCH 응답이 그대로 준다. /api/auth/me 를 다시 부를 이유가 없다.
              setState({
                status: 'ready',
                me: { ...state.me, nickname: profile.nickname, avatarUrl: profile.imageUrl },
              })
              setEditing(false)
            }}
          />
        ) : null}
      </>
    )
  }

  return state.status === 'failed' ? <ProfileFailed /> : <ProfileLoading />
}

type State = { status: 'loading' } | { status: 'ready'; me: Me } | { status: 'failed' }

/** ProfileHeader 와 같은 자리를 차지한다. 값이 들어와도 아래 목록이 밀리지 않게. */
const SECTION = 'flex w-full flex-col items-center gap-3 pt-8 pb-6'

function ProfileLoading() {
  return (
    <section aria-busy="true" aria-label="프로필 불러오는 중" className={SECTION}>
      <Skeleton shape="circle" width={80} height={80} />
      {/* 두 줄의 높이는 ProfileHeader 를 따른다. 닉네임 줄은 옆에 붙는 48 아이콘 버튼이,
          이메일 줄은 body-md 의 행간(20)이 정한다. 막대는 그보다 얇게 둔다. */}
      <div className="flex h-12 items-center">
        <Skeleton width={112} height={20} />
      </div>
      <div className="flex h-5 items-center">
        <Skeleton width={168} height={14} />
      </div>
    </section>
  )
}

function ProfileFailed() {
  return (
    <section className={SECTION}>
      <p role="alert" className="text-body-md text-text-secondary">
        로그인 정보를 불러오지 못했습니다
      </p>
    </section>
  )
}
