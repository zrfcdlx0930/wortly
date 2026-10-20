import { readFileSync, realpathSync, statSync } from 'node:fs'
import path from 'node:path'
import { validateLexicon } from '../src/domain/lexicon/schema.ts'
import { collectionProblems } from '../src/domain/lexicon/quality.ts'

// 只读项目内显式 JSON，不导入外部脚本，也不写回候选内容或审核状态。
try {
  const root = realpathSync(process.cwd())
  const args = process.argv.slice(2)
  if (args.length && (args[0] !== '--file' || args.length !== 2))
    throw new Error('用法：npm run lexicon:validate -- --file 项目内JSON路径')
  const file = realpathSync(
    path.resolve(root, args[1] ?? 'src/content/lexicon/candidates.json'),
  )
  if (!file.startsWith(root + path.sep))
    throw new Error('只允许读取当前项目内的JSON文件')
  const input = JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''))
  const registry = JSON.parse(
    readFileSync(
      path.join(root, 'src/content/lexicon/human-reviews.json'),
      'utf8',
    ),
  )
  const result = validateLexicon(input, registry)
  if (!result.ok) {
    console.error(
      '词库校验失败（不写回文件）：\n' +
        result.errors.map((error) => '- ' + error).join('\n'),
    )
    process.exitCode = 1
  } else {
    const collectionErrors = args.length
      ? []
      : collectionProblems(result.entries)
    if (collectionErrors.length) throw new Error(collectionErrors.join('；'))
    // 审核与许可必须引用项目内实际文件，目录和空链接不能冒充证据。
    const evidenceRefs = [
      ...registry.records.map((record) => record.evidenceRef),
      ...result.entries.flatMap((entry) =>
        entry.sources
          .filter((source) => source.license.status === 'permission-recorded')
          .map((source) => source.license.evidenceRef),
      ),
    ]
    for (const reference of evidenceRefs) {
      const evidence = realpathSync(path.resolve(root, reference))
      if (!evidence.startsWith(root + path.sep) || !statSync(evidence).isFile())
        throw new Error('人工审核及许可证据必须是项目内的实际文件')
    }
    const count = (status) =>
      result.entries.filter((entry) => entry.review.status === status).length
    console.log(
      `结构校验通过：${result.entries.length} 条；draft ${count('draft')}，reviewed ${count('reviewed')}，published ${count('published')}。`,
    )
    console.log('自动校验不等于语言审核。AI草稿只能进入内容预览。')
    for (const warning of result.warnings) console.log('- ' + warning)
  }
} catch (error) {
  console.error('词库无法读取或JSON格式错误：' + error.message)
  process.exitCode = 1
}
