'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, type FormEvent } from 'react'

import { Button, TextArea, TextField } from '@/design-system/components'
import type { LatLng } from '@/lib/maps/coordinate'
import { isCompleteLocation } from '@/lib/places/location'
import {
  ADDRESS_PENDING,
  CONTENT_MIN,
  KEEP_IMAGE_IDS_FIELD,
  MAX_PLACE_IMAGES,
  MIN_PLACE_IMAGES,
  NEW_IMAGES_FIELD,
  TITLE_MAX,
} from '@/lib/places/rules'

import {
  FORM,
  Field,
  MapPlaceholder,
  MapView,
  PageHeader,
  PageShell,
  PhotoUploader,
} from '../_components'
import { readApiFailure } from '../_components/api-error'
import type { PhotoUploaderItem } from '../_components/PhotoUploader'
import type { PlaceDetailItem } from '../api/places/[id]/route'
import type { PlaceCreated } from '../api/places/route'
import { PlacePicker } from './PlacePicker'

export type PlaceFormProps = {
  /** 수정할 맛집. 없으면 등록이다. */
  place?: PlaceDetailItem
}

/**
 * design.pen: `12 Register Place (Warm)` (앞선 시안 `09 Register Error (Warm)` 의 갱신판)
 *
 * Reg Nav Bar("맛집 등록") → Form Wrapper(gap 24 / padding 16)
 *   사진(Add Photo 80 타일) / 맛집 이름(TF Text Error + 에러 문구) / 내용(TA)
 *   / 장소(Btn Secondary "장소 입력하기") / 주소(TF Text) / 위치(Map Box 160)
 * → Save Btn Wrapper(Btn Primary Disabled "저장하기")
 *
 * 12 가 09 에 더한 것은 "장소" 한 칸이다. 그 버튼이 여는 검색·확인 화면이 시안
 * `13`~`15` 이고, 코드에서는 `PlacePicker` 가 폼 위에 덮어 띄운다.
 *
 * 시안은 "이름이 비어 에러가 떠 있고 저장 버튼이 비활성"인 한 순간을 그린 것이다.
 * 등록 화면의 초기 상태가 정확히 그 모습이고, 채워 넣으면 에러가 걷힌다.
 *
 * 등록과 수정이 같은 폼이다. 다른 건 제목·초기값·보내는 곳뿐이라 한 컴포넌트에 뒀다.
 *
 * 데이터는 BFF 로만 오간다. 이 컴포넌트는 Supabase 도 버킷 이름도 모른다
 * (CLAUDE.md "데이터 접근 = Next.js BFF"). 사진 업로드를 따로 떼지 않고 폼 저장 한
 * 번에 multipart 로 같이 보내는 것도 같은 이유다 — "파일은 올라갔는데 행은 안 바뀐"
 * 상태를 화면이 수습할 일이 없다. 되돌리는 건 BFF 가 맡는다.
 *
 * 폼은 넓어질수록 쓰기 나빠서 데스크톱에서도 640 에서 멈춘다. layout.ts 의 FORM 참고.
 */
export function PlaceForm({ place }: PlaceFormProps) {
  const router = useRouter()
  const editing = place !== undefined

  const [title, setTitle] = useState(place?.title ?? '')
  const [content, setContent] = useState(place?.content ?? '')
  const [photos, setPhotos] = useState<Photo[]>(() => place?.images ?? [])

  /* 장소는 검색해서 고른다(시안 13~15). 세 칸(이름·주소·좌표)이 DB 의 지도 정보
     (`place.name/address/lat/lng`)로 그대로 저장되고, 하나라도 비면 저장할 수 없다. */
  const [placeName, setPlaceName] = useState(place?.name ?? '')
  /* 지도 정보가 생기기 전에 등록된 글에는 '등록 대기중' 이 들어 있다. 그건 주소가 아니라
     "아직 없다" 는 표시라 빈 칸으로 연다 — 고치려면 장소부터 골라야 한다. */
  const [address, setAddress] = useState(
    place && place.address !== ADDRESS_PENDING ? place.address : '',
  )
  /* 아래 "위치" 칸이 잡을 자리. 수정 화면은 저장돼 있던 좌표로 시작한다.
     옛 글에는 없어서 그때는 자리표시자가 남는다. */
  const [coordinate, setCoordinate] = useState<LatLng | undefined>(place?.coordinate)
  const [picking, setPicking] = useState(false)

  // 시안 09 는 이름 에러가 떠 있는 상태다. 등록 화면의 초기값을 거기 맞춘다.
  // 수정 화면은 값이 채워져 있어서 어차피 에러가 뜨지 않는다.
  // 장소는 시안에 에러 상태가 없어서 처음에는 조용하다 — 저장을 눌러야 알린다.
  const [touched, setTouched] = useState<Touched>({
    title: true,
    content: false,
    photos: false,
    location: false,
  })
  const [saving, setSaving] = useState(false)
  const [failure, setFailure] = useState<Failure>()

  /** 미리보기로 만든 blob: URL. 문서가 사는 동안 참조가 남지 않게 직접 푼다. */
  const objectUrls = useRef(new Set<string>())

  useEffect(
    () => () => {
      for (const url of objectUrls.current) URL.revokeObjectURL(url)
    },
    [],
  )

  const trimmedTitle = title.trim()
  const trimmedContent = content.trim()

  const titleError =
    failure?.field === 'title'
      ? failure.message
      : touched.title && trimmedTitle === ''
        ? '맛집 이름은 필수 입력 항목입니다'
        : undefined

  const contentError =
    failure?.field === 'content'
      ? failure.message
      : touched.content && trimmedContent.length < CONTENT_MIN
        ? trimmedContent === ''
          ? '내용은 필수 입력 항목입니다'
          : `내용은 ${CONTENT_MIN}자 이상 입력해주세요`
        : undefined

  const photoError =
    failure?.field === 'photos'
      ? failure.message
      : touched.photos && photos.length < MIN_PLACE_IMAGES
        ? '사진을 최소 한 장 등록해주세요'
        : undefined

  /* 지도 정보 한 벌. 네 칸이 다 차야 저장이 열린다 — BFF(`requireLocation`)와 DB
     (`place_location_required`)가 보는 것과 같은 기준이다. */
  const location = { name: placeName, address, coordinate }
  const hasLocation = isCompleteLocation(location)

  const locationError =
    failure?.field === 'location'
      ? failure.message
      : touched.location && !hasLocation
        ? '장소를 선택해주세요'
        : undefined

  const generalError = failure && failure.field === null ? failure.message : undefined

  const canSave =
    trimmedTitle !== '' &&
    trimmedContent.length >= CONTENT_MIN &&
    photos.length >= MIN_PLACE_IMAGES &&
    hasLocation

  function addPhotos(files: File[]) {
    const room = MAX_PLACE_IMAGES - photos.length

    setFailure(
      files.length > room
        ? { field: 'photos', message: `사진은 ${MAX_PLACE_IMAGES}장까지 올릴 수 있습니다` }
        : undefined,
    )

    // 미리보기 URL 은 여기(이벤트 핸들러)에서 만든다. 렌더나 이펙트에서 만들면
    // StrictMode 의 이중 실행이 그대로 새는 URL 이 된다.
    const added = files.slice(0, room).map((file) => {
      const url = URL.createObjectURL(file)
      objectUrls.current.add(url)

      return { id: `new-${url}`, url, file }
    })

    setPhotos([...photos, ...added])
    setTouched({ ...touched, photos: true })
  }

  function removePhoto(id: string) {
    const removed = photos.find((photo) => photo.id === id)

    if (removed?.file) {
      URL.revokeObjectURL(removed.url)
      objectUrls.current.delete(removed.url)
    }

    setPhotos(photos.filter((photo) => photo.id !== id))
    setTouched({ ...touched, photos: true })
    setFailure(undefined)
  }

  async function save(event: FormEvent) {
    event.preventDefault()
    setTouched({ title: true, content: true, photos: true, location: true })

    if (!canSave || saving) return
    // canSave 가 이미 본 조건이다. 여기서 다시 부르는 건 좌표가 있다는 걸 타입으로도
    // 좁히기 위해서다.
    if (!isCompleteLocation(location)) return

    const body = new FormData()
    body.set('title', trimmedTitle)
    body.set('content', trimmedContent)

    /* 지도 정보는 네 칸을 항상 같이 보낸다. 하나라도 빠지면 BFF 가 400 을 준다 —
       주소만 있고 좌표가 없는 맛집은 지도에 자리를 못 잡기 때문이다. */
    body.set('name', location.name)
    body.set('address', location.address)
    body.set('lat', String(location.coordinate.lat))
    body.set('lng', String(location.coordinate.lng))

    // 사진은 "최종 목록" 으로 보낸다. 새로 고른 건 파일로, 그대로 두는 건 id 로.
    // 여기 없는 기존 이미지는 BFF 가 지운다.
    for (const photo of photos) {
      if (photo.file) body.append(NEW_IMAGES_FIELD, photo.file)
      else body.append(KEEP_IMAGE_IDS_FIELD, photo.id)
    }

    setSaving(true)
    setFailure(undefined)

    try {
      const response = await fetch(editing ? `/api/places/${place.id}` : '/api/places', {
        method: editing ? 'PATCH' : 'POST',
        body,
      })

      if (!response.ok) {
        setFailure(await toFailure(response))
        return
      }

      const id = editing ? place.id : ((await response.json()) as PlaceCreated).id

      router.replace(`/places/${id}`)
    } catch (cause) {
      console.error('[places] 맛집을 저장하지 못했다', cause)
      setFailure({ field: null, message: '맛집을 저장하지 못했습니다.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <PageShell activeIndex={0} tabBar={false} width={FORM}>
      {/* 시안의 Reg Nav Bar 는 좌우 버튼을 둘 다 켜 둔다(opacity override 없음). */}
      <PageHeader
        title={editing ? '맛집 수정' : '맛집 등록'}
        backHref={editing ? `/places/${place.id}` : '/'}
        action={{ icon: 'more-vertical', label: '더보기' }}
        className="-mx-4 md:mx-0 md:pt-8 md:pb-4"
      />

      <form className="flex flex-col gap-6 pt-4" onSubmit={save}>
        <div className="flex w-full flex-col gap-2">
          <p className="text-label-lg text-text-default">사진</p>
          <PhotoUploader
            photos={photos}
            disabled={saving}
            onAdd={addPhotos}
            onRemove={removePhoto}
          />
          {photoError ? (
            <p role="alert" className="text-label-md text-text-error">
              {photoError}
            </p>
          ) : null}
        </div>

        <Field label="맛집 이름" error={titleError}>
          {({ id, describedBy }) => (
            <TextField
              id={id}
              aria-describedby={describedBy}
              invalid={Boolean(titleError)}
              disabled={saving}
              maxLength={TITLE_MAX}
              placeholder="맛집 이름을 입력하세요"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value)
                setFailure(undefined)
              }}
              onBlur={() => setTouched({ ...touched, title: true })}
            />
          )}
        </Field>

        <Field label="내용" error={contentError}>
          {({ id, describedBy }) => (
            <TextArea
              id={id}
              aria-describedby={describedBy}
              invalid={Boolean(contentError)}
              disabled={saving}
              placeholder="맛집에 대한 후기를 작성해주세요"
              value={content}
              onChange={(event) => {
                setContent(event.target.value)
                setFailure(undefined)
              }}
              onBlur={() => setTouched({ ...touched, content: true })}
            />
          )}
        </Field>

        {/* 시안 12 가 09 에 더한 칸. 이 버튼이 PlacePicker(시안 13~15)를 연다. */}
        <div className="flex w-full flex-col gap-2">
          <p className="text-label-lg text-text-default">장소</p>
          <Button
            variant="secondary"
            className="w-full"
            disabled={saving}
            /* 고른 뒤에는 무엇을 골랐는지가 이 자리의 값이 된다. 이름을 보여줄 다른 칸이
               시안에 없다. 라벨이 바뀌어도 무슨 버튼인지 읽히도록 aria-label 을 붙인다. */
            aria-label={placeName ? `장소 변경 (${placeName})` : undefined}
            onClick={() => setPicking(true)}
          >
            {placeName || '장소 입력하기'}
          </Button>
          {/* 시안에 없는 상태다. 지도 정보가 필수가 되면서 생긴 자리라 사진 칸의
              에러 문구와 같은 모양으로 맞췄다. */}
          {locationError ? (
            <p role="alert" className="text-label-md text-text-error">
              {locationError}
            </p>
          ) : null}
        </div>

        {/*
          주소는 사용자가 치는 값이 아니라 장소 검색에서 고른 값이다. 시안의 TF Text
          Default 모양 그대로 두되 readOnly 로 잠근다 — 직접 친 주소는 검색 결과와
          어긋나도 확인할 방법이 없다.
        */}
        <Field label="주소">
          {({ id }) => (
            <TextField id={id} readOnly placeholder="주소를 검색하세요" value={address} />
          )}
        </Field>

        <div className="flex w-full flex-col gap-2">
          <p className="text-label-lg text-text-default">위치</p>
          {/*
            고른 주소를 되비추는 미리보기다. 여기서는 옮길 수 없다(interactive false) —
            자리를 맞추는 곳은 장소 등록 화면 하나뿐이어야 한다. 좌표를 모르면
            (아직 안 골랐거나, 지도 정보가 없던 시절의 옛 글을 고치는 중이거나)
            빈 지도 면이 남고 저장 버튼도 잠겨 있다. 아무 데나 잡아 그리면 어느
            맛집이든 같은 동네를 보여주게 된다.
          */}
          {coordinate ? (
            <MapView
              label="선택한 주소의 위치 지도"
              size="sm"
              center={coordinate}
              interactive={false}
            />
          ) : (
            <MapPlaceholder label="선택한 주소의 위치 지도" size="sm" />
          )}
        </div>

        {generalError ? (
          <p role="alert" className="text-label-md text-text-error">
            {generalError}
          </p>
        ) : null}

        <div className="flex pt-1 pb-6 md:justify-end">
          <Button
            type="submit"
            disabled={!canSave || saving}
            loading={saving}
            className="w-full md:w-40"
          >
            저장하기
          </Button>
        </div>
      </form>

      {picking ? (
        <PlacePicker
          /* 이미 고른 게 있으면 거기서 다시 시작한다. 수정 화면에서 장소를 손보려고
             열었을 때 서울시청으로 되돌아가면 지금 자리를 다시 찾아야 한다. */
          initial={hasLocation ? location : undefined}
          onClose={() => setPicking(false)}
          onSelect={(picked) => {
            /* 세 칸은 같이 움직인다. PlacePicker 가 셋을 다 채운 값만 돌려주므로
               (하나라도 비면 그쪽의 등록 버튼이 잠긴다) 여기서 가릴 것이 없다. */
            setPlaceName(picked.name)
            setAddress(picked.address)
            setCoordinate(picked.coordinate)
            setPicking(false)
            setFailure(undefined)
          }}
        />
      ) : null}
    </PageShell>
  )
}

/** 화면이 들고 있는 사진. `file` 이 있으면 이번에 새로 고른 것이다. */
type Photo = PhotoUploaderItem & { file?: File }

type Touched = { title: boolean; content: boolean; photos: boolean; location: boolean }

type Failure = {
  /** 메시지를 붙일 자리. 서버 오류처럼 특정 필드의 문제가 아니면 null. */
  field: 'title' | 'content' | 'photos' | 'location' | null
  message: string
}

/** 어느 code 가 어느 필드의 문제인지. 문구가 아니라 code 로 가른다. */
const FIELD_BY_CODE: Record<string, Failure['field']> = {
  invalid_title: 'title',
  invalid_content: 'content',
  invalid_image: 'photos',
  image_too_large: 'photos',
  image_required: 'photos',
  too_many_images: 'photos',
  invalid_image_selection: 'photos',
  /* 지도 정보 네 칸. 화면에서는 "장소" 버튼 하나가 넷을 다 대표하므로 한자리로 모은다. */
  invalid_name: 'location',
  invalid_address: 'location',
  invalid_coordinate: 'location',
  location_required: 'location',
}

async function toFailure(response: Response): Promise<Failure> {
  const { status, code, message } = await readApiFailure(response, '맛집을 저장하지 못했습니다.')

  // 쓰는 중에 세션이 끊겼다. 화면을 옮기지 않고 알리기만 한다 — 입력한 내용이 날아간다.
  if (status === 401) {
    return { field: null, message: '로그인이 필요합니다. 다시 로그인해주세요.' }
  }

  return { field: code ? (FIELD_BY_CODE[code] ?? null) : null, message }
}
