// Gera as cores do site e do Neovim a partir de uma lista só. Rode depois de mudar um tema aqui.
//   node scripts/temas.mjs              grava os arquivos
//   node scripts/temas.mjs --conferir   só confere se estão em dia
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { grafite, modus } from './temas-completos.mjs'

// ── contas com cores ─────────────────────────────────────
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))
const mix = (a, b, t) => { const [x, y] = [rgb(a), rgb(b)]; return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('') }
const channel = n => (n /= 255) <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4
const luminance = hex => rgb(hex).reduce((sum, v, i) => sum + channel(v) * [0.2126, 0.7152, 0.0722][i], 0)
const contrast = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((a, b) => b - a); return (x + 0.05) / (y + 0.05) }

// ── os temas ─────────────────────────────────────────────
// Só valores de cor, copiados do projeto oficial de cada tema. `pair` é o tema que
// :set background escolhe. `ink` é o texto das páginas, quando o do editor é fraco para elas. A ordem é a do menu.
const code = (keyword, string, regexp, comment, constant, fnname, property, type, builtin) => ({ keyword, string, regexp, comment, constant, fnname, property, type, builtin })
const themes = [
  { id: 'modus-vivendi', name: 'Modus Vivendi', mode: 'dark', pair: 'modus-operandi', author: 'Protesilaos Stavrou', source: 'https://github.com/protesilaos/modus-themes', license: 'GPL-3.0', bg: '#000000', fg: '#ffffff', accent: '#79a8ff',
    red: '#ff7f86', green: '#44bc44', yellow: '#d0bc00', blue: '#79a8ff', purple: '#f78fe7', teal: '#6ae4b9',
    code: code('#b6a0ff', '#79a8ff', '#00c06f', '#989898', '#00bcff', '#feacd0', '#00d3d0', '#6ae4b9', '#f78fe7'), exact: modus.dark },
  { id: 'monokai', name: 'Monokai', mode: 'dark', pair: 'modus-operandi', author: 'Wimer Hazenberg, na versão do VS Code', source: 'https://github.com/microsoft/vscode/tree/main/extensions/theme-monokai', license: 'MIT', bg: '#272822', dim: '#1e1f1c', fg: '#f8f8f2', accent: '#66d9ef', line: '#3e3d32', region: '#575b61',
    red: '#f92672', green: '#a6e22e', yellow: '#e6db74', blue: '#66d9ef', purple: '#ae81ff', teal: '#66d9ef',
    code: code('#f92672', '#e6db74', '#e6db74', '#88846f', '#ae81ff', '#a6e22e', '#66d9ef', '#66d9ef', '#fd971f') },
  { id: 'dracula', name: 'Dracula', mode: 'dark', pair: 'modus-operandi', author: 'Dracula Theme', source: 'https://github.com/dracula/vim', license: 'MIT', bg: '#282a36', dim: '#21222c', fg: '#f8f8f2', accent: '#bd93f9', region: '#44475a',
    red: '#ff5555', green: '#50fa7b', yellow: '#f1fa8c', blue: '#bd93f9', purple: '#ff79c6', teal: '#8be9fd',
    code: code('#ff79c6', '#f1fa8c', '#ff5555', '#6272a4', '#bd93f9', '#50fa7b', '#8be9fd', '#8be9fd', '#bd93f9') },
  { id: 'gruvbox-dark', name: 'Gruvbox Dark', mode: 'dark', pair: 'gruvbox-light', author: 'Pavel Pertsev', source: 'https://github.com/morhetz/gruvbox', license: 'MIT', bg: '#282828', dim: '#1d2021', fg: '#ebdbb2', accent: '#83a598', line: '#3c3836', region: '#504945',
    red: '#fb4934', green: '#b8bb26', yellow: '#fabd2f', blue: '#83a598', purple: '#d3869b', teal: '#8ec07c',
    code: code('#fb4934', '#b8bb26', '#8ec07c', '#928374', '#d3869b', '#b8bb26', '#83a598', '#fabd2f', '#fe8019') },
  { id: 'solarized-dark', name: 'Solarized Dark', mode: 'dark', pair: 'solarized-light', author: 'Ethan Schoonover', source: 'https://github.com/altercation/solarized', license: 'MIT', bg: '#002b36', dim: '#073642', fg: '#93a1a1', ink: '#eee8d5', accent: '#268bd2', line: '#073642',
    red: '#dc322f', green: '#859900', yellow: '#b58900', blue: '#268bd2', purple: '#d33682', teal: '#2aa198',
    code: code('#859900', '#2aa198', '#dc322f', '#586e75', '#d33682', '#268bd2', '#93a1a1', '#b58900', '#cb4b16') },
  { id: 'nord', name: 'Nord', mode: 'dark', pair: 'modus-operandi', author: 'Sven Greb', source: 'https://github.com/nordtheme/nord', license: 'MIT', bg: '#2e3440', fg: '#d8dee9', accent: '#88c0d0', line: '#3b4252', region: '#434c5e',
    red: '#bf616a', green: '#a3be8c', yellow: '#ebcb8b', blue: '#81a1c1', purple: '#b48ead', teal: '#8fbcbb',
    code: code('#81a1c1', '#a3be8c', '#ebcb8b', '#4c566a', '#b48ead', '#88c0d0', '#8fbcbb', '#8fbcbb', '#d08770') },
  { id: 'one-dark', name: 'One Dark', mode: 'dark', pair: 'one-light', author: 'GitHub, para o Atom', source: 'https://github.com/atom/one-dark-syntax', license: 'MIT', bg: '#282c34', dim: '#21252b', fg: '#abb2bf', accent: '#61afef',
    red: '#e06c75', green: '#98c379', yellow: '#e5c07b', blue: '#61afef', purple: '#c678dd', teal: '#56b6c2',
    code: code('#c678dd', '#98c379', '#56b6c2', '#5c6370', '#d19a66', '#61afef', '#e06c75', '#e5c07b', '#e06c75') },
  { id: 'tokyo-night', name: 'Tokyo Night', mode: 'dark', pair: 'modus-operandi', author: 'Folke Lemaitre, a partir do tema de enkia', source: 'https://github.com/folke/tokyonight.nvim', license: 'Apache-2.0', bg: '#1a1b26', dim: '#16161e', fg: '#c0caf5', accent: '#7aa2f7', line: '#292e42', region: '#283457',
    red: '#f7768e', green: '#9ece6a', yellow: '#e0af68', blue: '#7aa2f7', purple: '#bb9af7', teal: '#73daca',
    code: code('#bb9af7', '#9ece6a', '#b4f9f8', '#565f89', '#ff9e64', '#7aa2f7', '#73daca', '#2ac3de', '#f7768e') },
  { id: 'catppuccin-mocha', name: 'Catppuccin Mocha', mode: 'dark', pair: 'catppuccin-latte', author: 'Catppuccin', source: 'https://github.com/catppuccin/palette', license: 'MIT', bg: '#1e1e2e', dim: '#181825', fg: '#cdd6f4', accent: '#cba6f7', line: '#313244', region: '#45475a',
    red: '#f38ba8', green: '#a6e3a1', yellow: '#f9e2af', blue: '#89b4fa', purple: '#cba6f7', teal: '#94e2d5',
    code: code('#cba6f7', '#a6e3a1', '#f5c2e7', '#9399b2', '#fab387', '#89b4fa', '#b4befe', '#f9e2af', '#f38ba8') },
  { id: 'rose-pine', name: 'Rosé Pine', mode: 'dark', pair: 'rose-pine-dawn', author: 'Rosé Pine', source: 'https://github.com/rose-pine/neovim', license: 'MIT', bg: '#191724', dim: '#1f1d2e', fg: '#e0def4', accent: '#c4a7e7', line: '#26233a', region: '#403d52',
    red: '#eb6f92', green: '#95b1ac', yellow: '#f6c177', blue: '#9ccfd8', purple: '#c4a7e7', teal: '#9ccfd8',
    code: code('#31748f', '#f6c177', '#c4a7e7', '#6e6a86', '#f6c177', '#ebbcba', '#9ccfd8', '#9ccfd8', '#eb6f92') },
  { id: 'grafite-escuro', name: 'Grafite Escuro', mode: 'dark', pair: 'grafite-claro', author: 'deste curso', license: 'MIT', exact: grafite.dark },
  { id: 'modus-operandi', name: 'Modus Operandi', mode: 'light', pair: 'modus-vivendi', author: 'Protesilaos Stavrou', source: 'https://github.com/protesilaos/modus-themes', license: 'GPL-3.0', bg: '#ffffff', fg: '#000000', accent: '#3548cf',
    red: '#a0132f', green: '#006800', yellow: '#6f5500', blue: '#0031a9', purple: '#8f0075', teal: '#005f5f',
    code: code('#531ab6', '#3548cf', '#00663f', '#595959', '#0000b0', '#721045', '#005e8b', '#005f5f', '#8f0075'), exact: modus.light },
  { id: 'gruvbox-light', name: 'Gruvbox Light', mode: 'light', pair: 'gruvbox-dark', author: 'Pavel Pertsev', source: 'https://github.com/morhetz/gruvbox', license: 'MIT', bg: '#fbf1c7', dim: '#f2e5bc', fg: '#3c3836', accent: '#076678', line: '#ebdbb2', region: '#d5c4a1',
    red: '#9d0006', green: '#79740e', yellow: '#b57614', blue: '#076678', purple: '#8f3f71', teal: '#427b58',
    code: code('#9d0006', '#79740e', '#427b58', '#928374', '#8f3f71', '#79740e', '#076678', '#b57614', '#af3a03') },
  { id: 'solarized-light', name: 'Solarized Light', mode: 'light', pair: 'solarized-dark', author: 'Ethan Schoonover', source: 'https://github.com/altercation/solarized', license: 'MIT', bg: '#fdf6e3', dim: '#eee8d5', fg: '#586e75', ink: '#073642', accent: '#268bd2', line: '#eee8d5',
    red: '#dc322f', green: '#859900', yellow: '#b58900', blue: '#268bd2', purple: '#d33682', teal: '#2aa198',
    code: code('#859900', '#2aa198', '#dc322f', '#93a1a1', '#d33682', '#268bd2', '#586e75', '#b58900', '#cb4b16') },
  { id: 'one-light', name: 'One Light', mode: 'light', pair: 'one-dark', author: 'GitHub, para o Atom', source: 'https://github.com/atom/one-light-syntax', license: 'MIT', bg: '#fafafa', fg: '#383a42', accent: '#4078f2',
    red: '#e45649', green: '#50a14f', yellow: '#c18401', blue: '#4078f2', purple: '#a626a4', teal: '#0184bc',
    code: code('#a626a4', '#50a14f', '#0184bc', '#a0a1a7', '#986801', '#4078f2', '#e45649', '#c18401', '#e45649') },
  { id: 'catppuccin-latte', name: 'Catppuccin Latte', mode: 'light', pair: 'catppuccin-mocha', author: 'Catppuccin', source: 'https://github.com/catppuccin/palette', license: 'MIT', bg: '#eff1f5', dim: '#e6e9ef', fg: '#4c4f69', accent: '#8839ef', line: '#ccd0da', region: '#bcc0cc',
    red: '#d20f39', green: '#40a02b', yellow: '#df8e1d', blue: '#1e66f5', purple: '#8839ef', teal: '#179299',
    code: code('#8839ef', '#40a02b', '#ea76cb', '#7c7f93', '#fe640b', '#1e66f5', '#7287fd', '#df8e1d', '#d20f39') },
  { id: 'rose-pine-dawn', name: 'Rosé Pine Dawn', mode: 'light', pair: 'rose-pine', author: 'Rosé Pine', source: 'https://github.com/rose-pine/neovim', license: 'MIT', bg: '#faf4ed', dim: '#f2e9e1', fg: '#464261', accent: '#907aa9', line: '#f4ede8', region: '#dfdad9',
    red: '#b4637a', green: '#6d8f89', yellow: '#ea9d34', blue: '#286983', purple: '#907aa9', teal: '#56949f',
    code: code('#286983', '#ea9d34', '#907aa9', '#9893a5', '#ea9d34', '#d7827e', '#56949f', '#56949f', '#b4637a') },
  { id: 'grafite-claro', name: 'Grafite Claro', mode: 'light', pair: 'grafite-escuro', author: 'deste curso', license: 'MIT', exact: grafite.light },
]

/** Todas as cores do site a partir das do tema. As superfícies das páginas são o fundo puxado para o texto. */
function complete(t) {
  if (!t.bg) return t.exact
  const { bg, fg, accent, ink: strong = fg } = t, dark = t.mode === 'dark', far = dark ? '#ffffff' : '#000000'
  const up = n => mix(bg, fg, n)
  /** Afasta uma cor do fundo só o necessário para ler sobre todas estas superfícies. */
  const read = (color, on, min) => { for (let i = 0; i <= 100; i++) { const c = mix(color, far, i / 100); if (on.every(b => contrast(c, b) >= min)) return c } throw new Error(`${t.id}: sem contraste para ${color}`) }
  /** O contrário: aproxima uma superfície do fundo até o texto do tema ficar legível nela. */
  const under = (color, text = fg) => { for (let i = 0; i <= 100; i++) { const c = mix(color, bg, i / 100); if (contrast(c, text) >= 4.5) return c } return bg }
  const tint = (color, n, text) => under(mix(bg, color, n), text), page = n => under(up(n), strong)
  const v = {}
  Object.assign(v, dark
    ? { ground: page(0.05), key: page(0.1), 'key-up': page(0.16), 'key-hover': page(0.24), card: page(0.13), pile: up(0.09), 'pile-low': up(0.06), line: up(0.17), edge: up(0.38), base: mix(bg, '#000000', 0.45) }
    : { ground: page(0.04), key: page(0.09), 'key-up': page(0.14), 'key-hover': page(0.2), card: mix(bg, '#ffffff', 0.6), pile: up(0.07), 'pile-low': up(0.05), line: up(0.17), edge: up(0.45), base: up(0.24) })
  const pages = [v.ground, v.key, v['key-up'], v.card]
  v.rim = read(up(0.55), pages, 3)
  v.ink = read(strong, pages, 4.5)
  v.soft = read(mix(bg, strong, 0.78), pages, 4.5)
  Object.assign(v, { picked: tint(accent, dark ? 0.4 : 0.3, strong), 'picked-up': tint(accent, dark ? 0.5 : 0.4, strong), cut: tint(t.red, dark ? 0.4 : 0.25, strong), new: tint(t.green, dark ? 0.35 : 0.3, strong), 'on-mark': strong })
  Object.assign(v, {
    'bg-main': bg, 'bg-dim': under(t.dim ?? up(0.05)), 'bg-popup': under(up(dark ? 0.06 : 0.03)), 'bg-hl-line': under(t.line ?? up(0.1)), 'bg-region': under(t.region ?? up(0.2)),
    'bg-completion': tint(accent, 0.3), 'bg-search': tint(t.blue, dark ? 0.4 : 0.3), 'bg-paren': tint(t.teal, dark ? 0.4 : 0.35), 'bg-mark': tint(t.blue, 0.2), 'bg-note': tint(t.blue, 0.1),
    'bg-goal': t.yellow, 'bg-added': tint(t.green, 0.14), 'bg-added-strong': tint(t.green, 0.28), 'bg-removed': tint(t.red, 0.16),
    'fg-main': fg, border: up(0.22), 'bg-ml': under(up(0.2)), 'border-ml': up(0.4), 'bg-ml-off': under(up(0.08)), 'border-ml-off': up(0.18),
  }, t.exact)
  const panes = [v['bg-main'], v['bg-dim']]
  v['fg-dim'] ??= read(up(0.6), panes, 4.5)
  v['fg-alt'] ??= read(mix(fg, accent, 0.45), panes, 4.5)
  v['fg-added'] ??= read(mix(t.green, fg, 0.3), [v['bg-added'], v['bg-added-strong'], bg], 4.5)
  v['fg-ml-off'] ??= read(up(0.65), [v['bg-ml-off']], 4.5)
  v.accent = read(accent, [v.ground, v.card, ...panes], 4.5)
  v['accent-up'] = mix(v.accent, far, 0.2)
  const modes = { red: read(t.red, [...panes, v['bg-removed']], 4.5), green: read(t.green, panes, 4.5), yellow: read(t.yellow, panes, 4.5), blue: read(t.blue, panes, 4.5), purple: read(t.purple, panes, 4.5), teal: read(t.teal, [...panes, v['bg-mark'], v['bg-note']], 4.5) }
  /** O texto sobre uma cor cheia: a do fundo do tema, se der para ler. */
  const ink = on => [bg, fg, dark ? '#000000' : '#ffffff'].find(c => on.every(o => contrast(c, o) >= 4.5))
  Object.assign(v, modes, { 'accent-ink': ink([v.accent, v['accent-up']]), 'mode-ink': ink(Object.values(modes)) })
  v['on-goal'] ??= [bg, fg, '#000000'].find(c => contrast(c, v['bg-goal']) >= 4.5)
  // As cores de código são a cara do tema: só mudam quando ficariam abaixo de 3:1.
  const behind = [...panes, v['bg-hl-line'], v['bg-added'], v['bg-removed'], v.card, v.key]
  for (const [role, color] of Object.entries(t.code)) v[role] = read(color, behind, 3)
  return v
}

// ── os arquivos ──────────────────────────────────────────
const NOTE = 'Gerado por scripts/temas.mjs. Não edite aqui.'
const built = themes.map(t => ({ ...t, colors: complete(t) }))
const block = (t, pad = '  ') => [`color-scheme: ${t.mode};`, ...Object.entries(t.colors).map(([k, c]) => `--${k}: ${c};`)].map(l => pad + l).join('\n')
const css = `/* ${NOTE} */\n` + built.map(t => `${t.id === 'modus-vivendi' ? ':root, ' : ''}:root[data-theme=${t.id}] {\n${block(t)}\n}\n`).join('')
  + `/* No papel vale sempre o fundo branco. */\n@media print {\n  :root:not(.printing), :root[data-theme]:not(.printing) {\n${block(built.find(t => t.id === 'modus-operandi'), '    ')}\n  }\n}\n`
const json = JSON.stringify(built.map(({ id, name, mode, pair, colors: c }) => ({ id, name, mode, pair, colors: [c['bg-main'], c['fg-main'], c.keyword, c.string, c.fnname, c.constant] })), null, 1) + '\n'

const names = { bg: 'bg-main', dim: 'bg-dim', popup: 'bg-popup', line: 'bg-hl-line', region: 'bg-region', pick: 'bg-completion', search: 'bg-search', paren: 'bg-paren', goal: 'bg-goal', on_goal: 'on-goal', note: 'bg-note', added: 'bg-added', added_strong: 'bg-added-strong', fg_added: 'fg-added', removed: 'bg-removed', fg: 'fg-main', fg_dim: 'fg-dim', fg_alt: 'fg-alt', border: 'border', bar: 'bg-ml', bar_off: 'bg-ml-off', fg_bar_off: 'fg-ml-off', mode_ink: 'mode-ink' }
for (const same of ['red', 'green', 'yellow', 'blue', 'purple', 'teal', 'keyword', 'string', 'regexp', 'comment', 'constant', 'fnname', 'property', 'type', 'builtin']) names[same] = same
const lua = `-- ${NOTE}\nreturn {\n` + built.map(t => `  { id = '${t.id}', name = '${t.name}', mode = '${t.mode}', pair = '${t.pair}', colors = {\n`
  + Object.entries(names).map(([k, v]) => `    ${k} = '${t.colors[v]}',\n`).join('') + '  } },\n').join('') + '}\n'

const credits = `# Temas\n\n<!-- ${NOTE} -->\n\nO curso copia só os valores de cor de cada tema. O código que os aplica foi escrito para o curso. Quando uma cor do original ficaria difícil de ler, o curso a clareia ou escurece um pouco.\n\n| Tema | Autoria | Licença do projeto original |\n| --- | --- | --- |\n`
  + built.map(t => `| ${t.name} | ${t.source ? `[${t.author}](${t.source})` : t.author} | ${t.license} |\n`).join('')
  + '\nOs nomes pertencem aos respectivos autores, que não têm ligação com este curso. Ficaram de fora as versões pagas, como Monokai Pro e Dracula PRO.\n'

const files = { 'src/styles/themes.css': css, 'src/content/temas.json': json, 'docs/TEMAS.md': credits }
for (const dir of ['nvim', 'config']) {
  files[`${dir}/lua/temas/cores.lua`] = lua
  files[`${dir}/lua/temas/init.lua`] = readFileSync('nvim/lua/temas/init.lua', 'utf8')
  // O 'modus' acompanha o fundo do terminal.
  for (const id of ['modus', ...built.map(t => t.id)]) files[`${dir}/colors/${id}.lua`] = `require('temas').load('${id}')\n`
}
const read = path => { try { return readFileSync(path, 'utf8') } catch { return null } }
const stale = Object.keys(files).filter(f => read(f) !== files[f])
if (process.argv.includes('--conferir')) {
  if (stale.length) { console.error('Rode npm run temas. Fora de dia:\n' + stale.join('\n')); process.exit(1) }
} else {
  for (const [f, text] of Object.entries(files)) { mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, text) }
  console.log(`${built.length} temas, ${stale.length} arquivos mudaram`)
}
