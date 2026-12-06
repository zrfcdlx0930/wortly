import candidates from '../../content/lexicon/candidates.json'
import humanReviews from '../../content/lexicon/human-reviews.json'
import { validateLexicon } from './schema'
import type { ThemeId } from '../themes'

// 项目内 JSON 与命令行共用校验；失败时保留错误结果，不偷偷修复或覆盖。
export const catalog = validateLexicon(candidates, humanReviews)
export let previewEntries = catalog.ok ? catalog.entries : []
export const publishedLexicon = previewEntries.filter(
  (entry) => entry.review.status === 'published',
)
export let formalStudyEntries = publishedLexicon

export async function loadLocalVocabulary() {
  const { buildLocalVocabulary } =
    await import('../../content/lexicon/production/local-candidate')
  const { entries } = buildLocalVocabulary(publishedLexicon)
  previewEntries = entries
  formalStudyEntries = entries
}

export const findEntry = (id: string) =>
  previewEntries.find((entry) => entry.id === id)
export const entriesForTheme = (themeId: ThemeId) =>
  previewEntries.filter((entry) => entry.themeId === themeId)
export const countsForTheme = (themeId: ThemeId) => ({
  candidates: entriesForTheme(themeId).filter(
    (entry) => entry.review.status !== 'published',
  ).length,
  published: publishedLexicon.filter((entry) => entry.themeId === themeId)
    .length,
})
