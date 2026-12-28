import type { Text } from '@codemirror/state'
import type { EditorView } from '@codemirror/view'
import { redo, undo } from '@codemirror/commands'
import { Vim } from '@replit/codemirror-vim'
import { idle } from './state'

/** No Vim, um u desfaz uma mudança inteira: tudo entre entrar no Insert e o Esc,
 *  ou uma macro. O histórico do CodeMirror agrupa por tempo, então os limites de
 *  cada mudança ficam anotados aqui. */
export class Changes {
  past: { before: Text; after: Text }[] = []
  future: { before: Text; after: Text }[] = []
  private open = false
  private busy = false
  note(before: Text, after: Text) {
    if (this.busy) return
    this.future = []
    if (this.open) this.past[this.past.length - 1].after = after
    else this.past.push({ before, after })
    this.open = true
  }
  close() { this.open = false }
  /** O texto mudou por fora (um jogo mexeu nele): não há mais para onde voltar. */
  reset() { this.past = []; this.future = []; this.open = false }
  step(view: EditorView, back: boolean) {
    const from = back ? this.past : this.future, to = back ? this.future : this.past
    const c = from.pop()
    if (!c) return false
    const goal = back ? c.before : c.after
    this.busy = true
    while (!view.state.doc.eq(goal) && (back ? undo : redo)(view));
    this.busy = this.open = false
    to.push(c)
    return true
  }
}
export const changes = new WeakMap<EditorView, Changes>()
/** Chamado antes de cada tecla: se o Vim está parado no Normal, a próxima mudança é outra. */
export const sealChange = (view: EditorView) => { if (idle(view)) changes.get(view)?.close() }

for (const [name, back] of [['undo', true], ['redo', false]] as const)
  Vim.defineAction(name, (cm: any, args: any) => {
    const view: EditorView = cm.cm6
    let ok = true
    for (let i = 0; i < (args.repeat || 1) && ok; i++) ok = changes.get(view)!.step(view, back)
    const l = view.state.doc.lineAt(view.state.selection.main.from)
    view.dispatch({ selection: { anchor: Math.min(view.state.selection.main.from, Math.max(l.from, l.to - 1)) }, scrollIntoView: true })
  })
