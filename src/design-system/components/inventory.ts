/**
 * design.pen 의 UI 컴포넌트 84개를 React 컴포넌트 22개로 옮긴 결과의 대조표.
 *
 * 시안은 상태마다 별도 컴포넌트를 만들어 두지만(Btn Primary Default / Disabled / Loading),
 * 코드에서는 하나의 컴포넌트가 prop 으로 상태를 받는다. 그 매핑을 여기에 적어두어
 * 디자이너가 시안 이름으로 코드를 찾을 수 있게 한다.
 */

export type InventoryRow = {
  /** design.pen 컴포넌트 이름(공통 접두사) */
  source: string
  /** 시안에 정의된 컴포넌트 수 */
  count: number
  /** 대응하는 React 컴포넌트 */
  react: string
  /** 시안의 상태가 코드에서 무엇이 되었는지 */
  mapping: string
}

export const COMPONENT_INVENTORY: InventoryRow[] = [
  {
    source: 'Btn {Primary,Secondary,Destructive} {Default,Disabled,Loading}',
    count: 9,
    react: 'Button',
    mapping: 'variant + disabled + loading',
  },
  {
    source: 'Icon Button {Ghost,Brand,Neutral}',
    count: 3,
    react: 'IconButton',
    mapping: 'variant. size 32 는 FileItem 인스턴스에서 가져옴',
  },
  {
    source: 'TF {Text,Password} {Default,Focused,Disabled,Error}',
    count: 8,
    react: 'TextField',
    mapping: 'type + invalid + disabled. Focused 는 :focus-within',
  },
  {
    source: 'TA {Default,Focused,Disabled,Error}',
    count: 4,
    react: 'TextArea',
    mapping: 'invalid + disabled. Focused 는 :focus-within',
  },
  {
    source: 'Select {Default,Focused,Disabled,Error}',
    count: 4,
    react: 'Select',
    mapping: 'invalid + disabled. Focused 는 :focus-within',
  },
  {
    source: 'SelectItem {Default,Selected,Disabled}',
    count: 3,
    react: 'SelectItem',
    mapping: 'selected + disabled',
  },
  {
    source: 'CB {Unchecked,Checked,Indeterminate} {Default,Disabled,Error}',
    count: 9,
    react: 'Checkbox',
    mapping: 'checked(네이티브) + indeterminate + invalid + disabled',
  },
  {
    source: 'Radio {Unselected,Selected} {Default,Disabled}',
    count: 4,
    react: 'Radio',
    mapping: 'checked(네이티브) + disabled',
  },
  {
    source: 'Switch {Off,On} {Default,Disabled}',
    count: 4,
    react: 'Switch',
    mapping: 'checked(네이티브) + disabled',
  },
  {
    source: 'Chip {Unselected,Selected} {Default,Disabled}',
    count: 4,
    react: 'Chip',
    mapping: 'selected + disabled',
  },
  {
    source: 'Badge {Neutral,Success,Error,Info,Warning}',
    count: 5,
    react: 'Badge',
    mapping: 'tone',
  },
  {
    source: 'Toast {Success,Error,Info,Warning}',
    count: 4,
    react: 'Toast',
    mapping: 'tone',
  },
  {
    source: 'Dropzone {Default,Dragover,Disabled,Error}',
    count: 4,
    react: 'Dropzone',
    mapping: 'dragover + invalid + disabled',
  },
  {
    source: 'FileItem {Uploading,Complete,Error}',
    count: 3,
    react: 'FileItem',
    mapping: 'status',
  },
  {
    source: 'MenuItem {Default,Destructive} {Default,Disabled}',
    count: 4,
    react: 'MenuItem',
    mapping: 'destructive + disabled',
  },
  { source: 'Menu', count: 1, react: 'Menu', mapping: '컨테이너. MenuItem 을 children 으로' },
  { source: 'Skeleton {Text,Rect,Circle}', count: 3, react: 'Skeleton', mapping: 'shape' },
  { source: 'Spinner', count: 1, react: 'Spinner', mapping: 'size' },
  { source: 'Card', count: 1, react: 'Card', mapping: 'title / description / media' },
  { source: 'Empty State', count: 1, react: 'EmptyState', mapping: 'icon / title / description' },
  { source: 'Modal', count: 1, react: 'Modal', mapping: 'title / footer / onClose' },
  { source: 'Bottom Sheet', count: 1, react: 'BottomSheet', mapping: 'label + children' },
  {
    source: '{Top,Bottom,Tab} Navigation',
    count: 3,
    react: 'TopNavigation / BottomNavigation / TabNavigation',
    mapping: 'items + activeIndex',
  },
]

export const INVENTORY_TOTAL = COMPONENT_INVENTORY.reduce((sum, row) => sum + row.count, 0)

/**
 * reusable 심볼로 등록돼 있지 않고 화면 프레임 안에만 있지만, DS 토큰만 쓰고 있어서
 * 컴포넌트로 취급해 옮긴 것들. 심볼 목록만 훑으면 놓치는 자리다.
 *
 * 같은 화면의 Search Bar·섹션 헤더는 제외했다. 그쪽은 DM Sans / DM Serif Text 에
 * raw 폰트 크기를 쓰고 있어서 DS 이전 프로토타입 잔여물이다.
 */
export const SCREEN_COMPONENTS: InventoryRow[] = [
  {
    source: '07 Main Page (Warm) > FAB',
    count: 1,
    react: 'Fab',
    mapping: 'icon + label. shadow-brand 를 쓰는 유일한 컴포넌트',
  },
  {
    source: '08 Detail Page (Warm) > Image Indicator',
    count: 1,
    react: 'ImageIndicator',
    mapping: 'count + activeIndex. color-indicator-inactive 의 유일한 소비자',
  },
]

/**
 * design.pen 의 화면 프레임이 어느 라우트·파일로 갔는지.
 * 디자이너가 시안 이름으로 코드를 찾을 수 있게 한다.
 *
 * 12·16 은 각각 09·08 의 갱신판이라 같은 라우트를 대체한다. 13~15 는 라우트가 아니라
 * 등록 폼 위에 덮이는 화면이다(ADDITIONS 의 "장소 고르기는 라우트가 아니라 오버레이" 참고).
 */
export type ScreenRow = {
  /** design.pen 의 최상위 프레임 이름 */
  source: string
  route: string
  file: string
  /** 데스크톱까지 늘릴 때 콘텐츠 최대 폭 */
  maxWidth: string
}

export const SCREEN_INVENTORY: ScreenRow[] = [
  {
    source: '07 Main Page (Warm)',
    route: '/',
    file: 'src/app/page.tsx',
    maxWidth: '1280 — 카드 그리드 1→2→3→4열',
  },
  {
    source: '08 → 16 Detail Page Map (Warm)',
    route: '/places/[id]',
    file: 'src/app/places/[id]/PlaceDetail.tsx',
    maxWidth: '720 — 본문 가독 폭',
  },
  {
    source: '09 → 12 Register Place (Warm)',
    route: '/places/new · /places/[id]/edit',
    file: 'src/app/places/PlaceForm.tsx',
    maxWidth: '640 — 폼 폭',
  },
  {
    source: '10 Login Page (Warm)',
    route: '/login',
    file: 'src/app/login/page.tsx',
    maxWidth: '384 — 로그인 블록',
  },
  {
    source: '11 My Page (Warm)',
    route: '/mypage',
    file: 'src/app/mypage/page.tsx',
    maxWidth: '1280 — 카드 그리드 1→2→3→4열',
  },
  {
    source: '13 Place Register (Warm)',
    route: '등록·수정 폼 위 오버레이(PlacePicker 의 확인 단계)',
    file: 'src/app/places/PlaceConfirmPanel.tsx',
    maxWidth: '640 — 폼과 같은 폭',
  },
  {
    source: '14 Place Search Result (Warm)',
    route: '등록·수정 폼 위 오버레이(PlacePicker 의 검색 단계)',
    file: 'src/app/places/PlaceSearchPanel.tsx',
    maxWidth: '640 — 폼과 같은 폭',
  },
  {
    source: '15 Place Search Empty (Warm)',
    route: '위와 같음. 결과 0건일 때의 상태다',
    file: 'src/app/places/PlaceSearchPanel.tsx',
    maxWidth: '640 — 폼과 같은 폭',
  },
]

export type Finding = { title: string; detail: string }

/**
 * 옮기면서 발견한 design.pen 쪽 문제. 임의로 고치지 않고 시안 그대로 옮긴 뒤
 * 여기에 남긴다. 디자인에서 정리되면 코드도 같이 정리한다.
 */
export const DESIGN_FINDINGS: Finding[] = [
  {
    title: 'cornerRadius 10 이 토큰에 없다',
    detail:
      'radius 변수는 8/12/16/24 뿐인데 Button·TextField·TextArea·Select·Toast·Dropzone 이 전부 raw 10 을 쓴다. 20군데가 넘어 사실상 토큰이라 --radius-control 로 이름을 붙여뒀다. Checkbox 5, FileItem 썸네일 6, Skeleton Text 4 도 토큰 밖의 raw 값이다.',
  },
  {
    title: 'Badge 의 면이 border 토큰이다',
    detail:
      'Badge Success/Error/Info/Warning 의 fill 이 color-background-* 가 아니라 color-border-* 다. 배경용 토큰이 따로 없어 그렇게 쓴 것으로 보인다.',
  },
  {
    title: 'Badge Warning 의 대비가 부족하다',
    detail:
      'text-on-brand(#FFFDF8) 를 border-warning(#D97706) 위에 얹으면 12px 텍스트 기준 WCAG AA(4.5:1)에 못 미친다. a11y 애드온이 이 조합을 잡아낸다.',
  },
  {
    title: 'Switch 에 primitive 가 새어 있다',
    detail:
      'off 트랙 = color-neutral-300, on+disabled 트랙 = color-neutral-400, off+disabled 썸 = color-neutral-300. semantic 레이어에 대응하는 토큰이 없다.',
  },
  {
    title: 'Btn Destructive 가 primitive 를 쓴다',
    detail:
      'fill 이 color-error-500 이다. color-background-error 가 다크 테마 토큰(#FF6B6B)을 가리키고 있어 쓸 수 없기 때문으로 보인다. 파운데이션 단계에서 보고한 것과 같은 원인.',
  },
  {
    title: 'Radio 선택 보더가 background 토큰이다',
    detail:
      'Radio Selected Default 의 원 stroke 가 color-border-brand 가 아니라 color-background-brand 다. 값은 같다(#5E7A52).',
  },
  {
    title: 'Dropzone Disabled 의 버튼이 면에 묻힌다',
    detail:
      'Dropzone Disabled 의 fill 과 그 안 Select Button(Btn Secondary Disabled)의 fill 이 둘 다 color-background-disabled 라서 버튼 윤곽이 보이지 않는다. 시안에서도 같은 상태라 그대로 옮겼다.',
  },
  {
    title: 'FAB 와 Image Indicator 가 컴포넌트로 등록돼 있지 않다',
    detail:
      '둘 다 DS 토큰만 쓰는데 reusable 심볼이 아니라 화면 프레임 안에만 있다. 특히 Image Indicator 는 color-indicator-inactive 세만틱 토큰의 유일한 소비자라, 컴포넌트 목록만 보고 옮기면 그 토큰이 쓰이는 데 없이 남는다. design.pen 에서 컴포넌트로 승격하는 게 좋겠다.',
  },
  {
    title: 'hover / pressed 상태가 없다',
    detail:
      'Button·Chip·MenuItem·SelectItem 어디에도 hover 나 pressed 시안이 없다. 임의로 만들지 않고 비워뒀다.',
  },

  /* --- 화면 프레임 5장을 옮기며 나온 것들 ------------------------------------ */

  {
    title: '화면이 DS 밖 폰트를 쓴다',
    detail:
      '07~11 화면 프레임의 raw 텍스트 노드가 Pretendard 가 아니라 DM Sans / DM Serif Text 다. 크기도 22·15·13·11 로 타입 래더(12/14/16/20/24/28/32/36)에 없다. DS 이전 프로토타입 잔여물로 보여, 가장 가까운 타입 스타일로 옮겼다: 22 serif→heading-lg, 15→label-lg, 13→body-md, 11→label-md. 14·16·12 는 그대로 맞아떨어진다. 시안을 Pretendard 로 정리하면 이 매핑은 사라진다.',
  },
  {
    title: '상세 본문의 lineHeight 1.7 이 토큰에 없다',
    detail:
      'font-line-height 토큰은 tight 1.2 / normal 1.4 뿐인데 08 Detail Page 의 Detail Body 만 1.7 이다. body-md 의 1.4 로 옮겼다. 긴 본문용 line-height 가 필요하면 토큰으로 올리는 게 낫다.',
  },
  {
    title: 'gap 10 / 48 이 spacing 스케일 밖이다',
    detail:
      'spacing 토큰은 8/12/16/20/24/32 인데, Search Bar·Author Row·Photo Row·Google 버튼이 gap 10 을, 로그인 Main Content 가 gap 48 을 쓴다. radius 10 과 같은 성격이라 값 그대로 옮겼다(gap-2.5 / gap-12).',
  },
  {
    title: 'Add Photo 의 cornerRadius 14 가 토큰에 없다',
    detail:
      '09 Register 의 Add Photo 타일만 14 다. radius 토큰(8/12/16/24) 중 어느 쪽으로도 딱 떨어지지 않아 12(radius-md)로 맞췄다. Search Bar 의 22 는 높이 44 의 절반이라 pill 의도로 보고 rounded-full 로 옮겼다.',
  },
  {
    title: 'Search Bar 가 TextField 와 다른 모양이다',
    detail:
      '07 Main 의 Search Bar 는 height 44 / radius 22 / padding 14 인데 DS 의 TextField 는 40 / 10 / 16 이다. 같은 입력인데 규격이 둘로 갈린다. 시안 그대로 별도 컴포넌트(app/_components/SearchBar)로 옮겼지만, 디자인에서 하나로 합치는 게 맞아 보인다.',
  },
  {
    title: '07 Main 의 Top Navigation 이 뒤로가기를 노출한다',
    detail:
      '루트 화면인데 Top Navigation 인스턴스("동네맛집")가 왼쪽 chevron-left 를 그대로 켜 둔다. 11 My Page 는 같은 자리를 opacity 0 으로 껐다. 돌아갈 곳이 없는 버튼이라 코드에서도 왼쪽 자리만 비웠고, 제목 바와 오른쪽 더보기 버튼은 시안대로 둔다.',
  },
  {
    title: 'Image Indicator 의 위치가 정중앙·정하단이 아니다',
    detail:
      '08 Detail 의 Image Indicator 는 absolute x 155 / y 330 이다. 폭 54 라 중심이 182(프레임 중심 180 에서 2px 오른쪽)이고, 아래로는 히어로 바닥 350 에서 2px 뜬다. 나란한 값이 아니라 옮기다 만 좌표로 보여서, 코드에서는 의도대로 가로 정중앙 + 아래 12 로 넣었다. 시안에서 정렬을 잡아주면 좋겠다.',
  },
  {
    title: '08 Detail·09 Register 프레임에는 Bottom Nav 가 없다',
    detail:
      '07 Main·11 My Page 에만 Bottom Navigation 이 있다. 탭에서 밀려 올라온 화면이라 탭바를 감추고 뒤로가기로 돌아가는 구성으로 읽었고, 코드도 그 두 화면에서만 모바일 탭바를 그린다(PageShell 의 tabBar). 데스크톱 헤더는 시안에 근거가 없고 웹에서는 상세에서도 사이트 내비게이션이 남는 쪽이 맞아 그대로 뒀다.',
  },
  {
    title: 'map / map-pin 이 Iconography 프레임 밖에 있다',
    detail:
      '08 Detail 의 Map Area·Addr Row 와 09 Register 의 Map Box 가 lucide map / map-pin 노드를 직접 쓰는데, Iconography 프레임의 36종에는 없다. 화면을 옮기려면 필요해서 ICON_REGISTRY 뒤에 2종을 붙였다(총 38종). design.pen 의 Iconography 프레임에도 컴포넌트로 넣어주면 좋겠다.',
  },
  {
    title: '프로필 수정 버튼의 아이콘만 16이다',
    detail:
      '11 My Page 의 Edit Name Btn 은 Icon Button Ghost(48) 인데 안의 아이콘만 edit-16 으로 바꿔 끼웠다. 다른 인스턴스는 전부 24 다. DS 의 IconButton 은 버튼 크기에서 아이콘 크기가 정해져서(48→24, 32→20) 이 조합을 표현할 수 없다. 히트 영역이 있는 48 을 택했고 아이콘은 24 로 나온다.',
  },
  {
    title: 'Btn Secondary 의 보더가 나란한 버튼의 폭을 어긋나게 한다',
    detail:
      '08 Detail 의 수정하기(Secondary) / 삭제하기(Destructive) 는 시안에서 둘 다 fill_container 라 같은 폭이다. 코드에서 flex-1 로 두면 Secondary 의 1px 보더가 최소 크기에 섞여 159/157 로 어긋난다. grid-cols-2 로 나눠 해결했다. 시안에서 Secondary 만 보더를 갖는 구조 자체는 그대로다.',
  },
  {
    title: 'Card 의 기본 폭 280 을 쓰는 화면이 없다',
    detail:
      'Card 컴포넌트는 width 280 인데, 07 Main·11 My Page 의 인스턴스 7개가 전부 fill_container 로 덮어쓴다. 코드에서도 매번 덮어써야 해서 PlaceCard 가 `w-full!` 로 이긴다. 컴포넌트 기본값을 fill_container 로 두는 게 실제 쓰임에 맞겠다.',
  },
  {
    title: '프로필 이미지를 바꾸는 자리가 시안에 없다',
    detail:
      '11 My Page 의 Profile Image 80 원은 언제나 user 아이콘 플레이스홀더고, 옆의 Edit Name Btn 은 이름만 가리킨다. 사용자가 사진을 올릴 수 있어야 해서 그 버튼 하나가 닉네임과 이미지를 같이 여는 모달을 띄우게 했고, 라벨도 "프로필 수정" 으로 바꿨다(ProfileHeader). 이미지가 있으면 같은 80 원 안에 object-cover 로 채운다. 시안에 사진 있는 상태와 변경 진입점을 그려주면 좋겠다.',
  },
  {
    title: '고른 사진을 보여주는 자리가 시안에 없다',
    detail:
      '09 Register 의 Photo Section 은 Add Photo 타일(0/5) 하나뿐이다. 사진이 담긴 뒤의 상태가 없어서, 무엇을 골랐는지 볼 수도 잘못 고른 것을 지울 수도 없다. 타일과 같은 기하(80 정사각 / radius 12 / border-default)로 썸네일을 만들어 옆에 붙였고, 오른쪽 위에 24 원형 삭제 버튼(background-overlay + close-16)을 얹었다. 시안에 "사진 n/5" 상태를 그려주면 좋겠다.',
  },
  {
    title: '09 Register 의 주소 입력이 갈 곳이 없다 — 12~15 로 해소',
    detail:
      '주소 검색 화면이 없어 Disabled 로 잠가 뒀던 자리다. 시안 12~15 가 장소 검색 흐름을 그려 주면서 값의 출처가 생겼다. 지금은 시안대로 TF Text Default 모양이고, 값은 장소 검색에서만 들어오므로 readOnly 다.',
  },
  {
    title: '08 Detail 의 사진을 넘겨보는 방법이 시안에 없다',
    detail:
      'Image Indicator 는 점 3개를 그리는데 그 사이를 오가는 제스처나 화살표가 시안에 없다. 등록은 최대 5장까지 받으므로 2장부터는 볼 방법이 없는 사진이 생긴다. 코드는 시안대로 첫 장만 히어로로 띄우고 인디케이터는 장수만 알린다(1장이면 뜻이 없어 감춘다). 스와이프든 화살표든 시안에서 정해주면 좋겠다.',
  },
  /* --- 장소·지도 시안 5장(12~16)을 옮기며 나온 것들 -------------------------- */

  {
    title: '16 Detail 에 지도가 두 번 나온다',
    detail:
      '16 은 08 에 Mini Map Section(위치 헤더 + 지도 160 + 주소)을 더한 시안인데, 아래쪽 Address Section 의 주소·지도 180 이 그대로 남아 있다. 시안에서는 두 주소의 문자열이 서로 달라("서울 강동구 성내동 123-4" / "서울 구로구 구로중앙로 123") 눈에 덜 띄지만, 코드에서는 둘 다 같은 place.address 를 그리므로 같은 주소와 같은 지도가 한 화면에 두 번 나온다. 임의로 지우지 않고 시안대로 옮겼다. 둘 중 하나만 남기는 게 좋겠다 — 위쪽만 남기면 사진 바로 아래에서 위치를 알 수 있고, 아래쪽만 남기면 본문을 읽은 뒤 위치를 본다.',
  },
  {
    title: '13 에 고른 장소의 이름이 없다',
    detail:
      '검색에서 "맛있는 식당" 을 골라 들어온 화면인데 보여주는 것은 주소뿐이다. 지도도 자리표시자라, 무엇을 골랐는지 확인할 길이 화면에 없다. 시안대로 주소만 두었다. "검색된 주소" 위에 장소 이름을 얹어주면 좋겠다.',
  },
  {
    title: '직접 입력한 장소명이 저장될 곳이 없다 — place.name 으로 해소',
    detail:
      '15 의 "이 이름으로 등록하기" 가 만들어내는 이름을 담을 컬럼이 없어 라벨로만 쓰던 자리다. place 테이블에 name 컬럼이 생기면서 주소·좌표와 함께 저장된다(title 은 사용자가 붙인 글 제목, name 은 검색에서 고른 상호명이다). 네 칸은 이제 필수라 하나라도 비면 등록·수정이 막힌다.',
  },
  {
    title: '16 에도 장소명을 보여줄 자리가 없다',
    detail:
      '13 과 같은 문제가 상세에도 있다. 저장된 장소명(place.name)을 그릴 칸이 시안에 없어서 — Mini Map Section 은 위치 헤더 + 지도 + 주소 한 줄이 전부다 — 코드에서는 "지도에서 보기 ↗" 의 검색어에만 쓴다(장소명 + 주소로 보내야 그 건물이 아니라 그 가게가 잡힌다). 주소 줄 위나 옆에 장소명 자리를 그려주면 좋겠다.',
  },
  {
    title: '12 의 "장소" 칸에 에러 상태가 없다',
    detail:
      '지도 정보(장소명·주소·좌표)가 필수가 되면서 "고르지 않았다" 를 알릴 자리가 필요해졌다. 맛집 이름·내용에는 TF Text Error 가 있는데 장소 칸은 Btn Secondary 하나뿐이다. 사진 칸과 같은 방식(버튼 아래 label-md text-error 한 줄)으로 넣었다.',
  },
  {
    title: '13 의 등록 버튼도 이름·주소 없이 활성이다',
    detail:
      '15 와 같은 문제다. "이 위치로 등록하기" 가 Btn Primary Default 인데, 아직 아무것도 고르지 않아 장소명이 없거나 지번 없는 자리로 지도를 끌어 주소가 비면 저장할 수 없는 값이 된다. 코드에서는 그때 Disabled 로 둔다. 15 와 함께 Disabled 상태를 그려주면 좋겠다.',
  },
  {
    title: '주요 버튼만 height 50 이다',
    detail:
      '12 의 저장하기, 13 의 이 위치로 등록하기, 15 의 이 이름으로 등록하기 인스턴스가 Btn 의 height 40 을 50 으로 덮어쓴다. DS 의 Button 에는 그 크기가 없어 md(40)로 옮겼다(09 도 같은 상태였다). 화면 하단의 주 액션을 크게 쓰는 규칙이라면 Button 에 size 를 하나 더 정의하는 게 맞겠다.',
  },
  {
    title: '지도 면에 깔린 것은 실제 위치가 아닌 목업이다',
    detail:
      '12·13·16 의 지도 면에 지도 스크린샷 이미지가 채워져 있다. 어느 맛집을 열어도 같은 동네가 나오는 그림이라 코드에는 넣지 않고 기존 MapPlaceholder(background-muted + map 아이콘)를 유지했다. 지도 제공자가 정해지면 그 컴포넌트만 바꾼다. 참고로 시안의 지도 면 radius 는 12 인데 앞선 핸드오프에서 16 으로 옮겨 뒀던 것을 이번에 12 로 바로잡았다.',
  },
  {
    title: '15 의 등록 버튼이 이름 없이도 활성이다',
    detail:
      '입력란은 비어 있는데 "이 이름으로 등록하기" 는 Btn Primary Default 다. 눌러도 등록할 이름이 없으므로 코드에서는 이름이 빌 때 Disabled 로 둔다. 시안에 Disabled 상태를 같이 그려주면 좋겠다.',
  },
  {
    title: '검색 전·검색 중·검색 실패 상태가 시안에 없다',
    detail:
      '14·15 는 이미 검색어가 들어가 있는 순간만 그린다. 열자마자 보이는 빈 상태, 응답을 기다리는 동안, 제공자가 막혔을 때가 없다. 코드에서는 각각 입력만 남기기 / Spinner / 오류 Empty State + 이름 직접 입력으로 채웠다. ADDITIONS 참고.',
  },
  {
    title: '"지도에서 보기 ↗" 의 대비가 부족하다',
    detail:
      'label-md(12px) 에 text-brand(#5E7A52)를 background-default(#F5F0E8) 위에 얹으면 대비가 약 3.9:1 로 WCAG AA(4.5:1)에 못 미친다. Badge Warning 과 같은 종류의 문제다. 시안 그대로 옮겼고 a11y 애드온이 이 조합을 잡아낸다. 더 진한 brand-600 이나 14px 이상이면 통과한다.',
  },
  {
    title: '"지도에서 보기 ↗" 의 목적지가 없다',
    detail:
      '16 의 링크가 어디로 가는지 시안에 표시가 없다. 장소 검색을 네이버 지역검색으로 붙였으므로 같은 네이버 지도의 검색으로 보냈다(검색어는 저장된 장소명 + 주소다). 주소가 아직 없는 옛 글(등록 대기중)에서는 검색할 말이 없어 링크를 걸지 않는다.',
  },

  {
    title: 'iOS 상태바가 화면 프레임 안에 들어 있다',
    detail:
      '5장 모두 최상단에 9:41 · 신호 · 와이파이 · 배터리 를 그린 Status Bar 프레임이 있다. 모바일 목업용 디바이스 크롬이지 앱 UI 가 아니라 웹으로는 옮기지 않았다. 시안에서는 프레임 밖 장식으로 빼두는 편이 낫다.',
  },

  /* --- 결제 화면 6장(17·18·18-1·19·20·21)을 옮기며 나온 것들 ------------------ */

  {
    title: '20 의 결제 취소 버튼 라벨이 "버튼" 이다',
    detail:
      '20 My Page + Payment 의 카드 3장 모두 Btn Secondary 인스턴스의 기본 라벨("버튼")이 그대로 남아 있다. 01-delta.txt 의 기획이 "결제 내역 탭 > 결제 취소" 라서 "결제 취소" 로 옮겼다. 시안에서 라벨을 채워주면 이 추측이 사라진다.',
  },
  {
    title: '결제 화면의 lineHeight 가 토큰 밖이다',
    detail:
      'font-line-height 토큰은 tight 1.2 / normal 1.4 뿐인데 17 의 Banner Title 이 1.3, 18 의 Product Desc 가 1.6 이다. 배너 제목은 두 줄 짜리 카드라 줄 간격이 눈에 띄어 1.3 을 그대로 옮겼고(leading-[1.3]), 상세 본문은 08 Detail 의 1.7 을 body-md 로 옮겼던 선례대로 1.4 로 맞췄다. 긴 본문용 line-height 를 토큰으로 올리면 둘 다 정리된다.',
  },
  {
    title: '버튼 높이 36 / 48 이 컴포넌트에 없다',
    detail:
      'Btn 컴포넌트는 height 40 하나뿐인데, 18·18-1·19 의 주 CTA 는 48 로, 20 의 결제 취소는 36 으로 인스턴스에서 덮어쓴다. Button size 는 md(40) / sm(32) 라 어느 쪽도 아니다. 화면에서 h-12 · h-9 로 덮어썼다. 결제 CTA 처럼 반복되는 크기면 size="lg" 로 승격하는 게 낫다.',
  },
  {
    title: '17 이 인사말 문구를 "동네맛집" 으로 바꿨다',
    detail:
      '07 의 Greeting Line1 은 "안녕하세요" 였는데 17 은 "동네맛집" 이다. 바로 위 Top Navigation 의 제목도 "동네맛집" 이라 같은 말이 두 줄 겹친다. 타이포는 17 을 따랐지만(아래 항목) 문구는 07 의 "안녕하세요" 를 유지했다 — 겹쳐 보이는 쪽이 시안의 실수로 보인다. 의도한 것이면 알려주면 바로 맞춘다.',
  },
  {
    title: '17 에서 화면 폰트가 DS 안으로 정리됐다',
    detail:
      '앞선 "화면이 DS 밖 폰트를 쓴다" 가 메인 화면에서는 풀렸다. 17 의 Greeting 두 줄이 DM Sans 14 / DM Serif 22 에서 body-md / heading-md 인스턴스로 바뀌었다. 코드도 heading-lg(24) 에서 heading-md(20) 로 따라 내렸다. 08·11 등 나머지 화면은 아직 옛 폰트라 매핑이 남아 있다.',
  },
  {
    title: 'Bottom Sheet 의 Content padding 이 시트마다 다르다',
    detail:
      'DS 의 Bottom Sheet 는 Content padding [4,20,20,20] 인데 18-1 의 Payment Sheet 는 [8,20,24,20] 이고 gap 24 가 붙는다. 컴포넌트를 고치지 않고 화면에서 덮어썼다. 시트가 하나 더 생기면 어느 쪽이 기본인지 정해야 한다.',
  },
  {
    title: '결제 화면에 로딩·실패·품절 상태가 없다',
    detail:
      '18 은 "모집중" 에 8/12명 인 순간만, 19 는 성공한 순간만 그린다. 정원이 찼을 때(12/12), 결제를 보내는 동안, 결제가 실패했을 때가 없다. 코드에는 시트 확인 버튼의 loading 만 넣어 뒀고 나머지는 만들지 않았다. PG 를 붙이기 전에 시안이 필요하다.',
  },
  {
    title: '결제 수단을 고르는 화면이 없다',
    detail:
      '19 의 영수증에는 "결제 수단: 카카오페이" 가 찍히는데, 그 값을 고르는 화면이 18·18-1 어디에도 없다. 지금은 상수로 박아 뒀다. 수단 선택이 시트 안에 들어가는지 별도 화면인지 정해야 한다.',
  },
]

/**
 * 반대로 design.pen 에 없지만 코드에 넣은 것. 전부 정적 시안으로는 표현할 수 없는
 * 동작이거나 접근성 요구사항이라 생략할 수 없는 것들이다.
 */
export const ADDITIONS: Finding[] = [
  {
    title: '키보드 포커스 링',
    detail:
      '시안의 Focused 는 입력 필드에만 있다. 버튼·칩·메뉴 항목에는 필드와 같은 처리(border-brand)를 :focus-visible 로 붙였다. components/focus.ts 한 곳에서 관리한다.',
  },
  {
    title: '회전·펄스 애니메이션',
    detail: 'Spinner 와 Button loading 의 회전, Skeleton 의 펄스. 정지 화면에는 그릴 수 없는 것들이다.',
  },
  {
    title: 'Button size="sm"',
    detail:
      'Dropzone 의 Select Button 인스턴스가 height 32 / padding 12 / radius 8 / gap 6 으로 덮어쓴 값에서 뽑았다. 별도 컴포넌트로 정의되어 있지는 않다.',
  },
  {
    title: 'ModalOverlay',
    detail:
      '컴포넌트로는 없지만 color-background-overlay 토큰이 이 용도로 정의되어 있어 같이 옮겼다.',
  },

  /* --- 화면 5장을 태블릿·데스크톱까지 늘리며 추가한 것들 ---------------------- */

  {
    title: '반응형 컨테이너 규칙',
    detail:
      'design.pen 의 화면 프레임은 전부 360 고정이다. 콘텐츠는 정해진 최대 폭까지만 커지고 남는 폭은 좌우 여백이 된다 — 카드 그리드 화면 1280, 상세 720(본문 가독 폭), 등록 640(폼 폭), 로그인 384. app/_components/layout.ts 한 곳에서 관리한다.',
  },
  {
    title: '카드 그리드',
    detail:
      '모바일 1열 → sm(640) 2열 → lg(1024) 3열 → xl(1280) 4열. gap 은 시안 List Section 의 spacing-12 를 그대로 쓴다. 1280 컨테이너에서 카드 한 장이 약 296 이라 시안의 280 과 가깝다.',
  },
  {
    title: '데스크톱 상단 헤더',
    detail:
      'Bottom Navigation 은 md(768) 미만에서만 화면 하단에 고정한다. 그 이상에서는 같은 4개 항목을 상단 헤더로 옮긴다 — 1280 화면 아래쪽에 붙은 탭바는 데스크톱 웹에서 쓰지 않는 패턴이라서다. 시안에 대조할 그림이 없어 계약 테스트도 "전환이 일어나는지"만 확인한다. app/_components/AppNavigation.',
  },
  {
    title: '데스크톱에서 화면 제목이 본문 heading 으로',
    detail:
      'Top Navigation 은 md 미만에서만 그대로 쓴다. 그 이상에서는 상단 헤더가 이미 자리를 차지해 같은 모양의 바를 하나 더 쌓게 되므로, 제목을 본문 안 heading-lg 로 올리고 액션은 우측에 붙인다. app/_components/PageHeader.',
  },
  {
    title: '폼 라벨·에러의 접근성 연결',
    detail:
      '09 Register 의 라벨·입력·에러는 시안에서 그냥 위아래로 놓여 있을 뿐이다. 스크린리더가 어떤 필드의 오류인지 읽으려면 htmlFor 와 aria-describedby 로 묶어야 해서 Field 컴포넌트가 id 를 내려준다.',
  },
  {
    title: '등록 폼의 상태 전이',
    detail:
      '09 Register 는 "이름이 비어 에러가 떠 있고 저장이 비활성"인 한 순간만 그린 정지 화면이다. 그 상태를 초기값으로 두고, 이름을 채우면 에러가 걷히고 저장이 켜지도록 이었다. 정지 화면으로는 그릴 수 없는 부분이다.',
  },
  {
    title: '라우트 설계',
    detail:
      '시안에는 화면 이름만 있고 경로가 없다. / (메인) · /places/[id] (상세) · /places/new (등록) · /login · /mypage 로 정했다. 하단 탭의 검색·저장(/search, /saved)은 시안에 화면이 없어 링크만 있고 페이지는 아직 없다.',
  },
  {
    title: '이미지 에셋 로컬화',
    detail:
      '시안의 카드·히어로 이미지가 Unsplash CDN URL 이었다. public/images/ 로 내려받아 참조한다. 테스트가 네트워크를 타면 CI·오프라인에서 불안정해지고, 시안이 참조하던 URL 이 만료되면 화면이 깨지기 때문이다.',
  },
  /* --- 장소·지도 시안 5장(12~16)을 옮기며 추가한 것들 ------------------------ */

  {
    title: '장소 고르기의 첫 화면은 13 이다',
    detail:
      '시안 13·14·15 에는 순서가 없다. "장소 입력하기" 를 누르면 지도가 있는 13 이 먼저 열리고, 13 의 검색창을 누르면 14/15 로 갔다가 고르고 나서 13 으로 돌아온다. 13 이 고른 결과를 세 칸(검색창의 이름 / 지도의 중심 / 주소)으로 한꺼번에 보여주는 화면이라, 그 앞에 검색을 두면 사용자가 무엇을 고쳤는지 볼 자리가 없다. 13 의 검색창은 값을 치는 곳이 아니라 눌러서 14 로 넘어가는 자리라 readOnly 이고 Enter/Space 로도 열린다.',
  },
  {
    title: '아직 안 고른 상태의 기본값은 서울시청',
    detail:
      '13 은 열자마자 지도를 그려야 하는데 그때는 고른 장소가 없다. 주소·좌표에 빈 값을 두면 지도가 대한민국 전체 축척으로 떨어져 핀이 어디를 가리키는지 알 수 없어서, 서울시청(37.5666805, 126.9784147 / 지번 서울특별시 중구 태평로1가 31)을 기본값으로 세웠다. 좌표와 주소가 같은 자리를 가리켜야 화면이 앞뒤가 맞는다. 검색 결과가 없어 이름만 직접 입력한 경우에도 이 두 칸은 그대로 남는다 — 알 길이 없는 값을 지어내지 않는다. 리버스 지오코딩을 붙이면 사용자가 지도를 옮긴 자리의 주소가 여기 들어온다.',
  },
  {
    title: '주소는 도로명이 아니라 지번',
    detail:
      '지역검색은 지번(address)과 도로명(roadAddress)을 둘 다 준다. 화면에 쓰는 것은 지번이고, 지번이 빈 행에서만 도로명으로 메운다. 시안의 주소 문자열이 지번 형식이다.',
  },
  {
    title: '장소 고르기는 라우트가 아니라 오버레이',
    detail:
      '시안 13~15 는 각자 Top Navigation 을 가진 전체 화면이지만, 코드에서는 등록 폼 위에 덮는 오버레이(PlacePicker)로 띄운다. 페이지를 옮기면 폼이 언마운트되어 쓰던 제목·내용이 날아가고, 고른 사진은 File 객체라 URL 이나 sessionStorage 로 실어 나를 수도 없다. 화면 그림은 시안 그대로다.',
  },
  {
    title: '검색 디바운스와 로딩·실패 상태',
    detail:
      '글자마다 BFF 를 부르면 제공자의 일일 호출량이 금방 마른다. 손이 멈추고 200ms 뒤에 한 번만 부르고, 기다리는 동안 Spinner 를 세운다. 검색이 막히면(키 없음·쿼터 초과) 오류 Empty State 를 띄우되 "장소명 직접 입력" 은 같이 열어 길이 막히지 않게 했다. 정지 화면으로는 그릴 수 없는 것들이다.',
  },
  {
    title: '장소 검색 BFF',
    detail:
      '검색 결과의 출처는 NCP API Hub 의 지역검색이고, 화면은 그것을 모른 채 `/api/places/search?q=` 만 부른다. 키는 서버 전용 env(NAVER_SEARCH_KEY_ID / NAVER_SEARCH_KEY)로만 읽고 X-NCP-APIGW-API-KEY-ID / X-NCP-APIGW-API-KEY 헤더로 나간다. 같은 API 가 developers.naver.com 쪽에도 있지만 키가 서로 통하지 않는다 — 지도(Maps)도 NCP 라 검색을 그쪽으로 맞췄다. 로그인해야 부를 수 있게 했다 — 우리 키의 호출량을 쓰는 요청인데 등록은 어차피 로그인해야 한다. 응답의 상호명에는 <b> 태그가 섞여 오므로 BFF 에서 걷어낸다.',
  },
  {
    title: '주소 저장 경로',
    detail:
      '고른 주소는 POST/PATCH `/api/places` 의 `address` 필드로 실려 place.address 에 저장된다(컬럼은 원래 있었고 DB 기본값만 쓰고 있었다). 고르지 않았으면 아예 보내지 않아 기본값 "등록 대기중" 이 그대로 걸린다.',
  },

  {
    title: '시안의 지도 스크린샷 대신 진짜 지도',
    detail:
      '13 Place Register 의 지도 면에는 지도 스크린샷이 깔려 있다. 그 자리에 네이버 지도 JS SDK v3 를 붙였다(app/_components/MapView). 시안에는 지도가 뜬 그림·컨트롤·핀이 없어서, 대조할 수 있는 건 지도가 들어가는 면(높이 3종 / radius 12 / background-muted)까지다. 축척 막대와 +/- 버튼은 시안에 없어 껐고, 좌상단 네이버 로고와 우하단 저작권 표기는 이용약관상 가릴 수 없어 그대로 둔다. 12·16 의 지도 면은 좌표를 아직 모르는 자리라 MapPlaceholder 로 남겨 뒀다.',
  },
  {
    title: '핀은 지도 위 마커가 아니라 상자 중앙 고정',
    detail:
      '시안에 핀이 없어 방식을 정해야 했다. 핀을 지도 중앙에 붙박고 지도를 끌어 맞춘다. 끌 수 있는 마커로 만들면 손가락이 핀을 가려 어디에 놓이는지 안 보이고, 화면 밖으로 나간 마커를 다시 찾아와야 한다. 좌표는 끄는 내내가 아니라 멈춘 뒤(idle) 한 번만 밖으로 알린다.',
  },
  {
    title: '지도를 끌면 주소가 따라 바뀐다',
    detail:
      '13 의 주소 칸을 정하는 길이 둘이다. 검색으로 고르면 그 장소의 지번주소가 오고, 지도를 끌어 멈추면 그 자리의 좌표를 리버스 지오코딩(/api/maps/reverse-geocode)에 물어 받은 지번주소로 바뀐다. 시안에는 검색으로 고른 상태 하나뿐이라 라벨이 "검색된 주소" 인데, 지도로 정한 주소도 같은 자리에 들어온다 — 문구는 시안대로 뒀다. 제공자는 주소를 통째로 주지 않고 시/도·시/군/구·읍/면/동·리와 번지(land.number1-number2, 산이면 type 2)를 따로 주므로 BFF 에서 합쳐 한 줄로 만든다.',
  },
  {
    title: '주소 조회 중·실패는 시안에 없는 상태',
    detail:
      '리버스 지오코딩은 왕복이 필요해서 지도를 놓은 뒤 잠깐 빈다. 그 사이 앞 주소를 그대로 두면 지도가 가리키는 곳과 다른 주소를 읽게 되므로, 주소가 앉을 자리에 "주소를 찾는 중…"(text-secondary)을 세운다. 상자 높이가 흔들리지 않게 같은 자리에 같은 타입으로 넣었다. 바다처럼 지번이 없는 자리로 옮기면 404 가 오고 "이 위치의 주소를 찾지 못했습니다" 를 세운 뒤 주소를 비운다 — 비워야 폼이 앞 장소의 주소를 싣고 가지 않는다.',
  },
  {
    title: '좌표를 저장한다',
    detail:
      'place 에 lat/lng 를 저장한다(둘은 같이 차거나 같이 빈다 — place_coordinate_pair CHECK, 그리고 한반도 밖 값은 place_coordinate_in_korea 가 막는다. 위도·경도를 뒤바꿔 넣는 실수를 DB 에서 잡기 위해서다). 덕분에 08/16 상세의 지도 두 자리와 12 Register Place 의 "위치" 미리보기가 저장된 자리를 그대로 그린다. 저장하는 값은 사용자가 13 에서 핀으로 짚은 자리라, 주소에서 되짚은 것보다 정확하다.',
  },
  {
    title: '좌표 없는 옛 글은 주소로 되짚는다',
    detail:
      '좌표 컬럼이 생기기 전에 등록된 글은 주소만 들고 있다. 그런 글에 한해 상세 화면이 /api/maps/geocode 로 주소를 좌표로 바꿔 지도를 그린다. 좌표가 이미 있으면 부르지 않고, 못 찾으면 자리표시자가 남을 뿐 화면은 그대로 굴러간다. 이 라우트만 로그인 없이 열려 있다 — 맛집 상세가 공개 화면이라 로그인 요구하면 비로그인 방문자만 지도가 빈다. 옛 글이 다 정리되면 라우트째로 지우는 게 맞다.',
  },
  {
    title: '미리보기 지도는 못 옮긴다',
    detail:
      '12 Register Place 의 "위치"(160)는 고른 주소를 되비추는 미리보기라 끌기·휠·핀치·더블탭을 다 잠갔다(MapView interactive false). 자리를 맞추는 곳은 13 Place Register 하나뿐이어야 한다 — 미리보기에서 옮길 수 있게 두면 사용자가 맞춘 자리가 아무 데도 남지 않는다. 다룰 것이 없으므로 스크린리더에도 영역(group)이 아니라 그림(img)으로 읽힌다.',
  },
  {
    title: '지도 키가 없으면 자리표시자로 떨어진다',
    detail:
      '지도는 브라우저가 직접 그려서 키(NEXT_PUBLIC_NAVER_MAP_KEY_ID)가 번들에 실린다. 네이버 클라우드 콘솔에서 Web 서비스 URL 에 도메인을 등록해 막는다. 키가 없거나 도메인이 안 맞으면 같은 크기의 빈 지도 면이 남고 등록 흐름은 그대로 굴러간다 — 지도를 못 그린다고 맛집을 못 올릴 이유는 없다. 스토리북은 키 없이 돌기 때문에 지도가 뜬 상태는 가짜 SDK(story-naver-maps)로 그린다.',
  },

  {
    title: '화면 스토리의 뷰포트 프리셋',
    detail:
      '@storybook/addon-vitest 가 스토리마다 parameters.viewport 로 실제 브라우저 폭을 바꾼다(기본 1200). MatchesDesign 계약 테스트는 전부 360 에서 돌려 시안 수치를 그대로 대조하고, 확장 구간은 834 / 1280 / 1600 스토리로 따로 확인한다. app/_components/story-viewports.ts.',
  },
]
