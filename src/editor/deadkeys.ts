import { Prec } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import { getCM } from '@replit/codemirror-vim'

/** Tecla morta (^, ~ e aspas no ABNT2 e no US Internacional) fora do Insert.
 *  O caractere só chega como texto composto, às vezes junto com a letra seguinte.
 *  Cada um vira uma tecla do Vim, na ordem. */
export const dead = { pending: false, handled: false, onKeys: (_text: string) => {} }
function feed(view: EditorView, text: string): boolean {
  const cm: any = getCM(view)
  if (!dead.pending || !cm?.state.vim || cm.state.vim.insertMode) return false
  dead.pending = false
  dead.handled = true
  dead.onKeys(text)
  for (const key of text) {
    if (cm.state.vim.insertMode) view.dispatch(view.state.replaceSelection(key))
    else cm.state.vimPlugin.handleKey({ key, preventDefault() {}, stopPropagation() {} }, view)
  }
  // Tirar e repor o elemento é o único jeito de encerrar a composição do navegador.
  const box = view.scrollDOM.parentElement!, next = view.scrollDOM.nextSibling
  view.scrollDOM.remove()
  box.insertBefore(view.scrollDOM, next)
  view.focus()
  view.contentDOM.dispatchEvent(new CustomEvent('compositionend'))
  return true
}
export const deadKeys = Prec.highest([
  EditorView.inputHandler.of((view, _from, _to, text) => feed(view, text)),
  // Buffer só de leitura: o CodeMirror descarta o texto antes do inputHandler.
  EditorView.domEventHandlers({
    input: (e, view) => {
      const text = (e as InputEvent).data
      if (view.state.readOnly && dead.pending && text) setTimeout(() => feed(view, text))
      return false
    },
  }),
])
