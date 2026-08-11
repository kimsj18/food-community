/**
 * BFF 응답 규약.
 *
 * Supabase 의 `{ data, error }` 를 그대로 흘려보내지 않는다. 성공은 도메인 JSON,
 * 실패는 HTTP status + `{ error: { code, message } }` 로 통일한다.
 * 화면은 이 두 가지 모양만 알면 된다.
 */

export type ApiErrorBody = {
  error: {
    /** 화면이 분기할 때 쓰는 안정적인 문자열. 메시지 문구는 바뀌어도 이건 유지한다. */
    code: string
    /** 사람이 읽는 설명. 사용자에게 그대로 보여도 되는 문장만 넣는다. */
    message: string
  }
}

export function ok<T>(data: T, init?: ResponseInit): Response {
  return Response.json(data, init)
}

export function created<T>(data: T): Response {
  return Response.json(data, { status: 201 })
}

export function fail(status: number, code: string, message: string): Response {
  return Response.json({ error: { code, message } } satisfies ApiErrorBody, { status })
}

export function unauthorized(): Response {
  return fail(401, 'unauthorized', '로그인이 필요합니다.')
}

export function notFound(message = '찾을 수 없습니다.'): Response {
  return fail(404, 'not_found', message)
}

/**
 * 예상 못 한 실패. 원인은 서버 로그로만 남기고 응답에는 싣지 않는다.
 * DB 에러 메시지에는 테이블·컬럼 구조가 그대로 드러난다.
 */
export function unexpected(context: string, cause: unknown): Response {
  console.error(`[api] ${context}`, cause)

  return fail(500, 'internal_error', '요청을 처리하지 못했습니다.')
}
