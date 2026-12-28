import { StateEffect } from '@codemirror/state'
import { type EditorView, gutter, GutterMarker } from '@codemirror/view'
import { getCM } from '@replit/codemirror-vim'

/** Opções que o aluno pode mudar com :set. */
export const opts = { nu: true, rnu: true }

class Num extends GutterMarker {
  constructor(readonly n: string, readonly cur: boolean) { super() }
  eq(o: Num) { return o.n === this.n && o.cur === this.cur }
  toDOM() {
    const s = document.createElement('span')
    s.textContent = this.n
    if (this.cur) s.className = 'cur'
    return s
  }
}

export const refreshNumbers = StateEffect.define<null>()

const headLine = (view: EditorView) => {
  const v = getCM(view)?.state.vim
  return v?.visualMode ? v.sel.head.line + 1 : view.state.doc.lineAt(view.state.selection.main.head).number
}

export const numbers = gutter({
  class: 'cm-nums',
  lineMarker(view, block) {
    if (!opts.nu && !opts.rnu) return null
    const n = view.state.doc.lineAt(block.from).number, h = headLine(view)
    const label = n === h ? (opts.nu ? n : 0) : opts.rnu ? Math.abs(n - h) : n
    return new Num(String(label), n === h)
  },
  lineMarkerChange: u => u.selectionSet || u.docChanged || u.transactions.some(tr => tr.effects.some(e => e.is(refreshNumbers))),
  initialSpacer: () => new Num('00', false),
})
