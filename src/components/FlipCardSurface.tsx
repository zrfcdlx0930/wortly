import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from 'react'
import type { MouseEvent, PointerEvent, ReactNode } from 'react'
import '../styles/flip-card.css'

const query = '(prefers-reduced-motion: reduce)'
const reduced = () =>
  typeof matchMedia !== 'function' || matchMedia(query).matches
function subscribe(callback: () => void) {
  if (typeof matchMedia !== 'function') return () => {}
  const media = matchMedia(query)
  if (typeof media.addEventListener === 'function') {
    media.addEventListener('change', callback)
    return () => media.removeEventListener('change', callback)
  }
  media.addListener(callback)
  return () => media.removeListener(callback)
}

// 二阶阻尼曲线只控制展示；完成动画绝不调用学习或评分回调。
function springFrames(from: number, to: number) {
  return Array.from({ length: 33 }, (_, index) => {
    const t = (index / 32) * 0.48
    const frequency = Math.sqrt(340 - 14 ** 2)
    const progress =
      1 -
      Math.exp(-14 * t) *
        (Math.cos(frequency * t) + (14 / frequency) * Math.sin(frequency * t))
    const angle = index === 32 ? to : from + (to - from) * progress
    return { transform: `rotateY(${angle}deg)`, offset: index / 32 }
  })
}
function angleAt(element: HTMLElement, fallback: number) {
  try {
    const matrix = new DOMMatrixReadOnly(getComputedStyle(element).transform)
    const angle = (Math.atan2(matrix.m31, matrix.m11) * 180) / Math.PI
    return angle < -90 ? angle + 360 : angle
  } catch {
    return fallback
  }
}

export function FlipCardSurface({
  front,
  reverse,
  flipped,
  disabled,
  onFlip,
  label,
  contentId,
  className,
  children,
}: {
  front: ReactNode
  reverse: ReactNode
  flipped: boolean
  disabled: boolean
  onFlip: () => void
  label: string
  contentId: string
  className: string
  children: ReactNode
}) {
  const reduce = useSyncExternalStore(subscribe, reduced, () => true)
  const root = useRef<HTMLElement>(null)
  const rotor = useRef<HTMLDivElement>(null)
  const faces = useRef<(HTMLElement | null)[]>([])
  const running = useRef<Animation | null>(null)
  const observer = useRef<ResizeObserver | null>(null)
  const previous = useRef({ flipped, ready: false })
  const frame = useRef<number | null>(null)
  const point = useRef({ x: 0, y: 0 })
  const grip = useRef<{ x: number; y: number; moved: boolean } | null>(null)

  function rest() {
    if (frame.current !== null) cancelAnimationFrame(frame.current)
    frame.current = null
    const element = root.current
    element?.style.setProperty('--tilt-x', '0deg')
    element?.style.setProperty('--tilt-y', '0deg')
    element?.style.setProperty('--shine', '0')
  }
  useLayoutEffect(() => {
    const element = rotor.current
    if (!element) return
    const before = previous.current
    const changed = before.ready && before.flipped !== flipped
    const from = changed
      ? angleAt(element, before.flipped ? 180 : 0)
      : flipped
        ? 180
        : 0
    previous.current = { flipped, ready: true }
    running.current?.cancel()
    running.current = null
    observer.current?.disconnect()
    const selected = flipped ? 1 : 0
    const finish = () => {
      element.removeAttribute('data-turning')
      element.style.height = ''
      faces.current.forEach((face, index) => {
        if (face) face.hidden = index !== selected
      })
      observer.current?.disconnect()
    }
    element.style.transform = `rotateY(${flipped ? 180 : 0}deg)`
    if (!changed || reduce || typeof element.animate !== 'function') {
      finish()
      return
    }
    const incoming = faces.current[selected]!
    incoming.hidden = false
    const height = incoming.offsetHeight
    element.style.height = `${height}px`
    element.dataset.turning = ''
    faces.current.forEach((face) => {
      if (face) face.hidden = false
    })
    if (typeof ResizeObserver === 'function') {
      observer.current = new ResizeObserver(() => {
        element.style.height = `${incoming.offsetHeight}px`
      })
      observer.current.observe(incoming)
    }
    let animation: Animation
    try {
      animation = element.animate(springFrames(from, flipped ? 180 : 0), {
        duration: 480,
        easing: 'linear',
      })
    } catch {
      finish()
      return
    }
    running.current = animation
    animation.onfinish = () => {
      if (running.current !== animation) return
      running.current = null
      finish()
    }
  }, [flipped, reduce])
  useLayoutEffect(() => {
    if (reduce || disabled) rest()
  }, [reduce, disabled])
  useEffect(
    () => () => {
      running.current?.cancel()
      observer.current?.disconnect()
      if (frame.current !== null) cancelAnimationFrame(frame.current)
    },
    [],
  )

  function move(event: PointerEvent<HTMLElement>) {
    if (
      grip.current &&
      Math.hypot(
        event.clientX - grip.current.x,
        event.clientY - grip.current.y,
      ) > 8
    )
      grip.current.moved = true
    if (
      reduce ||
      disabled ||
      event.pointerType !== 'mouse' ||
      !matchMedia('(hover: hover) and (pointer: fine)').matches
    )
      return
    point.current = { x: event.clientX, y: event.clientY }
    if (frame.current !== null) return
    const bounds = event.currentTarget.getBoundingClientRect()
    frame.current = requestAnimationFrame(() => {
      frame.current = null
      const x = Math.max(
        0,
        Math.min(1, (point.current.x - bounds.left) / bounds.width),
      )
      const y = Math.max(
        0,
        Math.min(1, (point.current.y - bounds.top) / bounds.height),
      )
      root.current?.style.setProperty('--tilt-x', `${(0.5 - y) * 5}deg`)
      root.current?.style.setProperty('--tilt-y', `${(x - 0.5) * 5}deg`)
      root.current?.style.setProperty('--shine-x', `${x * 100}%`)
      root.current?.style.setProperty('--shine-y', `${y * 100}%`)
      root.current?.style.setProperty('--shine', '1')
    })
  }
  function click(event: MouseEvent<HTMLElement>) {
    const moved = grip.current?.moved
    grip.current = null
    if (
      disabled ||
      moved ||
      event.defaultPrevented ||
      event.button !== 0 ||
      !(event.target instanceof Element)
    )
      return
    if (
      event.target.closest(
        'button,a,details,summary,input,select,textarea,label,[contenteditable="true"],[data-flip-ignore]',
      )
    )
      return
    if (window.getSelection()?.isCollapsed === false) return
    onFlip()
  }
  return (
    <article
      ref={root}
      className={`${className} flip3d-card`}
      data-face={flipped ? 'back' : 'front'}
      aria-label={label}
      onClick={click}
      onPointerMove={move}
      onPointerLeave={rest}
      onPointerDown={(e) => {
        grip.current = { x: e.clientX, y: e.clientY, moved: false }
      }}
      onPointerCancel={() => {
        if (grip.current) grip.current.moved = true
        rest()
      }}
    >
      <div className="flip3d-scene" id={contentId}>
        <div className="flip3d-rotor" ref={rotor}>
          {[front, reverse].map((content, index) => {
            const inactive = flipped !== (index === 1)
            return (
              <section
                key={index}
                ref={(node) => {
                  faces.current[index] = node
                }}
                className="word-card flip3d-face"
                data-side={index ? 'back' : 'front'}
                role="group"
                aria-label={index ? '词卡背面' : '词卡正面'}
                hidden={inactive}
                inert={inactive}
                aria-hidden={inactive}
              >
                {content}
              </section>
            )
          })}
        </div>
      </div>
      {children}
    </article>
  )
}
