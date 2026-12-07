import { CaretDown, Check } from '@phosphor-icons/react'
import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import './GlideSelect.css'

type GlideOption<Value> = {
  value: Value
  label: string
  prefix?: string
}

type GlideSelectProps<Value extends string | number> = {
  id: string
  value: Value
  options: readonly GlideOption<Value>[]
  onChange: (value: Value) => void
  describedBy?: string
  compact?: boolean
  disabled?: boolean
}

export function GlideSelect<Value extends string | number>({
  id,
  value,
  options,
  onChange,
  describedBy,
  compact = false,
  disabled = false,
}: GlideSelectProps<Value>) {
  const menuId = useId()
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(value)
  const selectedIndex = options.findIndex((option) => option.value === value)
  const selected = options[selectedIndex]
  const activeIndex = options.findIndex((option) => option.value === active)
  const expanded = open && !disabled && activeIndex >= 0

  if (open && !expanded) setOpen(false)

  useLayoutEffect(() => {
    if (!expanded) return
    const trigger = triggerRef.current!
    const menu = menuRef.current!

    function positionMenu(event?: Event) {
      if (event?.target === menu) return
      const anchor = trigger.getBoundingClientRect()
      const { clientWidth, clientHeight } = document.documentElement
      if (anchor.bottom <= 0 || anchor.top >= clientHeight) {
        setOpen(false)
        return
      }

      const edge = 12
      const gap = 6
      const above = anchor.top - edge - gap
      const below = clientHeight - anchor.bottom - edge - gap
      const opensAbove = menu.scrollHeight + 2 > below && above > below
      menu.dataset.side = opensAbove ? 'above' : 'below'
      menu.style.width = `${Math.min(compact ? 224 : anchor.width, clientWidth - 2 * edge)}px`
      menu.style.maxHeight = `${Math.max(0, opensAbove ? above : below)}px`
      const alignedLeft = compact
        ? anchor.right - menu.offsetWidth
        : anchor.left
      menu.style.left = `${Math.max(edge, Math.min(alignedLeft, clientWidth - menu.offsetWidth - edge))}px`
      menu.style.top = `${opensAbove ? anchor.top - menu.offsetHeight - gap : anchor.bottom + gap}px`
    }

    function dismissOutside(event: PointerEvent) {
      const target = event.target as Node
      if (
        !trigger.contains(target) &&
        !menu.contains(target) &&
        !trigger.labels?.[0]?.contains(target)
      ) {
        setOpen(false)
      }
    }

    positionMenu()
    document.addEventListener('pointerdown', dismissOutside)
    window.addEventListener('resize', positionMenu)
    window.addEventListener('scroll', positionMenu, true)
    return () => {
      document.removeEventListener('pointerdown', dismissOutside)
      window.removeEventListener('resize', positionMenu)
      window.removeEventListener('scroll', positionMenu, true)
    }
  }, [compact, expanded, options.length])

  useLayoutEffect(() => {
    if (!expanded) return
    const menu = menuRef.current!
    const option = document.getElementById(`${menuId}-${activeIndex}`)!
    // 只滚动菜单内部，避免移动键盘高亮时带动页面。
    const optionBottom = option.offsetTop + option.offsetHeight
    if (option.offsetTop < menu.scrollTop) menu.scrollTop = option.offsetTop
    else if (optionBottom > menu.scrollTop + menu.clientHeight)
      menu.scrollTop = optionBottom - menu.clientHeight
  }, [activeIndex, expanded, menuId])

  function pick(next: Value) {
    setOpen(false)
    triggerRef.current!.focus({ preventScroll: true })
    if (next !== value) onChange(next)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (disabled) return
    switch (event.key) {
      case 'Escape':
        if (expanded) {
          event.preventDefault()
          setOpen(false)
        }
        return
      case 'Tab':
        setOpen(false)
        return
      case 'Enter':
      case ' ':
        if (expanded) {
          event.preventDefault()
          pick(active)
        }
        return
      case 'ArrowDown':
      case 'ArrowUp':
      case 'Home':
      case 'End': {
        event.preventDefault()
        const index = expanded ? activeIndex : selectedIndex
        let next = Math.max(0, index)
        if (event.key === 'Home') next = 0
        else if (event.key === 'End') next = options.length - 1
        else if (expanded)
          next =
            event.key === 'ArrowDown'
              ? Math.min(index + 1, options.length - 1)
              : Math.max(0, index - 1)
        setActive(options[next]!.value)
        setOpen(true)
        return
      }
    }
  }

  return (
    <>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        className="glide-select"
        data-compact={compact || undefined}
        aria-labelledby={`${id}-label`}
        aria-describedby={describedBy}
        aria-haspopup="listbox"
        aria-controls={menuId}
        aria-expanded={expanded}
        aria-activedescendant={
          expanded ? `${menuId}-${activeIndex}` : undefined
        }
        aria-disabled={disabled || undefined}
        onClick={(event) => {
          if (disabled) return
          event.currentTarget.focus({ preventScroll: true })
          setActive(value)
          setOpen(!expanded)
        }}
        onKeyDown={handleKeyDown}
      >
        <span title={selected?.label}>
          {selected?.prefix ?? selected?.label}
        </span>
        <CaretDown size={14} weight="bold" aria-hidden="true" />
      </button>
      {createPortal(
        <div
          ref={menuRef}
          id={menuId}
          role="listbox"
          aria-labelledby={`${id}-label`}
          aria-hidden={!expanded}
          className="glide-select-menu"
          data-compact={compact || undefined}
          data-open={expanded || undefined}
        >
          <div
            aria-hidden="true"
            className="glide-select-highlight"
            style={{
              transform: `translateY(calc(${expanded ? activeIndex : selectedIndex} * var(--glide-row-height)))`,
            }}
          />
          {options.map((option, index) => (
            <div
              key={option.value}
              id={`${menuId}-${index}`}
              role="option"
              aria-selected={value === option.value}
              className="glide-select-option"
              onMouseDown={(event) => event.preventDefault()}
              onPointerMove={(event) => {
                if (event.pointerType === 'mouse' && active !== option.value)
                  setActive(option.value)
              }}
              onClick={() => pick(option.value)}
            >
              {option.prefix && <strong>{option.prefix}</strong>}
              {option.prefix && ' '}
              <span title={option.label}>{option.label}</span>
              {value === option.value && (
                <Check size={16} weight="bold" aria-hidden="true" />
              )}
            </div>
          ))}
        </div>,
        document.body,
      )}
    </>
  )
}
