export type Rng = () => number

/** Gerador com semente (mulberry32): a mesma semente dá sempre as mesmas rodadas. */
export function seeded(seed: string): Rng {
  let h = 1779033703
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 3432918353)
  return () => {
    h = (h + 0x6d2b79f5) | 0
    let t = Math.imul(h ^ (h >>> 15), 1 | h)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const below = (rng: Rng, n: number) => Math.floor(rng() * n)
export const between = (rng: Rng, min: number, max: number) => min + below(rng, max - min + 1)
export const any = <T,>(rng: Rng, list: readonly T[]): T => list[below(rng, list.length)]
/** n itens diferentes, em ordem aleatória. */
export function sample<T>(rng: Rng, list: readonly T[], n: number): T[] {
  const a = [...list]
  for (let i = 0; i < n; i++) { const j = i + below(rng, a.length - i); [a[i], a[j]] = [a[j], a[i]] }
  return a.slice(0, n)
}
