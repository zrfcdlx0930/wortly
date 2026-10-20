import { createEmptyCard, fsrs, Rating } from 'ts-fsrs'
import type { Card, ReviewLog } from 'ts-fsrs'
import type { StoredFSRSCard, StoredFSRSLog, ReviewRating } from './model'

export const libraryVersion = '5.4.2' as const
export const schedulerProfile = 'defaults-fuzz-off-v1' as const
// 使用该锁定版本的默认参数与学习步骤；关闭随机扰动以便复现，不自行计算间隔。
const scheduler = fsrs({ enable_fuzz: false })
export function storeCard(card: Card): StoredFSRSCard {
  const { due, last_review, ...fields } = card
  return {
    ...fields,
    due: due.toISOString(),
    ...(last_review ? { last_review: last_review.toISOString() } : {}),
  }
}
export function restoreCard(card: StoredFSRSCard): Card {
  const { due, last_review, ...fields } = card
  return {
    ...fields,
    due: new Date(due),
    ...(last_review ? { last_review: new Date(last_review) } : {}),
  }
}
function storeLog(log: ReviewLog): StoredFSRSLog {
  return {
    ...log,
    due: log.due.toISOString(),
    review: log.review.toISOString(),
  }
}
export function initialMemoryCard(firstCompletedAt: string): StoredFSRSCard {
  return storeCard(createEmptyCard(new Date(firstCompletedAt)))
}
export function scheduleReview(
  card: StoredFSRSCard,
  now: Date,
  rating: ReviewRating,
) {
  if (!Number.isFinite(now.getTime())) throw Error('评分时间无效。')
  if (card.last_review && now.getTime() < Date.parse(card.last_review))
    throw Error('系统时间早于上次复习，未修改调度。请校准时间。')
  const result = scheduler.next(restoreCard(card), now, Rating[rating])
  return { card: storeCard(result.card), log: storeLog(result.log) }
}
export function ratingPreview(card: StoredFSRSCard, now: Date) {
  return Object.fromEntries(
    (['Again', 'Hard', 'Good'] as const).map((r) => [
      r,
      scheduleReview(card, now, r).card.due,
    ]),
  ) as Record<ReviewRating, string>
}
