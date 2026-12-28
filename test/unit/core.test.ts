import { expect, test } from 'vitest'
import { streak } from '../../src/core/days'
import { compare } from '../../src/core/goal'
import { fuzzy } from '../../src/core/fuzzy'
import { tokens } from '../../src/core/keys'
import { clean } from '../../src/core/progress'
import { parse } from '../../src/core/prose'

test('a sequência conta dias seguidos, e hoje em aberto não a quebra', () => {
  const today = new Date(2026, 2, 1, 0, 5)
  expect(streak({}, today)).toBe(0)
  expect(streak({ '2026-03-01': 1, '2026-02-28': 1, '2026-02-27': 1, '2026-02-25': 1 }, today)).toBe(3)
  expect(streak({ '2026-02-28': 1 }, today)).toBe(1)
  expect(streak({ '2026-02-27': 1 }, today)).toBe(0)
})

test('progresso antigo é aceito, e lixo é descartado', () => {
  expect(clean({ done: { '1-1-1': 4 }, best: { salto: 9 }, mouse: 'on', free: null })).toMatchObject({ done: { '1-1-1': 4 }, best: { salto: 9 }, best60: {}, tide: 0, mouse: 'on' })
  expect(clean({ done: { a: 'x', b: -1, c: null }, recent: { d: [1, 'y'] }, tide: 'muito', free: [] })).toEqual(clean(null))
})

test('o alvo marca só o trecho que falta', () => {
  const { rows, off } = compare(['a', 'let x = 1;', 'c'], ['a', 'let y = 1;', 'c'])
  expect(off).toEqual([1])
  expect(rows[1]).toEqual({ n: 2, text: 'let y = 1;', diff: true, mark: [4, 5] })
})

test('busca aproximada', () => {
  expect(fuzzy('carte', 'tests/carrinho.test.js')).toBeGreaterThan(0)
  expect(fuzzy('zz', 'src/app.js')).toBe(0)
})

test('teclas em notação Vim', () => expect(tokens('ci"<Esc>3<C-a>')).toEqual(['c', 'i', '"', '<Esc>', '3', '<C-a>']))

test('o texto vira linhas dentro da largura, com links e marcas', () => {
  const d = parse('# Título\n\num texto com `ci"` no meio que precisa quebrar\n\n=> /cola Cola', 24)
  expect(d.text.split('\n').every(l => l.length <= 24)).toBe(true)
  expect([...d.links.values()]).toEqual(['/cola'])
  expect(d.marks.some(m => m.cls === 'p-key' && d.text.slice(m.from, m.to) === 'ci"')).toBe(true)
})

test('em tela estreita as colunas se aproximam e o que sobra quebra alinhado', () => {
  const link = parse('=> /a Nome curto                    0/5\n=> /b Outro nome                    0/4', 24)
  expect(link.text).toBe('→ Nome curto         0/5\n→ Outro nome         0/4')
  const long = parse('=> /a Um nome comprido que não cabe', 20)
  expect(long.text.split('\n').length).toBe(2)
  expect([...long.links.values()]).toEqual(['/a', '/a'])
  expect(parse('a\n\n    d   w         apaga a palavra', 26).text).toBe('a\n\n  d   w    apaga a palavra')
  expect(parse('a\n\n    dw    apaga até a próxima palavra', 24).text.split('\n')).toEqual(['a', '', '  dw  apaga até a', '      próxima palavra'])
})
