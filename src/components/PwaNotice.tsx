import { useEffect, useRef, useState } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { Button } from './ui'
import { useLearning } from '../features/learning/context'

const reloadPage = () => window.location.reload()
export function PwaNotice({ reload = reloadPage }: { reload?: () => void }) {
  const { busy, ready } = useLearning()
  const [error, setError] = useState(false),
    [online, setOnline] = useState(() => navigator.onLine),
    [pendingReload, setPendingReload] = useState(false)
  const registration = useRef<ServiceWorkerRegistration | undefined>(undefined)
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisterError: () => setError(true),
    onRegisteredSW: (_url, value) => {
      registration.current = value
    },
    onNeedReload: () => setPendingReload(true),
  })
  useEffect(() => {
    const network = () => setOnline(navigator.onLine)
    const check = () => {
      if (navigator.onLine)
        void registration.current?.update().catch(() => undefined)
    }
    window.addEventListener('online', network)
    window.addEventListener('offline', network)
    window.addEventListener('focus', check)
    return () => {
      window.removeEventListener('online', network)
      window.removeEventListener('offline', network)
      window.removeEventListener('focus', check)
    }
  }, [])
  // 包含其他标签页触发的控制权切换；本页写事务结束后才重新加载。
  useEffect(() => {
    if (pendingReload && !busy) reload()
  }, [pendingReload, busy, reload])
  if (!offlineReady && !needRefresh && !error && online && !pendingReload)
    return null
  return (
    <aside
      className="pwa-inline"
      data-cached={
        offlineReady && online && !needRefresh && !error && !pendingReload
      }
      aria-label="应用缓存提示"
      data-app-build={import.meta.env.VITE_APP_BUILD ?? 'phase06'}
    >
      <p role="status">
        {pendingReload
          ? '更新已就绪，等待本次保存或恢复结束后重新加载。'
          : error
            ? '离线缓存未就绪；联网仍可使用，请稍后刷新重试。'
            : needRefresh
              ? '新版本已就绪。保存完成后可更新，已持久化会话会保留。'
              : !online
                ? '离线模式：可使用已缓存内容；外部链接与设备网络语音可能不可用。'
                : '页面已缓存，现在可以离线打开。'}
      </p>
      <div className="flex flex-wrap gap-2">
        {needRefresh && (
          <Button
            disabled={busy || !ready}
            onClick={() => {
              void updateServiceWorker(true).catch(() => setError(true))
            }}
          >
            更新
          </Button>
        )}
        {(offlineReady || needRefresh || error) && (
          <Button
            variant="quiet"
            disabled={busy}
            onClick={() => {
              setOfflineReady(false)
              setNeedRefresh(false)
              setError(false)
            }}
          >
            知道了
          </Button>
        )}
      </div>
    </aside>
  )
}
