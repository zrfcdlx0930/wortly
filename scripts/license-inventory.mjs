import {
  existsSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { createHash } from 'node:crypto'
import path from 'node:path'
import { format } from 'prettier'

const sha = (value) => createHash('sha256').update(value).digest('hex')
const normalized = (value) => value.replaceAll('\r\n', '\n')
const read = (file) => readFileSync(file, 'utf8')
const lock = JSON.parse(read('package-lock.json'))
const args = process.argv.slice(2)
if (args.some((arg) => arg !== '--write') || args.length > 1)
  throw new Error('只支持--write或只读核对')
const rows = [],
  notices = [],
  blockers = []
for (const [folder, locked] of Object.entries(lock.packages).sort(([a], [b]) =>
  a.localeCompare(b),
)) {
  if (!folder) continue
  const runtime = !locked.dev || /(?:^|\/)workbox-[^/]+$/.test(folder)
  const manifest = path.join(folder, 'package.json')
  if (!existsSync(manifest)) {
    rows.push({
      package: folder,
      version: locked.version,
      license: locked.license ?? null,
      role: runtime ? '运行或SW保守归属' : '开发依赖',
      installed: false,
      verification: '未安装，未核对原始文件',
    })
    if (runtime && !locked.optional) blockers.push(`${folder}缺失`)
    continue
  }
  const pkg = JSON.parse(read(manifest))
  const files = readdirSync(folder).filter(
    (name) =>
      /^(?:licen[cs]e|copying|notice)(?:[.-].*)?$/i.test(name) &&
      statSync(path.join(folder, name)).isFile(),
  )
  const licenses = files.map((name) => ({
    file: `${folder}/${name}`,
    sha256: sha(readFileSync(path.join(folder, name))),
  }))
  rows.push({
    package: pkg.name,
    version: pkg.version,
    license: pkg.license ?? locked.license ?? null,
    role: runtime ? '运行或SW保守归属' : '开发依赖',
    installed: true,
    licenses,
    verification: files.length
      ? '实际许可文件已读取；不是项目内容授权结论'
      : '未找到根目录许可文件，不能宣称已完成许可核对',
  })
  if (runtime) {
    if (pkg.version !== locked.version)
      blockers.push(`${pkg.name}安装/锁定版本不一致`)
    if (
      !files.length ||
      ![
        'MIT',
        'OFL-1.1',
        'Apache-2.0',
        'BSD-2-Clause',
        'BSD-3-Clause',
        'ISC',
      ].includes(pkg.license ?? locked.license)
    )
      blockers.push(`${pkg.name}运行时许可未明确`)
    for (const name of files)
      notices.push(
        `===== ${pkg.name} ${pkg.version} / ${name} =====\n${normalized(read(path.join(folder, name)))}\n`,
      )
  }
}
for (const [publicFile, original] of [
  [
    'public/licenses/Nunito-Sans-OFL.txt',
    'node_modules/@fontsource-variable/nunito-sans/LICENSE',
  ],
  [
    'public/licenses/Phosphor-MIT.txt',
    'node_modules/@phosphor-icons/react/LICENSE',
  ],
])
  if (normalized(read(publicFile)) !== normalized(read(original)))
    blockers.push(`${publicFile}与安装包许可不一致`)
const inventory =
  JSON.stringify(
    {
      schemaVersion: 1,
      lockSha256: sha(readFileSync('package-lock.json')),
      method:
        '读取锁文件、已安装包元数据与实际根目录LICENSE/COPYING/NOTICE；不读取作者账号资料',
      notes: [
        '运行依赖和SW构建包保守保留完整许可原文，未删除原权利人的署名。',
        '开发依赖可能包含未安装平台包；表中明确未核对，不视作本机分发内容。',
        '词库AI草稿的语言/使用权批准独立于软件许可，不在此自动确认。',
      ],
      blockers,
      packages: rows,
    },
    null,
    2,
  ) + '\n'
const notice =
  'Wortly第三方软件与字体归属\n\n以下保留实际安装包许可原文及原署名（其中第三方版权署名不是用户私人联系方式）。本文件不授予Wortly词条内容许可。\n\n' +
  notices.join('\n')
const table =
  '# 第三方软件、字体与素材归属\n\n由`npm run licenses:generate`从锁定依赖与本机实际许可文件生成；`npm run licenses:check`只读核对，运行/SW依赖缺许可时失败。不是对未访问网站或AI词条的法律授权声明。\n\n| 分发相关包 | 版本 | 声明许可 | 原文位置 |\n| --- | --- | --- | --- |\n' +
  rows
    .filter((row) => row.installed && row.role === '运行或SW保守归属')
    .map(
      (row) =>
        `| ${row.package} | ${row.version} | ${row.license} | ${row.licenses.map((license) => license.file).join('；')} |`,
    )
    .join('\n') +
  '\n\n完整原文随PWA公开文件[THIRD-PARTY-NOTICES.txt](../public/licenses/THIRD-PARTY-NOTICES.txt)分发；全部直接/间接开发包的实际核对状态见[清单](phase05/dependency-licenses.json)。只构建而不在客户端分发的包仍按锁文件和本机许可记录。\n\nNunito Sans字体使用SIL OFL1.1，自托管Latin/Latin Extended；Phosphor通用图标MIT；两份既有原文均与当前安装包比对。中文使用系统字体，不分发系统字体。Wortly的SVG/派生PNG为项目原创，没有第三方图片、音频、品牌或吉祥物素材。词典仅作参考，不转载整段释义、例句或词表；词条释义/例句/译文/说明为AI辅助独立起草，人工语言及发布使用权仍需单独核实。\n'
const outputs = [
  ['docs/phase05/dependency-licenses.json', inventory],
  ['public/licenses/THIRD-PARTY-NOTICES.txt', notice],
  ['docs/third-party-licenses.md', table],
]
for (const output of outputs)
  if (/\.(md|json)$/.test(output[0]))
    output[1] = await format(output[1], {
      parser: output[0].endsWith('.json') ? 'json' : 'markdown',
    })
if (args.includes('--write'))
  for (const [file, value] of outputs) writeFileSync(file, value)
else
  for (const [file, value] of outputs)
    if (!existsSync(file) || normalized(read(file)) !== normalized(value))
      blockers.push(`${file}缺失或与实际安装文件不一致，请重新生成核对`)
if (blockers.length) {
  console.error(blockers.join('\n'))
  process.exitCode = 1
} else
  console.log(
    `许可核对完成：${rows.filter((row) => row.installed).length}个已安装包；运行/SW许可原文${notices.length}份，现有字体和图标许可一致。未安装平台包明确列为未核对。`,
  )
