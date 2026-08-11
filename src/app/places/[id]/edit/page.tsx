import { EditForm } from './EditForm'

/**
 * 맛집 수정. 폼은 등록과 같은 `PlaceForm` 이고 초기값만 다르다.
 *
 * 로그인 가드는 `src/proxy.ts` 가 한다. 작성자 본인인지는 BFF 가 판정하고
 * (`PATCH /api/places/[id]` 의 403), 화면은 그 응답을 그대로 보여준다.
 */
export default async function PlaceEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  return <EditForm id={id} />
}
