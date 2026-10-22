import {
  readFileSync,
  writeFileSync,
  renameSync,
  realpathSync,
  statSync,
} from 'node:fs'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import {
  approvalRegistrySchema,
  validateLexicon,
} from '../src/domain/lexicon/schema.ts'
import {
  approvalProblems,
  entrySnapshot,
} from '../src/domain/lexicon/approval-policy.ts'

const root = realpathSync(process.cwd())
const read = (file) =>
  JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''))
function inside(relative) {
  const resolved = realpathSync(path.resolve(root, relative))
  if (!resolved.startsWith(root + path.sep) || !statSync(resolved).isFile())
    throw new Error('只能操作项目内实际文件，不能使用目录或越界链接')
  return resolved
}
function replace(file, value, original) {
  if (readFileSync(file, 'utf8') !== original)
    throw new Error('文件已被其他操作修改，请重新预检')
  const temporary = `${file}.${randomUUID()}.tmp`
  writeFileSync(temporary, JSON.stringify(value, null, 2) + '\n', {
    flag: 'wx',
  })
  renameSync(temporary, file)
}
try {
  const [command = 'help', ...args] = process.argv.slice(2)
  const options = {}
  for (let i = 0; i < args.length; i++) {
    const key = args[i]
    if (
      ![
        '--ids',
        '--ids-file',
        '--to',
        '--file',
        '--catalog',
        '--registry',
        '--apply',
        '--output',
      ].includes(key) ||
      key in options
    )
      throw new Error(`未知或重复参数：${key}`)
    options[key] = key === '--apply' ? true : args[++i]
    if (options[key] === undefined) throw new Error(`缺少参数值：${key}`)
  }
  if (options['--output'] && command !== 'template')
    throw new Error('--output仅用于保存待填写模板')
  if (command === 'help') {
    console.log(
      'inspect/template/check/transition可用--ids ID,ID或--ids-file 项目内JSON数组；不指定ID则全量。register --file 真实审批批次.json [--apply]；check/transition --to reviewed|published [--apply]。默认只预检，不写回。',
    )
  } else {
    if (
      !['inspect', 'template', 'register', 'check', 'transition'].includes(
        command,
      )
    )
      throw new Error('未知操作，请先运行help')
    const catalogFile = inside(
      options['--catalog'] ?? 'src/content/lexicon/candidates.json',
    )
    const registryFile = inside(
      options['--registry'] ?? 'src/content/lexicon/human-reviews.json',
    )
    const originalCatalog = readFileSync(catalogFile, 'utf8'),
      originalRegistry = readFileSync(registryFile, 'utf8')
    const catalog = JSON.parse(originalCatalog),
      registry = approvalRegistrySchema.parse(JSON.parse(originalRegistry))
    const current = validateLexicon(catalog, registry)
    if (!current.ok) throw new Error(current.errors.join('\n'))
    if (options['--ids'] && options['--ids-file'])
      throw new Error('--ids与--ids-file不可同时提供')
    const selection = options['--ids-file']
      ? read(inside(options['--ids-file']))
      : null
    if (
      options['--ids-file'] &&
      (!Array.isArray(selection) ||
        !selection.every(
          (id) => typeof id === 'string' && /^wl-\d{4}$/.test(id),
        ))
    )
      throw new Error('ID文件必须是稳定词条ID组成的JSON数组')
    if (options['--ids-file'] && command === 'register')
      throw new Error(
        '--ids-file不适用于register；登记对象以审批批次内entryId为准',
      )
    const ids =
      selection ??
      options['--ids']?.split(',') ??
      current.entries.map((entry) => entry.id)
    if (!ids.length || new Set(ids).size !== ids.length)
      throw new Error('ID列表为空或重复')
    const entries = ids.map((id) => {
      const entry = current.entries.find((item) => item.id === id)
      if (!entry) throw new Error(`未知ID：${id}`)
      return entry
    })
    const assertEvidence = (record) => {
      const file = inside(record.evidenceRef)
      if (!readFileSync(file, 'utf8').trim())
        throw new Error(`${record.id}：证据为空`)
      if ([catalogFile, registryFile].includes(file))
        throw new Error('词库或登记自身不能冒充审核证据')
      if (Date.parse(record.performedAt) > Date.now())
        throw new Error(`${record.id}：实际审核时间不能在未来`)
    }
    if (command === 'inspect') {
      console.log(
        JSON.stringify(
          entries.map((entry) => ({
            entry,
            approvals: registry.records.filter(
              (record) => record.entryId === entry.id,
            ),
          })),
          null,
          2,
        ),
      )
    } else if (command === 'template') {
      // 仅输出待填写模板；真实人、日期、结论和来源查阅均不自动补全。
      const records = entries.flatMap((entry) =>
        ['language-review', 'publication-approval'].map((kind) => ({
          id: '',
          entryId: entry.id,
          contentVersion: entry.contentVersion,
          kind,
          reviewerId: '',
          performedAt: '',
          evidenceRef: '',
          verification:
            kind === 'language-review'
              ? {
                  kind: 'language',
                  contentSnapshot: entrySnapshot(entry),
                  humanConfirmed: false,
                  passed: false,
                  references: [
                    { url: '', checkedAt: '', checkedFields: [] },
                    { url: '', checkedAt: '', checkedFields: [] },
                  ],
                  independentSourcesConfirmed: false,
                  independenceNote: '',
                  checkedFields: [],
                  productionNote: '',
                }
              : {
                  kind: 'publication',
                  contentSnapshot: entrySnapshot(entry),
                  humanConfirmed: false,
                  rightsPassed: false,
                  rightsBasis: '',
                  resolvedChecks: [],
                },
        })),
      )
      const template =
        JSON.stringify({ schemaVersion: 1, records }, null, 2) + '\n'
      if (options['--output']) {
        const file = path.resolve(root, options['--output'])
        const parent = realpathSync(path.dirname(file))
        if (parent !== root && !parent.startsWith(root + path.sep))
          throw new Error('模板不能写到项目外')
        // 直接写UTF-8，避免Windows旧PowerShell重定向为UTF-16；拒绝覆盖已有人工材料。
        writeFileSync(path.join(parent, path.basename(file)), template, {
          flag: 'wx',
        })
        console.log('待填写模板已保存为UTF-8；未登记、未审核、未发布。')
      } else console.log(template)
    } else if (command === 'register') {
      if (!options['--file'])
        throw new Error('register需要真实审批批次--file，不生成审核结论')
      const batch = approvalRegistrySchema.parse(
        read(inside(options['--file'])),
      )
      if (!batch.records.length) throw new Error('审批批次为空')
      for (const record of batch.records) {
        const entry = current.entries.find((item) => item.id === record.entryId)
        if (!entry) throw new Error(`审批引用未知词条：${record.entryId}`)
        const problems = approvalProblems(entry, record, record.kind)
        assertEvidence(record)
        if (problems.length)
          throw new Error(`${record.entryId}：${problems.join('；')}`)
        if (registry.records.some((existing) => existing.id === record.id))
          throw new Error('审批ID重复，拒绝覆盖真实记录')
        registry.records.push(record)
      }
      if (options['--apply']) replace(registryFile, registry, originalRegistry)
      console.log(
        `${options['--apply'] ? '已登记' : '预检通过，未写入'}${batch.records.length}条审批；词条状态未变更。后续需Git保存真实差异。`,
      )
    } else {
      const target = options['--to']
      if (!['reviewed', 'published'].includes(target))
        throw new Error('--to只能为reviewed或published')
      const problems = []
      for (const entry of entries) {
        if (entry.review.status === target) {
          problems.push(`${entry.id}：已是${target}，不重复变更`)
          continue
        }
        if (
          (target === 'reviewed' && entry.review.status !== 'draft') ||
          (target === 'published' && entry.review.status !== 'reviewed')
        ) {
          problems.push(`${entry.id}：只允许draft→reviewed→published逐步操作`)
          continue
        }
        const kinds =
          target === 'reviewed'
            ? ['language-review']
            : ['language-review', 'publication-approval']
        const found = {}
        for (const kind of kinds) {
          const matches = registry.records.filter(
            (record) =>
              record.entryId === entry.id &&
              record.contentVersion === entry.contentVersion &&
              record.kind === kind &&
              record.verification?.contentSnapshot === entrySnapshot(entry),
          )
          if (matches.length !== 1) {
            problems.push(
              `${entry.id}：${kind}缺失、版本/正文不符或匹配记录不唯一`,
            )
            continue
          }
          const record = matches[0]
          try {
            assertEvidence(record)
          } catch (error) {
            problems.push(`${entry.id}：${error.message}`)
          }
          problems.push(
            ...approvalProblems(entry, record, kind).map(
              (message) => `${entry.id}：${message}`,
            ),
          )
          found[kind] = record
        }
        if (found['language-review'])
          entry.review.humanReviewId = found['language-review'].id
        if (target === 'published' && found['publication-approval']) {
          const approval = found['publication-approval']
          if (
            Date.parse(approval.performedAt) <
            Date.parse(found['language-review']?.performedAt ?? '')
          )
            problems.push(`${entry.id}：发布批准早于语言审核`)
          entry.review.publicationApprovalId = approval.id
          entry.review.pendingChecks = []
          for (const source of entry.sources)
            if (source.use === 'original-draft')
              source.license = {
                status: 'permission-recorded',
                note: approval.verification.rightsBasis,
                evidenceRef: approval.evidenceRef,
              }
        }
        entry.review.status = target
      }
      if (problems.length)
        throw new Error('批次全部拒绝，未写入：\n' + problems.join('\n'))
      const updated = { ...catalog, entries: current.entries }
      const validated = validateLexicon(updated, registry)
      if (!validated.ok)
        throw new Error(
          '批次全部拒绝，未写入：\n' + validated.errors.join('\n'),
        )
      if (command === 'transition' && options['--apply'])
        replace(catalogFile, updated, originalCatalog)
      console.log(
        `${command === 'transition' && options['--apply'] ? '已写入' : '预检通过，未写入'}：${ids.join(',')} → ${target}。审批引用已绑定；请保存Git差异后构建验证。`,
      )
    }
  }
} catch (error) {
  console.error('审核/发布操作失败：' + error.message)
  process.exitCode = 1
}
