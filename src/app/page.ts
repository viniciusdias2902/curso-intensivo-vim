import type { Activity, Stage } from '../activities/activity'
import type { Win } from '../core/types'

/** Uma página é só isto: um texto para a esquerda e, se houver, uma atividade para a direita. */
export interface Page {
  /** Nome na barra da janela. */
  name: string
  /** O que aparece no topo da tela. */
  where?: string
  /** Texto em Markdown simplificado (core/prose). `=> /caminho rótulo` é um link. */
  text: string
  /** Link em que o cursor começa. */
  at?: string
  /** Esconde a janela do texto: a atividade ocupa a tela. */
  noText?: boolean
  activity?: (stage: Stage) => Activity
  focus?: Win
  /** Força o mouse a ficar desligado, se a pessoa não escolheu. */
  noMouse?: boolean
  /** O mouse funciona aqui mesmo depois de desligado, para copiar trechos. */
  mouse?: boolean
}
