import { expect, test } from 'vitest'
import { lessons } from '../../src/content/course'
import { golf } from '../../src/content/practice'
import { tokens } from '../../src/core/keys'
import { commands, compareSolutions } from '../../src/core/solution'

const split = (sol: string) => commands(tokens(sol)).map(c => c.join(''))

test('as teclas são agrupadas em comandos', () => {
  expect(split('4jciwnovo<Esc>dd..')).toEqual(['4j', 'ciwnovo<Esc>', 'dd', '.', '.'])
  expect(split('qaI"<Esc>A",<Esc>jq4@a')).toEqual(['qa', 'I"<Esc>', 'A",<Esc>', 'j', 'q', '4@a'])
  expect(split('"_dwgccgcipgUiwf;ct)x<Esc>')).toEqual(['"_dw', 'gcc', 'gcip', 'gUiw', 'f;', 'ct)x<Esc>'])
  expect(split('Vj:s/a/b/<CR><C-v>G3lxvi"d')).toEqual(['V', 'j', ':s/a/b/<CR>', '<C-v>', 'G', '3l', 'x', 'v', 'i"', 'd'])
  expect(split('*Ncgncache<Esc><Space><Space>ut<CR>/fim<CR>d2w0')).toEqual(['*', 'N', 'cgncache<Esc>', '<Space><Space>ut<CR>', '/fim<CR>', 'd2w', '0'])
  expect(split('d<Esc>c<Esc>x')).toEqual(['d<Esc>', 'c<Esc>', 'x'])
})

test('nenhuma tecla se perde, nem em um comando pela metade', () => {
  for (const { sol } of [...lessons.flatMap(l => l.exercises), ...golf]) {
    const t = tokens(sol)
    for (let n = 0; n <= t.length; n++) expect(commands(t.slice(0, n)).flat()).toEqual(t.slice(0, n))
  }
})

test('a comparação aponta o que muda', () => {
  const c = compareSolutions(tokens('jjjjxu x'), tokens('4jx'))
  expect(c.mine[0]).toEqual({ keys: ['j'], times: 4, only: true })
  expect(c.ref).toEqual([{ keys: ['4', 'j'], times: 1, only: true }, { keys: ['x'], times: 1, only: false }])
  expect(c.changes[0].saved).toBe(2)
  expect(compareSolutions(tokens('iOlá, <Esc>'), tokens('iOlá, <Esc>'))).toMatchObject({ same: true, changes: [] })
  expect(compareSolutions(tokens('<Space>ej<CR>'), tokens('<Space>egg<CR>')).changes).toEqual([])
})
