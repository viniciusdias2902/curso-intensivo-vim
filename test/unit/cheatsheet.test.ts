import { expect, test } from 'vitest'
import { sheet } from '../../src/content/texts'
import { groups } from '../../src/content/comandos'
import { rows } from '../../src/content/keyboard'
import { resultOf } from '../../src/components/Effect'
import { changes, split } from '../../src/core/effect'

test('o cheatsheet visual tem todos os comandos da folha impressa', () => {
  const keys = new Set(groups.flatMap(g => g.commands.map(c => c.key)))
  // Um exemplo basta para estes: o resto da família segue a mesma regra.
  const family: Record<string, string> = { '7j': '3j', '7k': '3j', q: 'qa', ':%s/a/b/g': ':%s' }
  const parts = sheet.split(/^## /m).filter(p => /^(Mover|Operadores|Objetos|Inserir|Editar|Buscar|Moving|Operators|Objects|Inserting|Editing|Searching)/.test(p))
  expect(parts).toHaveLength(6)
  const missing = parts.flatMap(p => [...p.matchAll(/^\| `(.+?)` \|/gm)].flatMap(m => m[1].split(' '))).filter(k => !keys.has(family[k] ?? k))
  expect(missing).toEqual([])
})

test('toda tecla do teclado tem explicação', () => {
  const keys = rows.flat().flatMap(k => [k.low, k.up]).filter(c => c?.[2]).map(c => c![0])
  expect(keys.filter(k => !groups.some(g => g.commands.some(c => c.key.startsWith(k))))).toEqual([])
})

test('todo exemplo tem o efeito gravado', () => {
  for (const g of groups) for (const c of g.commands) if (c.text) expect(resultOf(`${g.id} ${c.key}`), `${g.id} ${c.key}`).toBeDefined()
})

test('marca só o que mudou', () => {
  expect(split('ab\nc¦d')).toEqual({ text: 'ab\ncd', at: [1, 1] })
  expect(changes('f(a, b);', 'f();').map(s => s.marks)).toEqual([[[2, 6]], [null]])
  expect(changes('notify(price);', 'notify(value);').map(s => s.marks), 'a troca marca a palavra inteira').toEqual([[[7, 12]], [[7, 12]]])
  expect(changes('dotal', 'total').map(s => s.marks), 'a troca de uma letra marca só a letra').toEqual([[[0, 1]], [[0, 1]]])
  expect(changes('a\nb', 'a\nx\nb')[1].marks).toEqual([null, [0, 1], null])
})
