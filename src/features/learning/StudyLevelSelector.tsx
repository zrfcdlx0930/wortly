import { CaretDown, Check } from '@phosphor-icons/react'
import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import {
  defaultStudyLevel,
  studyLevels,
} from '../../domain/lexicon/study-levels'
import type { StudyLevel } from '../../domain/lexicon/study-levels'
import { previewStudyLevels } from './catalog'
import { useLearning } from './context'

const levelLabels: Record<StudyLevel, string> = {
  A1: '基础入门',
  A2: '初级进阶',
  B1: '独立表达',
  B2: '中高级应用',
}

export function StudyLevelSelector() {
  const { scope, snapshot, busy, send } = useLearning()
  const id = useId()
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLUListElement>(null)
  const selected = snapshot?.selectedLevel ?? defaultStudyLevel
  const [active, setActive] = useState<StudyLevel | null>(null)
  const open = active !== null
  const menuId = `${id}-levels`

  useLayoutEffect(() => {
    if (!open) return
    const trigger = triggerRef.current!
    const menu = menuRef.current!
    const control = trigger.parentElement!
    function positionMenu(event?: Event) {
      if (event?.target === menu) return
      const anchor = trigger.getBoundingClientRect()
      const { clientWidth, clientHeight } = document.documentElement
      const edge = 12
      const gap = 6
      if (anchor.bottom < 0 || anchor.top > clientHeight) {
        setActive(null)
        return
      }
      const above = anchor.top - edge - gap
      const below = clientHeight - anchor.bottom - edge - gap
      menu.style.maxHeight = ''
      const opensAbove = menu.offsetHeight > below && above > below
      menu.dataset.side = opensAbove ? 'above' : 'below'
      menu.style.maxHeight = `${Math.max(0, opensAbove ? above : below)}px`
      menu.style.left = `${Math.max(edge, Math.min(anchor.right - menu.offsetWidth, clientWidth - menu.offsetWidth - edge))}px`
      menu.style.top = `${opensAbove ? anchor.top - menu.offsetHeight - gap : anchor.bottom + gap}px`
    }
    function dismissOutside(event: PointerEvent) {
      const target = event.target as Node
      if (!control.contains(target) && !menu.contains(target)) setActive(null)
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
  }, [open])

  useLayoutEffect(() => {
    if (!active) return
    const menu = menuRef.current!
    const option = document.getElementById(`${menuId}-${active}`)!
    // 只滚动浮层内部，键盘移动焦点不会推动页面。
    const optionBottom = option.offsetTop + option.offsetHeight
    if (option.offsetTop < menu.scrollTop) menu.scrollTop = option.offsetTop
    else if (optionBottom > menu.scrollTop + menu.clientHeight)
      menu.scrollTop = optionBottom - menu.clientHeight
  }, [active, menuId])

  function selectLevel(level: StudyLevel) {
    setActive(null)
    triggerRef.current!.focus({ preventScroll: true })
    if (!busy && selected !== level) void send({ type: 'set-level', level })
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    switch (event.key) {
      case 'Escape':
        if (open) event.preventDefault()
        setActive(null)
        return
      case 'Tab':
        setActive(null)
        return
      case 'Enter':
      case ' ':
        if (active) {
          event.preventDefault()
          selectLevel(active)
        }
        return
      case 'ArrowUp':
      case 'ArrowDown':
      case 'Home':
      case 'End': {
        if (busy) return
        event.preventDefault()
        const index = studyLevels.indexOf(active ?? selected)
        const last = studyLevels.length - 1
        const next =
          event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? last
              : !open
                ? index
                : event.key === 'ArrowUp'
                  ? Math.max(0, index - 1)
                  : Math.min(last, index + 1)
        setActive(studyLevels[next]!)
        return
      }
    }
  }

  if (scope === 'demo' && !previewStudyLevels) return null
  return (
    <div className="study-level-control">
      <label id={`${id}-label`} className="field-label" htmlFor={id}>
        学习等级
      </label>
      <button
        type="button"
        role="combobox"
        id={id}
        ref={triggerRef}
        className="study-level-trigger"
        aria-labelledby={`${id}-label`}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={menuId}
        aria-activedescendant={active ? `${menuId}-${active}` : undefined}
        aria-disabled={busy || undefined}
        onClick={() => {
          if (!busy) setActive(open ? null : selected)
        }}
        onKeyDown={handleKeyDown}
      >
        <span>{selected}</span>
        <CaretDown size={14} weight="bold" aria-hidden="true" />
      </button>
      {createPortal(
        <ul
          id={menuId}
          ref={menuRef}
          role="listbox"
          aria-labelledby={`${id}-label`}
          aria-hidden={!open}
          className="study-level-menu"
          data-open={open ? '' : undefined}
        >
          {studyLevels.map((level) => (
            <li
              id={`${menuId}-${level}`}
              key={level}
              role="option"
              aria-selected={level === selected}
              data-active={level === active ? '' : undefined}
              onClick={() => selectLevel(level)}
            >
              <strong>{level}</strong> <span>{levelLabels[level]}</span>
              {level === selected && (
                <Check size={16} weight="bold" aria-hidden="true" />
              )}
            </li>
          ))}
        </ul>,
        document.body,
      )}
    </div>
  )
}
