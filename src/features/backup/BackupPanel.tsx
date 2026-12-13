import { useRef, useState } from 'react'
import { Button } from '../../components/ui'
import { parseBackup, maxBackupBytes } from '../../domain/backup/model'
import type { LearningBackup } from '../../domain/backup/model'
import { previewEntries } from '../../domain/lexicon/catalog'
import { useLearning } from '../learning/context'

function readFile(file: File): Promise<string> {
  if (file.text) return file.text()
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('文件读取失败，原数据未改动。'))
    reader.readAsText(file, 'UTF-8')
  })
}
export function BackupPanel() {
  const { scope, data, pool, busy, ready, now, runStorage, snapshot } =
    useLearning()
  const catalog =
    scope === 'demo'
      ? pool
      : [
          ...new Map(
            [...previewEntries, ...pool].map((entry) => [entry.id, entry]),
          ).values(),
        ]
  const [proposal, setProposal] = useState<{
    backup: LearningBackup
    revision: number
    genderRevision: number
    grammarRevision: number
    warnings: string[]
  } | null>(null)
  const [confirmed, setConfirmed] = useState(false),
    [message, setMessage] = useState(''),
    [error, setError] = useState(''),
    [reading, setReading] = useState(false)
  const readingRef = useRef(false)
  const disabled = busy || reading || !ready || !runStorage
  async function exportFile() {
    if (!runStorage) return
    setError('')
    setMessage('')
    try {
      const backup = await runStorage(async (repository) => {
        if (!repository.exportBackup) throw new Error('当前存储不支持备份。')
        return repository.exportBackup(catalog)
      })
      const url = URL.createObjectURL(
        new Blob([JSON.stringify(backup, null, 2)], {
          type: 'application/json;charset=utf-8',
        }),
      )
      const link = document.createElement('a')
      link.href = url
      link.download = `wortly-${scope}-${backup.exportedAt.replaceAll(/[:.]/g, '-')}.json`
      document.body.append(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      setMessage(
        '备份文件已生成，请确认浏览器下载已完成；文件包含当前模式全部学习数据。',
      )
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : '导出失败，未修改进度。',
      )
    }
  }
  async function selectFile(file: File | undefined) {
    if (!file || readingRef.current) return
    readingRef.current = true
    setReading(true)
    setProposal(null)
    setConfirmed(false)
    setError('')
    setMessage('')
    try {
      if (file.size > maxBackupBytes)
        throw new Error('备份超过20MB，请保留原文件后联系开发者。')
      const parsed = parseBackup(await readFile(file), scope, catalog)
      setProposal({
        ...parsed,
        revision: data.revision,
        genderRevision: snapshot?.gender?.revision ?? 0,
        grammarRevision: snapshot?.grammar?.revision ?? 0,
      })
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : '备份读取失败，原数据未改动。',
      )
    } finally {
      readingRef.current = false
      setReading(false)
    }
  }
  async function restore() {
    if (!runStorage || !proposal || !confirmed) return
    setError('')
    setMessage('')
    try {
      await runStorage(async (repository) => {
        if (!repository.restoreBackup) throw new Error('当前存储不支持恢复。')
        await repository.restoreBackup(
          proposal.backup,
          catalog,
          proposal.revision,
          proposal.genderRevision,
          proposal.grammarRevision,
        )
      })
      setProposal(null)
      setConfirmed(false)
      setMessage(
        '恢复完成，已重新读取本机数据。刷新或重开后仍可继续；没有重新计分。',
      )
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : '恢复失败，原数据保留。',
      )
    }
  }
  const state = proposal?.backup.payload.state
  return (
    <div className="backup-panel">
      <p>
        {scope === 'real'
          ? '正式备份不包含演示或测试数据。'
          : '隔离演示备份，不可导入正式模式。'}
        完整覆盖恢复，不进行合并；浏览器清理站点数据仍可能丢失本机记录。
      </p>
      <div className="flex flex-wrap gap-3">
        <Button
          variant="secondary"
          disabled={disabled}
          onClick={() => {
            void exportFile()
          }}
        >
          导出备份
        </Button>
        <label className="backup-file">
          选择JSON备份
          <input
            type="file"
            accept=".json,application/json"
            aria-label="选择JSON备份"
            disabled={disabled}
            onChange={(event) => {
              void selectFile(event.currentTarget.files?.[0])
              event.currentTarget.value = ''
            }}
          />
        </label>
      </div>
      {reading && <p role="status">正在校验文件，尚未修改本地数据。</p>}
      {proposal && state && (
        <section className="backup-preview" aria-label="备份恢复预览">
          <h3>恢复预览 · {scope === 'real' ? '正式模式' : '隔离演示'}</h3>
          <p>
            备份时间：{new Date(proposal.backup.exportedAt).toLocaleString()}
            ；格式版本{proposal.backup.formatVersion}。
          </p>
          <p>
            首次完成
            {
              Object.values(state.progress).filter((p) => p.firstCompletedAt)
                .length
            }
            词；FSRS评分{state.reviewLogs.length}次；事件
            {proposal.backup.payload.events.length}条；每日目标{state.goal}词。
            词性专项答题{proposal.backup.payload.gender.events.length}次。
            学习等级 {proposal.backup.payload.selectedLevel}。 语法首次作答{' '}
            {proposal.backup.payload.grammar.attempts.length} 次。
          </p>
          <p>
            各等级未完成的小组、FSRS
            到期时间、薄弱点、词性训练和设置将一并恢复。当前模式的数据会被完整覆盖，覆盖前保留本机快照。
          </p>
          {proposal.warnings.map((warning) => (
            <p key={warning}>{warning}</p>
          ))}
          {state.clockCheckpoint &&
            Date.parse(state.clockCheckpoint) >
              now.getTime() - data.demoOffsetMs + state.demoOffsetMs && (
              <p>最近记录晚于本机时间，恢复后需校准时间才能继续评分。</p>
            )}
          <label className="backup-confirm">
            <input
              type="checkbox"
              checked={confirmed}
              disabled={busy}
              onChange={(event) => setConfirmed(event.target.checked)}
            />
            我确认用此备份完整覆盖当前模式的数据
          </label>
          <div className="flex flex-wrap gap-3">
            <Button
              disabled={disabled || !confirmed}
              onClick={() => {
                void restore()
              }}
            >
              确认完整恢复
            </Button>
            <Button
              variant="quiet"
              disabled={busy}
              onClick={() => {
                setProposal(null)
                setConfirmed(false)
              }}
            >
              取消恢复
            </Button>
          </div>
        </section>
      )}
      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
    </div>
  )
}
