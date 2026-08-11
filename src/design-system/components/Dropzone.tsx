import type { HTMLAttributes, ReactNode } from 'react'

import { cn } from '../cn'
import { Icon } from '../Icon'
import { Button } from './Button'
import { DRAGOVER_RING } from './focus'
import { IconButton } from './IconButton'

export type DropzoneProps = {
  /**
   * design.pen 의 `Dropzone Dragover`. 파일을 끌어다 올린 상태다.
   * 드래그 이벤트 처리는 파일 업로드 로직과 붙어 있어 앱이 맡는다 — 이 컴포넌트는
   * 넘겨받은 상태를 그리기만 하고, onDragOver/onDrop 은 그대로 통과시킨다.
   */
  dragover?: boolean
  invalid?: boolean
  disabled?: boolean
  guide?: string
  dragGuide?: string
  buttonLabel?: string
  onSelect?: () => void
} & Omit<HTMLAttributes<HTMLDivElement>, 'children'>

/**
 * design.pen: Dropzone Default / Dragover / Disabled / Error
 *
 * height 120 / padding 24 / gap 12 / cornerRadius 10 / width fill_container
 * 보더는 점선이 아니라 실선 1px 이다(dragover 만 2px + brand 그림자).
 * Dragover 에는 버튼이 없다 — 이미 손에 파일을 들고 있는 상태라서.
 */
export function Dropzone({
  dragover = false,
  invalid = false,
  disabled = false,
  guide = '파일을 여기에 드래그하거나',
  dragGuide = '여기에 파일을 놓으세요',
  buttonLabel = '파일 선택',
  onSelect,
  className,
  ...divProps
}: DropzoneProps) {
  const surface = disabled
    ? 'bg-background-disabled outline-border-disabled'
    : invalid
      ? 'bg-background-default outline-border-error'
      : 'bg-background-default outline-border-default'

  const text = disabled ? 'text-text-disabled' : dragover ? 'text-text-brand' : 'text-text-secondary'

  return (
    <div
      data-dragover={dragover || undefined}
      className={cn(
        'rounded-control flex h-30 w-full flex-col items-center justify-center gap-3 p-6 outline-1 -outline-offset-1',
        surface,
        DRAGOVER_RING,
        className,
      )}
      {...divProps}
    >
      <p className={cn('text-body-md', text)}>{dragover ? dragGuide : guide}</p>
      {dragover ? null : (
        <Button variant="secondary" size="sm" disabled={disabled} onClick={onSelect}>
          {buttonLabel}
        </Button>
      )}
    </div>
  )
}

export type FileItemStatus = 'uploading' | 'complete' | 'error'

export type FileItemProps = {
  name: string
  /** 시안: 업로드 중 "업로드 중...", 완료 "2.4 MB", 실패 "업로드 실패" */
  status: FileItemStatus
  detail: string
  /** 썸네일. 생략하면 시안의 플레이스홀더(background-muted + image 아이콘)가 나온다. */
  thumbnail?: ReactNode
  onRemove?: () => void
} & Omit<HTMLAttributes<HTMLDivElement>, 'children'>

/**
 * design.pen: FileItem Uploading / Complete / Error
 * padding [8,12] / gap 12 / cornerRadius 8 / fill background-surface / stroke 1
 * Thumbnail 40×40 r6 / Info gap 2 (label-lg + label-md) / 상태 아이콘 20 / 삭제 버튼 32
 */
export function FileItem({
  name,
  status,
  detail,
  thumbnail,
  onRemove,
  className,
  ...divProps
}: FileItemProps) {
  return (
    <div
      className={cn(
        'bg-background-surface flex w-full items-center gap-3 rounded-sm border px-3 py-2',
        status === 'error' ? 'border-border-error' : 'border-border-default',
        className,
      )}
      {...divProps}
    >
      {/* NOTE: r6 은 radius 토큰(8/12/16/24)에 없는 raw 값이다. */}
      <div className="bg-background-muted text-text-tertiary flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-[6px]">
        {thumbnail ?? <Icon name="image" size={20} />}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-label-lg text-text-default truncate">{name}</span>
        <span
          className={cn(
            'text-label-md truncate',
            status === 'error' ? 'text-text-error' : 'text-text-secondary',
          )}
        >
          {detail}
        </span>
      </div>

      {status === 'uploading' ? (
        <span className="text-text-secondary shrink-0">
          <Icon name="refresh" size={20} className="animate-spin" />
        </span>
      ) : status === 'complete' ? (
        <span className="text-text-success shrink-0">
          <Icon name="check" size={20} />
        </span>
      ) : (
        <span className="text-text-error shrink-0">
          <Icon name="error" size={20} />
        </span>
      )}

      {onRemove ? (
        <IconButton
          icon="close"
          label={`${name} 삭제`}
          size={32}
          onClick={onRemove}
          className="text-text-secondary shrink-0"
        />
      ) : null}
    </div>
  )
}
