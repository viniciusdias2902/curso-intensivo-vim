import { matchLines } from './diff'

/** Um comando de uma solução. `times` junta repetições seguidas e `only` diz que o outro lado não o tem. */
export interface Piece { keys: string[]; times: number; only: boolean }
/** Um trecho em que as soluções diferem. `saved` é quantas teclas a referência gasta a menos nele. */
export interface Change { mine: Piece[]; ref: Piece[]; saved: number }
export interface Comparison { mine: Piece[]; ref: Piece[]; changes: Change[]; same: boolean }

const ESC = ['<Esc>', '<C-[>', '<C-c>']
const END = [...ESC, '<CR>']
const has = (set: string, k?: string) => !!k && k.length === 1 && set.includes(k)

/** Separa as teclas em comandos: ["4","j","c","i","w","a","<Esc>"] → [["4","j"],["c","i","w","a","<Esc>"]].
 *  É uma aproximação: basta para mostrar e comparar soluções. */
export function commands(t: string[]): string[][] {
  const out: string[][] = []
  let i = 0, visual = '', recording = false
  const take = () => t[i++]
  const until = (stop: string[]) => { while (i < t.length && !stop.includes(t[i])) i++; i++ }
  const count = () => { if (/^[1-9]$/.test(t[i] ?? '')) while (/^\d$/.test(t[i] ?? '')) i++ }
  const motion = (k?: string) => {
    if (has('fFtT`\'gz[]', k)) take()
    else if (has('/?', k)) until(END)
  }
  /** Depois de um operador: ele de novo (dd), um objeto (iw) ou um movimento. Falso se foi cancelado. */
  const object = (op: string) => {
    if (t[i] === op) { take(); return true }
    count()
    const k = take()
    if (!k || ESC.includes(k)) return false
    if (has('ia', k)) take(); else motion(k)
    return true
  }
  while (i < t.length) {
    const from = i
    while (t[i] === '"' && i + 2 < t.length) i += 2
    count()
    const k = take()
    if (k === '<Space>') { if (['<Space>', '/'].includes(take())) until(END) }
    else if (k === '<C-w>') take()
    else if (has(':/?', k)) { until(END); if (k === ':') visual = '' }
    else if (k === '<C-v>' || has('vV', k)) visual = visual === k ? '' : k!
    else if (visual) {
      if (ESC.includes(k!) || has('dxXDyY><=~uUJpP', k)) visual = ''
      else if (k === 'r') { take(); visual = '' }
      else if (has('cCsSRIA', k)) { until(ESC); visual = '' }
      else if (has('ia', k)) take()
      else if (k === 'g') { if (has('cuU~J?', take())) visual = '' }
      else motion(k)
    }
    else if (has('iaIAoOsSCR', k)) until(ESC)
    else if (has('dcy><=', k)) { if (object(k!) && k === 'c') until(ESC) }
    else if (k === 'g') { const g = take(); if (has('cuU~', g)) object(g) }
    else if (k === 'q') { if (!recording) take(); recording = !recording }
    else if (has('mr@', k)) take()
    else motion(k)
    out.push(t.slice(from, i))
  }
  return out
}

function pieces(list: string[][], only: (i: number) => boolean): Piece[] {
  const out: Piece[] = []
  list.forEach((keys, i) => {
    const last = out[out.length - 1]
    if (last && last.only === only(i) && last.keys.join('\0') === keys.join('\0')) last.times++
    else out.push({ keys, times: 1, only: only(i) })
  })
  return out
}

export function compareSolutions(mine: string[], ref: string[]): Comparison {
  const plain = (k: string) => (k === ' ' ? '<Space>' : k === '<lt>' ? '<' : k)
  mine = mine.map(plain)
  ref = ref.map(plain)
  // No explorador as teclas têm outro sentido: mostra uma por uma, sem apontar diferenças.
  const tree = [mine, ref].some(t => t.some((k, i) => k === '<Space>' && t[i + 1] === 'e'))
  const same = mine.join('\0') === ref.join('\0')
  if (tree) return { mine: pieces(mine.map(k => [k]), () => false), ref: pieces(ref.map(k => [k]), () => false), changes: [], same }

  const a = commands(mine), b = commands(ref)
  const { inA, inB } = matchLines(a.map(c => c.join('\0')), b.map(c => c.join('\0')))
  const size = (l: string[][]) => l.reduce((n, c) => n + c.length, 0)
  const changes: Change[] = []
  for (let i = 0, j = 0; i < a.length || j < b.length;) {
    const i0 = i, j0 = j
    while (i < a.length && inA[i] < 0) i++
    while (j < b.length && inB[j] < 0) j++
    if (i > i0 || j > j0) {
      const x = a.slice(i0, i), y = b.slice(j0, j)
      changes.push({ mine: pieces(x, () => true), ref: pieces(y, () => true), saved: size(x) - size(y) })
    } else { i++; j++ }
  }
  return { mine: pieces(a, i => inA[i] < 0), ref: pieces(b, i => inB[i] < 0), changes, same }
}
