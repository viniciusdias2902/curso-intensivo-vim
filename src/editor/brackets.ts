import type { EditorView } from '@codemirror/view'
import { getCM } from '@replit/codemirror-vim'

/** No Vim, ci{ num bloco de várias linhas mantém as chaves em linhas próprias.
 *  A biblioteca junta tudo em "{}"; aqui a quebra é reposta. */
export function bracketObject(v: EditorView, e: KeyboardEvent): boolean {
  const cm: any = getCM(v), st = cm.state.vim.inputState
  const op = st.operator
  if ((op !== 'change' && op !== 'delete') || st.keyBuffer.join('') !== 'i' || !'{}()[]Bb'.includes(e.key)) return false
  const before = v.state.doc
  cm.state.vimPlugin.handleKey(e, v)
  const pos = v.state.selection.main.head, cut = before.length - v.state.doc.length
  if (cut > 0 && /^[ \t]*\n/.test(before.sliceString(pos, pos + cut))) {
    const pad = /^\s*/.exec(v.state.doc.lineAt(pos).text)![0]
    const open = op === 'change' ? `\n${pad}  ` : ''
    v.dispatch({ changes: { from: pos, insert: `${open}\n${pad}` }, selection: { anchor: pos + (open.length || pad.length + 1) } })
  }
  return true
}
