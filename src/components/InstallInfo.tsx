import { useSyncExternalStore } from 'react'
import { Button } from './ui'
import {
  installSnapshot,
  requestInstall,
  subscribeInstall,
} from '../features/pwa/install'

export function InstallInfo() {
  const state = useSyncExternalStore(subscribeInstall, installSnapshot)
  return (
    <div>
      <h3>安装到设备</h3>
      <p>
        {state.standalone
          ? '当前以独立应用方式运行。'
          : '安装需要HTTPS或本机地址，以及支持安装的浏览器。未出现按钮时可查看浏览器菜单；iOS Safari用“添加到主屏幕”。'}
      </p>
      {state.prompt && !state.installed && !state.standalone && (
        <Button
          variant="secondary"
          disabled={state.pending}
          onClick={() => {
            void requestInstall()
          }}
        >
          安装Wortly
        </Button>
      )}
      {state.message && <p role="status">{state.message}</p>}
    </div>
  )
}
