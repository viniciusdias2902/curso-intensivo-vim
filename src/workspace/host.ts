import type { EditorView } from '@codemirror/view'
import type { EchoKind, Pick, Win } from '../core/types'

/** O que um espaço de trabalho pede a quem o hospeda. O app implementa;
 *  assim arquivos e explorador não conhecem a página. */
export interface Host {
  echo(msg: string, kind?: EchoKind): void
  prompt(label: string, initial?: string): Promise<string | null>
  pick(title: string, source: (q: string) => Pick[]): Promise<Pick | null>
  focus(win: Win): void
  /** Algo mudou: redesenhar barras e conferir o exercício. */
  changed(): void
  mount(view: EditorView): void
  unmount(view: EditorView): void
}
