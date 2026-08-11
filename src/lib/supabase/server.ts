import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

import { supabasePublishableKey, supabaseUrl } from './env'
import type { Database } from './types'

/**
 * BFF 라우트(`src/app/api/**`)에서 쓰는 Supabase 클라이언트.
 *
 * 요청마다 새로 만든다. 모듈 최상위에 두고 재사용하면 워커가 살아 있는 런타임
 * (Vercel Fluid compute 등)에서 다른 사용자의 세션이 새어 나간다.
 */
export async function createSupabaseServerClient() {
  const cookieStore = await cookies()

  return createServerClient<Database>(supabaseUrl(), supabasePublishableKey(), {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options)
          }
        } catch {
          // 서버 컴포넌트에서는 쿠키를 쓸 수 없다. proxy 가 세션을 갱신하므로 무시해도 된다.
        }
      },
      // setAll 의 두 번째 인자(no-store 계열 캐시 헤더)는 여기서 응답에 붙일 수 없다.
      // `src/proxy.ts` 가 모든 요청을 거치며 같은 헤더를 응답에 세팅한다.
    },
  })
}

export type SupabaseServerClient = Awaited<ReturnType<typeof createSupabaseServerClient>>

export type AuthUser = {
  id: string
  email: string | null
}

/**
 * 쿠키의 JWT 를 검증해서 로그인 사용자를 얻는다. 로그아웃 상태면 null.
 *
 * 클라이언트가 body 나 쿼리로 보낸 user id 는 절대 믿지 않는다. 권한 판단은 항상 이 값으로 한다.
 * `getClaims()` 는 서명을 검증한다. `getSession().user` 는 쿠키 내용을 그대로 믿으므로 쓰지 않는다.
 */
export async function getAuthUser(supabase: SupabaseServerClient): Promise<AuthUser | null> {
  const { data, error } = await supabase.auth.getClaims()

  if (error || !data) return null

  return { id: data.claims.sub, email: data.claims.email ?? null }
}

/** 사용자 id 만 필요할 때. */
export async function getUserId(supabase: SupabaseServerClient): Promise<string | null> {
  return (await getAuthUser(supabase))?.id ?? null
}
