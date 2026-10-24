import { execFileSync, spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
  appendFileSync,
  chmodSync,
  existsSync,
  mkdirSync,
  lstatSync,
  readFileSync,
  readdirSync,
  realpathSync,
  writeFileSync,
} from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { stripVTControlCharacters } from 'node:util'

export const archivePath = 'docs/competition'
export const profiles = {
  archive: ['run', 'evidence:test'],
  typecheck: ['run', 'typecheck'],
  lint: ['run', 'lint'],
  unit: ['test'],
  build: ['run', 'build'],
  e2e: ['run', 'test:e2e'],
  format: ['run', 'format:check'],
  lexicon: ['run', 'lexicon:validate'],
  licenses: ['run', 'licenses:check'],
  friends: ['run', 'build:friends'],
  desktop: ['run', 'test:desktop'],
}
const read = (file) => readFileSync(file, 'utf8')
const json = (file) => JSON.parse(read(file))
const now = () => new Date().toISOString()
const digest = (text) => createHash('sha256').update(text).digest('hex')
const git = (root, args) =>
  execFileSync('git', args, {
    cwd: root,
    encoding: 'utf8',
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim()
const safeId = (id) =>
  typeof id === 'string' && /^[a-z0-9][a-z0-9-]{0,79}$/.test(id)

export function redact(text, root = '') {
  let value = text
  if (root) {
    for (const prefix of [
      root + path.sep,
      root.replaceAll('\\', '/') + '/',
      root.replaceAll('/', '\\') + '\\',
    ])
      value = value.split(prefix).join('[PROJECT_ROOT]/')
  }
  return value
    .replace(
      /<oai-mem-citation>[\s\S]*?<\/oai-mem-citation>/g,
      '[已移除非本项目记忆引用]',
    )
    .replace(
      /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g,
      '[REDACTED_PRIVATE_KEY]',
    )
    .replace(
      /\b(?:sk-[A-Za-z0-9_-]{16,}|ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/g,
      '[REDACTED_TOKEN]',
    )
    .replace(
      /((?:api[_-]?key|access[_-]?token|password|client[_-]?secret)\s*[=:]\s*["']?)[^\s"',;]{8,}/gi,
      '$1[REDACTED_SECRET]',
    )
    .replace(/[A-Z]:[\\/]+Users[\\/]+[^\s"'<>)]*/gi, '[PRIVATE_PATH]')
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '[REDACTED_EMAIL]')
}

export function assertSafeText(text, root = '') {
  if (redact(text, root) !== text)
    throw new Error(
      '发现疑似密钥、私人路径或邮箱；已停止写入，请先在本地脱敏。',
    )
}

function write(root, relative, value) {
  const file = path.join(root, relative)
  mkdirSync(path.dirname(file), { recursive: true })
  if (!existsSync(file) || read(file) !== value) writeFileSync(file, value)
}

function config(root) {
  const value = json(path.join(root, archivePath, 'stages.json'))
  if (value.schemaVersion !== 1 || value.project !== 'Wortly')
    throw new Error('归档配置格式不受支持')
  return value
}

function event(root, value) {
  const file = path.join(root, archivePath, 'events.jsonl')
  mkdirSync(path.dirname(file), { recursive: true })
  const line = JSON.stringify({ recordedAt: now(), ...value })
  assertSafeText(line, root)
  appendFileSync(file, line + '\n')
}

function events(root) {
  const file = path.join(root, archivePath, 'events.jsonl')
  return existsSync(file)
    ? read(file)
        .split('\n')
        .filter(Boolean)
        .map((line) => JSON.parse(line))
    : []
}

function filesUnder(directory) {
  if (!existsSync(directory)) return []
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name)
    if (entry.isSymbolicLink()) throw new Error('归档目录不能包含符号链接')
    return entry.isDirectory() ? filesUnder(file) : [file]
  })
}

export function doctor(root) {
  const cfg = config(root)
  if (!cfg.stages.some((stage) => stage.id === cfg.currentStage))
    throw new Error('当前阶段未登记')
  for (const stage of cfg.stages) {
    if (!safeId(stage.id) || !stage.prompts.length)
      throw new Error('阶段编号或 Prompt 缺失')
    for (const prompt of stage.prompts) {
      const file = path.resolve(root, prompt)
      if (
        !file.startsWith(path.resolve(root, archivePath) + path.sep) ||
        !existsSync(file)
      )
        throw new Error('Prompt 必须位于比赛归档目录内且真实存在')
      if (
        !realpathSync(file).startsWith(
          realpathSync(path.join(root, archivePath)) + path.sep,
        )
      )
        throw new Error('Prompt 不能通过链接指向其他目录')
      assertSafeText(read(file), root)
      const manifestFile =
        path.basename(file) === 'original-prompt.txt'
          ? path.join(path.dirname(file), 'integrity.json')
          : file.replace(/\.txt$/, '.integrity.json')
      if (
        existsSync(manifestFile) &&
        json(manifestFile).sha256 !== digest(read(file))
      )
        throw new Error('原始 Prompt 被更改；请还原并把追问保存为新文件')
    }
    for (const report of stage.reportRefs)
      if (
        !path.resolve(root, report).startsWith(path.resolve(root) + path.sep) ||
        !existsSync(path.join(root, report))
      )
        throw new Error('阶段测试报告引用不存在：' + report)
  }
  for (const file of filesUnder(path.join(root, archivePath))) {
    if (/\.(?:md|txt|json|jsonl|log)$/.test(file))
      assertSafeText(read(file), root)
    if (
      /(?:^|[\\/])(?:\.env(?:\..*)?|auth\.json|credentials(?:\..*)?)$/i.test(
        file,
      )
    )
      throw new Error('归档中包含禁止的凭据文件')
  }
  return cfg
}

export function begin(
  root,
  { id, phase, title, module, promptFile, allowedPaths },
) {
  if (
    !safeId(id) ||
    !phase ||
    !title ||
    !module ||
    !promptFile ||
    !allowedPaths
  )
    throw new Error(
      'begin 需要 --id、--phase、--title、--module、--prompt-file、--allowed-paths',
    )
  assertSafeText(`${phase}\n${title}\n${module}`, root)
  const scope = allowedPaths
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean)
  if (
    !scope.length ||
    scope.some(
      (value) =>
        value.includes('..') ||
        value.includes('\\') ||
        value.startsWith('/') ||
        value.includes(':') ||
        value.includes('*'),
    )
  )
    throw new Error('allowed-paths 只接受项目内明确的文件或目录前缀')
  const cfg = config(root)
  if (cfg.stages.some((stage) => stage.id === id))
    throw new Error('阶段已存在，不覆盖原始 Prompt；追问另存文件')
  const prompt = read(promptFile)
  assertSafeText(prompt, root)
  const base = `${archivePath}/prompt-history/${id}`
  const capturedAt = now()
  write(root, `${base}/original-prompt.txt`, prompt)
  write(
    root,
    `${base}/integrity.json`,
    JSON.stringify(
      {
        capturedAt,
        sha256: digest(prompt),
        source: '当前用户明确提供的 Prompt 文本；不补造过去时间',
      },
      null,
      2,
    ) + '\n',
  )
  write(
    root,
    `${base}/work-summary.md`,
    '# ' +
      title +
      '\n\n## 意图与范围\n\n待本阶段实际补充。\n\n## 决策与原因\n\n待实际发生后记录。\n\n## Bug、修复与验证\n\n尚无新增验证；不得把未运行检查写成通过。\n',
  )
  cfg.currentStage = id
  cfg.currentPhase = phase
  cfg.stages.push({
    id,
    phase,
    title,
    module,
    coreIteration: false,
    allowedPaths: scope,
    prompts: [`${base}/original-prompt.txt`],
    reportRefs: [],
    commits: [],
    fullTranscript: '待手动导出',
  })
  write(root, `${archivePath}/stages.json`, JSON.stringify(cfg, null, 2) + '\n')
  event(root, {
    type: 'stage_started',
    stageId: id,
    startHead: git(root, ['rev-parse', 'HEAD']),
  })
  sync(root)
}

export function followup(root, promptFile) {
  const cfg = config(root)
  const text = read(promptFile)
  assertSafeText(text, root)
  const capturedAt = now()
  const stem = `${archivePath}/prompt-history/${cfg.currentStage}/follow-up-${capturedAt.replaceAll(/[:.]/g, '-')}`
  if (existsSync(path.join(root, `${stem}.txt`)))
    throw new Error('追问文件已存在，不覆盖')
  write(root, `${stem}.txt`, text)
  write(
    root,
    `${stem}.integrity.json`,
    JSON.stringify(
      { capturedAt, sha256: digest(text), source: '用户实际追问文本' },
      null,
      2,
    ) + '\n',
  )
  cfg.stages
    .find((stage) => stage.id === cfg.currentStage)
    .prompts.push(`${stem}.txt`)
  write(root, `${archivePath}/stages.json`, JSON.stringify(cfg, null, 2) + '\n')
  event(root, { type: 'followup_captured', stageId: cfg.currentStage })
  sync(root)
}

export function importVisible(root, inputFile) {
  const cfg = config(root)
  const input = json(inputFile)
  if (
    input.schemaVersion !== 1 ||
    input.project !== 'Wortly' ||
    input.stageId !== cfg.currentStage ||
    !Array.isArray(input.messages)
  )
    throw new Error('只接受当前 Wortly 阶段的显式消息文件')
  if (
    !input.messages.every(
      (message) =>
        ['user', 'assistant'].includes(message.role) &&
        typeof message.text === 'string',
    )
  )
    throw new Error('消息只允许用户与助手可见文本，拒绝系统、工具和推理内容')
  const capturedAt = now()
  const messages = input.messages.map((message) => ({
    role: message.role,
    sourceMessageId: message.sourceMessageId ?? null,
    sourceTurnStartedAt: message.sourceTurnStartedAt ?? null,
    text: redact(message.text, root),
    textRedacted: redact(message.text, root) !== message.text,
  }))
  const stem = `${archivePath}/prompt-history/${cfg.currentStage}/visible-messages-${capturedAt.replaceAll(/[:.]/g, '-')}`
  const output = {
    schemaVersion: 1,
    project: 'Wortly',
    stageId: cfg.currentStage,
    capturedAt,
    completeRawConversation: false,
    sourceKind:
      input.source?.kind ?? '调用者提供的当前项目消息快照，来源待核对',
    sourceThreadId: input.source?.threadId ?? null,
    sourceInputSha256: digest(read(inputFile)),
    messages,
  }
  const serialized = JSON.stringify(output, null, 2) + '\n'
  assertSafeText(serialized, root)
  write(root, `${stem}.json`, serialized)
  write(
    root,
    `${stem}.md`,
    '# 当前项目可见消息快照\n\n不是完整原始对话；图片、工具原始输出及完整性需另行核对。\n\n' +
      messages
        .map((message) => `## ${message.role}\n\n${message.text}\n`)
        .join('\n'),
  )
  event(root, { type: 'visible_messages_captured', stageId: cfg.currentStage })
  sync(root)
}

function commitRows(root) {
  return git(root, ['log', '--reverse', '--format=%H%x09%cI%x09%s'])
    .split('\n')
    .filter(Boolean)
    .map((line) => {
      const [hash, committedAt, ...subject] = line.split('\t')
      return {
        hash,
        committedAt,
        subject: redact(subject.join('\t'), root),
        checkpointStageId: git(root, ['show', '-s', '--format=%B', hash]).match(
          /^Evidence-Checkpoint: ([a-z0-9][a-z0-9-]{0,79})$/m,
        )?.[1],
        files: git(root, [
          'diff-tree',
          '--root',
          '--no-commit-id',
          '--name-only',
          '-r',
          hash,
        ])
          .split('\n')
          .filter(Boolean),
      }
    })
}

export function sourceSnapshot(root) {
  const files = git(root, [
    'ls-files',
    '-z',
    '--cached',
    '--others',
    '--exclude-standard',
  ])
    .split('\0')
    .filter(Boolean)
  return [...new Set(files)]
    .filter((file) =>
      /^(?:src\/|public\/|scripts\/|tests\/|e2e\/|\.githooks\/|package(?:-lock)?\.json$|\.npmrc$|.*config\.(?:js|ts|json)$|tailwind\.css$)/.test(
        file,
      ),
    )
    .map((file) => {
      const absolute = path.join(root, file)
      return {
        file: redact(file, root),
        sha256:
          existsSync(absolute) && !lstatSync(absolute).isSymbolicLink()
            ? digest(readFileSync(absolute))
            : null,
      }
    })
}

export function sync(root, { force = false } = {}) {
  const cfg = config(root)
  const frozen = checkpointInfo(root, git(root, ['rev-parse', 'HEAD']))
  if (!force && frozen?.stageId === cfg.currentStage) return
  const journal = events(root)
  const rows = commitRows(root)
  const stageFor = (row) =>
    cfg.stages.find((stage) => stage.id === row.checkpointStageId) ??
    cfg.stages.find((stage) =>
      stage.commits.some((prefix) => row.hash.startsWith(prefix)),
    ) ??
    cfg.stages.find((stage) =>
      journal.some(
        (item) =>
          item.type === 'git_commit' &&
          item.hash === row.hash &&
          item.stageId === stage.id,
      ),
    )
  const tests = filesUnder(path.join(root, archivePath, 'test-results'))
    .filter((file) => file.endsWith('.json'))
    .map((file) => ({
      ...json(file),
      relative: path.relative(root, file).replaceAll('\\', '/'),
    }))
  const milestones =
    '# Git 里程碑（自动生成）\n\n时间取自 Git 原始提交记录，不回填、不重写。此表不保存作者邮箱或远程凭据。\n\n| 提交哈希 | Git 提交时间 | 提交说明 | 功能模块 | Prompt | 测试报告 |\n| --- | --- | --- | --- | --- | --- |\n' +
    rows
      .map((row) => {
        const stage = stageFor(row)
        const cell = (text) => text.replaceAll('|', '\\|').replaceAll('\n', ' ')
        return `| ${row.hash} | ${row.committedAt} | ${cell(row.subject)} | ${cell(stage?.module ?? '待关联阶段')} | ${stage?.prompts.map((p) => `[Prompt](${p.replace('docs/competition/', '')})`).join('、') ?? '待关联'} | ${stage?.reportRefs.map((p) => `[报告](${path.posix.relative(archivePath, p)})`).join('、') || '尚未关联；不等于已验证'} |`
      })
      .join('\n') +
    '\n'
  const log =
    '# 比赛开发日志（自动生成）\n\n由 Git、阶段登记和真实测试元数据生成；工作摘要见各阶段目录。原来的 docs/development-log.md 保留不覆盖。\n\n' +
    cfg.stages
      .map(
        (stage) =>
          `## ${stage.id} · ${stage.title}\n\n- 阶段：${stage.phase}；模块：${stage.module}。\n- [实际工作摘要](prompt-history/${stage.id}/work-summary.md)\n- [原始 Prompt](${stage.prompts[0].replace('docs/competition/', '')})\n- 对话原始记录：${stage.fullTranscript}。\n- 已关联提交：${
            rows
              .filter((row) => stageFor(row)?.id === stage.id)
              .map((row) => row.hash.slice(0, 7))
              .join('、') || '尚无'
          }。\n`,
      )
      .join('\n') +
    '\n## 本地归档事件\n\n' +
    journal
      .map(
        (item) =>
          `- ${item.recordedAt} · ${item.type} · ${item.stageId ?? ''}${item.hash ? ' · ' + item.hash : ''}`,
      )
      .join('\n') +
    '\n'
  const core = cfg.stages.filter((stage) => stage.coreIteration).length
  const visibleLinks = (stage) => {
    const directory = path.join(root, archivePath, 'prompt-history', stage.id)
    const snapshots = filesUnder(directory)
      .filter((file) =>
        /^visible-messages(?:-.+)?\.md$/.test(path.basename(file)),
      )
      .sort()
    return snapshots.length
      ? snapshots
          .map(
            (file) =>
              ` · [可见消息](${path.relative(path.join(root, archivePath), file).replaceAll('\\', '/')})`,
          )
          .join('')
      : ' · 可见消息待保存'
  }
  const index =
    '# 传智杯开发证据索引（自动生成）\n\n**完整对话原始记录：待手动导出。** 当前可见消息摘录不等于完整客户端原始记录。\n\n' +
    `当前阶段：${cfg.currentPhase}；当前归档任务：${cfg.currentStage}。\n\n索引覆盖的内容提交：${rows.at(-1)?.hash ?? '尚无提交'}。阶段文档检查点自身由Git历史识别，不自引用。\n\n` +
    '## 比赛材料状态\n\n' +
    `- 核心功能迭代候选：${core}/至少 3 次；不能把安装 Bug 或归档配置充作新的核心功能。\n- 已确认完整原始 Prompt 链：${cfg.stages.filter((stage) => stage.coreIteration && stage.fullTranscript === '已人工核对完整').length}/至少 3 次。\n` +
    '- Git：保留本地原始提交；远程发布状态未在此确认，未经授权不推送。\n- README：提供十分钟复现步骤；新电脑完整计时验收仍待执行。\n- 真实 AI 协作视频：待手动录制至少 2 分钟；文字日志不能代替录像。\n- 技术 PDF：待交付时编写，提纲见 delivery-checklist.md。\n\n## 阶段材料\n\n' +
    cfg.stages
      .map(
        (stage) =>
          `- **${stage.title}**： [Prompt](${stage.prompts[0].replace('docs/competition/', '')}) · [工作摘要](prompt-history/${stage.id}/work-summary.md)${visibleLinks(stage)} · ${stage.fullTranscript}`,
      )
      .join('\n') +
    '\n\n## 本机制实际捕获的测试\n\n' +
    (tests.length
      ? tests
          .map(
            (test) =>
              `- [${test.profile}](${test.relative.replace('docs/competition/', '')})：退出码 ${test.exitCode}，${test.startedAt}，${test.durationMs}ms；[原始输出](${test.log.replace('docs/competition/', '')})`,
          )
          .join('\n')
      : '尚未使用归档运行器执行测试；历史报告只引用既有文档，不伪装成新运行。') +
    '\n\n## 快速入口\n\n- [Git 里程碑](git-milestones.md)\n- [开发日志](development-log.md)\n- [自动化操作与边界](README.md)\n- [对话来源核查](conversation-export-status.md)\n- [视频与技术 PDF 清单](delivery-checklist.md)\n\n正常提交后钩子更新派生文件，下一笔提交纳入；阶段结束使用纯文档证据检查点归档并冻结，同阶段不再追逐自身哈希，下一任务登记时恢复。工具不自动提交、回写历史或推送。\n'
  for (const [name, text] of [
    ['git-milestones.md', milestones],
    ['development-log.md', log],
    ['evidence-index.md', index],
  ]) {
    assertSafeText(text, root)
    write(root, `${archivePath}/${name}`, text)
  }
}

export function install(root) {
  if (!existsSync(path.join(root, '.git')))
    return { installed: false, reason: '不是仓库根目录，跳过钩子安装' }
  let old = ''
  let effective = ''
  try {
    old = git(root, ['config', '--local', '--get', 'core.hooksPath'])
  } catch {
    /* 尚无本地钩子配置。 */
  }
  const hooks = git(root, ['rev-parse', '--git-path', 'hooks'])
  try {
    effective = git(root, ['config', '--get', 'core.hooksPath'])
  } catch {
    /* 没有生效的钩子配置。 */
  }
  const competing = ['pre-commit', 'post-commit'].some((name) =>
    existsSync(path.resolve(root, hooks, name)),
  )
  if ((effective && effective !== '.githooks') || (!old && competing))
    throw new Error(
      '检测到已有 Git 钩子；未覆盖。请人工整合本项目钩子后再安装。',
    )
  for (const name of ['pre-commit', 'post-commit'])
    chmodSync(path.join(root, '.githooks', name), 0o755)
  git(root, ['config', '--local', 'core.hooksPath', '.githooks'])
  if (old !== '.githooks')
    event(root, {
      type: 'workflow_installed',
      stageId: config(root).currentStage,
    })
  return { installed: true }
}

export function preCommit(root) {
  const cfg = doctor(root)
  const scope = cfg.stages.find(
    (stage) => stage.id === cfg.currentStage,
  ).allowedPaths
  const staged = git(root, [
    'diff',
    '--cached',
    '--name-only',
    '--diff-filter=ACMR',
  ])
    .split('\n')
    .filter(Boolean)
  for (const file of staged) {
    if (
      !Array.isArray(scope) ||
      !scope.some(
        (allowed) =>
          file === allowed ||
          (allowed.endsWith('/') && file.startsWith(allowed)),
      )
    )
      throw new Error(
        '提交文件超出当前阶段登记范围；先保存真实新任务并用 evidence:begin 登记，不能沿用旧阶段冒充。',
      )
    if (
      /(?:^|\/)(?:\.env(?:\..*)?|auth\.json|credentials(?:\..*)?)$/i.test(file)
    )
      throw new Error('禁止提交凭据文件')
    if (
      file.startsWith(archivePath + '/') &&
      /\.(?:md|txt|json|jsonl|log)$/.test(file)
    )
      assertSafeText(git(root, ['show', ':' + file]), root)
  }
  return { checked: staged.length }
}

export function postCommit(root) {
  const hash = git(root, ['rev-parse', 'HEAD'])
  if (checkpointInfo(root, hash)) return { hash, checkpoint: true }
  if (
    !events(root).some(
      (item) => item.type === 'git_commit' && item.hash === hash,
    )
  )
    event(root, {
      type: 'git_commit',
      hash,
      stageId: config(root).currentStage,
    })
  sync(root)
  return { hash }
}

const documentationPath = (file) =>
  file.startsWith('docs/') ||
  ['README.md', 'PRODUCT.md', 'DESIGN.md', '.impeccable/design.json'].includes(
    file,
  )

function checkpointInfo(root, hash) {
  const stageId = git(root, ['show', '-s', '--format=%B', hash]).match(
    /^Evidence-Checkpoint: ([a-z0-9][a-z0-9-]{0,79})$/m,
  )?.[1]
  if (!stageId) return null
  const file = `${archivePath}/checkpoints/${stageId}.json`
  const manifest = JSON.parse(git(root, ['show', `${hash}:${file}`]))
  const changed = git(root, [
    'diff-tree',
    '--no-commit-id',
    '--name-only',
    '-r',
    hash,
  ])
    .split('\n')
    .filter(Boolean)
  if (
    manifest.stageId !== stageId ||
    manifest.contentHead !== git(root, ['rev-parse', `${hash}^`]) ||
    !changed.every(documentationPath)
  )
    throw new Error('证据检查点必须只提交文档，且对应上一笔真实内容提交')
  for (const item of manifest.evidenceFiles) {
    if (
      !documentationPath(item.file) ||
      git(root, ['rev-parse', `${hash}:${item.file}`]) !== item.gitBlobOid
    )
      throw new Error(
        '检查点证据遗漏或已变更，请重新同步并以新提交修复，不重写历史',
      )
  }
  return manifest
}

export function checkpoint(root) {
  const cfg = doctor(root)
  const pending = [
    ...new Set(
      [
        ...git(root, ['diff', '--name-only']).split('\n'),
        ...git(root, ['diff', '--cached', '--name-only']).split('\n'),
        ...git(root, ['ls-files', '--others', '--exclude-standard']).split(
          '\n',
        ),
      ].filter(Boolean),
    ),
  ]
  if (!pending.every(documentationPath))
    throw new Error('仍有代码或配置未提交，不能生成阶段证据检查点')
  sync(root, { force: true })
  const evidenceFiles = filesUnder(path.join(root, archivePath))
    .filter((file) => !file.includes(`${path.sep}checkpoints${path.sep}`))
    .map((file) => ({
      file: path.relative(root, file).replaceAll('\\', '/'),
      sha256: digest(readFileSync(file)),
      gitBlobOid: git(root, [
        'hash-object',
        `--path=${path.relative(root, file).replaceAll('\\', '/')}`,
        file,
      ]),
    }))
  write(
    root,
    `${archivePath}/checkpoints/${cfg.currentStage}.json`,
    JSON.stringify(
      {
        schemaVersion: 1,
        stageId: cfg.currentStage,
        capturedAt: now(),
        contentHead: git(root, ['rev-parse', 'HEAD']),
        evidenceFiles,
        note: '索引覆盖至真实内容提交；检查点自身哈希由Git保存，不递归生成自引用索引。',
      },
      null,
      2,
    ) + '\n',
  )
  console.log(
    `检查点已生成。仅提交归档/文档，并在提交消息末段附加 Evidence-Checkpoint: ${cfg.currentStage}；工具不自动提交。`,
  )
}

export async function run(root, profile) {
  if (!Object.hasOwn(profiles, profile))
    throw new Error('测试配置不在允许列表中')
  doctor(root)
  const cfg = config(root)
  const startedAt = now()
  const started = performance.now()
  const head = git(root, ['rev-parse', 'HEAD'])
  const workingTree = redact(git(root, ['status', '--short']), root)
  const sourceFiles = sourceSnapshot(root)
  // 直接调用 npm 的 JS 入口，不拼接 shell，兼容 Windows 空格/中文路径。
  const npmPath = process.env.npm_execpath
  if (!npmPath || !/npm(?:-cli)?\.(?:js|cjs)$/.test(npmPath))
    throw new Error('请通过 npm run evidence:run 调用，以确定 npm 入口')
  const child = spawn(process.execPath, [npmPath, ...profiles[profile]], {
    cwd: root,
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  let output = ''
  child.stdout.on('data', (data) => {
    output += data
  })
  child.stderr.on('data', (data) => {
    output += data
  })
  const exitCode = await new Promise((resolve, reject) => {
    child.on('error', reject)
    child.on('close', (code) => resolve(code ?? 1))
  })
  const stamp = startedAt.replaceAll(/[:.]/g, '-')
  const base = `${archivePath}/test-results/${stamp}-${profile}`
  const log = `${base}.log`
  const sanitized = redact(stripVTControlCharacters(output), root)
  assertSafeText(sanitized, root)
  write(root, log, sanitized)
  const report = {
    schemaVersion: 1,
    profile,
    stageId: cfg.currentStage,
    command: ['npm', ...profiles[profile]],
    startedAt,
    endedAt: now(),
    durationMs: Math.round(performance.now() - started),
    head,
    workingTree,
    sourceFiles,
    exitCode,
    outputRedacted: sanitized !== output,
    log,
  }
  write(root, `${base}.json`, JSON.stringify(report, null, 2) + '\n')
  // 测试期间可能补充阶段范围；结束时重读最新配置，不能写回启动时旧快照。
  const updated = config(root)
  const stage = updated.stages.find((item) => item.id === cfg.currentStage)
  if (!stage)
    throw new Error('测试原属阶段已不存在；原始报告已保留，请检查阶段登记')
  stage.reportRefs.push(`${base}.json`)
  write(
    root,
    `${archivePath}/stages.json`,
    JSON.stringify(updated, null, 2) + '\n',
  )
  event(root, {
    type: 'test_recorded',
    stageId: cfg.currentStage,
    profile,
    exitCode,
  })
  sync(root)
  process.stdout.write(sanitized)
  return exitCode
}

function options(args) {
  const result = {}
  for (let i = 0; i < args.length; i += 2) {
    if (!args[i]?.startsWith('--') || !args[i + 1])
      throw new Error('参数必须成对提供')
    result[
      args[i].slice(2).replace(/-([a-z])/g, (_, char) => char.toUpperCase())
    ] = args[i + 1]
  }
  return result
}

async function main() {
  const root = process.cwd()
  if (
    realpathSync(path.dirname(fileURLToPath(import.meta.url))) !==
    realpathSync(path.join(root, 'scripts'))
  )
    throw new Error('必须从 Wortly 项目根目录运行')
  const [command, ...args] = process.argv.slice(2)
  if (command === 'begin') begin(root, options(args))
  else if (command === 'followup') followup(root, options(args).promptFile)
  else if (command === 'messages') importVisible(root, options(args).input)
  else if (command === 'sync') sync(root)
  else if (command === 'checkpoint') checkpoint(root)
  else if (command === 'doctor') {
    doctor(root)
    console.log('比赛归档检查通过；完整原始对话和录像状态请查看证据索引。')
  } else if (command === 'install') console.log(JSON.stringify(install(root)))
  else if (command === 'status')
    console.log(
      JSON.stringify(
        {
          phase: config(root).currentPhase,
          currentStage: config(root).currentStage,
          branch: git(root, ['branch', '--show-current']),
          status: redact(git(root, ['status', '--short']), root),
        },
        null,
        2,
      ),
    )
  else if (command === 'run')
    process.exitCode = await run(root, options(args).profile)
  else if (command === 'hook' && args[0] === 'pre-commit') preCommit(root)
  else if (command === 'hook' && args[0] === 'post-commit') {
    const result = postCommit(root)
    console.log(
      result.checkpoint
        ? '阶段证据检查点已验证，保留完整冻结快照，无需递归提交。'
        : '比赛索引已自动更新；阶段结束用证据检查点闭环，不递归提交。',
    )
  } else
    throw new Error(
      '支持 status、begin、followup、messages、run、sync、doctor、install、hook',
    )
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  main().catch((error) => {
    console.error(error.message)
    process.exitCode = 1
  })
}
