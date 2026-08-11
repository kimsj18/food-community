'use client'

import { useEffect, useState } from 'react'

import { EmptyState, Skeleton } from '@/design-system/components'

import { CARD_GRID, PlaceCard } from './_components'
import type { PlaceListItem } from './api/places/route'

/**
 * 메인 화면의 맛집 목록. design.pen `07 Main Page (Warm) > List Section` 의 카드 그리드다.
 *
 * 데이터는 `/api/places` 하나에서만 온다. 이 컴포넌트는 Supabase 를 모른다
 * (CLAUDE.md "데이터 접근 = Next.js BFF").
 *
 * 서버 컴포넌트가 아니라 클라이언트에서 부르는 이유는 mypage 의 ProfileSection 과 같다 —
 * 서버 컴포넌트가 자기 Route Handler 를 부르면 HTTP 를 한 번 더 돈다.
 */
export function PlaceList() {
  const [state, setState] = useState<State>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      const response = await fetch('/api/places', { signal: controller.signal })

      if (!response.ok) throw new Error(`GET /api/places → ${response.status}`)

      setState({ status: 'ready', places: (await response.json()) as PlaceListItem[] })
    }

    load().catch((error: unknown) => {
      if (controller.signal.aborted) return

      console.error('[main] 맛집 목록을 불러오지 못했다', error)
      setState({ status: 'failed' })
    })

    return () => controller.abort()
  }, [])

  if (state.status === 'loading') return <ListLoading />

  if (state.status === 'failed') {
    return (
      <EmptyState
        icon="error"
        title="목록을 불러오지 못했습니다"
        description="잠시 후 다시 시도해주세요."
      />
    )
  }

  if (state.places.length === 0) {
    return (
      <EmptyState
        icon="bookmark"
        title="아직 등록된 맛집이 없어요"
        description="오른쪽 아래 + 버튼으로 첫 맛집을 등록해보세요."
      />
    )
  }

  return (
    <ul className={CARD_GRID} data-testid="place-grid">
      {state.places.map((place) => (
        <li key={place.id} className="flex">
          <PlaceCard place={place} className="w-full" />
        </li>
      ))}
    </ul>
  )
}

type State =
  | { status: 'loading' }
  | { status: 'ready'; places: PlaceListItem[] }
  | { status: 'failed' }

/** 카드와 같은 그리드에 같은 높이로 깔린다. 값이 들어와도 아래가 밀리지 않게. */
function ListLoading() {
  return (
    <ul className={CARD_GRID} aria-busy="true" aria-label="맛집 목록 불러오는 중">
      {Array.from({ length: 4 }, (_, index) => (
        <li key={index} className="flex">
          {/* Card 스펙: Image Area 160 + Content(padding 16, 제목 20 + 설명 20 + gap 8) */}
          <Skeleton shape="rect" width="100%" height={264} className="rounded-md" />
        </li>
      ))}
    </ul>
  )
}
