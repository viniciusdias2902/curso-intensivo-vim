import { expect, test } from 'vitest'
import { Files } from '../../src/workspace/files'
import { definition, findFiles, grep } from '../../src/workspace/search'

const make = () => new Files({ 'src/a.js': 'function soma(x) {\n}', 'src/api/b.js': 'soma(1)', 'LEIA.md': 'oi', 'vazia/': '' })

test('mover e copiar pastas inteiras', () => {
  const f = make()
  expect(f.transfer('src', 'lib', true)).toBeNull()
  expect([...f.files.keys()].sort()).toEqual(['LEIA.md', 'lib/a.js', 'lib/api/b.js'])
  expect(f.has('src')).toBe(false)
  expect(f.transfer('lib', 'copia', false)).toBeNull()
  expect(f.has('lib/a.js') && f.has('copia/api/b.js')).toBe(true)
})

test('recusa destino ocupado e pasta dentro dela mesma', () => {
  const f = make(), before = f.snapshot()
  expect(f.transfer('src/a.js', 'LEIA.md', true)).toMatch(/já existe/)
  expect(f.transfer('src', 'src/api/src', true)).toMatch(/dentro dela mesma/)
  expect(f.snapshot()).toEqual(before)
})

test('a árvore mostra pastas primeiro e só o que está aberto', () => {
  expect(make().tree(new Set(['src'])).map(n => n.path)).toEqual(['src', 'src/api', 'src/a.js', 'vazia', 'LEIA.md'])
})

test('guardar e reabrir mantém pastas vazias', () => {
  expect(new Files(make().snapshot()).dirs.has('vazia')).toBe(true)
})

test('buscar por nome, por texto e por definição', () => {
  const f = make(), paths = [...f.files.keys()], read = (p: string) => f.files.get(p)!
  expect(findFiles(paths, 'apib')[0].path).toBe('src/api/b.js')
  expect(grep(paths, read, 'SOMA').map(p => [p.path, p.line, p.ch])).toEqual([['src/a.js', 1, 9], ['src/api/b.js', 1, 0]])
  expect(definition(paths, read, 'soma')).toMatchObject({ path: 'src/a.js', line: 1, ch: 9 })
})
