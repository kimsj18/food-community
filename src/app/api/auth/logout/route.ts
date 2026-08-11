import { NextResponse, type NextRequest } from 'next/server'

import { createSupabaseServerClient } from '@/lib/supabase/server'

/**
 * 로그아웃. 마이페이지의 form 이 여기로 POST 한다.
 *
 * `signOut()` 이 Supabase 쪽 세션을 폐기하고, `@supabase/ssr` 이 이 응답에서
 * 세션 쿠키를 지운다. 실패해도 로그인 화면으로 보낸다 — 쿠키가 이미 만료됐거나
 * 서버가 세션을 모르는 경우가 대부분이고, 사용자 입장에서는 로그아웃이 맞다.
 */
export async function POST(request: NextRequest) {
  const supabase = await createSupabaseServerClient()
  const { error } = await supabase.auth.signOut()

  if (error) console.error('[api] POST /api/auth/logout', error)

  return NextResponse.redirect(new URL('/login', request.nextUrl.origin), 303)
}
