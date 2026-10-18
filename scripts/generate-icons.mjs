import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'

// 原创 W 字形与双点组成品牌图标；可遮罩版本把主体留在安全区域内。
await mkdir('public/icons', { recursive: true })
for (const size of [192, 512, 180]) {
  await sharp('public/icons/wortly.svg')
    .resize(size, size)
    .png()
    .toFile(
      `public/icons/${size === 180 ? 'apple-touch-icon' : `icon-${size}`}.png`,
    )
}
const mark = await sharp('public/icons/wortly.svg')
  .resize(400, 400)
  .png()
  .toBuffer()
await sharp({
  create: { width: 512, height: 512, channels: 4, background: '#31B985' },
})
  .composite([{ input: mark, gravity: 'center' }])
  .png()
  .toFile('public/icons/maskable-512.png')
