import { NextResponse, type NextRequest } from 'next/server'

import { createSupabaseServerClient, type SupabaseServerClient } from '@/lib/supabase/server'

/**
 * 구글이 돌려보내는 지점. 인가 코드를 세션으로 바꾸고 홈으로 보낸다.
 *
 * 이 라우트가 성공하면 세션 쿠키(HttpOnly)가 심긴다. 액세스 토큰이 브라우저 JS 로
 * 넘어가지 않는 게 BFF 방식의 핵심이다.
 */
export async function GET(request: NextRequest) {
  const { origin, searchParams } = request.nextUrl

  // 사용자가 구글 동의 화면에서 취소한 경우.
  const denied = searchParams.get('error')
  if (denied) {
    return NextResponse.redirect(loginWithError(origin, 'denied'))
  }

  const code = searchParams.get('code')
  if (!code) {
    return NextResponse.redirect(loginWithError(origin, 'invalid_request'))
  }

  const supabase = await createSupabaseServerClient()
  const { data, error } = await supabase.auth.exchangeCodeForSession(code)

  if (error || !data.user) {
    // 원인은 로그로만 남긴다. 쿼리스트링에 실으면 사용자 화면에 그대로 노출된다.
    console.error('[api] GET /api/auth/callback', error)
    return NextResponse.redirect(loginWithError(origin, 'exchange_failed'))
  }

  await ensureProfile(supabase, {
    id: data.user.id,
    email: data.user.email ?? null,
    metadata: data.user.user_metadata,
  })

  return NextResponse.redirect(new URL('/', origin))
}

function loginWithError(origin: string, reason: string): URL {
  const url = new URL('/login', origin)
  url.searchParams.set('error', reason)

  return url
}

/**
 * 첫 로그인이면 profile 행을 만든다.
 *
 * DB 트리거(SECURITY DEFINER)를 쓰지 않고 여기서 하는 이유: 그 트리거는 RLS 를 우회하는
 * 함수라 한번 만들면 계속 관리해야 한다. BFF 는 이미 사용자 세션을 들고 있으므로
 * `profile_insert_own` 정책을 그대로 통과한다.
 */
async function ensureProfile(
  supabase: SupabaseServerClient,
  user: { id: string; email: string | null; metadata: Record<string, unknown> },
): Promise<void> {
  const { data: existing, error } = await supabase
    .from('profile')
    .select('id')
    .eq('user_id', user.id)
    .maybeSingle()

  if (error) {
    console.error('[api] ensureProfile select', error)
    return
  }

  if (existing) return

  const { error: insertError } = await supabase
    .from('profile')
    .insert({ user_id: user.id, nickname: pickNickname(user) })

  // 콜백이 두 번 겹치면 user_id unique 제약에 걸린다. 이미 있다는 뜻이라 넘어가도 된다.
  if (insertError) console.error('[api] ensureProfile insert', insertError)
}

/**
 * 구글이 준 표시용 이름. `user_metadata` 는 사용자가 고칠 수 있는 값이라
 * 화면에 보여주는 용도로만 쓰고 권한 판단에는 절대 쓰지 않는다.
 */
function pickNickname(user: { email: string | null; metadata: Record<string, unknown> }): string {
  for (const key of ['full_name', 'name']) {
    const value = user.metadata[key]
    if (typeof value === 'string' && value.trim()) return value.trim()
  }

  return user.email?.split('@')[0] ?? '이름 없음'
}
