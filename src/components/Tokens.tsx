import type { Token } from '../core/shell'

/** O pedaço de uma linha entre duas colunas, com as cores do código. */
export function Tokens({ text, tokens = [], from = 0, to = text.length }: { text: string; tokens?: Token[]; from?: number; to?: number }) {
  const out = []
  let at = from
  for (const [a, b, cls] of tokens) {
    const start = Math.max(a, at), end = Math.min(b, to)
    if (start >= end) continue
    out.push(text.slice(at, start), <span key={start} className={cls}>{text.slice(start, end)}</span>)
    at = end
  }
  return <>{out}{text.slice(at, to)}</>
}
