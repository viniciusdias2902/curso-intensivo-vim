/** O que um comando fez com um texto: de onde o cursor saiu, aonde chegou e o que mudou. */
export type Point = [row: number, col: number]
/** Um trecho de uma linha, em colunas. */
export type Range = [from: number, to: number]
export interface Shown { lines: string[]; marks: (Range | null)[]; cursor?: Point }

/** "ab¦c" → o texto sem a marca e a posição dela. */
export function split(source: string): { text: string; at: Point } {
  const i = source.indexOf('¦'), before = source.slice(0, i).split('\n')
  return { text: source.replace('¦', ''), at: [before.length - 1, before[before.length - 1].length] }
}

/** O que há de diferente entre duas linhas. */
function between(a: string, b: string): [Range | null, Range | null] {
  if (a === b) return [null, null]
  const most = Math.min(a.length, b.length)
  let from = 0, back = 0
  while (from < most && a[from] === b[from]) from++
  while (back < most - from && a[a.length - 1 - back] === b[b.length - 1 - back]) back++
  // Em uma troca de vários caracteres, a marca pega a palavra inteira: "price" por "value" não deixa o "e" comum de fora.
  const word = (c = '') => /[\p{L}\p{N}_]/u.test(c), inside = (s: string, i: number) => word(s[i - 1]) && word(s[i])
  if (Math.min(a.length, b.length) - back - from > 1) {
    while (from > 0 && (inside(a, from) || inside(b, from))) from--
    while (back > 0 && (inside(a, a.length - back) || inside(b, b.length - back))) back--
  }
  const range = (s: string): Range | null => (s.length - back > from ? [from, s.length - back] : null)
  return [range(a), range(b)]
}

/** Marca, no antes e no depois, só o que mudou. */
export function changes(before: string, after: string): [Shown, Shown] {
  const a = before.split('\n'), b = after.split('\n')
  if (a.length === b.length) {
    const pairs = a.map((l, i) => between(l, b[i]))
    return [{ lines: a, marks: pairs.map(p => p[0]) }, { lines: b, marks: pairs.map(p => p[1]) }]
  }
  const most = Math.min(a.length, b.length)
  let top = 0, end = 0
  while (top < most && a[top] === b[top]) top++
  while (end < most - top && a[a.length - 1 - end] === b[b.length - 1 - end]) end++
  const whole = (l: string[]) => l.map((s, i): Range | null => (i >= top && i < l.length - end ? [0, Math.max(1, s.length)] : null))
  return [{ lines: a, marks: whole(a) }, { lines: b, marks: whole(b) }]
}
