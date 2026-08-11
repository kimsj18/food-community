import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

import { supabasePublishableKey, supabaseUrl } from './env'
import type { Database } from './types'

export type SessionUpdate = {
  response: NextResponse
  /** 로그인 사용자 id. 로그아웃 상태면 null. 어느 화면을 막을지는 `src/proxy.ts` 가 정한다. */
  userId: string | null
}

/**
 * 만료가 임박한 액세스 토큰을 갱신하고, 갱신된 쿠키를 응답에 실어 보낸다.
 *
 * 서버 컴포넌트는 쿠키를 쓸 수 없으므로 이 갱신을 어딘가는 해야 한다. Next 16 에서
 * 그 자리가 proxy(구 middleware)다. 이 파일은 `src/proxy.ts` 가 호출한다.
 */
export async function updateSession(request: NextRequest): Promise<SessionUpdate> {
  let response = NextResponse.next({ request })

  const supabase = createServerClient<Database>(supabaseUrl(), supabasePublishableKey(), {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value)
        }

        response = NextResponse.next({ request })

        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options)
        }

        // 인증 쿠키가 실린 응답을 CDN 이 캐시하면 한 사용자의 세션이 다른 사용자에게
        // 나간다. 라이브러리가 넘겨주는 no-store 계열 헤더를 그대로 붙인다.
        for (const [key, value] of Object.entries(headers)) {
          response.headers.set(key, value)
        }
      },
    },
  })

  // createServerClient 와 getClaims() 사이에 다른 코드를 넣지 않는다.
  // 넣으면 사용자가 무작위로 로그아웃되는, 추적하기 아주 어려운 버그가 생긴다.
  const { data } = await supabase.auth.getClaims()

  return { response, userId: data?.claims.sub ?? null }
}
