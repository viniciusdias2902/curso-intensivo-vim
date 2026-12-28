import { createStore, useSelector } from '@tanstack/react-store'
import type { Panel } from '../activities/activity'
import type { EchoKind, Pick, Win } from '../core/types'

export interface WindowInfo { mode: string; name: string; line: number; col: number; lines: number; note?: string }

export type Modal =
  | { kind: 'prompt'; label: string; initial: string; end(v: string | null): void }
  | { kind: 'pick'; title: string; source(q: string): Pick[]; end(v: Pick | null): void }

/** Retrato do que a tela mostra. A sessão escreve, os componentes leem. */
export interface Ui {
  where: string
  /** Página com exercício (true) ou com o teclado ao lado (false). */
  split: boolean
  /** A janela do texto está à mostra. */
  text: boolean
  tree: boolean
  active: Win
  windows: Partial<Record<Win, WindowInfo>>
  panel: Panel | null
  message: { text: string; kind: EchoKind }
  mouse: boolean
  leader: boolean
  modal: Modal | null
}

export const ui = createStore<Ui>({
  where: '', split: false, text: true, tree: false, active: 'reader', windows: {}, panel: null,
  message: { text: '', kind: '' }, mouse: true, leader: false, modal: null,
})
export const setUi = (p: Partial<Ui>) => ui.setState(s => ({ ...s, ...p }))

const same = (a: unknown, b: unknown) => a === b || JSON.stringify(a) === JSON.stringify(b)

/** Lê um pedaço do retrato. O componente só redesenha quando esse pedaço muda. */
export const useUi = <T,>(pick: (s: Ui) => T) => useSelector(ui, pick, { compare: same })
/** Para pedaços com funções, que não dá para comparar por conteúdo. */
export const useModal = () => useSelector(ui, s => s.modal)
