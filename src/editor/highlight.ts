import { HighlightStyle } from '@codemirror/language'
import { css } from '@codemirror/lang-css'
import { html } from '@codemirror/lang-html'
import { javascript } from '@codemirror/lang-javascript'
import { highlightTree, tagHighlighter, tags as t, type Tag } from '@lezer/highlight'
import type { Token } from '../core/shell'

/** Cada papel é uma cor de theme.css e a classe c-<papel>, de code.css. */
const roles: [role: string, tags: Tag[]][] = [
  ['keyword', [t.keyword, t.modifier, t.operatorKeyword]],
  ['string', [t.string, t.special(t.string)]],
  ['regexp', [t.regexp]],
  ['comment', [t.comment]],
  ['constant', [t.number, t.bool, t.null, t.atom]],
  ['fnname', [t.function(t.definition(t.variableName)), t.definition(t.function(t.propertyName)), t.function(t.variableName), t.function(t.propertyName)]],
  ['fg-main', [t.definition(t.variableName)]],
  ['property', [t.propertyName, t.attributeName]],
  ['type', [t.typeName, t.className, t.tagName]],
  ['builtin', [t.self]],
]
/** Para o editor. */
export const highlight = HighlightStyle.define(roles.map(([role, tag]) => ({ tag, color: `var(--${role})` })))
/** Para os trechos fora dele. */
const classes = tagHighlighter(roles.filter(([role]) => role !== 'fg-main').map(([role, tag]) => ({ tag, class: 'c-' + role })))

export const languageOf = (path: string) =>
  /\.[jt]s$/.test(path) ? javascript() : /\.html$/.test(path) ? html() : /\.css$/.test(path) ? css() : null

/** As cores de um trecho de código, linha a linha. O nome do arquivo diz a linguagem. */
export function tokenize(text: string, path: string): Token[][] {
  const lines = text.split('\n'), out: Token[][] = lines.map(() => []), parser = languageOf(path)?.language.parser
  if (!parser) return out
  const starts: number[] = []
  lines.reduce((at, l) => { starts.push(at); return at + l.length + 1 }, 0)
  highlightTree(parser.parse(text), classes, (from, to, cls) => {
    // Um comentário ou texto pode passar de uma linha.
    lines.forEach((l, i) => {
      const a = Math.max(from, starts[i]) - starts[i], b = Math.min(to, starts[i] + l.length) - starts[i]
      if (a < b) out[i].push([a, b, cls])
    })
  })
  return out
}
