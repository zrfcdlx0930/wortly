import { build, preview } from 'vite'
import fs from 'node:fs'
import path from 'node:path'
const output = path.resolve('.competition-local/listen')
const config = {
  root: path.resolve('audio-lab'),
  plugins: [
    {
      name: 'wortly-lab-colors',
      enforce: 'pre',
      transform(code, id) {
        if (id.endsWith('/audio-lab/style.css'))
          return code
            .replace(
              "@import '../src/styles/tokens.css';",
              fs
                .readFileSync('src/styles/tokens.css', 'utf8')
                .replace('@theme', ':root'),
            )
            .replace(
              "@import '../src/styles/theme.css';",
              fs.readFileSync('src/styles/theme.css', 'utf8'),
            )
      },
    },
  ],
  configFile: false,
  publicDir: false,
  base: './',
  build: { outDir: output, emptyOutDir: true },
}
await build(config)
const source = '.competition-local/audio'
const data = JSON.parse(fs.readFileSync(source + '/manifest.json', 'utf8'))
function copy(file) {
  const target = path.join(output, 'audio', file)
  fs.mkdirSync(path.dirname(target), { recursive: true })
  fs.copyFileSync(path.join(source, file), target)
}
copy('manifest.json')
for (const item of data.items)
  for (const clip of Object.values(item.audio)) copy(clip.path)
const server = await preview({
  ...config,
  preview: { host: '127.0.0.1', port: 4254, strictPort: true },
})
server.printUrls()
