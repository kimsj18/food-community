import { PlaceDetailSection } from './PlaceDetailSection'

/**
 * 맛집 상세.
 *
 * 값은 `PlaceDetailSection` 이 `/api/places/[id]` 에서 받는다. 이 화면은 등록될 때마다
 * 늘어나므로 미리 만들어 둘 수 없다 — generateStaticParams 를 두지 않는다.
 */
export default async function PlaceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  return <PlaceDetailSection id={id} />
}
