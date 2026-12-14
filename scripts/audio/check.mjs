import { chromium, expect } from '@playwright/test'
import fs from 'node:fs'
import { createHash } from 'node:crypto'
const source = '.competition-local/audio/'
const data = JSON.parse(fs.readFileSync(source + 'manifest.json'))
const inventory = JSON.parse(fs.readFileSync(source + 'inventory.json'))
const unique = [...new Map(inventory.map((t) => [t.hash, t])).values()]
const chars = (list) => list.reduce((n, t) => n + [...t.text].length, 0)
const report = {
  characters: chars(inventory),
  unique: unique.length,
  uniqueCharacters: chars(unique),
  voices: {},
}
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 940 } })
  let requests = 0
  page.on('request', (r) => {
    if (r.url().endsWith('.mp3')) requests++
  })
  await page.goto('http://127.0.0.1:4254/')
  await expect(page.locator('article')).toHaveCount(3)
  expect(requests).toBe(0)
  await page.screenshot({ path: '.competition-local/listen.png' })
  const first = page.locator('article').first()
  const status = page.locator('#status')
  const play = first.getByText('Thorsten')
  await play.click()
  await expect(status).toContainText('独立音频播放中')
  await expect(status).toContainText('朗读完成')
  await page.context().setOffline(true)
  await play.click()
  await expect(status).toContainText('缓存音频播放中')
  await page.context().setOffline(false)
  await first.getByText('Kerstin').click()
  await play.click()
  await expect(status).toContainText('缓存音频播放中')
  await page.getByText('停止播放').click()
  await expect(page.locator('article button[aria-pressed=true]')).toHaveCount(0)
  await page.locator('summary').click()
  await page.locator('#packs').getByText('Kerstin').click()
  await expect(status).toContainText('已保存 15 条音频')
  await page.getByText('清除试听缓存').click()
  await expect(status).toContainText('已清除')
  await page.evaluate(() => {
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      value: class {
        constructor(text) {
          this.text = text
        }
      },
    })
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        getVoices: () => [{ lang: 'de-DE', localService: true }],
        speak(u) {
          window.called = u.text
          u.onstart()
        },
        cancel() {},
      },
    })
  })
  await page.route('**/*.mp3', (r) => r.fulfill({ body: 'bad' }))
  await play.click()
  await expect(status).toContainText('已切至设备朗读')
  expect(await page.evaluate(() => window.called)).toBe('der Apfel')
  await page.getByText('停止播放').click()
  await page.evaluate(() =>
    Object.defineProperty(window, 'speechSynthesis', { value: undefined }),
  )
  await play.click()
  await expect(status).toContainText('不支持')
  await page.unroute('**/*.mp3')
  for (const voice of Object.keys(data.voices)) {
    const clips = data.items.map((t) => t.audio[voice])
    for (const clip of clips) {
      const file = fs.readFileSync(source + clip.path)
      expect(createHash('sha256').update(file).digest('hex')).toBe(clip.sha256)
    }
    const seconds = await page.evaluate(
      async (paths) => {
        const ctx = new AudioContext()
        let total = 0
        for (const path of paths) {
          const audio = await ctx.decodeAudioData(
            await (await fetch('audio/' + path)).arrayBuffer(),
          )
          if (
            audio.duration < 0.15 ||
            !audio.getChannelData(0).some((v) => Math.abs(v) > 0.01)
          )
            throw Error(path)
          total += audio.duration
        }
        await ctx.close()
        return total
      },
      clips.map((c) => c.path),
    )
    let estimateBytes = 0,
      estimateSeconds = 0
    for (const slot of ['word', 'basic', 'advanced']) {
      const rows = data.items.filter((t) => t.slot === slot)
      const factor = chars(unique.filter((t) => t.slot === slot)) / chars(rows)
      estimateBytes +=
        rows.reduce((n, t) => n + t.audio[voice].bytes, 0) * factor
      estimateSeconds +=
        rows.reduce((n, t) => n + t.audio[voice].seconds, 0) * factor
    }
    report.voices[voice] = {
      ...data.voices[voice],
      files: clips.length,
      seconds,
      bytes: clips.reduce((n, c) => n + c.bytes, 0),
      maxBytes: Math.max(...clips.map((c) => c.bytes)),
      estimateBytes,
      estimateSeconds,
    }
  }
  report.browser = browser.version()
  report.checks = [
    '首屏零 MP3',
    '实际播放完成',
    '离线缓存回放',
    '快速切换停止',
    '本级 15 条下载',
    '缓存清除',
    '损坏回退模拟 TTS',
    '设备不可用提示',
    '逐条 SHA-256 与浏览器解码',
  ]
  fs.mkdirSync('docs/v3-beta4/audio', { recursive: true })
  fs.writeFileSync(
    'docs/v3-beta4/audio/check.json',
    JSON.stringify(report, null, 2) + '\n',
  )
  console.log(report)
} finally {
  await browser.close()
}
