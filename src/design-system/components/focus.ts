/**
 * design.pen 에는 Button·Chip·MenuItem 같은 클릭 요소의 포커스 상태가 없다.
 * (Focused 컴포넌트는 TextField / TextArea / Select / Dropzone 에만 존재한다.)
 *
 * 키보드 포커스 표시는 스타일 선택이 아니라 접근성 요구사항이라 생략할 수 없어서,
 * 디자인이 필드에 쓰는 포커스 처리(border-brand)를 바깥 링으로 그대로 가져왔다.
 * 디자인에서 확정되면 이 상수만 고치면 전체에 반영된다.
 */
export const FOCUS_RING =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-brand'

/**
 * 부모 폭을 꽉 채우는 요소(MenuItem, 하단/탭 네비 탭)용. 링을 안쪽에 그린다.
 * 바깥으로 내보내면 Bottom Sheet 처럼 clip 이 걸린 부모에서 잘려 보인다.
 *
 * FOCUS_RING 에 `-outline-offset-2` 를 덧붙이는 방식은 동작하지 않는다.
 * focus-visible 변형이 붙은 outline-offset-2 가 나중에 출력돼서 항상 이기기 때문에,
 * 오프셋까지 같은 변형 안에 넣어야 한다.
 */
export const FOCUS_RING_INSET =
  'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-border-brand'

/**
 * Dropzone 의 dragover 표시.
 *
 * FIELD_FOCUS 와 달리 :focus-within 을 쓰지 않는다. Dropzone 안에는 '파일 선택'
 * 버튼이 있어서, focus-within 을 걸면 키보드로 버튼에 들어갔을 뿐인데 파일을 끌어다
 * 올린 것처럼 보인다. 드래그 상태는 오직 dragover prop 으로만 켜진다.
 */
export const DRAGOVER_RING =
  'data-[dragover=true]:outline-2 data-[dragover=true]:-outline-offset-2 data-[dragover=true]:outline-border-brand data-[dragover=true]:shadow-[0_0_0_3px_var(--color-shadow-brand)]'

/**
 * 입력 필드의 포커스 상태. design.pen 의 `TF * Focused` 를 그대로 옮겼다.
 * stroke 2 + spread 3 그림자.
 *
 * 필드 테두리는 border 가 아니라 outline 으로 그린다. border 를 1px→2px 로 바꾸면
 * 박스 모델이 변해서 포커스할 때마다 안쪽 텍스트가 1px 밀리기 때문이다.
 * outline 은 레이아웃에 영향을 주지 않는다.
 *
 * `data-focus` 는 문서용 강제 상태다. Storybook 에서 실제로 포커스를 주지 않고도
 * Focused 시안을 나란히 보여주기 위한 것이고, 프로덕션 코드에서는 쓰지 않는다.
 * (Tailwind 는 소스에 문자 그대로 있는 클래스만 추출하므로 두 벌을 다 적는다.)
 */
export const FIELD_FOCUS =
  'focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-border-brand focus-within:shadow-[0_0_0_3px_var(--color-shadow-brand)] ' +
  'data-[focus=true]:outline-2 data-[focus=true]:-outline-offset-2 data-[focus=true]:outline-border-brand data-[focus=true]:shadow-[0_0_0_3px_var(--color-shadow-brand)]'
