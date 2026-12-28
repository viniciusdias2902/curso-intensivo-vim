import type { EditorView } from '@codemirror/view'
import { getCM } from '../editor'

/** O Vim escreve a linha de comando (: e /) direto num elemento, um por buffer.
 *  Aqui fica visível só o da janela ativa. */
export class CommandLines {
  private els = new Map<EditorView, HTMLElement>()
  constructor(private box: HTMLElement) {}

  mount(view: EditorView) {
    const el = document.createElement('div')
    this.box.append(el)
    this.els.set(view, el)
    getCM(view)!.state.statusbar = el
  }
  unmount(view: EditorView) { this.els.get(view)?.remove(); this.els.delete(view) }
  show(view: EditorView | null) { this.els.forEach((el, v) => (el.hidden = v !== view)) }
  get views() { return [...this.els.keys()] }
}
