/**
 * 스토리에서 BFF 응답을 대신한다.
 *
 * 화면은 Supabase 를 모르고 `fetch('/api/...')` 로만 데이터를 읽는다(CLAUDE.md
 * "데이터 접근 = Next.js BFF"). 그래서 스토리가 붙잡을 이음매도 fetch 하나뿐이다.
 * 스토리의 `beforeEach` 에서 부르고, 반환한 함수를 그대로 정리 함수로 쓴다.
 *
 * ```ts
 * beforeEach: () => mockFetch({ '/api/auth/me': { body: ME_SESSION } })
 * ```
 */

export type MockRoute = {
  /** 기본 200. 401 처럼 실패를 그릴 때 쓴다. */
  status?: number
  body?: unknown
  /** 영원히 응답하지 않는다. 로딩 상태를 그대로 세워 둘 때 쓴다. */
  pending?: boolean
  /**
   * 화면이 무엇을 보냈는지 확인할 때. 저장 스토리가 FormData 를, 검색 스토리가
   * 쿼리 문자열을 열어 본다. 몸통은 한 번만 읽을 수 있으므로 여기서 받은 Request 를
   * 스토리가 직접 소비한다.
   */
  onRequest?: (request: Request) => void
}

export function mockFetch(routes: Record<string, MockRoute>): () => void {
  const original = window.fetch

  window.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
    const url = urlOf(input)
    const route = routes[url.pathname]

    // 정의하지 않은 경로를 조용히 통과시키면 스토리가 진짜 네트워크를 탄다.
    if (!route) return Promise.reject(new Error(`스토리에 없는 요청: ${url.pathname}`))

    // 경로로만 고르고 넘길 때는 쿼리까지 넘긴다. 검색 스토리가 `?q=` 를 확인한다.
    route.onRequest?.(new Request(url, init))

    if (route.pending) return new Promise<Response>(() => {})

    return Promise.resolve(Response.json(route.body ?? null, { status: route.status ?? 200 }))
  }) as typeof window.fetch

  return () => {
    window.fetch = original
  }
}

function urlOf(input: RequestInfo | URL): URL {
  const href = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url

  return new URL(href, window.location.origin)
}
