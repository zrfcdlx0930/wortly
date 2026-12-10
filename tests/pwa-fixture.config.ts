import { readFileSync } from 'node:fs'
import { mergeConfig } from 'vite'
import base from '../vite.config'

// 仅供自动测试的独立构建：不改候选JSON、不造人工审批、不进入常规构建或个人站点。
const candidate = JSON.parse(
  readFileSync(
    new URL('../src/content/lexicon/candidates.json', import.meta.url),
    'utf8',
  ),
).entries[0]
const fixture = {
  ...candidate,
  id: 'wl-9901',
  review: { status: 'published', pendingChecks: [] },
}
export default mergeConfig(base, {
  plugins: [
    {
      name: 'phase06-explicit-test-fixture',
      enforce: 'pre',
      load(id: string) {
        if (id.replaceAll('\\', '/').endsWith('/src/domain/lexicon/catalog.ts'))
          return `
        export const previewEntries = [${JSON.stringify(fixture)}];
        export const publishedLexicon = previewEntries;
        export const formalStudyEntries = previewEntries;
        export const loadBetaVocabulary = async () => {};
        export const catalog = {ok:true,entries:previewEntries,warnings:[]};
        export const findEntry = id => previewEntries.find(e=>e.id===id);
        export const entriesForTheme = id => previewEntries.filter(e=>e.themeId===id);
        export const countsForTheme = id => ({candidates:0,published:entriesForTheme(id).length});
      `
      },
      transformIndexHtml(html: string) {
        return html.replace(
          '<body>',
          '<body><p style="margin:0;padding:4px;background:#fff0bc;color:#25362f">隔离自动测试夹具 · 非真实发布 · 不用于用户学习</p>',
        )
      },
    },
  ],
})
