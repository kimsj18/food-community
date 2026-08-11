'use client'

import { useRouter } from 'next/navigation'

import { Fab } from '@/design-system/components'

/**
 * design.pen: `07 Main Page (Warm) > FAB` — 화면 우하단 고정.
 *
 * DS 의 Fab 은 `<button>` 이라 `<Link>` 로 감쌀 수 없다(대화형 요소 중첩).
 * 그래서 라우팅만 여기서 붙인다.
 *
 * 오른쪽 여백은 시안 값 20 이다(x 288 + 52 = 340, 프레임 360). 컨테이너의 좌우
 * padding 16 과 다르므로 px-5 를 따로 준다. 데스크톱에서는 1280 컨테이너의
 * 오른쪽 끝(px-6)에 맞춰야 카드 그리드와 어긋나지 않는다.
 *
 * 세로 위치는 시안 값(y 680)을 쓰지 않는다. 스크롤이 없는 정지 화면에서 잡힌
 * 좌표라 실제 페이지에서는 의미가 없다. 모바일에서는 하단 탭바(56) 위로 띄운다.
 */
export function RegisterFab() {
  const router = useRouter()

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-10 md:bottom-8">
      <div className="mx-auto flex w-full max-w-320 justify-end px-5 md:px-6">
        <Fab
          label="맛집 등록"
          onClick={() => router.push('/places/new')}
          className="pointer-events-auto"
        />
      </div>
    </div>
  )
}
