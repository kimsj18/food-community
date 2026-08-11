'use client'

import { useRef } from 'react'

import { cn } from '@/design-system/cn'
import { Icon } from '@/design-system/Icon'
import { FOCUS_RING } from '@/design-system/components/focus'
import { IMAGE_ACCEPT, MAX_PLACE_IMAGES } from '@/lib/places/rules'

export type PhotoUploaderItem = {
  /** 기존 이미지는 place_image 의 id, 새로 고른 파일은 화면이 붙인 임시 키. */
  id: string
  /** 미리보기 주소. 새로 고른 파일이면 `blob:` URL 이다. */
  url: string
}

export type PhotoUploaderProps = {
  photos?: PhotoUploaderItem[]
  max?: number
  disabled?: boolean
  onAdd?: (files: File[]) => void
  onRemove?: (id: string) => void
  className?: string
}

/**
 * design.pen: `09 Register Error (Warm) > Photo Section > Add Photo`
 *
 * 80×80 / vertical gap 4 / center / fill background-surface / stroke border-default 1
 * image 아이콘 24 + "0/5" 텍스트, 둘 다 text-tertiary
 *
 * cornerRadius 는 시안이 14 인데 radius 토큰(8/12/16/24)에 없다. 12 로 맞췄고
 * inventory.ts 의 DESIGN_FINDINGS 에 남겼다.
 *
 * DS 의 Dropzone 과 역할이 겹치지만 모양이 전혀 다르다(Dropzone 은 폭을 꽉 채우는
 * 점선 영역). 시안이 이 화면에서 쓰는 건 정사각 타일이라 그대로 옮겼다.
 *
 * 담긴 사진의 썸네일은 시안에 없다. 시안은 0/5 인 순간만 그리는데, 고른 사진을 볼 수
 * 없으면 잘못 고른 것을 지울 방법도 없다. 타일과 같은 기하(80 정사각 / radius 12 /
 * border-default)로 맞춰 옆에 붙였고 DESIGN_FINDINGS 에 남겼다.
 */
export function PhotoUploader({
  photos = [],
  max = MAX_PLACE_IMAGES,
  disabled = false,
  onAdd,
  onRemove,
  className,
}: PhotoUploaderProps) {
  const input = useRef<HTMLInputElement>(null)
  const full = photos.length >= max

  return (
    <div className="flex flex-wrap gap-2.5">
      {/* 파일 입력의 기본 모양은 DS 밖이다. 감춰두고 시안의 타일로 연다. */}
      <input
        ref={input}
        type="file"
        accept={IMAGE_ACCEPT}
        multiple
        className="sr-only"
        onChange={(event) => {
          const files = [...(event.target.files ?? [])]

          // 지웠다가 같은 파일을 다시 고를 수 있어야 한다. 비우지 않으면 change 가 안 뜬다.
          event.target.value = ''

          if (files.length > 0) onAdd?.(files)
        }}
      />

      <button
        type="button"
        onClick={() => input.current?.click()}
        disabled={disabled || full}
        aria-label={`사진 추가 (${photos.length}/${max})`}
        className={cn(
          'bg-background-surface border-border-default text-text-tertiary',
          'flex size-20 shrink-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-md border',
          'disabled:cursor-not-allowed',
          FOCUS_RING,
          className,
        )}
      >
        <Icon name="image" size={24} />
        <span className="text-label-md">
          {photos.length}/{max}
        </span>
      </button>

      {photos.map((photo, index) => (
        <div
          key={photo.id}
          className="border-border-default relative size-20 shrink-0 overflow-hidden rounded-md border"
        >
          {/* eslint-disable-next-line @next/next/no-img-element --
              blob: URL 이거나 호스트가 환경변수인 주소다. 둘 다 next/image 의
              remotePatterns 에 적을 수 없다. ProfileHeader 와 같은 사정. */}
          <img src={photo.url} alt="" className="size-full object-cover" />
          <button
            type="button"
            onClick={() => onRemove?.(photo.id)}
            disabled={disabled}
            aria-label={`사진 ${index + 1} 삭제`}
            className={cn(
              'bg-background-overlay text-text-on-brand absolute top-1 right-1',
              'flex size-6 cursor-pointer items-center justify-center rounded-full',
              'disabled:cursor-not-allowed',
              FOCUS_RING,
            )}
          >
            <Icon name="close" size={16} />
          </button>
        </div>
      ))}
    </div>
  )
}
