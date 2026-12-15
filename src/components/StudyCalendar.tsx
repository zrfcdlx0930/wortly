import { useState } from 'react'
import {
  CalendarDots,
  CaretLeft,
  CaretRight,
  ArrowRight,
} from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { localDay } from '../domain/learning/model'
import { useLearning } from '../features/learning/context'
import { AtlasSheet } from './AtlasSheet'

export function StudyCalendar() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        className="atlas-link calendar-trigger"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <CalendarDots size={19} aria-hidden="true" />
        学习日历
      </button>
      {open && (
        <AtlasSheet title="学习日历" dismiss={() => setOpen(false)}>
          <Month close={() => setOpen(false)} />
        </AtlasSheet>
      )}
    </>
  )
}

function Month({ close }: { close: () => void }) {
  const { data, day, pool, scope } = useLearning()
  const [selected, select] = useState(day)
  const date = new Date(selected + 'T12:00:00')
  const year = date.getFullYear(),
    month = date.getMonth()
  const first = new Date(year, month, 1, 12)
  const offset = (first.getDay() + 6) % 7
  const count = new Date(year, month + 1, 0).getDate()
  const active = new Set(data.activityDays)
  const days = Array.from({ length: count }, (_, n) =>
    localDay(new Date(year, month, n + 1, 12)),
  )
  const entries = pool.filter((entry) => {
    const at = data.progress[entry.id]?.firstCompletedAt
    return at && localDay(new Date(at)) === selected
  })
  return (
    <div className="calendar-content">
      <div className="month-control">
        <button
          className="atlas-icon"
          aria-label="上个月"
          onClick={() => select(localDay(new Date(year, month - 1, 1, 12)))}
        >
          <CaretLeft size={20} />
        </button>
        <strong>
          {year} 年 {month + 1} 月
        </strong>
        <button
          className="atlas-icon"
          aria-label="下个月"
          disabled={selected.slice(0, 7) === day.slice(0, 7)}
          onClick={() => select(localDay(new Date(year, month + 1, 1, 12)))}
        >
          <CaretRight size={20} />
        </button>
      </div>
      <div className="month-days">
        {Array.from('一二三四五六日').map((w) => (
          <span key={w}>{w}</span>
        ))}
        {days.map((d, i) => (
          <button
            key={d}
            style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}
            aria-label={d + (active.has(d) ? '，有答题记录' : '')}
            aria-pressed={d === selected}
            data-active={active.has(d)}
            disabled={d > day}
            onClick={() => select(d)}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <div className="sheet-row">
        <span>本月答题 {days.filter((d) => active.has(d)).length} 天</span>
        <button className="atlas-link" onClick={() => select(day)}>
          回到今天
        </button>
      </div>
      <div className="day-reading" aria-live="polite">
        <h3>
          {month + 1} 月 {date.getDate()} 日 · 首次学完 {entries.length} 词
        </h3>
        {!entries.length && (
          <p>
            {active.has(selected)
              ? '当天有答题记录。'
              : '当天没有词汇答题记录。'}
          </p>
        )}
        {entries.map((entry) =>
          scope === 'real' ? (
            <Link key={entry.id} to={'/words/' + entry.id} onClick={close}>
              <b lang="de">{entry.lemma}</b>
              <span>{entry.meaningsZh.join('；')}</span>
              <ArrowRight size={16} />
            </Link>
          ) : (
            <p key={entry.id}>
              {entry.lemma} · {entry.meaningsZh.join('；')}
            </p>
          ),
        )}
      </div>
    </div>
  )
}
