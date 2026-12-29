import { changedSpan, matchLines } from './diff'
import type { Token } from './shell'

/** Uma linha do painel "Deixe assim". `mark` é o trecho que ainda falta mudar. */
export interface GoalRow { n: number; text: string; diff: boolean; mark?: [number, number]; tokens?: Token[] }
/** null é um corte: linhas iguais que não vale a pena mostrar. */
export type Goal = (GoalRow | null)[]

const LONG = 12

/** Compara o texto atual com o alvo. `off` são as linhas do texto atual que não estão no alvo. */
export function compare(now: string[], goal: string[]): { rows: Goal; off: number[]; useful: boolean } {
  const { inA, inB } = matchLines(now, goal), long = goal.length > LONG
  const near = (j: number) => !long || [j - 1, j, j + 1].some(k => inB[k] === -1)
  /** A linha atual que ocupa o mesmo lugar no trecho alterado. */
  const twin = (j: number) => {
    let k = j
    while (k > 0 && inB[k - 1] < 0) k--
    const at = (k > 0 ? inB[k - 1] + 1 : 0) + (j - k)
    return inA[at] === -1 ? now[at] : undefined
  }
  const rows: Goal = []
  goal.forEach((text, j) => {
    if (!near(j)) { if (rows.length === 0 || rows[rows.length - 1]) rows.push(null); return }
    const diff = inB[j] < 0, old = diff ? twin(j) : undefined
    rows.push({ n: j + 1, text, diff, mark: old === undefined ? undefined : changedSpan(old, text) })
  })
  // Num texto longo em que só falta apagar, o alvo não teria nada a mostrar.
  return { rows, off: inA.flatMap((m, i) => (m < 0 ? [i] : [])), useful: !long || inB.includes(-1) }
}
