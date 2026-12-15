import { BookOpen, ChartBar, House } from '@phosphor-icons/react'
import { useEffect, useLayoutEffect, useRef } from 'react'
import type { PointerEvent } from 'react'
import { Link, useMatch, useNavigate } from 'react-router-dom'

const navigation = [
  { to: '/', demo: '/learn/demo', label: '词汇学习', icon: House },
  { to: '/grammar', demo: '/grammar/demo', label: '语法学习', icon: BookOpen },
  { to: '/records', demo: '/records/demo', label: '学习记录', icon: ChartBar },
] as const

const lastSlot = navigation.length - 1
const easeOut = 'cubic-bezier(0.23, 1, 0.32, 1)'
const prefersReducedMotion = () =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

function thumbTransform(slot: number, scale = 1) {
  return `translateX(calc(${slot} * (100% + var(--nav-gap)))) scaleX(${scale})`
}

type Drag = {
  id: number
  x: number
  y: number
  step: number
  slot: number
  moving: boolean
  reduced: boolean
}

export function BottomNav({ demo }: { demo: boolean }) {
  const navigate = useNavigate()
  const inGrammar = useMatch('/grammar/*')
  const inRecords = useMatch('/records/*')
  const inLibrary = useMatch('/library/*')
  const atHome = useMatch('/')
  const active = inGrammar ? 1 : inRecords ? 2 : inLibrary || atHome ? 0 : -1

  const navRef = useRef<HTMLElement>(null)
  const thumbRef = useRef<HTMLSpanElement>(null)
  const previousSlot = useRef(active)
  const animationRef = useRef<Animation>(null)
  const drag = useRef<Drag>(null)
  const releasedTransform = useRef<string>(null)

  useEffect(() => {
    const nav = navRef.current!
    // 只在横拖已经接管时取消浏览器的惯性手势，避免它吞掉紧接着的点按。
    function onTouchMove(event: TouchEvent) {
      if (
        drag.current?.moving &&
        event.touches.length === 1 &&
        event.cancelable
      )
        event.preventDefault()
    }
    nav.addEventListener('touchmove', onTouchMove, { passive: false })
    return () => nav.removeEventListener('touchmove', onTouchMove)
  }, [])

  useLayoutEffect(() => {
    const thumb = thumbRef.current!
    const from = previousSlot.current
    const animation = animationRef.current
    const released = releasedTransform.current
    previousSlot.current = active
    releasedTransform.current = null
    drag.current = null

    const start =
      released ??
      (animation?.playState === 'running'
        ? getComputedStyle(thumb).transform
        : thumbTransform(from))
    animation?.cancel()
    if (from === active || from < 0 || active < 0 || prefersReducedMotion())
      return

    const end = thumbTransform(active)
    // 路由立即切换，胶囊先连接两个入口，再收进目标位置。
    const direction = Math.sign(active - from)
    const frames = released
      ? [{ transform: start, easing: easeOut }, { transform: end }]
      : [
          { transform: start, easing: easeOut },
          {
            transform: thumbTransform(
              (from + active) / 2,
              1 + Math.abs(active - from),
            ),
            offset: 0.36,
            easing: easeOut,
          },
          {
            transform: thumbTransform(active + direction * 0.02, 0.96),
            offset: 0.8,
          },
          { transform: end },
        ]
    animationRef.current = thumb.animate?.(frames, {
      duration: released ? 220 : 420,
    })
  }, [active])

  function startDrag(event: PointerEvent<HTMLAnchorElement>) {
    if (
      !event.isPrimary ||
      event.button !== 0 ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    )
      return

    const link = event.currentTarget
    const gap = Number.parseFloat(
      getComputedStyle(link.parentElement!).columnGap,
    )
    drag.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      step: link.offsetWidth + gap,
      slot: active,
      moving: false,
      reduced: Boolean(prefersReducedMotion()),
    }
  }

  function moveDrag(event: PointerEvent<HTMLElement>) {
    const gesture = drag.current
    if (!gesture || gesture.id !== event.pointerId) return
    const distance = event.clientX - gesture.x
    if (!gesture.moving) {
      if (
        Math.abs(distance) < 6 ||
        Math.abs(distance) < Math.abs(event.clientY - gesture.y)
      )
        return
      gesture.moving = true
      // 越过横向阈值才捕获指针，点按、修饰键链接和纵向滚动仍走原交互。
      event.currentTarget.setPointerCapture(event.pointerId)
      animationRef.current?.cancel()
    }

    const position = active + distance / gesture.step
    gesture.slot = Math.min(lastSlot, Math.max(0, position))
    const overrun = position - gesture.slot
    const compression = gesture.reduced
      ? 0
      : Math.min(Math.abs(overrun) * 0.28, 0.18)
    thumbRef.current!.style.transform = thumbTransform(
      gesture.slot + (Math.sign(overrun) * compression) / 2,
      1 - compression,
    )
  }

  function endDrag(event: PointerEvent<HTMLElement>) {
    const gesture = drag.current
    if (!gesture || gesture.id !== event.pointerId) return
    drag.current = null
    if (!gesture.moving) return

    const thumb = thumbRef.current!
    const start = thumb.style.transform
    const end = thumbTransform(active)
    thumb.style.transform = end
    const target =
      event.type === 'pointerup' ? Math.round(gesture.slot) : active
    if (target !== active) {
      releasedTransform.current = start
      const item = navigation[target]!
      void navigate(demo ? item.demo : item.to)
    } else if (!gesture.reduced) {
      animationRef.current = thumb.animate?.(
        [{ transform: start }, { transform: end }],
        { duration: 200, easing: easeOut },
      )
    }
  }

  return (
    <nav
      ref={navRef}
      className="bottom-nav"
      aria-label="主导航"
      onPointerMove={moveDrag}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onLostPointerCapture={(event) => {
        // 触屏指针从链接转给导航栏时，链接失去捕获不代表拖动结束。
        if (event.target === event.currentTarget) endDrag(event)
      }}
      onPointerLeave={(event) => {
        if (!drag.current?.moving) endDrag(event)
      }}
    >
      <span className="bottom-nav-track" aria-hidden="true" hidden={active < 0}>
        <span
          ref={thumbRef}
          className="bottom-nav-thumb"
          style={{ transform: thumbTransform(active) }}
        />
      </span>
      {navigation.map(({ to, demo: demoPath, label, icon: Icon }, index) => (
        <Link
          key={to}
          to={demo ? demoPath : to}
          aria-current={active === index ? 'page' : undefined}
          className={active === index ? 'nav-item active' : 'nav-item'}
          onPointerDown={active === index ? startDrag : undefined}
          draggable={false}
        >
          <Icon size={23} aria-hidden="true" />
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  )
}
