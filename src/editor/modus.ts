import { HighlightStyle } from '@codemirror/language'
import { tags as t } from '@lezer/highlight'

const c = (n: string) => `var(--${n})`
export const modus = HighlightStyle.define([
  { tag: [t.keyword, t.modifier, t.operatorKeyword], color: c('keyword') },
  { tag: [t.string, t.special(t.string)], color: c('string') },
  { tag: t.regexp, color: c('green-cooler') },
  { tag: t.comment, color: c('comment') },
  { tag: [t.number, t.bool, t.null, t.atom], color: c('constant') },
  { tag: [t.function(t.definition(t.variableName)), t.definition(t.function(t.propertyName))], color: c('fnname') },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: c('fnname-call') },
  { tag: t.definition(t.variableName), color: c('variable') },
  { tag: [t.propertyName, t.attributeName], color: c('property') },
  { tag: [t.typeName, t.className, t.tagName], color: c('type') },
  { tag: t.self, color: c('builtin') },
])
