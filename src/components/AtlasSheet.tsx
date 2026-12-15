import { useLayoutEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { X } from '@phosphor-icons/react'

export function AtlasSheet({
  title,
  children,
  dismiss,
}: {
  title: string
  children: ReactNode
  dismiss: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    dialog.querySelector('input')?.focus()
    // 移动端软键盘弹出后，将面板限制在当前可见窗口。
    const viewport = window.visualViewport
    if (!viewport) return
    function fit() {
      dialog.style.setProperty('--sheet-height', viewport!.height + 'px')
      dialog.style.setProperty(
        '--keyboard',
        Math.max(
          0,
          window.innerHeight - viewport!.height - viewport!.offsetTop,
        ) + 'px',
      )
    }
    fit()
    viewport.addEventListener('resize', fit)
    return () => viewport.removeEventListener('resize', fit)
  }, [])
  return (
    <dialog
      className="atlas-sheet"
      ref={ref}
      aria-label={title}
      onClose={dismiss}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && !event.nativeEvent.isComposing) {
          event.preventDefault()
          event.currentTarget.close()
        }
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) ref.current!.close()
      }}
    >
      <div className="sheet-body">
        <header>
          <h2>{title}</h2>
          <button
            type="button"
            className="atlas-icon"
            aria-label="关闭"
            onClick={() => ref.current!.close()}
          >
            <X size={22} />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  )
}
