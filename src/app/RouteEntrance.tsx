import { useLayoutEffect, useRef } from 'react'
import type { ReactNode, RefObject } from 'react'

type RouteEntranceProps = {
  children: ReactNode
  pathname: string
  previousPath: RefObject<string>
  ready: boolean
}

export function RouteEntrance({
  children,
  pathname,
  previousPath,
  ready,
}: RouteEntranceProps) {
  const content = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (!ready || previousPath.current === pathname) return

    // 首帧确认实际显示的页面，兼容快速切换和 React 开发模式重放。
    const frame = requestAnimationFrame(() => {
      previousPath.current = pathname
    })
    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    const animation = motion?.matches
      ? undefined
      : content.current?.animate?.(
          [
            { opacity: 0.3, transform: 'translateY(clamp(14px, 2.5vw, 26px))' },
            { opacity: 1, transform: 'translateY(0)' },
          ],
          {
            id: 'page-entrance',
            duration: 340,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          },
        )

    function respectMotionPreference(event: MediaQueryListEvent) {
      if (event.matches) animation?.cancel()
    }

    if (animation) motion?.addEventListener('change', respectMotionPreference)
    return () => {
      cancelAnimationFrame(frame)
      if (animation)
        motion?.removeEventListener('change', respectMotionPreference)
      animation?.cancel()
    }
  }, [pathname, previousPath, ready])

  return (
    <div ref={content} className="route-content">
      {children}
    </div>
  )
}
