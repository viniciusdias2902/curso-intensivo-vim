import { any, seeded } from '../../core/random'
import type { Exercise, Game } from '../../core/types'
import { tr } from '../../core/lang'
import { games as en } from '../en/practice/games'
import { pt } from './games'
export { golf } from './golf'

export const games = tr(pt, en)
export const ROUNDS = 10
export const MINUTE = 60_000

export const roundOf = (g: Game, i: number, rng = Math.random): Exercise => ({ id: `${g.id}-${i}`, title: '', hint: '', ...g.make(i, rng) })

/** O desafio do dia: dez rodadas sorteadas entre os jogos, iguais para todo mundo naquela data. */
export function dailyRounds(day: string): Exercise[] {
  const rng = seeded(day)
  return Array.from({ length: ROUNDS }, (_, i) => roundOf(any(rng, games), i, rng))
}
