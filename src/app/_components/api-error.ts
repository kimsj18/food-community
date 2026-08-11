import type { ApiErrorBody } from '@/lib/api/response'

/**
 * 실패 응답에서 화면이 쓸 코드와 문구를 꺼낸다.
 *
 * 분기는 `message` 가 아니라 `code` 로 한다. 문구는 바뀌어도 code 는 유지된다는 게
 * `lib/api/response` 의 약속이다.
 *
 * 본문이 JSON 이 아닐 수도 있다(프록시가 끼어든 502 등). 그때는 fallback 을 쓴다.
 */
export type ApiFailure = {
  status: number
  code: string | null
  message: string
}

export async function readApiFailure(response: Response, fallback: string): Promise<ApiFailure> {
  const body = (await response.json().catch(() => null)) as ApiErrorBody | null

  return {
    status: response.status,
    code: body?.error?.code ?? null,
    message: body?.error?.message ?? fallback,
  }
}
