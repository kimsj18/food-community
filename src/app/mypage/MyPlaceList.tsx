'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import { EmptyState, IconButton, Skeleton } from '@/design-system/components'

import { CARD_GRID, PlaceCard, readApiFailure } from '../_components'
import type { PlaceListItem } from '../api/places/route'
import { PlaceDeleteDialog } from './PlaceDeleteDialog'

/**
 * design.pen: `11 My Page (Warm) > Posts Section`
 *
 * 데이터는 `/api/places?mine=true` 하나에서만 온다. 누구 글을 줄지는 BFF 가 쿠키
 * 세션으로 정하므로 이 컴포넌트는 로그인 사용자가 누구인지조차 모른다
 * (CLAUDE.md "데이터 접근 = Next.js BFF").
 *
 * 서버 컴포넌트가 아니라 클라이언트에서 부르는 이유는 ProfileSection 과 같다 —
 * 서버 컴포넌트가 자기 Route Handler 를 부르면 HTTP 를 한 번 더 돈다.
 *
 * 제목의 개수는 값이 온 뒤에야 알 수 있다. 그래서 카드만이 아니라 섹션 전체가 여기 있다.
 *
 * 삭제도 여기 있다. 내 글만 지울 수 있고 내 글 목록이 여기뿐이라, 카드 위의 X 버튼은
 * 이 목록에만 붙는다(메인의 PlaceList 는 남의 글도 함께 그린다).
 */
export function MyPlaceList() {
  const router = useRouter()
  const [state, setState] = useState<State>({ status: 'loading' })
  const [deleting, setDeleting] = useState<Deleting | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      const response = await fetch('/api/places?mine=true', { signal: controller.signal })

      // proxy 가 /mypage 를 이미 막고 있으니, 여기서 401 이면 보는 중에 세션이 끊긴 것이다.
      if (response.status === 401) {
        router.replace('/login')
        return
      }

      if (!response.ok) throw new Error(`GET /api/places?mine=true → ${response.status}`)

      setState({ status: 'ready', places: (await response.json()) as PlaceListItem[] })
    }

    load().catch((error: unknown) => {
      if (controller.signal.aborted) return

      console.error('[mypage] 내가 쓴 글을 불러오지 못했다', error)
      setState({ status: 'failed' })
    })

    return () => controller.abort()
  }, [router])

  /**
   * 소프트 삭제. 성공하면 목록을 다시 받지 않고 그 카드만 뺀다 — 서버가 이미
   * "이 글은 없다" 고 답했고, 다시 받아도 같은 목록에서 그 한 줄만 빠질 뿐이다.
   *
   * 실패는 모달을 열어 둔 채 알린다. 카드가 사라졌다가 되살아나는 것보다,
   * 아직 안 지워졌다고 그 자리에서 말하는 편이 덜 헷갈린다.
   */
  async function confirmDelete() {
    if (!deleting) return

    const { place } = deleting

    setDeleting({ place, pending: true })

    try {
      const response = await fetch(`/api/places/${place.id}`, { method: 'DELETE' })

      if (!response.ok) {
        const failure = await readApiFailure(response, '맛집을 삭제하지 못했습니다.')

        if (failure.status === 401) {
          router.replace('/login')
          return
        }

        setDeleting({ place, pending: false, error: failure.message })
        return
      }

      setState((current) =>
        current.status === 'ready'
          ? { ...current, places: current.places.filter((item) => item.id !== place.id) }
          : current,
      )
      setDeleting(null)
    } catch (cause) {
      console.error('[mypage] 맛집을 삭제하지 못했다', cause)
      setDeleting({ place, pending: false, error: '맛집을 삭제하지 못했습니다.' })
    }
  }

  return (
    <section className="flex flex-col gap-3 py-4">
      {/* 시안은 "내가 쓴 글 (3)". 개수는 값이 온 뒤에만 붙인다. */}
      <h2 className="text-heading-sm text-text-default">
        {state.status === 'ready' ? `내가 쓴 글 (${state.places.length})` : '내가 쓴 글'}
      </h2>

      <Body state={state} onDelete={(place) => setDeleting({ place, pending: false })} />

      {deleting ? (
        <PlaceDeleteDialog
          title={deleting.place.title}
          deleting={deleting.pending}
          error={deleting.error}
          onConfirm={confirmDelete}
          onClose={() => setDeleting(null)}
        />
      ) : null}
    </section>
  )
}

type State =
  | { status: 'loading' }
  | { status: 'ready'; places: PlaceListItem[] }
  | { status: 'failed' }

/** 확인 모달이 떠 있는 대상. `pending` 은 DELETE 를 보내는 중이라는 뜻이다. */
type Deleting = {
  place: PlaceListItem
  pending: boolean
  error?: string
}

function Body({
  state,
  onDelete,
}: {
  state: State
  onDelete: (place: PlaceListItem) => void
}) {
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
        icon="edit"
        title="아직 쓴 글이 없어요"
        description="맛집을 등록하면 여기에 모입니다."
      />
    )
  }

  return (
    <ul className={CARD_GRID} data-testid="my-place-grid">
      {state.places.map((place) => (
        // relative: 삭제 버튼이 카드 오른쪽 위에 겹친다.
        <li key={place.id} className="relative flex">
          <PlaceCard place={place} className="w-full" />

          {/* 카드 링크 안이 아니라 형제로 둔다. 링크 안에 버튼을 넣으면 유효하지 않은
              HTML 이고, 삭제를 누를 때마다 상세로 넘어가려는 링크와 겨루게 된다.
              라벨에 제목을 넣는 이유는 카드마다 같은 버튼이 하나씩 있기 때문이다. */}
          <IconButton
            icon="close"
            size={32}
            variant="neutral"
            label={`${place.title} 삭제`}
            className="absolute top-2 right-2 z-10"
            data-testid={`delete-place-${place.id}`}
            onClick={() => onDelete(place)}
          />
        </li>
      ))}
    </ul>
  )
}

/** 카드와 같은 그리드에 같은 높이로 깔린다. 시안의 카드 3장 자리를 미리 잡아 둔다. */
function ListLoading() {
  return (
    <ul className={CARD_GRID} aria-busy="true" aria-label="내가 쓴 글 불러오는 중">
      {Array.from({ length: 3 }, (_, index) => (
        <li key={index} className="flex">
          {/* Card 스펙: Image Area 160 + Content(padding 16, 제목 20 + 설명 20 + gap 8) */}
          <Skeleton shape="rect" width="100%" height={264} className="rounded-md" />
        </li>
      ))}
    </ul>
  )
}
