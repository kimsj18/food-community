import type { HTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react'

import { cn } from '../cn'
import { Icon } from '../Icon'
import { FIELD_FOCUS } from './focus'
import { FIELD_SHELL, fieldSurface } from './TextField'

export type SelectProps = {
  invalid?: boolean
  /** 아무것도 고르지 않았을 때 보여줄 문구. value="" 인 option 으로 들어간다. */
  placeholder?: string
  /** @internal 문서용 강제 포커스. */
  previewFocus?: boolean
  children: ReactNode
} & Omit<SelectHTMLAttributes<HTMLSelectElement>, 'placeholder' | 'children'>

/**
 * design.pen: Select Default / Focused / Disabled / Error
 * height 40 / padding [0,16] / gap 8 / cornerRadius 10 / body-lg + chevron-down 20
 *
 * 커스텀 드롭다운이 아니라 네이티브 select 를 씌운 형태다. 키보드 조작·모바일
 * 휠 피커·스크린리더가 전부 공짜로 따라오고, 시안의 시각 스펙은 그대로 지킬 수 있다.
 * 시안의 SelectItem 은 이 select 안에서는 쓰이지 않는다 — 아래 SelectItem 주석 참고.
 */
export function Select({
  invalid = false,
  disabled = false,
  placeholder,
  previewFocus = false,
  className,
  children,
  value,
  defaultValue,
  ...selectProps
}: SelectProps) {
  /* placeholder 를 쓰면서 값을 안 넘기면 빈 option 이 선택된 상태로 시작한다.
     제어/비제어 어느 쪽이든 호출자가 넘긴 값이 이긴다. */
  const initial = value === undefined && defaultValue === undefined && placeholder ? '' : defaultValue

  return (
    <div
      data-focus={previewFocus || undefined}
      className={cn(
        FIELD_SHELL,
        'relative',
        fieldSurface(invalid, disabled),
        /* 값이 없으면 placeholder 색, 고르면 본문 색. select 와 chevron 이 같이 따라간다. */
        disabled
          ? 'text-text-disabled'
          : "text-text-default [&:has(option[value='']:checked)]:text-text-tertiary",
        FIELD_FOCUS,
        className,
      )}
    >
      <select
        aria-invalid={invalid || undefined}
        disabled={disabled}
        className="text-body-lg w-full min-w-0 cursor-pointer appearance-none bg-transparent pr-6 text-inherit outline-none disabled:cursor-not-allowed"
        value={value}
        defaultValue={initial}
        {...selectProps}
      >
        {placeholder ? (
          <option value="" disabled>
            {placeholder}
          </option>
        ) : null}
        {children}
      </select>
      <Icon
        name="chevron-down"
        size={20}
        className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2"
      />
    </div>
  )
}

export type SelectItemProps = {
  selected?: boolean
  disabled?: boolean
  children: ReactNode
} & Omit<HTMLAttributes<HTMLDivElement>, 'children'>

/**
 * design.pen: SelectItem Default / Selected / Disabled
 * height 40 / padding [0,16] / gap 8 / cornerRadius 8 / body-lg
 *
 * 네이티브 select 의 option 은 스타일을 먹지 않으므로 이 컴포넌트는 그쪽에 쓰이지 않는다.
 * 시안대로 목록을 그려야 하는 자리 — Bottom Sheet 안의 선택 목록, 커스텀 리스트박스 —
 * 에서 행으로 쓴다. role="option" 이므로 role="listbox" 컨테이너 안에 넣을 것.
 */
export function SelectItem({
  selected = false,
  disabled = false,
  className,
  children,
  ...divProps
}: SelectItemProps) {
  return (
    <div
      role="option"
      aria-selected={selected}
      aria-disabled={disabled || undefined}
      className={cn(
        'text-body-lg flex h-10 w-full items-center gap-2 rounded-sm px-4',
        disabled
          ? 'text-text-disabled cursor-not-allowed'
          : selected
            ? 'bg-background-default text-text-brand cursor-pointer'
            : 'text-text-default cursor-pointer',
        className,
      )}
      {...divProps}
    >
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {selected ? <Icon name="check" size={20} /> : null}
    </div>
  )
}
