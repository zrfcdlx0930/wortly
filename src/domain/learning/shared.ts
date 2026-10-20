import { z } from 'zod'

export const dimensions = [
  'meaning',
  'gender',
  'plural',
  'present',
  'case',
] as const
export type Dimension = (typeof dimensions)[number]
export const dimensionNames: Record<Dimension, string> = {
  meaning: '中文释义',
  gender: '名词词性',
  plural: '名词复数',
  present: '现在时变位',
  case: '介词支配格',
}
export const commandMeta = {
  id: z.string().min(1).max(250),
  scope: z.enum(['real', 'demo']),
  expectedRevision: z.number().int().nonnegative(),
  day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  at: z.iso.datetime(),
  observedAt: z.iso.datetime().optional(),
  offsetMinutes: z.number().int().min(-840).max(840).optional(),
}
