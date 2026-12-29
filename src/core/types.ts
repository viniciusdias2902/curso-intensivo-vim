/** O que uma tarefa pode perguntar sobre o projeto aberto. A classe Workspace a implementa. */
export interface ProjectState {
  /** Conteúdo salvo em disco. */
  read(path: string): string | undefined
  /** Conteúdo vivo: o buffer, se aberto; senão o disco. */
  text(path: string): string
  has(path: string): boolean
  isDir(path: string): boolean
  /** A pasta está aberta no explorador? */
  isOpen(dir: string): boolean
  readonly current: string
  readonly buffers: string[]
  readonly saved: boolean
}

export interface Task { label: string; done: (w: ProjectState) => boolean }

/** Um exercício. O formato é decidido pelos campos presentes:
 *  target  → deixe o texto igual ao alvo
 *  targets → leve o cursor até cada marca, em ordem
 *  tasks   → projeto com vários arquivos e uma lista de tarefas */
export interface Exercise {
  id: string
  title: string
  brief: string
  text?: string
  lang?: string
  /** Onde o cursor começa: "agulha" ou "agulha#2" (segunda ocorrência). */
  start?: string
  target?: string
  targets?: string[]
  files?: Record<string, string>
  open?: string
  tree?: boolean
  tasks?: Task[]
  hint: string
  /** Teclas de referência, em notação Vim. O teste automático digita exatamente isto. */
  sol: string
  /** Quantas teclas da solução contam, se parte dela é digitada fora do editor. */
  par?: number
}

export interface Lesson {
  id: string
  day: number
  title: string
  prose: string
  exercises: Exercise[]
}

/** Um jogo de rodadas: gera exercícios curtos sem fim. */
export interface Game {
  id: string
  title: string
  about: string
  /** Lição que ensina o que o jogo pede. */
  lesson: string
  make: (i: number, rng: () => number) => Omit<Exercise, 'id' | 'title' | 'hint'>
}

export interface Pick { label: string; detail?: string; path: string; line?: number; ch?: number }

export type Win = 'reader' | 'tree' | 'edit'
export type EchoKind = 'err' | 'ok' | ''
