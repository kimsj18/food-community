import { notFound } from 'next/navigation'

import { PROGRAMS, findProgram } from '../../_data/programs'
import { ProgramDetail } from './ProgramDetail'

/**
 * 결제 상품(강연·소모임) 상세.
 *
 * 맛집 상세와 달리 값이 BFF 가 아니라 `_data/programs.ts` 에서 온다. 아직 상품
 * 테이블도 라우트도 없어서다 — 그 사정은 `_data/programs.ts` 상단에 적어 뒀다.
 * BFF 가 생기면 PlaceDetailSection 처럼 클라이언트에서 fetch 하는 얼개로 바뀐다.
 *
 * 지금은 목록이 고정이라 미리 만들어 둘 수 있다.
 */
export function generateStaticParams() {
  return PROGRAMS.map((program) => ({ id: program.id }))
}

export default async function ProgramDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const program = findProgram(id)

  if (!program) notFound()

  return <ProgramDetail program={program} />
}
