import { mkdir, writeFile } from 'node:fs/promises'
import { createServer } from 'vite'
import { format, resolveConfig } from 'prettier'

// 从预览实际读取的课程目录导出审阅稿，避免内容和审阅材料手工维护两份。
const [, , ...requested] = process.argv
const acceptedSamples = new Set([
  'noun-gender',
  'present-conjugation',
  'adjective-endings',
])
const server = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, hmr: false, watch: null },
})
const esc = (text) => text.replaceAll('|', '\\|')
const table = (columns, rows) =>
  [
    '| ' + columns.map(esc).join(' | ') + ' |',
    '| ' + columns.map(() => '---').join(' | ') + ' |',
    ...rows.map((row) => '| ' + row.map(esc).join(' | ') + ' |'),
  ].join('\n')
try {
  const { grammarCatalogs } = await server.ssrLoadModule(
    '/src/domain/grammar/library.ts',
  )
  const { completedGrammarLevels } = await server.ssrLoadModule(
    '/src/content/grammar/production/index.ts',
  )
  const { curriculumPoints } = await server.ssrLoadModule(
    '/src/content/grammar/curriculum.ts',
  )
  const { gradeGrammar } = await server.ssrLoadModule(
    '/src/domain/grammar/grading.ts',
  )
  const levels = requested.length ? requested : completedGrammarLevels
  const base = 'docs/v3-09b'
  const catalog = grammarCatalogs.demo
  await mkdir(base, { recursive: true })
  for (const level of levels) {
    if (!completedGrammarLevels.includes(level))
      throw Error('等级尚未完成：' + level)
    const taught = curriculumPoints.filter((entry) => entry.level === level)
    let total = 0
    const sections = []
    const inventory = []
    for (const entry of taught) {
      const point = catalog.points.find(({ id }) => id === entry.id)
      if (!point) throw Error('缺少课程：' + entry.id)
      const module = catalog.modules.find(({ id }) => id === point.moduleId)
      const questions = catalog.questions.filter(
        ({ primaryPointId }) => primaryPointId === point.id,
      )
      const counts = ['choice', 'fill', 'order'].map((kind) =>
        String(questions.filter((q) => q.kind === kind).length),
      )
      total += questions.length
      inventory.push([
        module.title,
        point.title,
        point.id,
        ...counts,
        String(questions.length),
      ])
      const lesson = point.blocks.map((block) => {
        switch (block.kind) {
          case 'heading':
            return '### ' + block.text
          case 'text':
            return block.text
          case 'tip':
            return '> ' + block.text
          case 'example':
            return [
              '**' + block.de + '**',
              block.zh,
              '',
              ...(block.steps ?? []).map((line, i) => i + 1 + '. ' + line),
            ].join('\n')
          case 'table':
            return (
              (block.title ? '**' + block.title + '**\n\n' : '') +
              table(block.columns, block.rows)
            )
        }
      })
      const rows = questions.map((q) => {
        const answer =
          q.kind === 'choice'
            ? { kind: 'choice', optionId: q.correctOptionId }
            : q.kind === 'fill'
              ? {
                  kind: 'fill',
                  values: Object.fromEntries(
                    q.blanks.map(({ id, accepted }) => [id, accepted[0]]),
                  ),
                }
              : { kind: 'order', ids: q.acceptedOrders[0] }
        const resolved = gradeGrammar(q, answer)
        if (resolved.outcome !== 'correct')
          throw Error('答案无法通过判分：' + q.id)
        const options =
          q.kind === 'choice'
            ? q.options.map(({ text }) => text).join(' ／ ')
            : q.kind === 'order'
              ? q.tokens.map(({ text }) => text).join(' ／ ')
              : '—'
        const solution =
          q.kind === 'fill'
            ? q.blanks.map(({ accepted }) => accepted.join(' / ')).join('；')
            : resolved.solutions.join(' ／ ')
        return [
          q.id + ' @ ' + q.version,
          q.prompt,
          options,
          solution,
          q.explanation,
        ]
      })
      sections.push(
        [
          '## ' + point.title,
          '版本 `' +
            point.contentVersion +
            '` · `' +
            point.id +
            '` · ' +
            point.reviewRef,
          acceptedSamples.has(point.id)
            ? '负责人已确认此样本体验。正式发布待授权。'
            : '本轮语言自校与程序验证已完成，等待负责人审核。',
          '试读路径 `/#/grammar/demo/' + point.id + '`',
          '来源 ' +
            point.sourceRefs
              .map((ref) =>
                ref.startsWith('https://')
                  ? '[在线资料](' + ref + ')'
                  : '`' + ref + '`',
              )
              .join(' · '),
          ...lesson,
          '### 练习与题解',
          table(['题目及版本', '题设', '选项或词块', '标准答案', '题解'], rows),
        ].join('\n\n'),
      )
    }
    const name = level.toLowerCase() + '-review.md'
    const filepath = base + '/' + name
    const review =
      [
        '# ' + level + ' 课程与题库审阅稿',
        '现有演示目录包含 ' +
          taught.length +
          ' 个知识点、' +
          total +
          ' 题。发布状态与查阅记录见 [课程交接](README.md)。',
        '## 知识点清单',
        table(
          ['模块', '知识点', 'ID', '选择', '填空', '语序', '合计'],
          inventory,
        ),
        ...sections,
      ].join('\n\n') + '\n'
    const config = await resolveConfig(filepath)
    await writeFile(
      filepath,
      await format(review, { ...config, filepath }),
      'utf8',
    )
    process.stdout.write(level + ' ' + taught.length + ' 点 ' + total + ' 题\n')
  }
} finally {
  await server.close()
}
