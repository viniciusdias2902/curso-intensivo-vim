import type { Goal } from '../core/goal'
import type { Comparison } from '../core/solution'
import type { Host } from '../workspace/host'
import type { Workspace } from '../workspace/workspace'

export type Command = 'next' | 'prev' | 'restart' | 'hint' | 'solution' | 'practice'

/** O que a tela mostra sobre uma atividade. São só dados: quem desenha é o componente TaskPanel.
 *  Os textos aceitam a marcação de core/prose (`tecla` e **negrito**). */
export interface Panel {
  title: string
  count?: string
  lines?: { text: string; tone?: 'hint' | 'won'; keys?: string }[]
  /** A solução da pessoa ao lado da de referência. */
  solutions?: Comparison
  tasks?: { text: string; state: 'ok' | 'now' | 'todo' }[]
  goal?: Goal
  /** Barra de nível: quantos de quantos. */
  meter?: [number, number]
  actions?: { do: Command; keys: string[]; label: string }[]
  done?: boolean
  /** Um por exercício, no topo da tela. */
  dots?: { now: boolean; ok: boolean }[]
}

/** O que ocupa a janela da direita: exercícios, um jogo, o editor livre.
 *  A sessão só conhece este contrato. Para criar um tipo novo de jogo, implemente-o. */
export interface Activity {
  readonly workspace: Workspace
  /** Tem arquivos: libera :w, :e, explorador e buscador. */
  readonly project: boolean
  /** Terminou: o editor congela, só Enter e r respondem. */
  readonly over: boolean
  panel(): Panel | null
  /** Uma tecla foi apertada na janela da direita, em notação Vim. */
  key(k: string): void
  /** As últimas `n` teclas eram do menu do curso e não da solução. */
  forget?(n: number): void
  /** Depois de cada mudança: já acabou? */
  check(): void
  next(): void
  restart(): void
  prev?(): void
  hint?(): void
  solution?(): void
  destroy(): void
}

/** O que a sessão empresta à atividade. */
export interface Stage {
  edit: HTMLElement
  tree: HTMLElement
  host: Host
  go(path: string): void
}
