// 只调整清单顺序，保留本轮生成的每一项与修订值。
export function matchPublishedOrder(worker, order) {
  const pattern = /precacheAndRoute\(\[(.*?)\],\{\}\)/gs
  const matches = [...worker.matchAll(pattern)]
  if (matches.length !== 1) throw Error('找不到唯一的离线资源清单')
  const [match] = matches
  const rows = new Map()
  for (const raw of match[1].split(/,(?=\{url:)/)) {
    const parsed = /^\{url:"([^"]+)",revision:(?:null|"[a-f0-9]+")\}$/.exec(raw)
    if (!parsed) throw Error('离线清单格式不符合 Beta 5')
    const entries = rows.get(parsed[1]) ?? []
    rows.set(parsed[1], [...entries, raw])
  }
  const sorted = order.map((url) => {
    const raw = rows.get(url)?.shift()
    if (!raw) throw Error('离线清单缺少 ' + url)
    return raw
  })
  if ([...rows.values()].some((entries) => entries.length > 0))
    throw Error('离线清单包含未发布的资源')
  return worker.replace(
    pattern,
    () => 'precacheAndRoute([' + sorted.join(',') + '],{})',
  )
}
