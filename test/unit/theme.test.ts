import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

import themes from '../../src/content/temas.json'

const css = readFileSync('src/styles/themes.css', 'utf8')
const colorsOf = (id: string) => Object.fromEntries([...css.split(`[data-theme=${id}] {`)[1].split('}')[0].matchAll(/--([a-z-]+): (#\w{6});/g)].map(m => [m[1], m[2]]))
const channel = (n: number) => (n /= 255) <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4
const luminance = (hex: string) => [1, 3, 5].map(i => channel(parseInt(hex.slice(i, i + 2), 16))).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0)
const contrast = (a: string, b: string) => { const [x, y] = [luminance(a), luminance(b)].sort((a, b) => b - a); return (x + 0.05) / (y + 0.05) }

const roles = ['keyword', 'string', 'regexp', 'comment', 'constant', 'fnname', 'property', 'type', 'builtin']
const text = ['fg-main', 'fg-dim', 'fg-alt', 'teal', 'blue', 'accent']
const pairs: [text: string[], on: string[], min: number][] = [
  [['ink', 'soft'], ['ground', 'key', 'key-up', 'card'], 4.5],
  [['accent'], ['ground', 'card'], 4.5],
  [['accent-ink'], ['accent', 'accent-up'], 4.5],
  [['on-mark'], ['picked', 'picked-up', 'cut', 'new'], 4.5],
  [text, ['bg-main', 'bg-dim'], 4.5],
  [['fg-main'], ['bg-removed', 'bg-hl-line'], 4.5],
  // O original de vários temas tem código com pouco contraste. 3:1 é o mínimo aqui.
  [roles, ['bg-main', 'bg-dim', 'bg-removed', 'bg-hl-line', 'card', 'key', 'bg-added'], 3],
  [['fg-main'], ['bg-region', 'bg-search', 'bg-paren', 'bg-completion', 'bg-ml', 'bg-popup'], 4.5],
  [['fg-added'], ['bg-added', 'bg-added-strong', 'bg-main'], 4.5],
  [['fg-ml-off'], ['bg-ml-off'], 4.5],
  [['on-goal'], ['bg-goal'], 4.5],
  [['teal'], ['bg-mark', 'bg-note'], 4.5],
  [['red'], ['bg-main', 'bg-removed'], 4.5],
  [['mode-ink'], ['blue', 'green', 'red', 'purple', 'yellow'], 4.5],
  [['rim'], ['card', 'ground'], 3],
]
test.each(themes.map(t => t.id))('o texto tem contraste no tema %s', id => {
  const colors = colorsOf(id)
  const check = (list: typeof pairs) => list.flatMap(([text, on, min]) => text.flatMap(t => on.map(b => ({ t, b, c: contrast(colors[t], colors[b]) })).filter(p => p.c < min).map(p => `${p.t} em ${p.b}: ${p.c.toFixed(2)}`)))
  expect(check(pairs)).toEqual([])
  // Os padrões e o tema do curso vão além.
  if (/modus|grafite/.test(id)) expect(check([[roles, ['bg-main', 'bg-dim'], 4.5]])).toEqual([])
})

test('todo tema tem as mesmas cores, um par do outro modo e uma foto', () => {
  const names = Object.keys(colorsOf('modus-vivendi')).sort()
  for (const t of themes) {
    expect(Object.keys(colorsOf(t.id)).sort(), t.id).toEqual(names)
    expect(themes.find(p => p.id === t.pair)?.mode, t.id).toBe(t.mode === 'dark' ? 'light' : 'dark')
    expect(readFileSync(`src/assets/exercicio/${t.id}.webp`).length).toBeGreaterThan(1000)
  }
})

test('os arquivos gerados estão em dia', () => { execFileSync('node', ['scripts/temas.mjs', '--conferir'], { stdio: 'pipe' }) })
