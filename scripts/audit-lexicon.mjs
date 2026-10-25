import {
  readFileSync,
  readdirSync,
  writeFileSync,
  realpathSync,
  existsSync,
} from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { entrySnapshot } from '../src/domain/lexicon/approval-policy.ts'
import { validateLexicon } from '../src/domain/lexicon/schema.ts'
import { collectionProblems } from '../src/domain/lexicon/quality.ts'
import {
  auditQuestions,
  auditEntry,
} from '../src/domain/lexicon/release-audit.ts'
const read = (file) =>
  JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''))
try {
  const args = process.argv.slice(2)
  const phaseAt = args.indexOf('--phase')
  const phase =
    phaseAt >= 0
      ? args[phaseAt + 1]
      : existsSync(
            'docs/content-review/reference-batches/phase075-reprocessed.json',
          )
        ? '075'
        : '071'
  const flags =
    phaseAt >= 0
      ? args.filter((_, index) => index !== phaseAt && index !== phaseAt + 1)
      : args
  if (
    !['071', '075'].includes(phase) ||
    flags.some((arg) => !['--write', '--require-publishable'].includes(arg)) ||
    new Set(args).size !== args.length
  )
    throw Error(
      '仅支持--write、--require-publishable、--phase 071或075；默认只读',
    )
  const catalog = read('src/content/lexicon/candidates.json'),
    registry = read('src/content/lexicon/human-reviews.json')
  const result = validateLexicon(catalog, registry)
  if (!result.ok) throw Error(result.errors.join('\n'))
  const errors = collectionProblems(result.entries),
    questions = auditQuestions(result.entries)
  errors.push(...questions.errors)
  if (errors.length) throw Error(errors.join('\n'))
  const root = realpathSync(process.cwd()),
    folder = path.join(root, 'docs/content-review/reference-batches')
  const evidenceFiles = readdirSync(folder).filter(
    (file) =>
      /^phase071-.*\.json$/.test(file) ||
      (phase === '075' &&
        [
          'phase075-reprocessed.json',
          'phase075-scope-observations.json',
          'phase075-langenscheidt.json',
        ].includes(file)),
  )
  const records = evidenceFiles.flatMap((file) => {
    const resolved = realpathSync(path.join(folder, file))
    if (!resolved.startsWith(root + path.sep)) throw Error('来源证据越界')
    const data = read(resolved)
    return data.humanReview === false && Array.isArray(data.records)
      ? data.records.filter((record) => record.entryId && record.status)
      : []
  })
  const entries = result.entries.map((entry) => ({
      ...auditEntry(entry, records),
      contentSha256: createHash('sha256')
        .update(entrySnapshot(entry))
        .digest('hex'),
    })),
    categories = Object.fromEntries(
      ['ready-for-human', 'needs-changes', 'missing-evidence'].map(
        (category) => [
          category,
          entries.filter((entry) => entry.category === category).length,
        ],
      ),
    )
  const report = {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    phase: phase === '075' ? '07.5' : '07.1',
    evidenceFiles: evidenceFiles.map(
      (file) => 'docs/content-review/reference-batches/' + file,
    ),
    catalogVersion: catalog.contentVersion,
    structuralErrors: errors,
    questionCount: questions.questionCount,
    questionPairs: questions.pairs,
    examplePairs: entries.reduce((sum, entry) => sum + entry.examplePairs, 0),
    categories,
    publicationBlocked: entries.filter((entry) => entry.publicationBlocked)
      .length,
    actualHumanApprovals: registry.records.length,
    notice:
      '分组仅代表终审准备度；未核实的语义、独立性、许可和人工审批仍阻断，AI比对不改变审核状态。',
    entries,
  }
  if (args.includes('--write')) {
    writeFileSync(
      `docs/content-review/audit-phase${phase}.json`,
      JSON.stringify(report, null, 2) + '\n',
    )
    // 只用于批量准备模板，不是已批准ID，也不能越过已有发布门槛。
    writeFileSync(
      'docs/content-review/review-ready-ids.json',
      JSON.stringify(
        entries
          .filter((entry) => entry.category === 'ready-for-human')
          .map((entry) => entry.id),
        null,
        2,
      ) + '\n',
    )
  }
  console.log(
    JSON.stringify(
      {
        structuralErrors: errors.length,
        words: entries.length,
        questionCount: questions.questionCount,
        examplePairs: report.examplePairs,
        categories,
        publicationBlocked: report.publicationBlocked,
        humanApprovals: registry.records.length,
      },
      null,
      2,
    ),
  )
  if (args.includes('--require-publishable') && report.publicationBlocked)
    process.exitCode = 1
} catch (error) {
  console.error('发布准备检查失败：' + error.message)
  process.exitCode = 1
}
