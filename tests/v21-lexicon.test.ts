import { describe, expect, it } from 'vitest'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { IDBFactory } from 'fake-indexeddb'
import { previewEntries, publishedLexicon } from '../src/domain/lexicon/catalog'
import { validateLexicon } from '../src/domain/lexicon/schema'
import type { LexiconEntry } from '../src/domain/lexicon/schema'
import { collectionProblems } from '../src/domain/lexicon/quality'
import { auditQuestions } from '../src/domain/lexicon/release-audit'
import {
  applyLearningCommand,
  assertSessionCatalog,
} from '../src/domain/learning/engine'
import { emptyLearningState } from '../src/domain/learning/model'
import { genderPool } from '../src/domain/gender/model'
import { createBackup, validateBackup } from '../src/domain/backup/model'
import { IndexedLearningRepository } from '../src/storage/learning-repository'
import { reviewCommand, testNow } from './review-fixture'
// @ts-expect-error 同CLI使用实际JSON证据，脚本未声明TypeScript模块。
import { sourceProblems } from '../scripts/verify-v21-sources.mjs'

const json = (file: string) => JSON.parse(readFileSync(file, 'utf8'))
const additions = previewEntries.slice(80)
const baseline = json('docs/v21-lexicon/v20-baseline.json')
const hash = (value: unknown) =>
  createHash('sha256').update(JSON.stringify(value)).digest('hex')
// 仅内存发布态夹具用于验证未来批准后的流程，不写生产审批或JSON。
const fixturePool: LexiconEntry[] = additions.map((entry) => ({
  ...structuredClone(entry),
  review: { status: 'published', pendingChecks: [] },
}))

describe('V2.1仅追加内容与可追溯核验', () => {
  it('旧80词逐字节内容语义和审批文件哈希保持，稳定ID/版本不变', () => {
    expect(
      previewEntries
        .slice(0, 80)
        .map((entry) => ({ id: entry.id, sha256: hash(entry) })),
    ).toEqual(baseline.entries)
    expect(
      createHash('sha256')
        .update(readFileSync('src/content/lexicon/human-reviews.json', 'utf8'))
        .digest('hex'),
    ).toBe(baseline.approvalsSha256)
    expect(collectionProblems(previewEntries)).toEqual([])
    expect(
      new Set(
        previewEntries.map((entry) =>
          entry.lemma.normalize('NFC').toLocaleLowerCase('de-DE'),
        ),
      ).size,
    ).toBe(200)
    expect(
      additions.filter((entry) => entry.partOfSpeech === 'noun'),
    ).toHaveLength(100)
    expect(
      additions.filter((entry) => entry.partOfSpeech === 'adjective'),
    ).toHaveLength(20)
  })
  it('120条实际访问证据完整；丢失来源、冠词及复数冲突明确拒绝', () => {
    const evidence = json('docs/v21-lexicon/source-verification.json')
    expect(sourceProblems(previewEntries, evidence)).toEqual([])
    const changed = structuredClone(previewEntries)
    const noun = changed[80]!
    if (noun.partOfSpeech !== 'noun') throw Error('本测试要求名词')
    noun.grammar.plural = { state: 'provided', value: 'die 不存在的复数' }
    expect(sourceProblems(changed, evidence).join(' ')).toContain('复数')
    evidence.dictionary.shift()
    expect(sourceProblems(previewEntries, evidence).length).toBeGreaterThan(0)
  })
  it('新增草稿不进入正式池、词性训练或审批记录，强改published被拒绝', () => {
    expect(publishedLexicon).toHaveLength(80)
    expect(additions.every((word) => word.review.status === 'draft')).toBe(true)
    expect(genderPool(additions, 'real')).toEqual([])
    const invalid = {
      ...json('src/content/lexicon/candidates.json'),
      entries: fixturePool,
    }
    expect(
      validateLexicon(invalid, json('src/content/lexicon/human-reviews.json'))
        .ok,
    ).toBe(false)
  })
  it('全部200词的适用维度答案一致；物质义无复数题，Bank只教银行复数', () => {
    expect(auditQuestions(previewEntries).errors).toEqual([])
    expect(
      additions.find((entry) => entry.lemma === 'Bank')?.grammar,
    ).toMatchObject({ plural: { value: 'die Banken' } })
    expect(
      additions.find((entry) => entry.lemma === 'Frühstück')?.grammar,
    ).toMatchObject({ plural: { value: 'die Frühstücke' } })
    expect(genderPool(fixturePool, 'real')).toHaveLength(100)
    expect(genderPool(fixturePool, 'demo')).toEqual([])
  })
  it('每个新增词批准态内存夹具可走正常/直接检测及真实FSRS，重复事件不重评分', () => {
    for (const [index, word] of fixturePool.entries()) {
      const pool = [word]
      let state = emptyLearningState('real')
      const move = (payload: Record<string, unknown>) => {
        state = applyLearningCommand(
          state,
          reviewCommand(state, payload, testNow),
          pool,
        )
      }
      move({ type: 'start', sessionId: `new-${word.id}` })
      for (
        let guard = 0;
        guard < 40 && state.session!.phase !== 'complete';
        guard++
      ) {
        const session = state.session!
        if (session.phase === 'introduce') {
          if (index % 2 === 0) move({ type: 'flip' })
          move({ type: 'quiz', ...(index % 2 ? { direct: true } : {}) })
        } else if (session.phase === 'question')
          move({ type: 'answer', choiceKey: session.question!.correctKey })
        else move({ type: 'next' })
      }
      expect(state.session?.phase, word.lemma).toBe('complete')
      expect(state.progress[word.id]?.firstCompletedAt).toBeTruthy()
      expect(state.memoryCards[word.id]?.card.reps).toBe(0)
      move({ type: 'start-review' })
      move({ type: 'review-flip' })
      const rate = reviewCommand(
        state,
        { type: 'review-rate', rating: 'Good' },
        testNow,
      )
      state = applyLearningCommand(state, rate, pool)
      expect(state.memoryCards[word.id]?.card.reps).toBe(1)
      const scored = structuredClone(state)
      expect(() => applyLearningCommand(state, rate, pool)).toThrow(
        '读取最新进度',
      )
      expect(state).toEqual(scored)
    }
  })
  it('真实V2学习/已评分复习刷新可恢复；旧备份导入扩充词库不改变FSRS/记录', async () => {
    const factory = new IDBFactory()
    const oldRepo = new IndexedLearningRepository('real', factory)
    let state = await oldRepo.load()
    state = (
      await oldRepo.execute(
        reviewCommand(state, { type: 'start', sessionId: 'old-v2' }, testNow),
        publishedLexicon,
      )
    ).state
    const move = async (payload: Record<string, unknown>) => {
      state = (
        await oldRepo.execute(
          reviewCommand(state, payload, testNow),
          publishedLexicon,
        )
      ).state
    }
    for (
      let guard = 0;
      guard < 100 && state.session!.phase !== 'complete';
      guard++
    ) {
      const session = state.session!
      if (session.phase === 'introduce') {
        await move({ type: 'quiz', direct: true })
      } else if (session.phase === 'question')
        await move({ type: 'answer', choiceKey: session.question!.correctKey })
      else await move({ type: 'next' })
    }
    expect(state.session!.phase).toBe('complete')
    await move({ type: 'start-review' })
    await move({ type: 'review-flip' })
    await move({ type: 'review-rate', rating: 'Good' })
    const gender = (await oldRepo.readSnapshot()).gender!
    await oldRepo.executeGender(
      {
        type: 'start',
        scope: 'real',
        expectedRevision: gender.revision,
        sessionId: 'old-gender',
        mode: 'normal',
        at: testNow.toISOString(),
      },
      publishedLexicon,
    )
    const before = await oldRepo.readSnapshot()
    expect(
      Object.values(before.state.memoryCards).some(
        (memory) => memory.card.reps === 1,
      ),
    ).toBe(true)
    expect(before.events.length).toBeGreaterThan(10)
    const backup = createBackup(before, publishedLexicon, testNow)
    oldRepo.close()
    const current = new IndexedLearningRepository('real', factory)
    expect(await current.readSnapshot()).toEqual(before)
    expect(() => assertSessionCatalog(state, previewEntries)).not.toThrow()
    expect(validateBackup(backup, 'real', previewEntries).backup).toEqual(
      backup,
    )
    await current.restoreBackup(
      backup,
      previewEntries,
      state.revision,
      before.gender!.revision,
    )
    const restored = await current.readSnapshot()
    expect(restored.state.session).toEqual(before.state.session)
    expect(restored.state.memoryCards).toEqual(before.state.memoryCards)
    expect(restored.events).toEqual(before.events)
    expect(restored.gender?.events).toEqual(before.gender?.events)
    const demo = new IndexedLearningRepository('demo', factory)
    expect((await demo.readSnapshot()).state.session).toBeNull()
    demo.close()
    current.close()
  })
})
