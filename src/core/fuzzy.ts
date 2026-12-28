/** Nota de `s` para a busca `q`. 0 = não casa. Premia trecho inteiro e começo de palavra. */
export function fuzzy(q: string, s: string): number {
  if (!q) return 1
  q = q.toLowerCase().replace(/\s/g, '')
  const t = s.toLowerCase()
  const sub = t.lastIndexOf(q)
  if (sub >= 0) return 1000 - (s.length - sub) + (/[/.\-_]/.test(t[sub - 1] ?? '/') ? 100 : 0)
  let i = 0, score = 1
  for (let k = 0, prev = -2; k < t.length && i < q.length; k++) if (t[k] === q[i]) { score += prev === k - 1 ? 5 : 1; prev = k; i++ }
  return i === q.length ? score : 0
}
