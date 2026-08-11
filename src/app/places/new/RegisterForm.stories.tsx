import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, waitFor } from 'storybook/test'

import { expectStyle } from '@/design-system/components/story-ui'
import { tokenRgb } from '@/design-system/tokens'

import { mockFetch } from '../../_components/story-fetch'
import { installNaverMapsStub, lastStubbedMap, stubbedMaps } from '../../_components/story-naver-maps'
import { atViewport } from '../../_components/story-viewports'
import { PLACE_SEARCH_RESULTS } from '../../_data/places'
import { RegisterForm } from './RegisterForm'

const meta = {
  title: 'Screens/Register',
  component: RegisterForm,
  parameters: { layout: 'fullscreen' },
  tags: ['ai-generated'],
} satisfies Meta<typeof RegisterForm>

export default meta

type Story = StoryObj<typeof meta>

export const Mobile: Story = { parameters: atViewport('mobile') }
export const Tablet: Story = { parameters: atViewport('tablet') }
export const Desktop: Story = { parameters: atViewport('desktop') }

/** 저장이 열리는 최소 입력. 내용은 10자 이상이어야 한다. */
const NAME = '소문난 손칼국수'
const CONTENT = '구로시장 안쪽에 숨어있는 칼국수 맛집이에요'

type Canvas = Parameters<NonNullable<Story['play']>>[0]['canvas']

/** 제목·내용·사진. 지도 정보는 `pickPlace` 가 따로 채운다. */
async function fillForm(canvas: Canvas, fileInput: HTMLInputElement) {
  await userEvent.type(canvas.getByPlaceholderText('맛집 이름을 입력하세요'), NAME)
  await userEvent.type(canvas.getByPlaceholderText('맛집에 대한 후기를 작성해주세요'), CONTENT)
  await userEvent.upload(fileInput, new File(['photo'], 'kalguksu.jpg', { type: 'image/jpeg' }))
}

/**
 * 장소를 골라 지도 정보를 채운다. 시안 12 → 13 → 14 → 13 → 12 의 왕복이다.
 *
 * 지도 정보는 필수라 이걸 거치지 않으면 저장 버튼이 열리지 않는다.
 */
async function pickPlace(canvas: Canvas) {
  await userEvent.click(canvas.getByRole('button', { name: '장소 입력하기' }))
  await userEvent.click(await canvas.findByLabelText('장소 검색'))
  await userEvent.type(await canvas.findByRole('textbox', { name: '장소 검색' }), '역삼동')
  await userEvent.click(await canvas.findByRole('button', { name: new RegExp(PLACE.name) }))
  await userEvent.click(await canvas.findByRole('button', { name: '이 위치로 등록하기' }))
}

/** 시안 14 의 첫 결과. 13 의 "검색된 주소" 와 같은 값이다. */
const [PLACE] = PLACE_SEARCH_RESULTS

/** 가짜 지도 SDK + 장소 검색 + 등록 응답. 저장 요청은 `posted` 에 담아 둔다. */
function setUp() {
  posted = undefined

  const restoreMaps = installNaverMapsStub()
  const restoreFetch = mockFetch({
    '/api/places/search': { body: PLACE_SEARCH_RESULTS },
    '/api/places': {
      status: 201,
      body: { id: 'created-id' },
      onRequest: (request) => {
        posted = request
      },
    },
  })

  return () => {
    restoreFetch()
    restoreMaps()
  }
}

/** 저장 요청을 붙잡아 둘 자리. `setUp` 이 비우고 onRequest 가 채운다. */
let posted: Request | undefined

/**
 * design.pen: `12 Register Place (Warm)` 대조.
 *
 * 시안은 "이름이 비어 에러가 떠 있고 저장 버튼이 비활성"인 한 순간이다.
 * 초기 상태가 정확히 그 모습이어야 한다.
 *
 * 12 가 앞선 시안 `09 Register Error` 에 더한 것은 "장소" 칸 하나다.
 */
export const MatchesDesign: Story = {
  parameters: atViewport('mobile'),
  play: async ({ canvas, canvasElement }) => {
    await expect(window.innerWidth).toBe(360)

    /* Reg Nav Bar — 시안은 좌우 버튼을 둘 다 켜 둔다 */
    await expect(canvas.getByRole('heading', { name: '맛집 등록' })).toBeInTheDocument()
    await expect(canvas.getByRole('button', { name: '뒤로' })).toBeInTheDocument()
    await expect(canvas.getByRole('button', { name: '더보기' })).toBeInTheDocument()

    /* 시안의 09 Register 프레임에도 Bottom Nav 가 없다 */
    await expect(canvasElement.querySelector('[data-nav="bottom"]')).toBeNull()

    /* Form Wrapper — gap 24(spacing-24) / 좌우 마진 16 */
    const form = canvasElement.querySelector('form')!
    await expectStyle(form, { rowGap: '24px' })
    await expectStyle(canvasElement.querySelector('main')!, {
      paddingLeft: '16px',
      paddingRight: '16px',
    })

    /* 사진 — Add Photo 80 타일 */
    await expectStyle(canvas.getByRole('button', { name: '사진 추가 (0/5)' }), {
      width: '80px',
      height: '80px',
    })

    /* 맛집 이름 — TF Text Error: 보더만 error 로 바뀌고 면과 글자색은 그대로 */
    const nameInput = canvas.getByPlaceholderText('맛집 이름을 입력하세요')
    await expect(nameInput).toHaveAttribute('aria-invalid', 'true')
    await expectStyle(nameInput.parentElement!, {
      height: '40px',
      backgroundColor: tokenRgb('color-background-surface'),
      outlineColor: tokenRgb('color-border-error'),
    })

    /* 에러 문구 label-md text-error */
    await expectStyle(canvas.getByText('맛집 이름은 필수 입력 항목입니다'), {
      fontSize: '12px',
      color: tokenRgb('color-text-error'),
    })

    /* 내용 — TA Default height 96. 96 은 껍데기 기준이고 안쪽 textarea 는 padding 12×2 를 뺀 72 다. */
    const contentInput = canvas.getByPlaceholderText('맛집에 대한 후기를 작성해주세요')
    await expectStyle(contentInput.parentElement!, { height: '96px', padding: '12px 16px' })

    /* 장소 — 12 가 09 에 더한 칸. Btn Secondary Default, 폭은 fill_container */
    const placeButton = canvas.getByRole('button', { name: '장소 입력하기' })
    await expect(canvas.getByText('장소')).toBeInTheDocument()
    await expectStyle(placeButton, {
      backgroundColor: tokenRgb('color-background-surface'),
      borderTopColor: tokenRgb('color-border-default'),
    })
    const placeBox = placeButton.getBoundingClientRect()
    /* height 40 은 보더까지 포함한 값이라 computed height(38) 대신 실제 상자를 본다 */
    await expect(Math.round(placeBox.height)).toBe(40)
    await expect(Math.round(placeBox.width)).toBe(328)

    /* 주소 — TF Text Default. 값은 장소 검색에서만 오므로 비어 있고 readOnly 다. */
    const addressInput = canvas.getByPlaceholderText('주소를 검색하세요')
    await expect(addressInput).toHaveValue('')
    await expect(addressInput).toHaveAttribute('readonly')
    await expectStyle(addressInput.parentElement!, {
      height: '40px',
      backgroundColor: tokenRgb('color-background-surface'),
      outlineColor: tokenRgb('color-border-default'),
    })

    /* 위치 — Map Box height 160 */
    await expectStyle(canvas.getByRole('img', { name: '선택한 주소의 위치 지도' }), {
      height: '160px',
    })

    /* 저장하기 — Btn Primary Disabled: 면이 background-disabled, 글자 text-disabled */
    const save = canvas.getByRole('button', { name: '저장하기' })
    await expect(save).toBeDisabled()
    await expectStyle(save, {
      backgroundColor: tokenRgb('color-background-disabled'),
      color: tokenRgb('color-text-disabled'),
    })
  },
}

/**
 * 시안은 정지 화면이라 에러가 걷히는 순간을 그릴 수 없다. 이름을 채우면 에러가 사라진다.
 * 저장은 아직 열리지 않는다 — 내용과 사진이 더 필요하다.
 */
export const ClearsErrorOnceNamed: Story = {
  parameters: atViewport('mobile'),
  play: async ({ canvas }) => {
    const nameInput = canvas.getByPlaceholderText('맛집 이름을 입력하세요')

    await userEvent.type(nameInput, NAME)

    await expect(canvas.queryByText('맛집 이름은 필수 입력 항목입니다')).toBeNull()
    await expect(nameInput).not.toHaveAttribute('aria-invalid')
    await expect(canvas.getByRole('button', { name: '저장하기' })).toBeDisabled()
  },
}

/** 내용은 10자 이상이다. BFF 와 같은 규칙을 화면이 먼저 알려준다. */
export const RequiresTenCharacterContent: Story = {
  parameters: atViewport('mobile'),
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByPlaceholderText('맛집에 대한 후기를 작성해주세요'), '짧아요')
    await userEvent.tab()

    await expect(await canvas.findByText('내용은 10자 이상 입력해주세요')).toBeInTheDocument()
  },
}

/** 사진은 최소 한 장이다. 이름과 내용이 다 차 있어도 사진이 없으면 저장할 수 없다. */
export const RequiresOnePhoto: Story = {
  parameters: atViewport('mobile'),
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByPlaceholderText('맛집 이름을 입력하세요'), NAME)
    await userEvent.type(canvas.getByPlaceholderText('맛집에 대한 후기를 작성해주세요'), CONTENT)

    const save = canvas.getByRole('button', { name: '저장하기' })
    await expect(save).toBeDisabled()

    // disabled 라 클릭이 먹지 않는다. 폼 제출로 저장을 시도해 에러가 뜨는지 본다.
    save.closest('form')!.requestSubmit()

    await expect(await canvas.findByText('사진을 최소 한 장 등록해주세요')).toBeInTheDocument()
  },
}

/**
 * 저장은 `POST /api/places` 한 번으로 끝난다. 사진 업로드를 따로 떼면 "파일은 올라갔는데
 * 행은 안 바뀐" 상태를 화면이 수습해야 한다. multipart 로 같이 보내고 되돌리기는 BFF 가 맡는다.
 *
 * 지도 정보 네 칸(`name`/`address`/`lat`/`lng`)도 같은 요청에 실린다. 이 값이 DB 의
 * `place.name/address/lat/lng` 가 되고, 상세 화면의 지도가 그걸로 그려진다.
 */
export const SavesToBff: Story = {
  parameters: atViewport('mobile'),
  beforeEach: setUp,
  play: async ({ canvas, canvasElement }) => {
    const fileInput = canvasElement.querySelector<HTMLInputElement>('input[type="file"]')!
    await fillForm(canvas, fileInput)

    /* 사진이 담기면 카운터가 오르고 썸네일이 붙는다 */
    await expect(await canvas.findByRole('button', { name: '사진 추가 (1/5)' })).toBeInTheDocument()

    await pickPlace(canvas)

    const save = canvas.getByRole('button', { name: '저장하기' })
    await expect(save).toBeEnabled()
    await userEvent.click(save)

    await waitFor(() => expect(posted).toBeDefined())

    await expect(posted!.method).toBe('POST')

    const form = await posted!.formData()
    await expect(form.get('title')).toBe(NAME)
    await expect(form.get('content')).toBe(CONTENT)
    await expect(form.getAll('images')).toHaveLength(1)

    /* 지도 정보 — 고른 장소 그대로다. 좌표는 문자열로 실린다(FormData 라서). */
    await expect(form.get('name')).toBe(PLACE.name)
    await expect(form.get('address')).toBe(PLACE.address)
    await expect(form.get('lat')).toBe(String(PLACE.coordinate!.lat))
    await expect(form.get('lng')).toBe(String(PLACE.coordinate!.lng))
  },
}

/**
 * 지도 정보는 필수다. 제목·내용·사진이 다 차 있어도 장소를 고르지 않으면 저장할 수 없다.
 *
 * 시안에는 이 에러 상태가 없다 — 지도 정보가 필수가 되면서 생긴 자리라 사진 칸의 에러와
 * 같은 모양으로 맞췄다.
 */
export const RequiresPlace: Story = {
  parameters: atViewport('mobile'),
  beforeEach: setUp,
  play: async ({ canvas, canvasElement }) => {
    const fileInput = canvasElement.querySelector<HTMLInputElement>('input[type="file"]')!
    await fillForm(canvas, fileInput)

    const save = await canvas.findByRole('button', { name: '저장하기' })
    await expect(save).toBeDisabled()

    // disabled 라 클릭이 먹지 않는다. 폼 제출로 저장을 시도해 에러가 뜨는지 본다.
    save.closest('form')!.requestSubmit()

    await expect(await canvas.findByText('장소를 선택해주세요')).toBeInTheDocument()
    await expect(posted).toBeUndefined()

    /* 고르고 나면 에러가 걷히고 저장이 열린다 */
    await pickPlace(canvas)

    await expect(canvas.queryByText('장소를 선택해주세요')).toBeNull()
    await expect(canvas.getByRole('button', { name: '저장하기' })).toBeEnabled()
  },
}

/**
 * 장소를 고르면 주소 칸이 채워지고 그 값이 저장에 실린다. 시안 12 → 14 → 13 → 12 의 왕복이다.
 *
 * 라우트를 옮기지 않고 폼 위에 덮어 띄우기 때문에, 다녀와도 쓰던 제목·내용·사진이 남는다.
 * 페이지를 옮겼다면 고른 사진(File 객체)은 되살릴 방법이 없다.
 */
export const PicksPlaceForAddress: Story = {
  parameters: atViewport('mobile'),
  beforeEach: setUp,
  play: async ({ canvas, canvasElement }) => {
    const fileInput = canvasElement.querySelector<HTMLInputElement>('input[type="file"]')!
    await fillForm(canvas, fileInput)

    await pickPlace(canvas)

    /* 돌아오면 주소가 채워져 있고, 장소 버튼이 무엇을 골랐는지 보여준다 */
    await expect(canvas.getByPlaceholderText('주소를 검색하세요')).toHaveValue(PLACE.address)
    await expect(
      canvas.getByRole('button', { name: `장소 변경 (${PLACE.name})` }),
    ).toBeInTheDocument()

    /* 쓰던 내용은 그대로다 */
    await expect(canvas.getByPlaceholderText('맛집 이름을 입력하세요')).toHaveValue(NAME)

    /* "위치" 칸이 고른 자리를 잡는다. 지도는 13(1) → 검색 갔다 오며 13 다시(2) →
       폼의 미리보기(3) 순으로 만들어지고, 앞의 것들은 화면을 떠날 때 치워진다.
       미리보기는 옮길 수 없다 — 자리를 맞추는 곳은 장소 등록 화면 하나뿐이다. */
    await waitFor(() => expect(stubbedMaps).toHaveLength(3))
    await expect(lastStubbedMap().center).toEqual(PLACE.coordinate)
    await expect(lastStubbedMap().options.draggable).toBe(false)
    await expect(stubbedMaps[0].destroyed).toBe(true)
    await expect(stubbedMaps[1].destroyed).toBe(true)

    await userEvent.click(canvas.getByRole('button', { name: '저장하기' }))
    await waitFor(() => expect(posted).toBeDefined())

    await expect((await posted!.formData()).get('address')).toBe(PLACE.address)
  },
}

/** 폼은 넓어질수록 쓰기 나빠서 데스크톱에서도 640 에서 멈춘다. */
export const CapsFormWidthOnDesktop: Story = {
  parameters: atViewport('wide'),
  play: async ({ canvasElement }) => {
    const main = canvasElement.querySelector('main')!
    await expectStyle(main, { maxWidth: '640px' })
    await expect(main.getBoundingClientRect().width).toBe(640)
  },
}
