/** Marcação mínima → texto puro quebrado em colunas + faixas de estilo.
 *  O texto vira um buffer de verdade, então cada linha tem número e aceita motions. */
export interface Doc {
  text: string
  marks: { from: number; to: number; cls: string }[]
  lines: { line: number; cls: string }[]
  links: Map<number, string>
}

type Ch = [string, string]

/** Separa `tecla` e **negrito** do texto corrido. */
export function spans(s: string): [text: string, kind: '' | 'p-key' | 'p-bold'][] {
  const out: ReturnType<typeof spans> = []
  const re = /``(.+?)``|`(.+?)`|\*\*(.+?)\*\*/g
  let i = 0
  const push = (t: string, kind: '' | 'p-key' | 'p-bold') => { if (t) out.push([t, kind]) }
  for (let m; (m = re.exec(s)); i = re.lastIndex) {
    push(s.slice(i, m.index), '')
    if (m[3]) push(m[3], 'p-bold')
    else push(m[1] ?? m[2], 'p-key')
  }
  push(s.slice(i), '')
  return out
}

/** "## 1. Instalar o Neovim" → "1-instalar-o-neovim", para o endereço da seção. */
export const slug = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const inline = (s: string): Ch[] => spans(s).flatMap(([t, kind]) =>
  [...t].map(c => [kind === 'p-key' && c === ' ' ? '\u00a0' : c, kind] as Ch))

function wrap(chars: Ch[], width: number): Ch[][] {
  const words: Ch[][] = [[]]
  for (const c of chars) c[0] === ' ' && c[1] !== 'p-key' ? words.push([]) : words[words.length - 1].push(c)
  const rows: Ch[][] = [[]]
  for (const w of words) {
    let row = rows[rows.length - 1]
    if (row.length && row.length + 1 + w.length > width) rows.push((row = []))
    if (row.length) row.push([' ', row[row.length - 1][1] === w[0]?.[1] ? w[0][1] : ''])
    row.push(...w)
  }
  return rows
}

/** Aproxima as colunas de um bloco largo demais: tira espaços do maior vão comum a todas as linhas. */
function squeeze(rows: string[], width: number): string[] {
  for (;;) {
    const size = Math.max(...rows.map(r => r.length)), start = Math.min(...rows.filter(r => r.trim()).map(r => r.search(/\S/)))
    if (size <= width) return rows
    let at = 0, gap = 0
    for (let i = start, n = 0; i < size; i++) {
      n = rows.every(r => (r[i] ?? ' ') === ' ') ? n + 1 : 0
      if (n > gap && rows.some(r => r.length > i + 1)) { gap = n; at = i - n + 1 }
    }
    if (gap <= 2) return rows
    const cut = Math.min(gap - 2, size - width)
    rows = rows.map(r => r.slice(0, at) + r.slice(at + cut))
  }
}

export function parse(src: string, WIDTH = 66): Doc {
  let text = ''
  let line = 1
  const marks: Doc['marks'] = [], lines: Doc['lines'] = [], links: Doc['links'] = new Map()
  const emit = (row: Ch[], cls = '', prefix = '', prefixCls = '') => {
    if (prefix && prefixCls) marks.push({ from: text.length, to: text.length + prefix.length, cls: prefixCls })
    text += prefix
    for (let i = 0; i < row.length;) {
      let j = i
      while (j < row.length && row[j][1] === row[i][1]) j++
      if (row[i][1]) marks.push({ from: text.length, to: text.length + (j - i), cls: row[i][1] })
      text += row.slice(i, j).map(c => c[0].replace('\u00a0', ' ')).join('')
      i = j
    }
    if (cls) lines.push({ line, cls })
    text += '\n'
    line++
  }

  const blocks = src.replace(/\r/g, '').trim().split(/\n{2,}/)
  blocks.forEach((b, bi) => {
    if (bi) emit([])
    const rows = b.split('\n')
    const head = /^(#{1,3}) (.*)/.exec(rows[0])
    if (head) return emit(inline(head[2]), 'p-h' + head[1].length)
    // Num bloco, tudo antes da última coluna são teclas. As linhas de um desenho (│ └) ficam como estão.
    const code = (r: string): Ch[] => {
      const end = /^\s*[│└]/.test(r) ? 0 : (/^\s*\S.*(?= {2,}\S)/.exec(r) ?? [r])[0].length
      return [...r].map((c, i) => [c, i < end && c !== ' ' ? 'p-key' : ''])
    }
    if (rows[0].startsWith('    ')) return squeeze(rows.map(r => r.slice(2)), WIDTH).forEach(r => {
      // O que ainda não couber continua embaixo da última coluna.
      const col = r.length > WIDTH ? /^(.*\S {2,}|\s*)/.exec(r)![0].length : 0
      if (!col || col > WIDTH - 12) return emit(code(r), 'p-code')
      wrap([...r.slice(col)].map(c => [c, ''] as Ch), WIDTH - col).forEach((part, i) => emit([...(i ? [...' '.repeat(col)].map(c => [c, ''] as Ch) : code(r).slice(0, col)), ...part], 'p-code'))
    })
    if (rows[0].startsWith('| ')) {
      const cells = rows.map(r => r.slice(2).split(/ \| /))
      const w = Math.max(...cells.map(c => inline(c[0]).length))
      const narrow = WIDTH - w - 4 < 22
      return cells.forEach(([k, ...d]) => {
        const key = inline(k).map(c => [c[0], 'p-key'] as Ch)
        if (narrow) {
          emit(key, '', '  ')
          return wrap(inline(d.join(' | ')), WIDTH - 4).forEach(r => emit(r, '', '    '))
        }
        wrap(inline(d.join(' | ')), WIDTH - w - 4).forEach((r, i) => {
          const pad = Array(i ? w + 4 : w - key.length + 2).fill([' ', '']) as Ch[]
          emit(i ? [...pad, ...r] : [[' ', ''], [' ', ''], ...key, ...pad, ...r])
        })
      })
    }
    if (/^(- |=> )/.test(rows[0])) {
      const items: string[] = []
      for (const r of rows) /^(- |=> )/.test(r) ? items.push(r) : (items[items.length - 1] += ' ' + r.trim())
      const names = items.map(it => /^=> \S+ (.*)/.exec(it)?.[1] ?? ''), labels = names.some(Boolean) ? squeeze(names, WIDTH - 2) : names
      return items.forEach((it, n) => {
        const link = /^=> (\S+) /.exec(it)
        if (link) return wrap(inline(labels[n]), WIDTH - 2).forEach((r, i) => {
          links.set(line, link[1])
          emit(r, 'p-link', i ? '  ' : '→ ', i ? '' : 'p-arrow')
        })
        wrap(inline(it.slice(2)), WIDTH - 2).forEach((r, i) => emit(r, '', i ? '  ' : '• ', i ? '' : 'p-dim'))
      })
    }
    if (rows[0].startsWith('> ')) {
      const t = rows.map(r => r.replace(/^> ?/, '')).join(' ')
      return wrap(inline(t), WIDTH - 2).forEach(r => emit(r, 'p-note', ' '))
    }
    wrap(inline(rows.map(r => r.trim()).join(' ')), WIDTH).forEach(r => emit(r))
  })
  return { text: text.replace(/\n$/, ''), marks, lines, links }
}
