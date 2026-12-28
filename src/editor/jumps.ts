import { EditorView } from '@codemirror/view'
import { Vim } from '@replit/codemirror-vim'

/** A jumplist da biblioteca só enxerga um buffer. Esta atravessa arquivos,
 *  como a do Vim: gd, buscador e :e deixam rastro, e <C-o>/<C-i> caminham nele. */
interface Jump { view: EditorView; pos: number }
let list: Jump[] = []
let at = 0

export const hooks = {
  /** Mostra o buffer. Devolve false se ele não existe mais ou é de outra janela. */
  reveal: (_v: EditorView): boolean => true,
}

const here = (view: EditorView): Jump => ({ view, pos: view.state.selection.main.head })
const lineOf = (j: Jump) => j.view.state.doc.lineAt(Math.min(j.pos, j.view.state.doc.length)).number

function push(j: Jump) {
  list = list.filter(x => !(x.view === j.view && lineOf(x) === lineOf(j)))
  list.push(j)
  at = list.length
}

export const mark = (view: EditorView) => push(here(view))

function walk(view: EditorView, by: number) {
  if (by < 0 && at === list.length) { push(here(view)); at = list.length - 1 }
  for (let i = at + by; i >= 0 && i < list.length; i += Math.sign(by)) {
    const j = list[i]
    if (!hooks.reveal(j.view)) continue
    at = i
    const pos = Math.min(j.pos, j.view.state.doc.length)
    j.view.dispatch({ selection: { anchor: pos }, effects: EditorView.scrollIntoView(pos, { y: 'nearest', yMargin: 60 }) })
    return
  }
}

/** Zera registradores, macros, busca e saltos: cada exercício começa limpo. */
export function resetVim() {
  Vim.resetVimGlobalState_()
  list = []
  at = 0
  const jl: any = Vim.getVimGlobalState_().jumpList
  const add = jl.add
  jl.add = (cm: any, a: any, b: any) => {
    add(cm, a, b)
    push({ view: cm.cm6, pos: cm.indexFromPos(a) })
  }
}

Vim.defineAction('jumpListWalk', (cm: any, args: any, vim: any) => {
  if (vim.visualMode) return
  // Trocar de buffer no meio da operação da biblioteca confunde o cursor dela.
  setTimeout(() => walk(cm.cm6, (args.forward ? 1 : -1) * (args.repeat || 1)))
})
