import type { EditorView } from '@codemirror/view'
import { getCM } from '@replit/codemirror-vim'

export const curLine = (view: EditorView) => view.state.doc.lineAt(view.state.selection.main.head).number

/** "agulha#2" → posição da 2ª ocorrência. */
export function locate(text: string, needle?: string): number {
  if (!needle) return 0
  const m = /^([^]*?)(?:#(\d+))?$/.exec(needle)!
  let at = -1
  for (let i = 0; i < +(m[2] ?? 1); i++) at = text.indexOf(m[1], at + 1)
  if (at < 0) throw new Error(`não achei "${needle}"`)
  return at
}

/** Normal, sem comando pela metade. */
export function idle(view: EditorView): boolean {
  const cm = getCM(view), v = cm?.state.vim
  return !!v && !v.insertMode && !v.visualMode && !cm!.state.dialog?.querySelector('input') && !v.inputState.operator && !v.inputState.keyBuffer.join('')
}

export function mode(view: EditorView): string {
  const v = getCM(view)?.state.vim
  if (!v) return 'normal'
  if (getCM(view)!.state.dialog?.querySelector?.('input')) return 'comando'
  if (v.insertMode) return getCM(view)!.state.overwrite ? 'replace' : 'insert'
  if (v.visualMode) return v.visualBlock ? 'v-block' : v.visualLine ? 'v-line' : 'visual'
  return 'normal'
}
