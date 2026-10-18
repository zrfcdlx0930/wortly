import { useState } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { Button } from './ui'

export function PwaNotice() {
  const [error, setError] = useState(false)
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisterError: () => setError(true),
  })

  if (!offlineReady && !needRefresh && !error) return null
  function close() {
    setOfflineReady(false)
    setNeedRefresh(false)
    setError(false)
  }
  return (
    <aside className="pwa-notice" aria-label="应用缓存提示">
      <p role="status">
        {error
          ? '离线缓存未就绪，联网时仍可使用。请检查网络后刷新重试。'
          : needRefresh
            ? '新版本已就绪。更新会重新载入页面，并重置当前演示。'
            : '页面已缓存，现在可以离线打开。'}
      </p>
      <div className="flex gap-2">
        {needRefresh && (
          <Button
            onClick={() => {
              void updateServiceWorker(true).catch(() => setError(true))
            }}
          >
            更新
          </Button>
        )}
        <Button variant="secondary" onClick={close}>
          知道了
        </Button>
      </div>
    </aside>
  )
}
