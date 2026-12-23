const URL_RE = /(https?:\/\/[^\s<]+)/g
const TRAILING = /[.,!?;:'")\]}]+$/

export function linkify(text) {
  const str = String(text ?? '')
  const parts = []
  let last = 0
  for (const m of str.matchAll(URL_RE)) {
    if (m.index > last) parts.push({ text: str.slice(last, m.index) })
    let url = m[0]
    const trail = url.match(TRAILING)
    let tail = trail ? trail[0] : ''
    // The link keeps a bracket it opened itself, as in /wiki/Dune_(novel).
    if (tail[0] === ')' && url.slice(0, -tail.length).includes('(')) tail = tail.slice(1)
    if (tail) url = url.slice(0, -tail.length)
    parts.push({ text: url, href: url })
    if (tail) parts.push({ text: tail })
    last = m.index + m[0].length
  }
  if (last < str.length) parts.push({ text: str.slice(last) })
  return parts
}
