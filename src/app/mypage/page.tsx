import { Button } from '@/design-system/components'

import { PageHeader, PageShell } from '../_components'
import { MyPageTabs } from './MyPageTabs'
import { ProfileSection } from './ProfileSection'

/**
 * design.pen: `20 My Page + Payment` / `21 My Page + Cancel History`
 * (앞선 시안 `11 My Page (Warm)` 의 갱신판)
 *
 * Top Nav("마이페이지", 좌측 버튼 opacity 0) → Profile Section → Divider
 * → Tab Nav(내 글 · 결제 내역 · 취소 내역) → 선택한 탭의 목록
 * → Logout Section(Btn Secondary) → Bottom Nav(마이 탭 활성)
 *
 * 11 에 없던 Tab Nav 가 Divider 와 목록 사이에 들어왔다. 20 과 21 은 같은 화면의
 * 두 번째·세 번째 탭이 눌린 상태라 한 화면으로 합친다.
 *
 * 카드는 메인과 같은 그리드 규칙을 쓴다.
 *
 * 프로필도 글 목록도 로그인한 사용자의 것이다. 값은 각각 `/api/auth/me` 와
 * `/api/places?mine=true` 에서 오고, 이 화면은 Supabase 를 모른다.
 * 로그인하지 않은 사람은 `src/proxy.ts` 가 이 화면에 오기 전에 /login 으로 돌린다.
 */
export default function MyPage() {
  return (
    <PageShell activeIndex={3}>
      {/* 시안의 Top Nav 는 좌측 뒤로가기만 opacity 0 으로 껐다. */}
      <PageHeader
        title="마이페이지"
        action={{ icon: 'more-vertical', label: '더보기' }}
        className="-mx-4 md:mx-0 md:pt-8"
      />

      <ProfileSection />

      <hr className="border-border-default -mx-4 border-t md:-mx-6" />

      <MyPageTabs />

      {/* Logout Section pad [8,16,16,16]. 섹션 자체가 BFF 로 POST 하는 form 이다. */}
      <form action="/api/auth/logout" method="post" className="flex pt-2 pb-4 md:justify-end">
        <Button variant="secondary" type="submit" className="w-full md:w-40">
          로그아웃
        </Button>
      </form>
    </PageShell>
  )
}
