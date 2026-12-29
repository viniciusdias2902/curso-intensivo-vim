import { expect, test } from 'vitest'
import en from '../../src/content/en/neovim.md?raw'
import pt from '../../src/content/neovim.md?raw'
import { forSystem, systemOf, systems } from '../../src/core/system'

test('reconhece o sistema pelo navegador', () => {
  expect(systemOf('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/149')).toBe('windows')
  expect(systemOf('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605')).toBe('macos')
  expect(systemOf('Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X)')).toBe('macos')
  expect(systemOf('Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Firefox/140.0')).toBe('linux')
})

test('cada sistema vê só os seus trechos', () => {
  expect(forSystem('a\n\n::: windows\nb\n\nc\n:::\n\n::: macos linux\nd\n:::\n\ne', 'linux').split(/\n{2,}/)).toEqual(['a', 'd\n', 'e'].map(s => s.trim()))
  for (const text of [pt, en]) for (const { id } of systems) {
    const shown = forSystem(text, id)
    expect(shown).not.toMatch(/:::/)
    // Os três passos sempre têm comando.
    for (const step of shown.split(/^## /m).filter(s => /^\d/.test(s))) expect(step, id).toMatch(/^ {4}\S/m)
  }
  const shape = (s: string) => s.split('\n').filter(l => /^(#|:::| {4})/.test(l)).map(l => l.slice(0, 4).trim() && (l.startsWith(':::') ? l : l[0]))
  expect(shape(en)).toEqual(shape(pt))
})
