import { NextResponse, type NextRequest } from 'next/server'

import { updateSession } from '@/lib/supabase/proxy'

/**
 * Next 16 부터 middleware 의 이름이 proxy 로 바뀌었다. 파일은 프로젝트당 하나뿐이고
 * `app` 과 같은 높이(여기서는 `src/`)에 있어야 한다.
 *
 * 하는 일은 두 가지다. 세션 토큰 갱신, 그리고 로그인 화면 가드.
 */

const LOGIN_PATH = '/login'

/**
 * 로그인해야 볼 수 있는 화면.
 *
 * BFF 라우트(`/api/**`)는 여기 넣지 않는다. API 는 로그인 화면으로 리다이렉트할 게 아니라
 * 401 을 돌려줘야 하고, 그 판단은 각 라우트가 `getAuthUser()` 로 한다.
 * 여기 리다이렉트는 UX 용이다. 실제 접근 통제는 RLS 와 라우트의 권한 검사가 한다.
 */
const AUTH_REQUIRED = ['/mypage', '/places/new']

/** 경로 안쪽에 id 가 끼어 접두사로 못 잡는 것들. `/places/<id>/edit` 이 그렇다. */
const AUTH_REQUIRED_PATTERNS = [/^\/places\/[^/]+\/edit\/?$/]

export async function proxy(request: NextRequest) {
  const { response, userId } = await updateSession(request)
  const { pathname } = request.nextUrl

  if (!userId && isAuthRequired(pathname)) {
    return redirectKeepingSession(request, response, LOGIN_PATH)
  }

  // 이미 로그인했으면 로그인 화면에 머물 이유가 없다.
  if (userId && pathname === LOGIN_PATH) {
    return redirectKeepingSession(request, response, '/')
  }

  return response
}

function isAuthRequired(pathname: string): boolean {
  return (
    AUTH_REQUIRED.some((path) => pathname === path || pathname.startsWith(`${path}/`)) ||
    AUTH_REQUIRED_PATTERNS.some((pattern) => pattern.test(pathname))
  )
}

/**
 * updateSession 이 방금 갱신한 쿠키를 리다이렉트 응답으로 옮긴다.
 * 안 옮기면 갱신된 토큰이 버려지고 다음 요청에서 또 갱신한다.
 */
function redirectKeepingSession(
  request: NextRequest,
  response: NextResponse,
  pathname: string,
): NextResponse {
  const url = request.nextUrl.clone()
  url.pathname = pathname
  url.search = ''

  const redirect = NextResponse.redirect(url)

  for (const cookie of response.cookies.getAll()) {
    redirect.cookies.set(cookie)
  }

  // 인증 쿠키가 실린 응답은 캐시되면 안 된다. updateSession 이 붙여 둔 헤더만 골라 옮긴다.
  for (const header of ['cache-control', 'expires', 'pragma']) {
    const value = response.headers.get(header)
    if (value) redirect.headers.set(header, value)
  }

  return redirect
}

export const config = {
  matcher: [
    // 정적 파일과 이미지 최적화 경로만 뺀다. 화면·BFF 라우트는 모두 세션 갱신을 거친다.
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
