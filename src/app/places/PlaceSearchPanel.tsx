'use client'

import { useEffect, useId, useState } from 'react'

import { cn } from '@/design-system/cn'
import { Button, EmptyState, Spinner, TextField, TopNavigation } from '@/design-system/components'
import { FOCUS_RING_INSET } from '@/design-system/components/focus'

import { FORM } from '../_components'
import { readApiFailure } from '../_components/api-error'
import type { PlaceSearchItem } from '../api/places/search/route'

export type PlaceSearchPanelProps = {
  /** 검색어 초기값. 앞 화면(`13 Place Register`)의 검색창에 있던 이름을 이어 쓴다. */
  initialQuery?: string
  onBack: () => void
  /** 결과를 골랐다. 앞 화면으로 돌아가 이름·주소·좌표를 채운다. */
  onSelect: (place: PlaceSearchItem) => void
  /** 검색으로 못 찾아 이름만 직접 등록한다. 주소·좌표는 앞 화면의 기본값이 그대로 남는다. */
  onSubmitName: (name: string) => void
}

/**
 * 글자마다 부르면 제공자 쿼터가 금방 마른다. 손이 멈춘 뒤에 한 번만 부른다.
 * 스토리의 `findBy*` 기본 대기(1초) 안에 끝나야 해서 짧게 잡았다.
 */
export const SEARCH_DEBOUNCE_MS = 200

/**
 * design.pen: `14 Place Search Result (Warm)` / `15 Place Search Empty (Warm)`
 *
 * Search Nav Bar("장소 검색", 우측 버튼 없음)
 * → Content Wrapper(padding 16, 결과 있으면 gap 16 / 없으면 gap 24)
 *     검색 입력(TF Text) → 결과 목록(행마다 body-lg 이름 + body-md 주소, 아래 보더)
 *     또는 Empty State → Divider → 장소명 직접 입력
 * → Button Wrapper(Btn Primary "이 이름으로 등록하기")
 *
 * 두 시안은 같은 화면의 두 상태다. gap 만 16/24 로 다른데, 시안 값 그대로 옮겼다.
 *
 * 결과는 BFF 로만 받는다. 이 컴포넌트는 검색 제공자가 누구인지 모른다
 * (CLAUDE.md "데이터 접근 = Next.js BFF").
 */
export function PlaceSearchPanel({
  initialQuery = '',
  onBack,
  onSelect,
  onSubmitName,
}: PlaceSearchPanelProps) {
  const manualId = useId()
  const [query, setQuery] = useState(initialQuery)
  const [manualName, setManualName] = useState('')
  const [outcome, setOutcome] = useState<Outcome>()

  const keyword = query.trim()

  useEffect(() => {
    // 시안에는 검색 전 상태가 없다. 부를 것도 보여줄 것도 없어 입력만 남긴다.
    if (keyword === '') return

    const controller = new AbortController()

    async function search() {
      const response = await fetch(`/api/places/search?q=${encodeURIComponent(keyword)}`, {
        signal: controller.signal,
      })

      if (!response.ok) {
        const { message } = await readApiFailure(response, '장소를 검색하지 못했습니다.')

        setOutcome({ keyword, status: 'failed', message })

        return
      }

      setOutcome({
        keyword,
        status: 'ready',
        results: (await response.json()) as PlaceSearchItem[],
      })
    }

    const timer = setTimeout(() => {
      search().catch((error: unknown) => {
        if (controller.signal.aborted) return

        console.error('[places] 장소를 검색하지 못했다', error)
        setOutcome({ keyword, status: 'failed', message: '장소를 검색하지 못했습니다.' })
      })
    }, SEARCH_DEBOUNCE_MS)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [keyword])

  /* 받아 둔 결과는 지금 검색어의 것일 때만 쓴다. 아니면 아직 기다리는 중이다 —
     디바운스로 아직 부르지 않았거나, 부른 응답이 오지 않았거나. */
  const state: State =
    keyword === ''
      ? { status: 'idle' }
      : outcome?.keyword === keyword
        ? outcome
        : { status: 'loading' }

  const results = state.status === 'ready' ? state.results : []
  const hasResults = results.length > 0
  /* 결과가 없거나 검색 자체가 실패했을 때. 실패해도 길이 막히지 않게 같은 자리를 연다. */
  const manual = state.status === 'failed' || (state.status === 'ready' && !hasResults)
  const typedName = manualName.trim()

  return (
    <div className="bg-background-default flex min-h-dvh flex-col">
      <TopNavigation title="장소 검색" onBack={onBack} />

      <div className={cn(FORM, 'flex flex-1 flex-col py-4', hasResults ? 'gap-4' : 'gap-6')}>
        <TextField
          autoFocus
          aria-label="장소 검색"
          placeholder="장소를 검색해주세요"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />

        {state.status === 'loading' ? (
          <div className="flex justify-center py-10">
            <Spinner label="장소 검색 중" />
          </div>
        ) : null}

        {hasResults ? (
          <ul className="flex w-full flex-col">
            {results.map((place) => (
              <li key={place.id} className="flex">
                <button
                  type="button"
                  onClick={() => onSelect(place)}
                  className={cn(
                    'border-border-subtle flex w-full cursor-pointer flex-col items-start gap-2 border-b py-3 text-left',
                    FOCUS_RING_INSET,
                  )}
                >
                  <span className="text-body-lg text-text-default">{place.name}</span>
                  {place.address ? (
                    <span className="text-body-md text-text-secondary">{place.address}</span>
                  ) : null}
                </button>
              </li>
            ))}
          </ul>
        ) : null}

        {manual ? (
          <>
            {state.status === 'failed' ? (
              <EmptyState
                icon="error"
                title="장소를 검색하지 못했습니다"
                description={state.message}
              />
            ) : (
              /* 시안은 Empty State 인스턴스에서 Actions 프레임을 꺼 뒀다(enabled false). */
              <EmptyState title="검색 결과가 없습니다" description="다른 키워드로 검색해 보세요." />
            )}

            <hr className="border-border-subtle w-full border-t" />

            <div className="flex w-full flex-col gap-3">
              <label htmlFor={manualId} className="text-label-lg text-text-default">
                장소명 직접 입력
              </label>
              <p className="text-body-md text-text-secondary">
                검색 결과에 없는 장소는 이름을 직접 입력할 수 있습니다.
              </p>
              <TextField
                id={manualId}
                placeholder="장소명을 입력해주세요"
                value={manualName}
                onChange={(event) => setManualName(event.target.value)}
              />
            </div>
          </>
        ) : null}
      </div>

      {manual ? (
        <div className={cn(FORM, 'pt-3 pb-6')}>
          {/* 시안은 Btn Primary Default 지만, 이름이 비면 등록할 게 없어 잠가 둔다. */}
          <Button
            className="w-full"
            disabled={typedName === ''}
            onClick={() => onSubmitName(typedName)}
          >
            이 이름으로 등록하기
          </Button>
        </div>
      ) : null}
    </div>
  )
}

/** 화면이 그리는 상태. 검색어와 받아 둔 결과에서 매 렌더 계산한다. */
type State =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ready'; results: PlaceSearchItem[] }
  | { status: 'failed'; message: string }

/** 마지막으로 받아 둔 결과. 어느 검색어의 것인지 같이 들고 있어야 늦게 온 응답을 가릴 수 있다. */
type Outcome = { keyword: string } & (
  | { status: 'ready'; results: PlaceSearchItem[] }
  | { status: 'failed'; message: string }
)
