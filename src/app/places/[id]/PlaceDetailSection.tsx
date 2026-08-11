'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState, type ReactNode } from 'react'

import { EmptyState, Skeleton } from '@/design-system/components'
import { ADDRESS_PENDING } from '@/lib/places/rules'

import { PageHeader, PageShell, READING } from '../../_components'
import type { Geocoded } from '../../api/maps/geocode/route'
import type { PlaceDetailItem } from '../../api/places/[id]/route'
import { PlaceDetail } from './PlaceDetail'

export type PlaceDetailSectionProps = {
  id: string
}

/**
 * 상세 화면의 데이터 담당. 그리는 일은 `PlaceDetail` 이 한다.
 *
 * 서버 컴포넌트에서 받지 않고 클라이언트에서 부르는 이유: 서버 컴포넌트가 자기
 * Route Handler 를 부르면 렌더 프로세스에서 핸들러로 HTTP 를 한 번 더 돈다
 * (`next/dist/docs` 의 backend-for-frontend "Caveats > Server Components").
 * Route Handler 는 클라이언트에서 부르는 게 제 용법이다. mypage 의 ProfileSection 과 같다.
 */
export function PlaceDetailSection({ id }: PlaceDetailSectionProps) {
  const router = useRouter()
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

      setState({ status: 'ready', place: (await response.json()) as PlaceDetailItem })
    }

    load().catch((error: unknown) => {
      if (controller.signal.aborted) return

      console.error('[places] 맛집을 불러오지 못했다', error)
      setState({ status: 'failed' })
    })

    return () => controller.abort()
  }, [id])

  /*
   * 좌표 컬럼이 생기기 전에 등록된 글은 주소만 들고 있다. 그런 글에 한해 주소로 좌표를
   * 물어 지도를 그린다. 좌표가 이미 있으면 부르지 않는다 — 저장된 값이 사용자가 핀으로
   * 짚은 자리라 주소에서 되짚은 것보다 정확하다.
   *
   * 못 찾아도 아무 일도 하지 않는다. 지도 자리에 자리표시자가 남을 뿐이고, 그건 이
   * 조회가 붙기 전과 같은 화면이다.
   */
  const place = state.status === 'ready' ? state.place : undefined
  const needsCoordinate =
    place !== undefined && !place.coordinate && place.address !== ADDRESS_PENDING
  const address = place?.address

  useEffect(() => {
    if (!needsCoordinate || !address) return

    const controller = new AbortController()

    async function locate() {
      const response = await fetch(`/api/maps/geocode?address=${encodeURIComponent(address!)}`, {
        signal: controller.signal,
      })

      if (!response.ok) return

      const { coordinate } = (await response.json()) as Geocoded

      /* 함수형 갱신이라야 이 이펙트가 출발한 뒤에 상세가 다시 로드된 경우에도
         엉뚱한 글에 좌표를 붙이지 않는다. */
      setState((current) =>
        current.status === 'ready' && current.place.address === address
          ? { status: 'ready', place: { ...current.place, coordinate } }
          : current,
      )
    }

    locate().catch((error: unknown) => {
      if (controller.signal.aborted) return

      console.error('[places] 주소로 위치를 찾지 못했다', error)
    })

    return () => controller.abort()
  }, [needsCoordinate, address])

  if (state.status === 'ready') {
    return (
      <PlaceDetail place={state.place} onEdit={() => router.push(`/places/${state.place.id}/edit`)} />
    )
  }

  if (state.status === 'loading') return <DetailLoading />

  return (
    <DetailShell>
      <EmptyState
        icon={state.status === 'missing' ? 'search' : 'error'}
        title={state.status === 'missing' ? '맛집을 찾을 수 없습니다' : '맛집을 불러오지 못했습니다'}
        description={
          state.status === 'missing'
            ? '지워졌거나 주소가 잘못됐습니다.'
            : '잠시 후 다시 시도해주세요.'
        }
      />
    </DetailShell>
  )
}

type State =
  | { status: 'loading' }
  | { status: 'ready'; place: PlaceDetailItem }
  | { status: 'missing' }
  | { status: 'failed' }

/** 값이 없을 때도 화면 껍데기는 PlaceDetail 과 같아야 위치가 흔들리지 않는다. */
function DetailShell({ children }: { children: ReactNode }) {
  return (
    <PageShell activeIndex={0} tabBar={false} width={READING}>
      <PageHeader title="맛집 상세" backHref="/" className="-mx-4 md:mx-0 md:pt-8 md:pb-4" />
      {children}
    </PageShell>
  )
}

function DetailLoading() {
  return (
    <DetailShell>
      <div aria-busy="true" aria-label="맛집 불러오는 중" className="flex flex-col">
        <Skeleton shape="rect" className="-mx-4 rounded-none md:mx-0 md:rounded-lg" width="auto" height={240} />
        <div className="bg-background-surface -mx-4 flex flex-col gap-4 p-4 md:mx-0 md:mt-4 md:rounded-lg md:p-6">
          <Skeleton width={200} height={24} />
          <Skeleton width={140} height={14} />
          <Skeleton width="100%" height={14} />
          <Skeleton width="80%" height={14} />
        </div>
      </div>
    </DetailShell>
  )
}
