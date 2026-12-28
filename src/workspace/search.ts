import { fuzzy } from '../core/fuzzy'
import type { Pick } from '../core/types'

type Read = (path: string) => string

export const findFiles = (paths: string[], q: string): Pick[] => paths
  .map(path => ({ path, score: fuzzy(q, path) })).filter(x => x.score > 0)
  .sort((a, b) => b.score - a.score).map(({ path }) => ({ label: path, path }))

function lines(paths: string[], read: Read, at: (line: string) => number): Pick[] {
  return paths.flatMap(path => read(path).split('\n').flatMap((l, i) => {
    const ch = at(l)
    return ch < 0 ? [] : [{ label: l.trim(), detail: `${path}:${i + 1}`, path, line: i + 1, ch }]
  }))
}

export const grep = (paths: string[], read: Read, q: string): Pick[] =>
  q.length < 2 ? [] : lines(paths, read, l => l.toLowerCase().indexOf(q.toLowerCase()))

/** gd sem language server: procura a declaração por padrão de texto. */
export function definition(paths: string[], read: Read, name: string): Pick | undefined {
  const n = name.replace(/\$/g, '\\$&')
  const re = new RegExp(`\\b(?:function\\*?|const|let|var|class|def)\\s+(${n})\\b|^\\s*(?:async\\s+)?(${n})\\s*\\([^)]*\\)\\s*\\{`)
  return lines(paths, read, l => { const m = re.exec(l); return m ? m.index + m[0].indexOf(name) : -1 })[0]
}
