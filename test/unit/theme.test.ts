import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

const css = readFileSync('src/styles/theme.css', 'utf8')
const colors = Object.fromEntries([...css.matchAll(/--([a-z-]+): light-dark\((#\w{6}), (#\w{6})\)/g)].map(([, name, light, dark]) => [name, { light, dark }]))
const channel = (n: number) => (n /= 255) <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4
const luminance = (hex: string) => [1, 3, 5].map(i => channel(parseInt(hex.slice(i, i + 2), 16))).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0)
const contrast = (a: string, b: string) => { const [x, y] = [luminance(a), luminance(b)].sort((a, b) => b - a); return (x + 0.05) / (y + 0.05) }

const code = ['fg-main', 'fg-dim', 'fg-alt', 'keyword', 'string', 'regexp', 'comment', 'constant', 'fnname', 'property', 'type', 'builtin', 'teal', 'blue', 'accent']
const pairs: [text: string[], on: string[], min: number][] = [
  [['ink', 'soft'], ['ground', 'key', 'key-up', 'card'], 4.5],
  [['accent'], ['ground', 'card'], 4.5],
  [['accent-ink'], ['accent', 'accent-up'], 4.5],
  [['on-mark'], ['picked', 'picked-up', 'cut', 'new'], 4.5],
  [code, ['bg-main', 'bg-dim'], 4.5],
  [['fg-main', 'keyword', 'string', 'constant', 'fnname', 'property', 'type'], ['bg-removed', 'bg-hl-line'], 4.5],
  [['keyword', 'string', 'regexp', 'comment', 'constant', 'fnname', 'property', 'type', 'builtin'], ['card', 'key', 'bg-added'], 4.5],
  [['fg-main'], ['bg-region', 'bg-search', 'bg-paren', 'bg-completion', 'bg-ml', 'bg-popup'], 4.5],
  [['fg-added'], ['bg-added', 'bg-added-strong', 'bg-main'], 4.5],
  [['fg-ml-off'], ['bg-ml-off'], 4.5],
  [['on-goal'], ['bg-goal'], 4.5],
  [['teal'], ['bg-mark', 'bg-note'], 4.5],
  [['red'], ['bg-main', 'bg-removed'], 4.5],
  [['mode-ink'], ['blue', 'green', 'red', 'purple', 'yellow'], 4.5],
  [['rim'], ['card', 'ground'], 3],
]
test.each(['light', 'dark'] as const)('o texto tem contraste no tema %s', theme => {
  const low = pairs.flatMap(([text, on, min]) => text.flatMap(t => on.map(b => ({ t, b, c: contrast(colors[t][theme], colors[b][theme]) })).filter(p => p.c < min).map(p => `${p.t} em ${p.b}: ${p.c.toFixed(2)}`)))
  expect(low).toEqual([])
})

test('o Neovim usa as mesmas cores do site', () => {
  const lua = readFileSync('nvim/lua/grafite.lua', 'utf8')
  expect(readFileSync('config/lua/grafite.lua', 'utf8')).toBe(lua)
  const names: Record<string, string> = { bg: 'bg-main', dim: 'bg-dim', popup: 'bg-popup', line: 'bg-hl-line', region: 'bg-region', pick: 'bg-completion', search: 'bg-search', paren: 'bg-paren', goal: 'bg-goal', note: 'bg-note', added: 'bg-added', added_strong: 'bg-added-strong', removed: 'bg-removed', fg: 'fg-main', bar: 'bg-ml', bar_off: 'bg-ml-off', fg_bar_off: 'fg-ml-off' }
  for (const theme of ['light', 'dark'] as const) {
    const block = lua.split(`M.${theme} = {`)[1].split('\n}')[0], found = [...block.matchAll(/(\w+) = '(#\w{6})'/g)]
    expect(found.length).toBeGreaterThan(35)
    for (const [, name, hex] of found) expect(`${name} ${hex}`).toBe(`${name} ${colors[names[name] ?? name.replaceAll('_', '-')]?.[theme]}`)
  }
})
