import { expect, test } from 'vitest'
import type { Part } from '../../src/content/course'
import { games as gamesEn } from '../../src/content/en/practice/games'
import { holes } from '../../src/content/en/practice/golf'
import { pt as games } from '../../src/content/practice/games'
import { pt as golf } from '../../src/content/practice/golf'
import { TITLE } from '../../src/core/lang'

const days = import.meta.glob<Record<string, Part[]>>(['../../src/content/course/day*.ts', '../../src/content/en/course/day*.ts'], { eager: true })
const texts = import.meta.glob<string>(['../../src/content/lessons/*.md', '../../src/content/en/lessons/*.md'], { query: '?raw', import: 'default', eager: true })

test('o idioma vem da variável IDIOMA fora do navegador', () => {
  expect(TITLE).toBe(process.env.IDIOMA === 'en' ? 'Vim Crash Course' : 'Curso intensivo de Vim')
})

// O progresso é guardado pelo id do exercício, que vem da posição. As duas versões precisam ter os mesmos, na mesma ordem.
test('os exercícios são os mesmos nos dois idiomas', () => {
  const shape = (parts: Part[]) => parts.map(([, list]) => list.map(e => [!!e.files, !!e.targets, e.tasks?.length ?? 0, e.lang, e.tree, !!e.start]))
  for (let d = 1; d <= 7; d++) expect(shape(days[`../../src/content/en/course/day${d}.ts`][`day${d}`]), `dia ${d}`).toEqual(shape(days[`../../src/content/course/day${d}.ts`][`day${d}`]))
  expect(gamesEn.map(g => [g.id, g.lesson])).toEqual(games.map(g => [g.id, g.lesson]))
  expect(holes).toHaveLength(golf.length)
})

test('as lições têm as mesmas seções e tabelas nos dois idiomas', () => {
  const shape = (s: string) => s.split('\n').filter(l => /^(## |\| |> |- |    )/.test(l)).map(l => l[0])
  const ids = Object.keys(texts).filter(p => !p.includes('/en/'))
  expect(ids).toHaveLength(21)
  for (const p of ids) expect(shape(texts[p.replace('/lessons/', '/en/lessons/')]), p).toEqual(shape(texts[p]))
})
