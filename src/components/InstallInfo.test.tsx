import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { InstallInfo } from './InstallInfo'
import {
  initializeInstall,
  installSnapshot,
  requestInstall,
} from '../features/pwa/install'

let stop: () => void
function offer(
  prompt = vi.fn().mockResolvedValue(undefined),
  outcome = 'dismissed',
) {
  const event = Object.assign(
    new Event('beforeinstallprompt', { cancelable: true }),
    {
      prompt,
      userChoice: Promise.resolve({ outcome }),
    },
  )
  act(() => {
    window.dispatchEvent(event)
  })
  return { event, prompt }
}
beforeEach(() => {
  stop = initializeInstall()
})
afterEach(() => {
  stop()
})
describe('安装入口生命周期', () => {
  it('在设置页挂载前收到安装事件，路由重挂载后仍可安装，重复请求只调用一次', async () => {
    const { event, prompt } = offer()
    expect(event.defaultPrevented).toBe(true)
    const first = render(<InstallInfo />)
    expect(screen.getByRole('button', { name: '安装Wortly' })).toBeVisible()
    first.unmount()
    render(<InstallInfo />)
    await act(async () => {
      await Promise.all([requestInstall(), requestInstall()])
    })
    expect(prompt).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('status')).toHaveTextContent('已取消')
  })
  it('接受请求不等于已安装或正在独立窗口运行', async () => {
    offer(undefined, 'accepted')
    render(<InstallInfo />)
    await act(requestInstall)
    expect(screen.getByRole('status')).toHaveTextContent('实际结果以系统为准')
    act(() => {
      window.dispatchEvent(new Event('appinstalled'))
    })
    expect(screen.getByRole('status')).toHaveTextContent('浏览器已报告安装完成')
    expect(
      screen.queryByText('当前以独立应用方式运行。'),
    ).not.toBeInTheDocument()
  })
  it('异常友好降级，解除监听后不再消费新事件', async () => {
    offer(vi.fn().mockRejectedValue(new Error('test')))
    render(<InstallInfo />)
    await act(requestInstall)
    expect(screen.getByRole('status')).toHaveTextContent('请使用浏览器菜单')
    stop()
    const old = installSnapshot()
    const { event } = offer()
    expect(event.defaultPrevented).toBe(false)
    expect(installSnapshot()).toBe(old)
  })
})
