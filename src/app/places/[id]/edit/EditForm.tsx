'use client'

import { useEffect, useState } from 'react'

import { EmptyState, Skeleton } from '@/design-system/components'

import { FORM, PageHeader, PageShell } from '../../../_components'
import type { PlaceDetailItem } from '../../../api/places/[id]/route'
import { PlaceForm } from '../../PlaceForm'

export type EditFormProps = {
  id: string
}

/**
 * 수정 화면의 데이터 담당. 폼을 그리려면 지금 값이 먼저 있어야 한다.
 *
 * 상세와 같은 `/api/places/[id]` 를 쓴다. 남의 글이면 `isMine` 이 false 라 폼을 열지
 * 않는다 — 열어봐야 저장에서 403 을 받는다.
 */
export function EditForm({ id }: EditFormProps) {
  const [state, setState] = useState<State>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      const response = await fetch(`/api/places/${id}`, { signal: controller.signal })

      if (response.status === 404) {
        setState({ status: 'missing' })
        return
      }

      if (!response.ok) throw new Error(`GET /api/places/${id} → ${response.status}`)

      const place = (await response.json()) as PlaceDetailItem

      setState(place.isMine ? { status: 'ready', place } : { status: 'forbidden' })
    }

    load().catch((error: unknown) => {
      if (controller.signal.aborted) return

      console.error('[places] 맛집을 불러오지 못했다', error)
      setState({ status: 'failed' })
    })

    return () => controller.abort()
  }, [id])

  if (state.status === 'ready') return <PlaceForm place={state.place} />

  return (
    <PageShell activeIndex={0} tabBar={false} width={FORM}>
      <PageHeader
        title="맛집 수정"
        backHref={`/places/${id}`}
        className="-mx-4 md:mx-0 md:pt-8 md:pb-4"
      />
      {state.status === 'loading' ? <EditLoading /> : <EditFailed status={state.status} />}
    </PageShell>
  )
}

type State =
  | { status: 'loading' }
  | { status: 'ready'; place: PlaceDetailItem }
  | { status: 'missing' }
  | { status: 'forbidden' }
  | { status: 'failed' }

const MESSAGE = {
  missing: { title: '맛집을 찾을 수 없습니다', description: '지워졌거나 주소가 잘못됐습니다.' },
  forbidden: {
    title: '수정할 수 없는 글입니다',
    description: '내가 등록한 맛집만 수정할 수 있습니다.',
  },
  failed: { title: '맛집을 불러오지 못했습니다', description: '잠시 후 다시 시도해주세요.' },
} as const

function EditFailed({ status }: { status: 'missing' | 'forbidden' | 'failed' }) {
  const { title, description } = MESSAGE[status]

  return <EmptyState icon={status === 'failed' ? 'error' : 'search'} title={title} description={description} />
}

/**
 * 폼과 같은 자리를 차지한다. 값이 들어와도 화면이 튀지 않게.
 *
 * 라벨은 `Field` 가 아니라 raw 텍스트다. Field 의 `<label htmlFor>` 은 가리킬 컨트롤이
 * 있어야 하는데 여기엔 스켈레톤뿐이다.
 */
function EditLoading() {
  return (
    <div aria-busy="true" aria-label="맛집 불러오는 중" className="flex flex-col gap-6 pt-4">
      {FIELD_PLACEHOLDERS.map(({ label, height }) => (
        <div key={label} className="flex w-full flex-col gap-2">
          <p className="text-label-lg text-text-default">{label}</p>
          <Skeleton shape="rect" width={label === '사진' ? 80 : '100%'} height={height} />
        </div>
      ))}
    </div>
  )
}

/** 사진 타일 80 / TF 40 / TA 96 — 폼이 들어왔을 때의 실제 높이다. */
const FIELD_PLACEHOLDERS = [
  { label: '사진', height: 80 },
  { label: '맛집 이름', height: 40 },
  { label: '내용', height: 96 },
]
