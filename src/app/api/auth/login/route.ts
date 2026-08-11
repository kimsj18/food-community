import { NextResponse, type NextRequest } from 'next/server'

import { unexpected } from '@/lib/api/response'
import { createSupabaseServerClient } from '@/lib/supabase/server'

/**
 * 구글 로그인 시작. 로그인 화면의 form 이 여기로 POST 한다.
 *
 * 브라우저는 Supabase 를 직접 부르지 않는다. 여기서 인증 URL 을 만들어 리다이렉트만 시킨다.
 * PKCE code verifier 는 `@supabase/ssr` 이 이 응답의 쿠키에 심는다. 그래서 검증도
 * 같은 서버(콜백 라우트)에서 이뤄지고, 토큰이 브라우저 JS 에 노출되지 않는다.
 *
 * GET 이 아니라 POST 인 이유: 링크 프리페치나 이미지 로더가 건드려서 로그인 흐름이
 * 시작되면 안 된다.
 */
export async function POST(request: NextRequest) {
  const supabase = await createSupabaseServerClient()
  const callbackUrl = new URL('/api/auth/callback', request.nextUrl.origin)

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: callbackUrl.toString() },
  })

  if (error || !data.url) {
    return unexpected('POST /api/auth/login', error)
  }

  // 303: POST 로 들어온 요청을 GET 리다이렉트로 바꾼다. 307 이면 구글에 POST 를 보낸다.
  return NextResponse.redirect(data.url, 303)
}
