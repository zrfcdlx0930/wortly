import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  archivePath,
  begin,
  checkpoint,
  doctor,
  followup,
  importVisible,
  install,
  postCommit,
  preCommit,
  redact,
  run,
  sourceSnapshot,
  sync,
} from './competition-evidence.mjs'

const sourceRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
)
const text = (file) => readFileSync(file, 'utf8')
const command = (root, args) =>
  execFileSync('git', args, {
    cwd: root,
    encoding: 'utf8',
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim()

function fixture(t) {
  const root = mkdtempSync(path.join(tmpdir(), 'wortly-evidence-test-'))
  // 只清理本测试创建的临时仓库，不接触真实项目的 Git 历史。
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const base = path.join(root, archivePath, 'prompt-history', 'example')
  mkdirSync(base, { recursive: true })
  mkdirSync(path.join(root, 'scripts'))
  mkdirSync(path.join(root, '.githooks'))
  copyFileSync(
    path.join(sourceRoot, 'scripts/competition-evidence.mjs'),
    path.join(root, 'scripts/competition-evidence.mjs'),
  )
  for (const name of ['pre-commit', 'post-commit'])
    copyFileSync(
      path.join(sourceRoot, '.githooks', name),
      path.join(root, '.githooks', name),
    )
  const prompt = '只配置比赛证据，不修改学习功能。\n'
  writeFileSync(path.join(base, 'original-prompt.txt'), prompt)
  writeFileSync(
    path.join(base, 'integrity.json'),
    JSON.stringify({
      sha256: createHash('sha256').update(prompt).digest('hex'),
    }),
  )
  writeFileSync(path.join(base, 'work-summary.md'), '# 实际测试夹具\n')
  writeFileSync(
    path.join(root, archivePath, 'stages.json'),
    JSON.stringify({
      schemaVersion: 1,
      project: 'Wortly',
      currentPhase: '01',
      currentStage: 'example',
      stages: [
        {
          id: 'example',
          phase: '01',
          title: '独立测试仓库',
          module: '归档工具测试',
          coreIteration: false,
          allowedPaths: [
            'actual-change.txt',
            'docs/competition/',
            'scripts/',
            '.githooks/',
          ],
          prompts: [
            `${archivePath}/prompt-history/example/original-prompt.txt`,
          ],
          reportRefs: [],
          commits: [],
          fullTranscript: '待手动导出',
        },
      ],
    }),
  )
  command(root, ['init', '-q'])
  command(root, ['config', '--local', 'user.name', 'Wortly Evidence Test'])
  command(root, ['config', '--local', 'user.email', 'fixture@example.invalid'])
  command(root, ['add', '.'])
  command(root, ['commit', '-q', '-m', 'test: 初始化隔离的测试夹具'])
  return root
}

test('敏感 token、邮箱与私人路径脱敏，项目路径转为占位符', () => {
  const token = 'sk-' + 'x'.repeat(24)
  const result = redact(
    `${token} person@example.invalid C:\\Users\\Somebody\\private.txt /project/src/app.ts`,
    '/project',
  )
  assert.ok(!result.includes(token))
  assert.ok(!result.includes('person@'))
  assert.ok(!result.includes('Somebody'))
  assert.ok(result.includes('[PROJECT_ROOT]/src/app.ts'))
})

test('原始 Prompt 被改动时检查失败', (t) => {
  const root = fixture(t)
  doctor(root)
  writeFileSync(
    path.join(root, archivePath, 'prompt-history/example/original-prompt.txt'),
    '被覆盖的内容',
  )
  assert.throws(() => doctor(root), /原始 Prompt 被更改/)
})

test('未提交和未跟踪的代码也有实际内容哈希，不把 HEAD 冒充被测代码', (t) => {
  const root = fixture(t)
  mkdirSync(path.join(root, 'src'))
  const file = path.join(root, 'src/example.ts')
  writeFileSync(file, 'export const value = 1\n')
  const before = sourceSnapshot(root).find(
    (item) => item.file === 'src/example.ts',
  )
  assert.ok(before?.sha256)
  writeFileSync(file, 'export const value = 2\n')
  assert.notEqual(
    sourceSnapshot(root).find((item) => item.file === 'src/example.ts').sha256,
    before.sha256,
  )
})

test('新阶段保存原文和起始 HEAD，拒绝覆盖或路径穿越', (t) => {
  const root = fixture(t)
  const input = path.join(root, 'task.txt')
  writeFileSync(input, '用户明确任务\n保留换行。\n')
  const opts = {
    id: 'next-stage',
    phase: '02',
    title: '新阶段',
    module: '仅夹具',
    promptFile: input,
    allowedPaths: 'src/,docs/competition/',
  }
  begin(root, opts)
  assert.equal(
    text(
      path.join(
        root,
        archivePath,
        'prompt-history/next-stage/original-prompt.txt',
      ),
    ),
    text(input),
  )
  assert.ok(
    text(path.join(root, archivePath, 'events.jsonl')).includes(
      command(root, ['rev-parse', 'HEAD']),
    ),
  )
  assert.throws(() => begin(root, opts), /阶段已存在/)
  assert.throws(() => begin(root, { ...opts, id: '../escape' }), /begin 需要/)
})

test('追问另存且不更改原始 Prompt', (t) => {
  const root = fixture(t)
  const original = text(
    path.join(root, archivePath, 'prompt-history/example/original-prompt.txt'),
  )
  const input = path.join(root, 'follow-up.txt')
  writeFileSync(input, '请验证错误降级。')
  followup(root, input)
  assert.equal(
    text(
      path.join(
        root,
        archivePath,
        'prompt-history/example/original-prompt.txt',
      ),
    ),
    original,
  )
  assert.equal(doctor(root).stages[0].prompts.length, 2)
})

test('含敏感信息的原始任务拒绝写入归档', (t) => {
  const root = fixture(t)
  const input = path.join(root, 'private-task.txt')
  writeFileSync(input, 'api_key=' + 'x'.repeat(24))
  assert.throws(
    () =>
      begin(root, {
        id: 'secret',
        phase: '02',
        title: '拒绝密钥',
        module: '测试',
        promptFile: input,
        allowedPaths: 'docs/competition/',
      }),
    /停止写入/,
  )
  assert.ok(!existsSync(path.join(root, archivePath, 'prompt-history/secret')))
})

test('可见消息导入只接受当前项目和用户/助手角色', (t) => {
  const root = fixture(t)
  const input = path.join(root, 'messages.json')
  const payload = {
    schemaVersion: 1,
    project: 'OtherProject',
    stageId: 'example',
    messages: [],
  }
  writeFileSync(input, JSON.stringify(payload))
  assert.throws(() => importVisible(root, input), /当前 Wortly/)
  payload.project = 'Wortly'
  payload.messages = [{ role: 'system', text: '禁止归档的内容' }]
  writeFileSync(input, JSON.stringify(payload))
  assert.throws(() => importVisible(root, input), /拒绝系统/)
  payload.messages = [{ role: 'assistant', text: '仅保存当前可见文本。' }]
  writeFileSync(input, JSON.stringify(payload))
  importVisible(root, input)
  doctor(root)
  const index = text(path.join(root, archivePath, 'evidence-index.md'))
  assert.match(
    index,
    /\[可见消息\]\(prompt-history\/example\/visible-messages-.+\.md\)/,
  )
  assert.ok(!index.includes('可见消息待保存'))
  assert.ok(
    text(path.join(root, archivePath, 'events.jsonl')).includes(
      'visible_messages_captured',
    ),
  )
})

test('索引使用真实 Git 哈希和提交时间，不导出作者邮箱', (t) => {
  const root = fixture(t)
  postCommit(root)
  const milestone = text(path.join(root, archivePath, 'git-milestones.md'))
  assert.ok(milestone.includes(command(root, ['rev-parse', 'HEAD'])))
  assert.ok(
    milestone.includes(command(root, ['show', '-s', '--format=%cI', 'HEAD'])),
  )
  assert.ok(!milestone.includes('fixture@example.invalid'))
  assert.ok(
    text(path.join(root, archivePath, 'evidence-index.md')).includes(
      '完整对话原始记录：待手动导出',
    ),
  )
})

test('提交后重复同步幂等，且不生成任何额外提交', (t) => {
  const root = fixture(t)
  const count = command(root, ['rev-list', '--count', 'HEAD'])
  postCommit(root)
  const before = text(path.join(root, archivePath, 'events.jsonl'))
  postCommit(root)
  sync(root)
  assert.equal(text(path.join(root, archivePath, 'events.jsonl')), before)
  assert.equal(command(root, ['rev-list', '--count', 'HEAD']), count)
})

test('已有钩子配置不会被覆盖', (t) => {
  const root = fixture(t)
  command(root, ['config', '--local', 'core.hooksPath', '.custom-hooks'])
  assert.throws(() => install(root), /未覆盖/)
  assert.equal(
    command(root, ['config', '--local', 'core.hooksPath']),
    '.custom-hooks',
  )
})

test('本地收件目录的敏感待审材料不会被自动复制或扫描', (t) => {
  const root = fixture(t)
  mkdirSync(path.join(root, '.competition-local/inbox'), { recursive: true })
  writeFileSync(
    path.join(root, '.competition-local/inbox/private.txt'),
    'sk-' + 'y'.repeat(24),
  )
  doctor(root)
})

test('继承的全局钩子配置也不会被本项目覆盖', (t) => {
  const root = fixture(t)
  const globalFile = path.join(root, 'fixture-global-config')
  writeFileSync(globalFile, '[core]\n hooksPath = .global-hooks\n')
  assert.throws(
    () =>
      execFileSync(
        process.execPath,
        [path.join(root, 'scripts/competition-evidence.mjs'), 'install'],
        {
          cwd: root,
          encoding: 'utf8',
          windowsHide: true,
          stdio: ['ignore', 'pipe', 'pipe'],
          env: { ...process.env, GIT_CONFIG_GLOBAL: globalFile },
        },
      ),
    /未覆盖/,
  )
  assert.throws(() =>
    command(root, ['config', '--local', '--get', 'core.hooksPath']),
  )
})

test('测试执行器拒绝任意未允许的命令配置', async (t) => {
  const root = fixture(t)
  await assert.rejects(run(root, 'arbitrary-command'), /不在允许列表/)
})

test('测试结束追加报告时保留运行期间新增的阶段范围', async (t) => {
  const root = fixture(t)
  writeFileSync(
    path.join(root, 'update-stage.cjs'),
    `const fs = require('node:fs')
const file = 'docs/competition/stages.json'
const cfg = JSON.parse(fs.readFileSync(file, 'utf8'))
const stage = cfg.stages.find(item => item.id === cfg.currentStage)
stage.allowedPaths.push('playwright.config.ts')
stage.coreIteration = true
fs.writeFileSync(file, JSON.stringify(cfg))
`,
  )
  writeFileSync(
    path.join(root, 'package.json'),
    JSON.stringify({ scripts: { 'format:check': 'node update-stage.cjs' } }),
  )
  assert.equal(await run(root, 'format'), 0)
  const cfg = JSON.parse(text(path.join(root, archivePath, 'stages.json')))
  const stage = cfg.stages.find((item) => item.id === cfg.currentStage)
  assert.ok(stage.allowedPaths.includes('playwright.config.ts'))
  assert.equal(stage.coreIteration, true)
  assert.equal(stage.reportRefs.length, 1)
  assert.ok(existsSync(path.join(root, stage.reportRefs[0])))
})

test('当前阶段不允许的应用文件不能借旧任务提交', (t) => {
  const root = fixture(t)
  mkdirSync(path.join(root, 'src'))
  writeFileSync(
    path.join(root, 'src/outside.ts'),
    'export const outside = true\n',
  )
  command(root, ['add', 'src/outside.ts'])
  assert.throws(() => preCommit(root), /超出当前阶段/)
})

test('真实 Git 钩子在隔离仓库内生效：提交前拦截、提交后归档', (t) => {
  const root = fixture(t)
  assert.equal(install(root).installed, true)
  const promptFile = path.join(
    root,
    archivePath,
    'prompt-history/example/original-prompt.txt',
  )
  const original = text(promptFile)
  writeFileSync(promptFile, '修改了原文')
  command(root, ['add', '.'])
  assert.throws(() => command(root, ['commit', '-qm', '不应成功的提交']))
  writeFileSync(promptFile, original)
  writeFileSync(
    path.join(root, 'actual-change.txt'),
    '实际发生的夹具文件变更\n',
  )
  command(root, ['add', '.'])
  command(root, ['commit', '-qm', 'test: 实际钩子集成验证'])
  assert.equal(command(root, ['rev-list', '--count', 'HEAD']), '2')
  assert.ok(
    text(path.join(root, archivePath, 'evidence-index.md')).includes(
      '当前阶段：01',
    ),
  )
  assert.ok(
    text(path.join(root, archivePath, 'evidence-index.md')).includes(
      command(root, ['rev-parse', 'HEAD']),
    ),
  )
  assert.ok(
    text(path.join(root, archivePath, 'git-milestones.md')).includes(
      command(root, ['rev-parse', 'HEAD']),
    ),
  )
  assert.ok(
    command(root, ['status', '--short', '-uall']).includes('evidence-index.md'),
  )
  assert.equal(preCommit(root).checked >= 0, true)
})

test('阶段文档检查点纳入证据后保持干净，不生成递归提交', (t) => {
  const root = fixture(t)
  install(root)
  writeFileSync(path.join(root, 'actual-change.txt'), '本测试真实修改\n')
  command(root, ['add', '.'])
  command(root, ['commit', '-qm', 'test: 内容节点'])
  const contentHead = command(root, ['rev-parse', 'HEAD'])
  checkpoint(root)
  command(root, ['add', 'docs/competition'])
  command(root, [
    'commit',
    '-qm',
    'docs: 阶段检查点',
    '-m',
    'Evidence-Checkpoint: example',
  ])
  assert.equal(command(root, ['status', '--short']), '')
  assert.equal(
    JSON.parse(text(path.join(root, archivePath, 'checkpoints/example.json')))
      .contentHead,
    contentHead,
  )
  sync(root)
  assert.equal(command(root, ['status', '--short']), '')
  assert.equal(command(root, ['rev-list', '--count', 'HEAD']), '3')
})

test('代码未提交时拒绝生成文档检查点', (t) => {
  const root = fixture(t)
  mkdirSync(path.join(root, 'src'))
  writeFileSync(
    path.join(root, 'src/pending.ts'),
    'export const pending = true\n',
  )
  assert.throws(() => checkpoint(root), /代码或配置未提交/)
})
