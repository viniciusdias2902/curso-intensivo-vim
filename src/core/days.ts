/** Dia local como AAAA-MM-DD (toISOString daria o dia em Londres). */
export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** Dias seguidos até hoje. Hoje ainda em aberto não quebra a sequência. */
export function streak(done: Record<string, unknown>, today = new Date()): number {
  const d = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12)
  if (!(dayKey(d) in done)) d.setDate(d.getDate() - 1)
  let n = 0
  for (; dayKey(d) in done; d.setDate(d.getDate() - 1)) n++
  return n
}
