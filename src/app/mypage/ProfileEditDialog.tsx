'use client'

import { useEffect, useId, useRef, useState, type FormEvent } from 'react'

import { Icon } from '@/design-system/Icon'
import { Button, Modal, ModalOverlay, TextField } from '@/design-system/components'
import type { ApiErrorBody } from '@/lib/api/response'

import { Field } from '../_components'
import type { Profile } from '../api/profile/route'

export type ProfileEditDialogProps = {
  nickname: string
  imageUrl: string | null
  onClose: () => void
  onSaved: (profile: Profile) => void
}

/**
 * 닉네임·프로필 이미지 수정. design.pen 의 Modal 위에 세운 화면 조합이다.
 *
 * Modal 은 패널만 그린다("마운트·닫기·포커스 트랩은 앱이 맡는다"). 그래서 Esc 와
 * 오버레이 클릭은 여기서 처리하고, 열릴 때 닉네임 입력에 포커스를 준다.
 *
 * 저장은 `PATCH /api/profile` 한 번으로 끝난다. 이미지를 별도 업로드 요청으로 나누면
 * "파일은 올라갔는데 행은 안 바뀐" 상태를 화면이 수습해야 한다. multipart 로 같이 보내고
 * 되돌리는 일은 BFF 가 맡는다. 이 컴포넌트는 Supabase 도 버킷 이름도 모른다.
 */
export function ProfileEditDialog({
  nickname: initialNickname,
  imageUrl,
  onClose,
  onSaved,
}: ProfileEditDialogProps) {
  const [nickname, setNickname] = useState(initialNickname)
  const [image, setImage] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)
  const [failure, setFailure] = useState<Failure>()
  const fileInput = useRef<HTMLInputElement>(null)
  const alertId = useId()

  const [preview, setPreview] = useState<string | null>(imageUrl)
  const objectUrl = useRef<string | null>(null)

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', onKeyDown)

    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  // 마지막으로 만든 blob: URL 을 닫을 때 푼다. 안 풀면 문서가 사는 동안 참조가 남는다.
  useEffect(
    () => () => {
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current)
    },
    [],
  )

  /**
   * 파일 선택. 미리보기 URL 은 여기(이벤트 핸들러)에서 만든다. 렌더나 이펙트에서 만들면
   * StrictMode 의 이중 실행이 그대로 새는 URL 하나가 된다.
   */
  function pickImage(file: File | null) {
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current)

    objectUrl.current = file ? URL.createObjectURL(file) : null

    setImage(file)
    setPreview(objectUrl.current ?? imageUrl)
    setFailure(undefined)
  }

  const trimmed = nickname.trim()
  const nicknameError = failure?.field === 'nickname' ? failure.message : undefined
  const generalError = failure && failure.field !== 'nickname' ? failure.message : undefined

  async function save(event: FormEvent) {
    event.preventDefault()

    if (!trimmed) {
      setFailure({ field: 'nickname', message: '닉네임을 입력해주세요.' })
      return
    }

    const body = new FormData()
    body.set('nickname', trimmed)
    if (image) body.set('image', image)

    setSaving(true)
    setFailure(undefined)

    try {
      const response = await fetch('/api/profile', { method: 'PATCH', body })

      if (!response.ok) {
        if (response.status === 401) {
          // 보는 중에 세션이 끊겼다. 화면 쪽에서 로그인으로 보내게 그대로 알린다.
          setFailure({ field: null, message: '로그인이 필요합니다. 다시 로그인해주세요.' })
          return
        }

        setFailure(toFailure(await response.json().catch(() => null)))
        return
      }

      onSaved((await response.json()) as Profile)
    } catch (cause) {
      console.error('[mypage] 프로필을 저장하지 못했다', cause)
      setFailure({ field: null, message: '프로필을 저장하지 못했습니다.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <ModalOverlay
      onClick={(event) => {
        // 패널 안쪽에서 올라온 클릭은 무시한다.
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <form onSubmit={save}>
        <Modal
          title="프로필 수정"
          onClose={onClose}
          footer={
            <>
              <Button variant="secondary" type="button" onClick={onClose} disabled={saving}>
                취소
              </Button>
              <Button type="submit" loading={saving} disabled={saving || !trimmed}>
                저장
              </Button>
            </>
          }
        >
          <div className="flex flex-col items-center gap-3 pb-4">
            <div
              aria-hidden
              className="bg-background-muted text-text-tertiary flex size-20 items-center justify-center overflow-hidden rounded-full"
            >
              {preview ? (
                /* eslint-disable-next-line @next/next/no-img-element --
                   고른 파일은 blob: URL 이고 저장된 이미지의 호스트는 환경변수라
                   둘 다 next/image 의 remotePatterns 에 적을 수 없다. ProfileHeader 와 같은 사정. */
                <img src={preview} alt="" className="size-full object-cover" />
              ) : (
                <Icon name="user" size={32} />
              )}
            </div>

            {/* 파일 입력의 기본 모양은 DS 밖이다. 감춰두고 Btn Secondary 로 연다. */}
            <input
              ref={fileInput}
              type="file"
              accept={ACCEPT}
              className="sr-only"
              onChange={(event) => pickImage(event.target.files?.[0] ?? null)}
            />
            <Button
              variant="secondary"
              size="sm"
              type="button"
              disabled={saving}
              onClick={() => fileInput.current?.click()}
            >
              {preview ? '사진 변경' : '사진 추가'}
            </Button>
          </div>

          <div className="flex flex-col gap-2">
            <Field label="닉네임" error={nicknameError}>
              {({ id, describedBy }) => (
                <TextField
                  id={id}
                  /* 모달이 열리는 순간 포커스가 갈 곳이 필요하다. 안 그러면 키보드 사용자는
                     문서 처음부터 Tab 으로 되짚어 와야 한다. */
                  autoFocus
                  maxLength={NICKNAME_MAX}
                  aria-describedby={describedBy ?? (generalError ? alertId : undefined)}
                  invalid={Boolean(nicknameError)}
                  disabled={saving}
                  placeholder="닉네임을 입력하세요"
                  value={nickname}
                  onChange={(event) => {
                    setNickname(event.target.value)
                    setFailure(undefined)
                  }}
                />
              )}
            </Field>

            {/* 이미지 문제나 서버 오류. 닉네임 필드 밑이 아니라 폼 전체의 메시지 자리다. */}
            {generalError ? (
              <p id={alertId} role="alert" className="text-label-md text-text-error">
                {generalError}
              </p>
            ) : null}
          </div>
        </Modal>
      </form>
    </ModalOverlay>
  )
}

/** BFF 와 같은 값. 넘겨 보내고 400 을 받기 전에 입력에서 먼저 막는다. */
const NICKNAME_MAX = 20

const ACCEPT = 'image/jpeg,image/png,image/webp,image/gif'

type Failure = {
  /** 메시지를 붙일 필드. 서버 오류처럼 특정 필드의 문제가 아니면 null. */
  field: 'nickname' | null
  message: string
}

/**
 * 실패 응답을 화면의 메시지 자리로 옮긴다.
 *
 * 분기는 `message` 가 아니라 `code` 로 한다. 문구는 바뀌어도 code 는 유지된다는 게
 * `lib/api/response` 의 약속이다.
 */
function toFailure(body: unknown): Failure {
  const error = (body as ApiErrorBody | null)?.error

  return {
    field: error?.code === 'invalid_nickname' ? 'nickname' : null,
    message: error?.message ?? '프로필을 저장하지 못했습니다.',
  }
}
