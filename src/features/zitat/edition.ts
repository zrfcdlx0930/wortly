// 使用已取好的本地年月日作为日历坐标，夏令时的 23 / 25 小时不影响序号。
export const size = 40
export function dailyIndex(day: string) {
  const distance = (Date.parse(day) - Date.UTC(2026, 11, 19)) / 86400000
  return ((distance % size) + size) % size
}

// 两个静态文件均按行编排。定位换行字节后只解码目标行，不持有整包。
export async function readLine<T>(
  url: string,
  index: number,
  signal: AbortSignal,
  priority: RequestPriority = 'auto',
): Promise<T> {
  const response = await fetch(url, { signal, priority })
  if (!response.ok) throw Error('未取得每日一语')
  const bytes = new Uint8Array(await response.arrayBuffer())
  let start = 0
  for (let i = 0; i < index; i++) {
    start = bytes.indexOf(10, start) + 1
    if (!start) throw Error('每日一语行数不足')
  }
  const end = bytes.indexOf(10, start)
  return JSON.parse(
    new TextDecoder().decode(bytes.subarray(start, end < 0 ? undefined : end)),
  )
}
export interface Quote {
  id: string
  de: string
  by: string
}
