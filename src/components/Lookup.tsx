import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  MagnifyingGlass,
  ArrowRight,
  Shuffle,
  BookOpenText,
  TextAa,
} from '@phosphor-icons/react'
import { curriculumPoints } from '../content/grammar/curriculum'
import { useLearning } from '../features/learning/context'
import { SpeechButton } from '../features/speech/Speech'
import { AtlasSheet } from './AtlasSheet'

const fold = (value: string) =>
  value
    .toLowerCase()
    .replaceAll('ß', 'ss')
    .replaceAll('ä', 'ae')
    .replaceAll('ö', 'oe')
    .replaceAll('ü', 'ue')
export function Lookup() {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const shortcut = (e: KeyboardEvent) => {
      if (
        e.key !== '/' ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.isComposing ||
        e.target instanceof HTMLInputElement ||
        document.querySelector('dialog[open]')
      )
        return
      e.preventDefault()
      setOpen(true)
    }
    const dismiss = () => setOpen(false)
    document.addEventListener('keydown', shortcut)
    window.addEventListener('popstate', dismiss)
    return () => {
      document.removeEventListener('keydown', shortcut)
      window.removeEventListener('popstate', dismiss)
    }
  }, [])
  return (
    <>
      <button
        type="button"
        className="lookup-trigger"
        aria-label="查词与语法"
        aria-haspopup="dialog"
        aria-keyshortcuts="/"
        onClick={() => setOpen(true)}
      >
        <MagnifyingGlass size={21} weight="bold" aria-hidden="true" />
        <span>查词与语法</span>
        <kbd aria-hidden="true">/</kbd>
      </button>
      {open && (
        <AtlasSheet title="查词与语法" dismiss={() => setOpen(false)}>
          <LookupBody close={() => setOpen(false)} />
        </AtlasSheet>
      )}
    </>
  )
}

function LookupBody({ close }: { close: () => void }) {
  const { pool, newWordPool = pool, day } = useLearning()
  const [query, setQuery] = useState('')
  const [turn, setTurn] = useState(0)
  const [limit, setLimit] = useState(24)
  const input = useRef<HTMLInputElement>(null)
  const results = useRef<HTMLDivElement>(null)
  const shelf = newWordPool.length ? newWordPool : pool
  const word = shelf[(Number(day.replaceAll('-', '')) + turn) % shelf.length]
  const label =
    word?.partOfSpeech === 'noun' && word.grammar.article.state === 'provided'
      ? word.grammar.article.value + ' ' + word.lemma
      : word?.lemma
  const index = useMemo(
    () => [
      ...curriculumPoints.map((point) => ({
        level: point.level,
        title: point.title,
        search: fold(point.title + ' ' + point.goal),
        summary: point.goal,
        link: '/grammar/' + point.id,
        grammar: true,
      })),
      ...pool.map((entry) => {
        const title =
          entry.partOfSpeech === 'noun' &&
          entry.grammar.article.state === 'provided'
            ? entry.grammar.article.value + ' ' + entry.lemma
            : entry.lemma
        const summary = entry.meaningsZh.join('；')
        return {
          level: entry.cefr,
          title,
          summary,
          search: fold(entry.lemma + ' ' + title + ' ' + summary),
          link: '/words/' + entry.id,
          grammar: false,
        }
      }),
    ],
    [pool],
  )
  const term = fold(query.trim())
  const matches = useMemo(
    () =>
      term
        ? index
            .filter((row) => row.search.includes(term))
            .sort(
              (a, b) =>
                Number(!a.search.startsWith(term)) -
                  Number(!b.search.startsWith(term)) ||
                a.title.length - b.title.length,
            )
        : [],
    [index, term],
  )
  return (
    <>
      <label className="lookup-input">
        <MagnifyingGlass size={20} aria-hidden="true" />
        <input
          ref={input}
          type="search"
          autoComplete="off"
          aria-label="德语、中文或语法知识点"
          placeholder="德语、中文或语法知识点"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setLimit(24)
            results.current!.scrollTop = 0
          }}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing || !matches.length) return
            const first = results.current!.querySelector('a')
            if (event.key === 'Enter') first?.click()
            if (event.key === 'ArrowDown') {
              event.preventDefault()
              first?.focus()
            }
          }}
        />
      </label>
      <div className="lookup-content" ref={results}>
        {term ? (
          <>
            <p className="lookup-total" role="status">
              {matches.length
                ? matches.length + ' 条匹配'
                : '没有匹配项，试试更短的词。'}
            </p>
            <div
              className="lookup-list"
              onKeyDown={(event) => {
                if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
                event.preventDefault()
                const current = event.target as HTMLElement
                if (event.key === 'ArrowUp')
                  (
                    (current.previousElementSibling as HTMLElement) ??
                    input.current
                  )?.focus()
                else (current.nextElementSibling as HTMLElement)?.focus()
              }}
            >
              {matches.slice(0, limit).map((row) => (
                <Link key={row.link} to={row.link} onClick={close}>
                  {row.grammar ? (
                    <BookOpenText size={20} aria-label="语法" />
                  ) : (
                    <TextAa size={20} aria-label="单词" />
                  )}
                  <span>
                    <b lang={row.grammar ? 'zh' : 'de'}>{row.title}</b>
                    <small>{row.summary}</small>
                  </span>
                  <em>{row.level}</em>
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
              ))}
              {matches.length > limit && (
                <button
                  className="button button-quiet"
                  onClick={() => setLimit((n) => n + 24)}
                >
                  更多结果
                </button>
              )}
            </div>
          </>
        ) : (
          word &&
          label && (
            <section className="quick-word" key={word.id}>
              <div className="sheet-row">
                <span>{word.cefr} · 随手翻</span>
                <button
                  className="atlas-link"
                  type="button"
                  onClick={() => setTurn((n) => n + 1)}
                >
                  <Shuffle size={18} />
                  换一个
                </button>
              </div>
              <div className="quick-lemma">
                <strong lang="de">{label}</strong>
                <SpeechButton
                  text={label}
                  audioKey={word.id + '/word'}
                  compact
                />
              </div>
              <p>{word.meaningsZh.join('；')}</p>
              {word.examples.slice(0, 1).map((example) => (
                <blockquote key={example.de}>
                  <span lang="de">{example.de}</span>
                  <p>{example.zh}</p>
                </blockquote>
              ))}
              <Link
                className="atlas-link"
                to={'/words/' + word.id}
                onClick={close}
              >
                查看完整词卡 <ArrowRight size={18} />
              </Link>
            </section>
          )
        )}
      </div>
    </>
  )
}
