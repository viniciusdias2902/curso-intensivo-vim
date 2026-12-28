import { expect, test } from 'vitest'
import { dailyRounds, games, golf } from '../../src/content/practice'
import { lessons } from '../../src/content/course'
import { seeded } from '../../src/core/random'
import { locate } from '../../src/editor/state'

test('toda rodada gerada é jogável', () => {
  const rng = seeded('teste')
  for (const g of games) for (let i = 0; i < 300; i++) {
    const r = g.make(i, rng)
    expect([r.target !== undefined, !!r.targets, !!r.tasks].filter(Boolean), g.id).toHaveLength(1)
    if (r.target !== undefined) expect(r.target, `${g.id} já começa pronto`).not.toBe(r.text)
    if (r.start) locate(r.text!, r.start)
    r.targets?.forEach(t => expect(locate(r.text!, t), `${g.id} já começa no alvo`).not.toBe(r.start ? locate(r.text!, r.start) : 0))
  }
})

test('o desafio do dia é o mesmo para todos e muda no dia seguinte', () => {
  const plain = (d: string) => JSON.stringify(dailyRounds(d))
  expect(plain('2026-12-28')).toBe(plain('2026-12-28'))
  expect(plain('2026-12-28')).not.toBe(plain('2026-12-29'))
})

test('ids não se repetem e todo jogo aponta para uma lição que existe', () => {
  const ids = [...lessons.flatMap(l => l.exercises), ...golf].map(e => e.id)
  expect(new Set(ids).size).toBe(ids.length)
  for (const g of games) expect(lessons.some(l => l.id === g.lesson), g.id).toBe(true)
  for (const l of lessons) expect(l.prose, l.id).toBeTruthy()
})
