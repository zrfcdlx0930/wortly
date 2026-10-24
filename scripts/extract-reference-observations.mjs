// 只解析明确返回的原子词形，不保存完整词典释义或例句；不作人工审核结论。
export function extractObservations(raw, intended, observedAt) {
  const clean = (text) =>
    text
      .replace(/【\d+†([^】]*)】/g, (_, value) => value.split('†')[0])
      .replace(/cite[^†]+†([^]*)/g, (_, value) => value.split('†')[0])
      .replace(/[\u00ad\u200b]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
  return String(raw)
    .split(/-{30,}/)
    .filter((part) => part.trim())
    .map((part) => {
      let args = {}
      try {
        args = JSON.parse(
          part.match(/Source: (?:find|open)\((.*?)\);/)?.[1] ?? '{}',
        )
      } catch {
        /* 不猜测损坏来源参数。 */
      }
      const target = intended.find(
        (item) =>
          decodeURIComponent(item.url) ===
            decodeURIComponent(args.ref_id ?? '') ||
          item.toolReferences?.includes(args.ref_id),
      )
      if (!target) return null
      const lines = [...part.matchAll(/L(\d+):([\s\S]*?)(?=L\d+:|$)/g)]
        .map((match) => ({ line: Number(match[1]), text: clean(match[2]) }))
        .filter((line) => line.text)
      const failed =
        /Failed to fetch|not accessible via this tool|is not safe to open/.test(
          part,
        )
      const noExcerpt = !lines.some((line) => line.line > 5)
      const record = {
        entryId: target.id,
        lemma: target.lemma,
        source: target.source,
        requestedUrl: target.url,
        observedAt,
        status: failed
          ? 'failed'
          : noExcerpt
            ? 'no-matching-excerpt'
            : 'read-partial',
        toolCitation: part.match(/cite(turn\w+)/)?.[1] ?? null,
        facts: {},
        locations: [],
        independenceConfirmed: false,
        crossReferencesVisible:
          target.source === 'wiktionary' && part.includes('Duden')
            ? ['Duden']
            : [],
        error: failed || noExcerpt ? clean(part).slice(-240) : null,
      }
      if (failed || noExcerpt) return record
      const title = clean(part.trim().split('\n')[0].split(' (http')[0])
      const escaped = target.lemma.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      record.entryIdentity = new RegExp(
        `(^|[^\\p{L}])${escaped}([^\\p{L}]|$)`,
        'iu',
      ).test(title)
      if (!record.entryIdentity) return record
      const add = (field, value, line) => {
        record.facts[field] = value
        record.locations.push({ field, line })
      }
      if (target.pos === 'noun') {
        const index = lines.findIndex((line) =>
          /^Nominativ\s*\|\s*(der|die|das)\s+/.test(line.text),
        )
        if (index >= 0) {
          const row = lines[index],
            cells = row.text.split('|').map((cell) => cell.trim()),
            article = cells[1].match(/^(der|die|das)\s/)[1]
          add('article', article, row.line)
          add(
            'gender',
            { der: 'masculine', die: 'feminine', das: 'neuter' }[article],
            row.line,
          )
          // 多个单数列不能错当复数，必须依据实际表头。
          const header = lines
            .slice(Math.max(0, index - 8), index)
            .reverse()
            .find(
              (line) =>
                line.text.includes('Singular') && line.text.includes('Plural'),
            )
          if (header) {
            const headings = header.text.split('|').map((cell) => cell.trim())
            const plural = cells
              .filter((_, column) => headings[column]?.includes('Plural'))
              .join(' / ')
            if (plural) add('plural', plural, row.line)
          }
        } else {
          const gender = lines.find((line) =>
            /^Substantiv,\s*(maskulin|feminin|neutrum)/i.test(line.text),
          )
          if (gender)
            add(
              'gender',
              { maskulin: 'masculine', feminin: 'feminine', neutrum: 'neuter' }[
                gender.text.match(/maskulin|feminin|neutrum/i)[0].toLowerCase()
              ],
              gender.line,
            )
          const header = lines.find(
            (line) =>
              line.text.startsWith('# ') &&
              /,\s*(der|die|das)$/.test(line.text),
          )
          if (header)
            add(
              'article',
              header.text.match(/,\s*(der|die|das)$/)[1],
              header.line,
            )
          const plural = lines.find((line) =>
            /Plural:\s*die\s+[\p{L}ß-]+(?=[\s,;]|$)/u.test(line.text),
          )
          if (plural) {
            const form = plural.text.match(
              /Plural:\s*die\s+([\p{L}ß-]+)(?=[\s,;]|$)/u,
            )[1]
            add('plural', 'die ' + form, plural.line)
          }
        }
      }
      if (
        target.pos === 'noun' &&
        lines.some((line) => line.text === '### Deklination')
      ) {
        const column = (label) => {
          const at = lines.findIndex((line) => line.text === '* ' + label)
          const cases = lines
            .slice(Math.max(0, at - 4), at)
            .map((line) => line.text.replace(/^\* /, ''))
          return at >= 4 &&
            cases.join('|') === 'Nominativ|Akkusativ|Dativ|Genitiv'
            ? lines[at + 1]
            : undefined
        }
        const singular = column('Singular'),
          plural = column('Plural')
        const article = singular?.text.match(/^\* (der|die|das)\s+/)?.[1]
        if (article) {
          add('article', article, singular.line)
          add(
            'gender',
            { der: 'masculine', die: 'feminine', das: 'neuter' }[article],
            singular.line,
          )
        }
        if (
          plural &&
          /^\* die\s+[\p{L}ß-]+(?:\s+(?:und|oder)\s+[\p{L}ß-]+)?$/u.test(
            plural.text,
          )
        )
          add('plural', plural.text.slice(2), plural.line)
      }
      if (target.pos === 'verb') {
        // Duden把六人称表头和直陈式现在时值按项目列表返回；必须同时验证顺序。
        const indicative = lines.findIndex(
          (line) => line.text === '### Indikativ',
        )
        const indicativeEnd = lines.findIndex(
          (line, index) =>
            index > indicative &&
            /^### (Konjunktiv|Imperativ|Infinite)/.test(line.text),
        )
        if (indicative >= 0) {
          const table = lines.slice(
            indicative + 1,
            indicativeEnd < 0 ? undefined : indicativeEnd,
          )
          const start = table.findIndex((line) => line.text === '* Präsens')
          const labels = table
            .slice(Math.max(0, start - 6), start)
            .map((line) => line.text.replace(/^\* /, ''))
          const values = table
            .slice(start + 1, start + 7)
            .map((line) => ({
              ...line,
              text: line.text.replace(
                /\s+\((?:mich|dich|sich|uns|euch|mir|dir)(?:\/(?:mich|dich|sich|uns|euch|mir|dir))?\)(?:\^\{\d+\})?$/,
                '',
              ),
            }))
          if (
            start >= 6 &&
            labels.join('|') === 'ich|du|er/sie/es|wir|ihr|sie' &&
            values.length === 6 &&
            values.every((line) => /^\* [\p{L}ß-]+$/u.test(line.text))
          ) {
            for (const [index, key] of [
              'ich',
              'du',
              'erSieEs',
              'wir',
              'ihr',
              'sieSie',
            ].entries())
              add(
                'present.' + key,
                values[index].text.slice(2),
                values[index].line,
              )
          }
        }
        // 必须定位独立的现在时标题，不能把不定式/命令式/过去时混入。
        const start = lines.findIndex((line) => line.text === 'Präsens')
        if (start >= 0) {
          const end = lines.findIndex(
            (line, index) =>
              index > start &&
              /^(Präteritum|Perfekt|Plusquamperfekt|Futur I|Futur II)$/.test(
                line.text,
              ),
          )
          const present = lines.slice(start, end < 0 ? undefined : end)
          const people = {
            '1. Person Singular': 'ich',
            '2. Person Singular': 'du',
            '3. Person Singular': 'erSieEs',
            '1. Person Plural': 'wir',
            '2. Person Plural': 'ihr',
            '3. Person Plural': 'sieSie',
          }
          for (const [label, key] of Object.entries(people)) {
            const index = present.findIndex((line) =>
              line.text.startsWith(label + ' |'),
            )
            if (index < 0) continue
            const row = present[index]
            let cell = row.text.split('|')[1].trim()
            if (
              cell.endsWith(',') &&
              present[index + 1] &&
              !/Person (Singular|Plural)/.test(present[index + 1].text)
            )
              cell += ' ' + present[index + 1].text.split('|')[0]
            // 只去掉人称前缀，不能从sprichst中删除ich；带古旧标签的变体不自动采纳。
            const forms = cell
              .split(',')
              .map((value) =>
                value
                  .trim()
                  .replace(/^(er\/sie\/es|ich|du|wir|ihr|sie)\s+/i, ''),
              )
              .filter((value) => /^[\p{L}ß-]+$/u.test(value))
            if (forms.length) add('present.' + key, forms, row.line)
          }
        }
      }
      const pos = lines.find((line) =>
        /^### (Adjektiv|Adverb|Präposition|Verb)|^(Adjektiv|Adverb|Präposition|schwaches Verb|starkes Verb|unregelmäßiges Verb)$/.test(
          line.text,
        ),
      )
      if (pos) add('partOfSpeechLabel', pos.text.replace(/^### /, ''), pos.line)
      if (target.pos === 'preposition') {
        const rows = lines.filter((line) =>
          /mit (Dativ|Akkusativ)/.test(line.text),
        )
        const values = []
        if (rows.some((line) => /mit Dativ/.test(line.text)))
          values.push('dative')
        if (
          rows.some((line) =>
            /mit (?:Dativ (?:und|oder) )?Akkusativ/.test(line.text),
          )
        )
          values.push('accusative')
        if (values.length)
          add(
            target.lemma === 'in' && values.length === 1
              ? 'governs.observedCases'
              : 'governs',
            values,
            rows[0].line,
          )
      }
      if (Object.keys(record.facts).length) record.status = 'read-facts'
      return record
    })
    .filter(Boolean)
}
