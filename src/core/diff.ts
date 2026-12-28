/** Linhas em comum (LCS). Para cada linha de um lado, o índice casado no outro, ou -1. */
export function matchLines(a: string[], b: string[]): { inA: number[]; inB: number[] } {
  const L = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0))
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--)
    L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1])
  const inA = new Array<number>(a.length).fill(-1), inB = new Array<number>(b.length).fill(-1)
  for (let i = 0, j = 0; i < a.length && j < b.length;)
    if (a[i] === b[j]) { inA[i] = j; inB[j++] = i++ } else L[i + 1][j] >= L[i][j + 1] ? i++ : j++
  return { inA, inB }
}

/** O miolo de `next` que difere de `prev`, como faixa [início, fim). */
export function changedSpan(prev: string, next: string): [number, number] {
  let s = 0, e = 0
  while (s < next.length && s < prev.length && next[s] === prev[s]) s++
  while (e < next.length - s && e < prev.length - s && next[next.length - 1 - e] === prev[prev.length - 1 - e]) e++
  return [s, next.length - e]
}
